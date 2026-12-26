import { z } from 'zod';
import { type Assembly, assemble, type AssemblyModel, Workbench } from './assembly.js';
import { ValidationError } from './errors.js';
import { issuesOf, modelRef, schemaVersion, slug } from './experiment.js';
import { assemblyReferences, procedureSchema, validateProcedure } from './procedure.js';
import type { ModelRegistry } from './registry.js';

/** Thí nghiệm tự lắp khai báo bằng JSON: linh kiện có sẵn trên bàn và loại linh kiện được lấy thêm */
export const assemblyExperimentSchema = z.strictObject({
  schemaVersion,
  id: slug,
  title: z.string().min(1),
  description: z.string().optional(),
  model: modelRef,
  components: z.array(
    z.strictObject({
      id: z.string(),
      type: z.string(),
      parameters: z.record(z.string(), z.number()).optional(),
      /** Vị trí gợi ý cho phần hiển thị; Core không dùng */
      position: z.tuple([z.number(), z.number()]).optional(),
    }),
  ),
  /** Các cặp đầu nối, ví dụ ["N1.plus", "R1.a"] */
  connections: z.array(z.tuple([z.string(), z.string()])).default([]),
  palette: z.array(z.string()).default([]),
  /** Các bước giao cho học sinh, máy chấm từng bước */
  procedure: procedureSchema.optional(),
});
export type AssemblyExperimentDefinition = z.infer<typeof assemblyExperimentSchema>;

export interface AssemblyExperiment {
  readonly kind: 'assembly';
  readonly definition: AssemblyExperimentDefinition;
  readonly model: AssemblyModel;
  readonly assembly: Assembly;
  createWorkbench(): Workbench;
}

export function loadAssemblyExperiment(json: unknown, registry: ModelRegistry): AssemblyExperiment {
  const parsed = assemblyExperimentSchema.safeParse(json);
  if (!parsed.success) throw new ValidationError('Thí nghiệm', issuesOf(parsed.error));
  const definition = parsed.data;
  const model = registry.get(definition.model.id, definition.model.version);
  if (model.kind !== 'assembly') throw new Error(`${model.id} không phải mô hình lắp ráp; dùng loadExperiment`);
  const unknown = definition.palette.filter((id) => !model.componentTypes.some((t) => t.id === id));
  if (unknown.length > 0) {
    throw new ValidationError('Thí nghiệm', unknown.map((id) => ({ path: 'palette', message: `không có loại linh kiện "${id}"` })));
  }
  const assembly = assemble(model, [
    ...definition.components.map(({ id, type, parameters }) => ({ type: 'add', component: { id, type, parameters } }) as const),
    ...definition.connections.map(([from, to], i) => ({ type: 'connect', connection: { id: `w${i + 1}`, from, to } }) as const),
  ]);
  const issues = validateProcedure(definition.procedure ?? [], assemblyReferences(model, assembly));
  if (issues.length > 0) throw new ValidationError('Quy trình', issues);
  return { kind: 'assembly', definition, model, assembly, createWorkbench: () => new Workbench(model, assembly) };
}
