import { LifecycleError, ValidationError } from './errors.js';
import { EventBus } from './events.js';
import { defaultsOf, type Numbers, type NumberSpec, type QuantitySpec, type ValidationIssue, validateNumbers } from './model.js';

/** Một loại linh kiện: có đầu nối, thông số riêng và các đại lượng đo được trên nó */
export interface ComponentType {
  readonly id: string;
  /** Tiền tố đặt tên: 'R' cho R1, R2… */
  readonly symbol: string;
  readonly label: string;
  readonly terminals: readonly string[];
  readonly parameters: readonly NumberSpec[];
  readonly outputs: readonly QuantitySpec[];
}

export interface Component {
  readonly id: string;
  readonly type: string;
  readonly parameters: Numbers;
}

/** Nối hai đầu, mỗi đầu viết '<linh kiện>.<đầu nối>', ví dụ 'R1.a' */
export interface Connection {
  readonly id: string;
  readonly from: string;
  readonly to: string;
}

/** Thứ người học lắp nên. Không chứa vị trí trên màn hình vì vị trí không ảnh hưởng tới kết quả khoa học. */
export interface Assembly {
  readonly components: readonly Component[];
  readonly connections: readonly Connection[];
}

export interface AssemblyIssue {
  /** error: không tính được, không có số đo; warning: vẫn tính được nhưng cần lưu ý */
  readonly severity: 'error' | 'warning';
  readonly message: string;
  readonly components: readonly string[];
}

export interface AssemblyResult {
  readonly components: Readonly<Record<string, Numbers>>;
  readonly connections: Readonly<Record<string, Numbers>>;
  readonly issues: readonly AssemblyIssue[];
}

/** Quan hệ giữa các linh kiện mà quy trình thí nghiệm có thể đòi hỏi, ví dụ "nối tiếp" */
export interface AssemblyRelation {
  readonly id: string;
  readonly label: string;
  holds(assembly: Assembly, components: readonly string[]): boolean;
}

/** Mô hình cho hệ do người học tự lắp. solve() là hàm thuần và phải trả lời được với mọi cách lắp, kể cả lắp sai. */
export interface AssemblyModel {
  readonly kind: 'assembly';
  readonly id: string;
  readonly version: string;
  readonly title: string;
  readonly componentTypes: readonly ComponentType[];
  readonly connectionOutputs: readonly QuantitySpec[];
  readonly relations?: readonly AssemblyRelation[];
  solve(assembly: Assembly): AssemblyResult;
}

/** Mọi thay đổi trên bàn lắp ráp là một thao tác JSON; nơi gọi đặt id nên phát lại cho đúng kết quả cũ */
export type AssemblyAction =
  | { readonly type: 'add'; readonly component: { readonly id: string; readonly type: string; readonly parameters?: Numbers } }
  | { readonly type: 'remove'; readonly id: string }
  | { readonly type: 'connect'; readonly connection: Connection }
  | { readonly type: 'disconnect'; readonly id: string }
  | { readonly type: 'set'; readonly id: string; readonly set: Numbers };

export const EMPTY_ASSEMBLY: Assembly = { components: [], connections: [] };

const fail = (path: string, message: string): never => {
  throw new ValidationError('Thao tác', [{ path, message }]);
};

export const componentTypeOf = (model: AssemblyModel, type: string): ComponentType =>
  model.componentTypes.find((t) => t.id === type) ?? fail(type, 'không có loại linh kiện này');

const parametersOf = (type: ComponentType, id: string, parameters: Numbers): Numbers => {
  const issues: ValidationIssue[] = validateNumbers(type.parameters, parameters);
  if (issues.length > 0) throw new ValidationError(`Linh kiện ${id}`, issues);
  return parameters;
};

/** Áp dụng một thao tác, trả về bàn lắp ráp mới; thao tác không hợp lệ thì báo lỗi và không đổi gì */
export function applyAction(model: AssemblyModel, assembly: Assembly, action: AssemblyAction): Assembly {
  const { components, connections } = assembly;
  const findComponent = (id: string) => components.find((c) => c.id === id) ?? fail(id, 'không có linh kiện này');

  switch (action.type) {
    case 'add': {
      const { id, type: typeId, parameters } = action.component;
      if (!/^[\p{L}\d]+$/u.test(id)) fail(id, 'tên linh kiện chỉ gồm chữ và số');
      if (components.some((c) => c.id === id)) fail(id, 'đã có linh kiện này');
      const type = componentTypeOf(model, typeId);
      const component = { id, type: typeId, parameters: parametersOf(type, id, { ...defaultsOf(type), ...parameters }) };
      return { components: [...components, component], connections };
    }
    case 'remove': {
      findComponent(action.id);
      const attached = (end: string) => end.startsWith(`${action.id}.`);
      return {
        components: components.filter((c) => c.id !== action.id),
        connections: connections.filter((c) => !attached(c.from) && !attached(c.to)),
      };
    }
    case 'connect': {
      const { id, from, to } = action.connection;
      if (connections.some((c) => c.id === id)) fail(id, 'đã có dây nối này');
      for (const end of [from, to]) {
        const [component = '', terminal = '', ...rest] = end.split('.');
        const type = componentTypeOf(model, findComponent(component).type);
        if (rest.length > 0 || !type.terminals.includes(terminal)) fail(end, 'không có đầu nối này');
      }
      if (from === to) fail(id, 'hai đầu dây trùng nhau');
      if (connections.some((c) => (c.from === from && c.to === to) || (c.from === to && c.to === from))) {
        fail(id, 'hai đầu này đã được nối');
      }
      return { components, connections: [...connections, { id, from, to }] };
    }
    case 'disconnect': {
      if (!connections.some((c) => c.id === action.id)) fail(action.id, 'không có dây nối này');
      return { components, connections: connections.filter((c) => c.id !== action.id) };
    }
    case 'set': {
      const target = findComponent(action.id);
      const parameters = parametersOf(componentTypeOf(model, target.type), target.id, { ...target.parameters, ...action.set });
      return { components: components.map((c) => (c === target ? { ...c, parameters } : c)), connections };
    }
  }
}

/** Lắp từ đầu theo một danh sách thao tác: dùng để phát lại và để kiểm tra bản lắp sẵn */
export const assemble = (model: AssemblyModel, actions: readonly AssemblyAction[], from: Assembly = EMPTY_ASSEMBLY): Assembly =>
  actions.reduce((assembly, action) => applyAction(model, assembly, action), from);

export interface AssemblyRecording {
  readonly model: { readonly id: string; readonly version: string };
  readonly initial: Assembly;
  readonly actions: readonly AssemblyAction[];
}

export interface WorkbenchEvents {
  change: { assembly: Assembly };
}

/** Bàn lắp ráp: giữ trạng thái hiện tại, lịch sử hoàn tác và kết quả tính */
export class Workbench {
  readonly events = new EventBus<WorkbenchEvents>();
  private past: { action: AssemblyAction; before: Assembly }[] = [];
  private future: AssemblyAction[] = [];
  private current: Assembly;
  private solved: AssemblyResult | undefined;

  constructor(readonly model: AssemblyModel, private readonly initial: Assembly = EMPTY_ASSEMBLY) {
    this.current = initial;
  }

  get assembly(): Assembly {
    return this.current;
  }
  /** Tính một lần cho mỗi trạng thái */
  get result(): AssemblyResult {
    return (this.solved ??= this.model.solve(this.current));
  }
  /** Số bước hoàn tác đang có; không tăng khi thao tác được gộp vào bước trước */
  get steps(): number {
    return this.past.length;
  }
  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }

  /** `merge`: gộp với thao tác `set` liền trước trên cùng thông số, để một lần kéo thanh trượt chỉ là một bước hoàn tác */
  dispatch(action: AssemblyAction, { merge = false } = {}): void {
    const after = applyAction(this.model, this.current, action);
    const last = this.past.at(-1);
    const same =
      merge && last?.action.type === 'set' && action.type === 'set' && last.action.id === action.id &&
      Object.keys(last.action.set).join() === Object.keys(action.set).join();
    if (same) this.past[this.past.length - 1] = { action, before: last.before };
    else this.past.push({ action, before: this.current });
    this.future = [];
    this.replace(after);
  }

  undo(): void {
    const last = this.past.pop();
    if (!last) throw new LifecycleError('Không còn thao tác để hoàn tác');
    this.future.push(last.action);
    this.replace(last.before);
  }

  redo(): void {
    const action = this.future.pop();
    if (!action) throw new LifecycleError('Không còn thao tác để làm lại');
    this.past.push({ action, before: this.current });
    this.replace(applyAction(this.model, this.current, action));
  }

  /** Tên chưa dùng, kể cả trong lịch sử, theo tiền tố: R1, R2… */
  nextId(prefix: string): string {
    const used = new Set<string>();
    const collect = ({ components, connections }: Assembly) => [...components, ...connections].forEach((x) => used.add(x.id));
    collect(this.current);
    for (const { before } of this.past) collect(before);
    for (let n = 1; ; n++) if (!used.has(`${prefix}${n}`)) return `${prefix}${n}`;
  }

  /** Các thao tác còn hiệu lực (đã trừ phần hoàn tác); phát lại bằng assemble(model, actions, initial) */
  record(): AssemblyRecording {
    return {
      model: { id: this.model.id, version: this.model.version },
      initial: this.initial,
      actions: this.past.map((p) => p.action),
    };
  }

  private replace(assembly: Assembly): void {
    this.current = assembly;
    this.solved = undefined;
    this.events.emit('change', { assembly });
  }
}
