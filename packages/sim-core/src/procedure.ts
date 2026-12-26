import { z } from 'zod';
import { type Assembly, type AssemblyModel, type AssemblyResult, componentTypeOf } from './assembly.js';
import type { DynamicModel, ValidationIssue } from './model.js';
import type { Simulation } from './simulation.js';

/** Hệ tự lắp: '<linh kiện>.<đại lượng hoặc thông số>', ví dụ 'A1.I'. Mô hình theo thời gian: chỉ tên, ví dụ 'pH'. */
const path = z.string().regex(/^([\p{L}\d]+\.)?[A-Za-z]\w*$/u, 'phải có dạng "A1.I" hoặc "pH"');

/** Một điều kiện phải đạt trên bàn thí nghiệm; `label` là câu hiện cho học sinh khi kiểm tra */
const goalSchema = z.union([
  /** Quan hệ do mô hình định nghĩa, ví dụ các linh kiện mắc nối tiếp */
  z.strictObject({ label: z.string().min(1), relation: z.string(), of: z.array(z.string()).min(1) }),
  /** Thông số phải đúng bằng giá trị đã cho */
  z.strictObject({ label: z.string().min(1), parameters: z.record(path, z.number()) }),
  /** Số đo phải nằm trong khoảng */
  z.strictObject({ label: z.string().min(1), read: path, min: z.number().optional(), max: z.number().optional() }),
], { error: 'cần đúng một trong: relation + of, parameters, read' });

/** Câu hỏi có đáp số: `read` so với số đo hiện tại trên bàn, `value` so với một số cho trước */
const questionBase = { prompt: z.string().min(1), unit: z.string().default(''), tolerance: z.number().positive().default(0.01) };
const questionSchema = z.union([
  z.strictObject({ ...questionBase, read: path }),
  z.strictObject({ ...questionBase, value: z.number() }),
], { error: 'cần prompt và đúng một trong: read, value' });

export const stepSchema = z
  .strictObject({
    title: z.string().min(1),
    text: z.string().min(1),
    /** Chỉ hiện sau khi kiểm tra chưa đạt */
    hint: z.string().optional(),
    goals: z.array(goalSchema).default([]),
    question: questionSchema.optional(),
  })
  .refine((s) => s.goals.length > 0 || s.question, 'bước phải có goals hoặc question để kiểm tra được');

export const procedureSchema = z.array(stepSchema).min(1);
export type ProcedureStep = z.infer<typeof stepSchema>;
export type Goal = z.infer<typeof goalSchema>;

export interface StepReport {
  readonly passed: boolean;
  readonly goals: readonly { readonly label: string; readonly met: boolean }[];
  /** Không có khi bước không hỏi; `skipped`: điều kiện trên bàn chưa đạt nên chưa chấm đáp số */
  readonly answer?: 'right' | 'wrong' | 'missing' | 'skipped';
}

/** Những gì việc chấm cần biết về bàn thí nghiệm, không phụ thuộc loại mô hình */
export interface ProcedureBench {
  /** Số đo hiện tại; undefined nếu không có, ví dụ linh kiện đã bị bỏ */
  read(ref: string): number | undefined;
  parameter(ref: string): number | undefined;
  holds(relation: string, of: readonly string[]): boolean;
}

const split = (ref: string): [id: string, name: string] => {
  const [id = '', name = ''] = ref.split('.');
  return [id, name];
};

export const assemblyBench = (model: AssemblyModel, assembly: Assembly, result: AssemblyResult): ProcedureBench => ({
  read: (ref) => {
    const [id, name] = split(ref);
    return result.components[id]?.[name];
  },
  parameter: (ref) => {
    const [id, name] = split(ref);
    return assembly.components.find((c) => c.id === id)?.parameters[name];
  },
  holds: (relation, of) =>
    of.every((id) => assembly.components.some((c) => c.id === id)) &&
    Boolean(model.relations?.find((r) => r.id === relation)?.holds(assembly, of)),
});

export const simulationBench = (sim: Simulation): ProcedureBench => {
  const { outputs, parameters } = sim;
  return { read: (ref) => outputs[ref], parameter: (ref) => parameters[ref], holds: () => false };
};

function meets(goal: Goal, bench: ProcedureBench): boolean {
  if ('relation' in goal) return bench.holds(goal.relation, goal.of);
  if ('parameters' in goal) {
    return Object.entries(goal.parameters).every(([ref, value]) => {
      const actual = bench.parameter(ref);
      return actual !== undefined && Math.abs(actual - value) < 1e-9;
    });
  }
  const actual = bench.read(goal.read);
  return actual !== undefined && actual >= (goal.min ?? -Infinity) && actual <= (goal.max ?? Infinity);
}

/** Chấm một bước trên trạng thái hiện tại của bàn. Hàm thuần: cùng bàn, cùng đáp số thì cùng kết quả. */
export function checkStep(step: ProcedureStep, bench: ProcedureBench, answer?: number): StepReport {
  const goals = step.goals.map((g) => ({ label: g.label, met: meets(g, bench) }));
  const ready = goals.every((g) => g.met);
  const { question } = step;
  if (!question) return { passed: ready, goals };
  if (!ready) return { passed: false, goals, answer: 'skipped' };
  if (answer === undefined || !Number.isFinite(answer)) return { passed: false, goals, answer: 'missing' };
  const expected = 'read' in question ? bench.read(question.read) : question.value;
  // Cộng một lượng rất nhỏ để 0,41 so với 0,4 không trượt vì sai số dấu phẩy động
  const right = expected !== undefined && Math.abs(answer - expected) <= question.tolerance + 1e-9;
  return { passed: right, goals, answer: right ? 'right' : 'wrong' };
}

/** Lời báo lỗi khi tham chiếu không có thật; null là hợp lệ */
interface References {
  quantity(kind: 'outputs' | 'parameters', ref: string): string | null;
  relation(id: string, of: readonly string[]): string | null;
}

const KIND = { outputs: 'đại lượng', parameters: 'thông số' };

export const assemblyReferences = (model: AssemblyModel, assembly: Assembly): References => ({
  quantity(kind, ref) {
    const [id, name] = split(ref);
    const component = assembly.components.find((c) => c.id === id);
    if (!component) return `không có linh kiện ${id}`;
    return componentTypeOf(model, component.type)[kind].some((q) => q.id === name) ? null : `${id} không có ${KIND[kind]} ${name}`;
  },
  relation(id, of) {
    if (!model.relations?.some((r) => r.id === id)) return `mô hình không có quan hệ "${id}"`;
    const missing = of.find((x) => !assembly.components.some((c) => c.id === x));
    return missing ? `không có linh kiện ${missing}` : null;
  },
});

export const modelReferences = (model: DynamicModel): References => ({
  quantity: (kind, ref) => (model[kind].some((q) => q.id === ref) ? null : `mô hình không có ${KIND[kind]} ${ref}`),
  relation: () => 'mô hình theo thời gian không có quan hệ giữa các linh kiện',
});

/** Mọi tham chiếu trong quy trình phải có thật, nếu không học sinh sẽ gặp bước không thể đạt */
export function validateProcedure(steps: readonly ProcedureStep[], references: References): ValidationIssue[] {
  return steps.flatMap(({ goals, question }, i) =>
    [
      ...goals.flatMap((goal) => {
        if ('relation' in goal) return [references.relation(goal.relation, goal.of)];
        if ('parameters' in goal) return Object.keys(goal.parameters).map((ref) => references.quantity('parameters', ref));
        return [references.quantity('outputs', goal.read)];
      }),
      question && 'read' in question ? references.quantity('outputs', question.read) : null,
    ].flatMap((message) => (message ? [{ path: `procedure.${i}`, message }] : [])));
}
