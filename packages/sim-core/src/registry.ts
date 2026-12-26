import type { AssemblyModel } from './assembly.js';
import type { ParametricModel, QuantitySpec } from './model.js';
import { isUnit } from './units.js';

export type ScientificModel = ParametricModel | AssemblyModel;

const quantitiesOf = (model: ScientificModel): readonly QuantitySpec[] =>
  model.kind === 'assembly'
    ? [...model.connectionOutputs, ...model.componentTypes.flatMap((t) => [...t.parameters, ...t.outputs])]
    : [...model.parameters, ...model.outputs];

/** Một gói mô hình của một môn học */
export interface Plugin {
  readonly id: string;
  readonly models: readonly ScientificModel[];
}

const parse = (version: string) => {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!m) throw new RangeError(`Phiên bản "${version}" không đúng dạng x.y.z`);
  return [Number(m[1]), Number(m[2]), Number(m[3])] as const;
};

/** Như dấu ^ của npm: cùng số lớn (với 0.x thì cùng số giữa) và không cũ hơn bản yêu cầu */
export function satisfies(actual: string, required: string): boolean {
  const [a, b, c] = parse(actual);
  const [x, y, z] = parse(required);
  if (a !== x) return false;
  if (a === 0) return b === y && c >= z;
  return b > y || (b === y && c >= z);
}

export class ModelRegistry {
  private readonly models = new Map<string, ScientificModel>();

  use(plugin: Plugin): this {
    for (const model of plugin.models) this.register(model);
    return this;
  }

  register(model: ScientificModel): this {
    if (this.models.has(model.id)) throw new Error(`Mô hình ${model.id} đã được đăng ký`);
    parse(model.version);
    for (const { id, unit } of quantitiesOf(model)) {
      if (!isUnit(unit)) throw new Error(`Mô hình ${model.id}, đại lượng ${id}: không có đơn vị "${unit}"`);
    }
    this.models.set(model.id, model);
    return this;
  }

  get(id: string, version?: string): ScientificModel {
    const model = this.models.get(id);
    if (!model) throw new Error(`Chưa đăng ký mô hình ${id}`);
    if (version !== undefined && !satisfies(model.version, version)) {
      throw new Error(`Cần ${id} bản ${version} nhưng đang có bản ${model.version}`);
    }
    return model;
  }
}
