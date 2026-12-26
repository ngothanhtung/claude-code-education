import type { Random } from './random.js';

export type Numbers = Record<string, number>;

export interface QuantitySpec<K extends string = string> {
  readonly id: K;
  readonly label: string;
  /** Ký hiệu đơn vị trong units.ts; '' là đại lượng không thứ nguyên */
  readonly unit: string;
}

export interface ParameterSpec<K extends string = string> extends QuantitySpec<K> {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly default: number;
  /**
   * initial: điều kiện ban đầu, chỉ đọc trong initialize() nên đổi thì phải chạy lại từ đầu.
   * live: đọc ở mỗi step() nên đổi được khi đang chạy.
   */
  readonly role: 'initial' | 'live';
}

export interface ValidationIssue {
  readonly path: string;
  readonly message: string;
}

interface ModelBase<P extends Numbers> {
  /** '<môn>.<tên>', ví dụ 'physics.pendulum' */
  readonly id: string;
  /** semver; đổi kết quả tính toán thì phải tăng phiên bản */
  readonly version: string;
  readonly title: string;
  readonly parameters: readonly ParameterSpec<keyof P & string>[];
  readonly outputs: readonly QuantitySpec[];
  /** Ràng buộc giữa các thông số; khoảng min–max của từng thông số đã được core kiểm tra */
  validate?(parameters: P): ValidationIssue[];
}

export interface StepContext {
  /** Nguồn ngẫu nhiên duy nhất được phép dùng trong mô hình */
  readonly random: Random;
}

/** Việc người học làm tại một thời điểm, ví dụ nhỏ một giọt. Khác thông số live: xảy ra một lần chứ không kéo dài. */
export interface ModelAction<P extends Numbers = Numbers, S = unknown> {
  readonly id: string;
  readonly label: string;
  readonly parameters: readonly NumberSpec[];
  /** Hàm thuần, trả về trạng thái mới */
  apply(state: S, parameters: P, values: Numbers): S;
}

/**
 * Mô hình chạy theo thời gian. initialize, step, observe phải là hàm thuần: không sửa đối số, không đọc đồng hồ,
 * không Math.random. State phải là JSON để chụp, khôi phục và chuyển sang Web Worker được.
 */
export interface DynamicModel<P extends Numbers = Numbers, S = unknown> extends ModelBase<P> {
  readonly kind: 'dynamic';
  /** Bước thời gian mặc định, giây */
  readonly timeStep: number;
  initialize(parameters: P, context: StepContext): S;
  step(state: S, parameters: P, deltaTime: number, context: StepContext): S;
  /** Các đại lượng đo được, theo đúng đơn vị khai trong outputs */
  observe(state: S, parameters: P): Numbers;
  isFinished?(state: S, parameters: P): boolean;
  readonly actions?: readonly ModelAction<P, S>[];
}

/** Mô hình giải trực tiếp, không có thời gian (điện trở tương đương, cân bằng…) */
export interface DirectModel<P extends Numbers = Numbers> extends ModelBase<P> {
  readonly kind: 'direct';
  solve(parameters: P): Numbers;
}

/** Mô hình có danh sách thông số cố định; mô hình lắp ráp nằm ở assembly.ts */
export type ParametricModel = DynamicModel | DirectModel;

export type NumberSpec = Omit<ParameterSpec, 'role'>;

export function defaultsOf({ parameters }: { readonly parameters: readonly NumberSpec[] }): Numbers {
  return Object.fromEntries(parameters.map((p) => [p.id, p.default]));
}

/** Kiểm tra tên và khoảng giá trị theo khai báo */
export function validateNumbers(specs: readonly NumberSpec[], values: Numbers): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const known = new Set(specs.map((p) => p.id));
  for (const id of Object.keys(values)) {
    if (!known.has(id)) issues.push({ path: id, message: 'không có thông số này' });
  }
  for (const { id, min, max, unit } of specs) {
    const value = values[id];
    if (value === undefined || !Number.isFinite(value)) issues.push({ path: id, message: 'phải là một số' });
    else if (value < min || value > max) {
      issues.push({ path: id, message: `phải trong khoảng ${min} đến ${max} ${unit}`.trimEnd() });
    }
  }
  return issues;
}

export function validateParameters(model: ParametricModel, parameters: Numbers): ValidationIssue[] {
  const issues = validateNumbers(model.parameters, parameters);
  return issues.length > 0 ? issues : (model.validate?.(parameters) ?? []);
}
