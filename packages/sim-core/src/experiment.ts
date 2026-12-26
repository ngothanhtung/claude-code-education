import { z } from 'zod';
import { ValidationError } from './errors.js';
import { defaultsOf, type DirectModel, type DynamicModel, type Numbers, type ValidationIssue, validateParameters } from './model.js';
import { modelReferences, procedureSchema, validateProcedure } from './procedure.js';
import type { ModelRegistry } from './registry.js';
import { Simulation, type SimulationOptions } from './simulation.js';
import { areCompatible, convert, isUnit } from './units.js';

export const SCHEMA_VERSION = 1;

export const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, { error: 'chỉ gồm chữ thường không dấu, số và dấu -' });

export const schemaVersion = z.literal(SCHEMA_VERSION, { error: `chỉ hỗ trợ schemaVersion ${SCHEMA_VERSION}` });
export const modelRef = z.strictObject({ id: z.string(), version: z.string() });

export const issuesOf = (error: z.ZodError): ValidationIssue[] =>
  error.issues.map((i) => ({ path: i.path.join('.') || '(gốc)', message: i.message }));

/** Một thí nghiệm khai báo bằng JSON: chọn mô hình, số liệu, thông số cho chỉnh và đại lượng cần đo */
export const experimentSchema = z.strictObject({
  schemaVersion,
  id: slug,
  title: z.string().min(1),
  description: z.string().optional(),
  model: modelRef,
  /** Thông số không khai thì lấy mặc định của mô hình; `unit` được đổi sang đơn vị của mô hình */
  parameters: z.record(z.string(), z.strictObject({ value: z.number(), unit: z.string().optional() })).default({}),
  /** Các thông số người học được chỉnh */
  controls: z.array(z.string()).default([]),
  /** Các đại lượng hiển thị */
  outputs: z.array(z.string()).min(1),
  /** Chỉ dùng cho mô hình chạy theo thời gian */
  run: z
    .strictObject({
      timeStep: z.number().positive().optional(),
      timeScale: z.number().positive().optional(),
      duration: z.number().positive().optional(),
      seed: z.number().int().nonnegative().optional(),
      schedule: z.array(z.strictObject({ at: z.number().nonnegative(), set: z.record(z.string(), z.number()) })).optional(),
    })
    .optional(),
  /** Các bước giao cho học sinh; chỉ dùng cho mô hình chạy theo thời gian */
  procedure: procedureSchema.optional(),
});
export type ExperimentDefinition = z.infer<typeof experimentSchema>;

interface ExperimentBase {
  readonly definition: ExperimentDefinition;
  readonly parameters: Numbers;
}
export type Experiment =
  | (ExperimentBase & { readonly kind: 'dynamic'; readonly model: DynamicModel; createSimulation(): Simulation })
  | (ExperimentBase & { readonly kind: 'direct'; readonly model: DirectModel; solve(changes?: Numbers): Numbers });

/** Kiểm tra JSON và ghép với mô hình đã đăng ký; mọi lỗi được báo cùng lúc trong ValidationError.issues */
export function loadExperiment(json: unknown, registry: ModelRegistry): Experiment {
  const parsed = experimentSchema.safeParse(json);
  if (!parsed.success) {
    throw new ValidationError('Thí nghiệm', issuesOf(parsed.error));
  }
  const definition = parsed.data;
  const model = registry.get(definition.model.id, definition.model.version);
  if (model.kind === 'assembly') throw new Error(`${model.id} là mô hình lắp ráp; dùng loadAssemblyExperiment`);
  const issues: ValidationIssue[] = [];
  const specs = new Map(model.parameters.map((p) => [p.id, p]));
  const outputs = new Set(model.outputs.map((o) => o.id));

  const parameters = defaultsOf(model);
  for (const [id, { value, unit }] of Object.entries(definition.parameters)) {
    const spec = specs.get(id);
    if (unit === undefined || !spec) parameters[id] = value;
    else if (!isUnit(unit) || !areCompatible(unit, spec.unit)) {
      issues.push({ path: `parameters.${id}.unit`, message: `không đổi được "${unit}" sang "${spec.unit}"` });
    } else parameters[id] = convert(value, unit, spec.unit);
  }
  for (const i of validateParameters(model, parameters)) issues.push({ ...i, path: `parameters.${i.path}` });
  definition.controls.forEach((id, i) => {
    if (!specs.has(id)) issues.push({ path: `controls.${i}`, message: `mô hình không có thông số "${id}"` });
  });
  definition.outputs.forEach((id, i) => {
    if (!outputs.has(id)) issues.push({ path: `outputs.${i}`, message: `mô hình không có đại lượng "${id}"` });
  });
  if (model.kind === 'direct' && definition.run) {
    issues.push({ path: 'run', message: 'mô hình giải trực tiếp không chạy theo thời gian' });
  }
  definition.run?.schedule?.forEach(({ set }, i) => {
    for (const id of Object.keys(set)) {
      if (specs.get(id)?.role !== 'live') {
        issues.push({ path: `run.schedule.${i}.set.${id}`, message: 'chỉ hẹn được thông số đổi khi đang chạy' });
      }
    }
    for (const issue of validateParameters(model, { ...parameters, ...set })) {
      if (issue.path in set) issues.push({ ...issue, path: `run.schedule.${i}.set.${issue.path}` });
    }
  });
  if (definition.procedure) {
    if (model.kind === 'dynamic') issues.push(...validateProcedure(definition.procedure, modelReferences(model)));
    else issues.push({ path: 'procedure', message: 'mô hình giải trực tiếp chưa dùng được quy trình' });
  }
  if (issues.length > 0) throw new ValidationError(`Thí nghiệm "${definition.id}"`, issues);

  if (model.kind === 'direct') {
    const solve = (changes: Numbers = {}) => {
      const p = { ...parameters, ...changes };
      const wrong = validateParameters(model, p);
      if (wrong.length > 0) throw new ValidationError('Thông số', wrong);
      return model.solve(p);
    };
    return { kind: 'direct', definition, model, parameters, solve };
  }
  const options: SimulationOptions = { ...(definition.run as SimulationOptions | undefined), parameters };
  return { kind: 'dynamic', definition, model, parameters, createSimulation: () => new Simulation(model, options) };
}
