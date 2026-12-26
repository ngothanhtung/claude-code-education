import { DivergenceError, LifecycleError, ValidationError } from './errors.js';
import { EventBus } from './events.js';
import { defaultsOf, type DynamicModel, type Numbers, validateNumbers, validateParameters } from './model.js';
import { Random } from './random.js';

export type SimulationStatus = 'idle' | 'running' | 'paused' | 'stopped' | 'finished';

/** Thao tác nào đi từ trạng thái nào; reset được phép ở mọi trạng thái */
const TRANSITIONS = {
  start: { from: ['idle'], to: 'running' },
  pause: { from: ['running'], to: 'paused' },
  resume: { from: ['paused'], to: 'running' },
  stop: { from: ['running', 'paused'], to: 'stopped' },
  finish: { from: ['running'], to: 'finished' },
} as const satisfies Record<string, { from: readonly SimulationStatus[]; to: SimulationStatus }>;

/** Đổi thông số ngay trước bước thứ `step` */
export interface ParameterChange {
  readonly step: number;
  readonly set: Numbers;
}

/** Một thao tác đã làm ngay trước bước thứ `step` */
export interface ActionCall {
  readonly step: number;
  readonly act: string;
  readonly values: Numbers;
}

export interface SimulationEvents {
  status: { from: SimulationStatus; to: SimulationStatus };
  parameters: { step: number; set: Numbers };
  action: ActionCall;
  step: { step: number; time: number };
  reset: { parameters: Numbers };
}

export interface SimulationOptions {
  parameters?: Numbers;
  /** Bước thời gian khoa học, giây; mặc định theo mô hình */
  timeStep?: number;
  /** 0,5 là chạy chậm một nửa, 2 là nhanh gấp đôi; không ảnh hưởng tới kết quả tính */
  timeScale?: number;
  /** Tự kết thúc sau khoảng thời gian mô phỏng này, giây */
  duration?: number;
  seed?: number;
  /** Các lần đổi thông số hẹn trước, `at` tính bằng giây mô phỏng */
  schedule?: readonly { at: number; set: Numbers }[];
}

interface ModelRef {
  readonly id: string;
  readonly version: string;
}

/** Đủ để chạy lại y hệt một lần thí nghiệm */
export interface Recording {
  readonly model: ModelRef;
  readonly timeStep: number;
  readonly seed: number;
  readonly initial: Numbers;
  /** Các lần đổi thông số và thao tác, theo đúng thứ tự đã xảy ra */
  readonly changes: readonly (ParameterChange | ActionCall)[];
  readonly steps: number;
}

/** Toàn bộ trạng thái tại một thời điểm, lưu được thành JSON */
export interface Snapshot extends Recording {
  readonly status: SimulationStatus;
  readonly state: unknown;
  readonly parameters: Numbers;
  readonly chosen: Numbers;
  readonly pending: readonly ParameterChange[];
  readonly random: number;
}

const EPSILON = 1e-9;
/** Khung hình dài hơn mức này (chuyển tab, máy treo) được cắt bớt thay vì tính bù hàng nghìn bước */
const MAX_FRAME = 0.25;

const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const positive = (name: string, value: number) => {
  if (!(value > 0) || !Number.isFinite(value)) throw new RangeError(`${name} phải là số dương`);
  return value;
};

/**
 * Chạy một mô hình với bước thời gian cố định. Lớp này không tự đọc đồng hồ: nơi hiển thị báo thời gian thực đã trôi
 * qua bằng advance(), nên kết quả chỉ phụ thuộc số bước, không phụ thuộc FPS.
 */
export class Simulation {
  readonly events = new EventBus<SimulationEvents>();
  readonly timeStep: number;
  readonly seed: number;

  private readonly maxSteps: number;
  private readonly schedule: readonly ParameterChange[];
  private scale: number;
  private currentStatus: SimulationStatus = 'idle';
  private accumulator = 0;
  private steps = 0;
  private state: unknown;
  private random: Random;
  /** Thông số người dùng đã chọn; reset() quay về đây, bỏ các thay đổi hẹn trước */
  private chosen: Numbers;
  private initial: Numbers;
  private current: Numbers;
  private pending: ParameterChange[] = [];
  private changes: (ParameterChange | ActionCall)[] = [];

  constructor(readonly model: DynamicModel, options: SimulationOptions = {}) {
    this.timeStep = positive('timeStep', options.timeStep ?? model.timeStep);
    this.scale = positive('timeScale', options.timeScale ?? 1);
    this.maxSteps =
      options.duration === undefined ? Infinity : Math.ceil(positive('duration', options.duration) / this.timeStep - EPSILON);
    this.seed = options.seed ?? 1;
    this.schedule = (options.schedule ?? [])
      .map(({ at, set }) => ({ step: Math.ceil(at / this.timeStep - EPSILON), set }))
      .sort((a, b) => a.step - b.step);
    for (const { set } of this.schedule) this.assertLive(set);
    this.chosen = this.checked({ ...defaultsOf(model), ...options.parameters });
    this.initial = this.current = this.chosen;
    this.random = new Random(this.seed);
    this.initialize();
  }

  get status(): SimulationStatus {
    return this.currentStatus;
  }
  get step(): number {
    return this.steps;
  }
  /** Thời gian mô phỏng, giây; tính từ số bước nên không tích lũy sai số */
  get time(): number {
    return this.steps * this.timeStep;
  }
  get parameters(): Readonly<Numbers> {
    return this.current;
  }
  get outputs(): Numbers {
    return this.model.observe(this.state, this.current);
  }
  get timeScale(): number {
    return this.scale;
  }
  set timeScale(value: number) {
    this.scale = positive('timeScale', value);
  }

  start(): void {
    this.transition('start');
  }
  pause(): void {
    this.transition('pause');
  }
  resume(): void {
    this.transition('resume');
  }
  stop(): void {
    this.transition('stop');
  }

  /** Về thời điểm 0; giữ thông số người dùng đã chọn, trừ khi truyền thông số mới */
  reset(parameters: Numbers = {}): void {
    this.chosen = this.checked({ ...this.chosen, ...parameters });
    this.initialize();
    this.setStatus('idle');
    this.events.emit('reset', { parameters: this.chosen });
  }

  /** Đổi thông số. Khi đã chạy chỉ đổi được thông số `live`; có hiệu lực từ bước kế tiếp và được ghi lại. */
  setParameters(set: Numbers): void {
    if (this.currentStatus === 'idle') {
      this.chosen = this.checked({ ...this.chosen, ...set });
      this.initialize();
      this.events.emit('parameters', { step: 0, set });
      return;
    }
    if (this.currentStatus === 'stopped' || this.currentStatus === 'finished') {
      throw new LifecycleError(`Mô phỏng đã kết thúc (${this.currentStatus}); hãy reset trước khi đổi thông số`);
    }
    this.assertLive(set);
    this.apply({ step: this.steps, set });
    this.chosen = { ...this.chosen, ...set };
  }

  /** Làm một thao tác trong lúc đang chạy hoặc tạm dừng; có hiệu lực ngay và được ghi lại */
  act(id: string, values: Numbers = {}): void {
    if (this.currentStatus !== 'running' && this.currentStatus !== 'paused') {
      throw new LifecycleError(`Chỉ thao tác được khi thí nghiệm đang diễn ra (hiện là ${this.currentStatus})`);
    }
    const action = this.model.actions?.find((a) => a.id === id);
    if (!action) throw new ValidationError('Thao tác', [{ path: id, message: 'mô hình không có thao tác này' }]);
    const full = { ...defaultsOf(action), ...values };
    const issues = validateNumbers(action.parameters, full);
    if (issues.length > 0) throw new ValidationError(`Thao tác ${id}`, issues);
    const next = action.apply(this.state, this.current, full);
    const bad = Object.entries(this.model.observe(next, this.current)).find(([, value]) => !Number.isFinite(value));
    if (bad) throw new DivergenceError(`${this.model.id}: "${bad[0]}" không hữu hạn sau thao tác ${id}`);
    this.state = next;
    const call = { step: this.steps, act: id, values: full };
    this.changes.push(call);
    this.events.emit('action', call);
  }

  /** Báo đã trôi qua `realSeconds` giây thực; trả về số bước đã tính. Không làm gì nếu không ở trạng thái running. */
  advance(realSeconds: number): number {
    if (this.currentStatus !== 'running') return 0;
    if (!(realSeconds >= 0)) throw new RangeError('Thời gian trôi qua không được âm');
    this.accumulator += Math.min(realSeconds, MAX_FRAME) * this.scale;
    const count = Math.floor(this.accumulator / this.timeStep + EPSILON);
    this.accumulator = Math.max(0, this.accumulator - count * this.timeStep);
    return this.runSteps(count);
  }

  /** Tính ngay `count` bước, không cần đồng hồ (kiểm thử, phát lại, chạy nền) */
  runSteps(count: number): number {
    const before = this.steps;
    while (this.steps - before < count && this.currentStatus === 'running') this.stepOnce();
    return this.steps - before;
  }

  record(): Recording {
    return copy({
      model: { id: this.model.id, version: this.model.version },
      timeStep: this.timeStep,
      seed: this.seed,
      initial: this.initial,
      changes: this.changes,
      steps: this.steps,
    });
  }

  snapshot(): Snapshot {
    return copy({
      ...this.record(),
      status: this.currentStatus,
      state: this.state,
      parameters: this.current,
      chosen: this.chosen,
      pending: this.pending,
      random: this.random.save(),
    });
  }

  /** Khôi phục ảnh chụp của chính mô hình này; mô phỏng đang chạy sẽ ở trạng thái tạm dừng */
  restore(snapshot: Snapshot): void {
    const s = copy(snapshot);
    if (s.model.id !== this.model.id || s.model.version !== this.model.version) {
      throw new Error(`Ảnh chụp của ${s.model.id}@${s.model.version}, không dùng được cho ${this.model.id}@${this.model.version}`);
    }
    if (s.timeStep !== this.timeStep || s.seed !== this.seed) throw new Error('Ảnh chụp dùng timeStep hoặc seed khác');
    this.steps = s.steps;
    this.state = s.state;
    this.initial = s.initial;
    this.current = s.parameters;
    this.chosen = s.chosen;
    this.changes = [...s.changes];
    this.pending = [...s.pending];
    this.random = new Random(s.random);
    this.accumulator = 0;
    this.setStatus(s.status === 'running' ? 'paused' : s.status);
  }

  private initialize(): void {
    this.steps = 0;
    this.accumulator = 0;
    this.changes = [];
    this.pending = [...this.schedule];
    this.initial = this.current = this.chosen;
    this.random = new Random(this.seed);
    this.state = this.model.initialize(this.current, { random: this.random });
  }

  private stepOnce(): void {
    while (this.pending[0] && this.pending[0].step <= this.steps) this.apply(this.pending.shift()!);
    this.state = this.model.step(this.state, this.current, this.timeStep, { random: this.random });
    this.steps += 1;
    const bad = Object.entries(this.outputs).find(([, value]) => !Number.isFinite(value));
    if (bad) {
      this.stop();
      throw new DivergenceError(`${this.model.id}: "${bad[0]}" không hữu hạn tại t = ${this.time} s (timeStep ${this.timeStep} s)`);
    }
    this.events.emit('step', { step: this.steps, time: this.time });
    // Người nghe sự kiện có thể đã tạm dừng hoặc reset
    if (this.currentStatus !== 'running') return;
    if (this.steps >= this.maxSteps || this.model.isFinished?.(this.state, this.current)) this.transition('finish');
  }

  private apply({ set }: ParameterChange): void {
    this.current = this.checked({ ...this.current, ...set });
    this.changes.push({ step: this.steps, set });
    this.events.emit('parameters', { step: this.steps, set });
  }

  private checked(parameters: Numbers): Numbers {
    const issues = validateParameters(this.model, parameters);
    if (issues.length > 0) throw new ValidationError('Thông số', issues);
    return parameters;
  }

  private assertLive(set: Numbers): void {
    const fixed = this.model.parameters.filter((p) => p.role === 'initial' && p.id in set);
    if (fixed.length > 0) {
      throw new LifecycleError(`Điều kiện ban đầu chỉ đổi được khi chưa chạy: ${fixed.map((p) => p.id).join(', ')}`);
    }
  }

  private transition(action: keyof typeof TRANSITIONS): void {
    const { from, to } = TRANSITIONS[action];
    if (!(from as readonly SimulationStatus[]).includes(this.currentStatus)) {
      throw new LifecycleError(`Không thể ${action} khi đang ${this.currentStatus}`);
    }
    this.setStatus(to);
  }

  private setStatus(to: SimulationStatus): void {
    const from = this.currentStatus;
    if (from === to) return;
    this.currentStatus = to;
    this.events.emit('status', { from, to });
  }
}

/** Tính lại một bản ghi từ đầu; cùng phiên bản mô hình thì trạng thái cuối trùng với lần chạy gốc */
export function replay(model: DynamicModel, recording: Recording): Simulation {
  if (model.id !== recording.model.id || model.version !== recording.model.version) {
    throw new Error(`Bản ghi cần ${recording.model.id}@${recording.model.version}, đang có ${model.id}@${model.version}`);
  }
  const sim = new Simulation(model, {
    parameters: recording.initial,
    timeStep: recording.timeStep,
    seed: recording.seed,
  });
  let next = 0;
  const applyDue = () => {
    for (; recording.changes[next]?.step === sim.step; next++) {
      const change = recording.changes[next]!;
      if ('act' in change) sim.act(change.act, change.values);
      else sim.setParameters(change.set);
    }
  };
  sim.start();
  while (sim.step < recording.steps && sim.status === 'running') {
    applyDue();
    sim.runSteps(1);
  }
  if (sim.status === 'running') {
    applyDue();
    sim.pause();
  }
  return sim;
}
