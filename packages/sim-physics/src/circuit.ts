import type { Assembly, AssemblyIssue, AssemblyModel, AssemblyResult, Component, NumberSpec, QuantitySpec } from '@simbook/sim-core';

/** Điện trở của dây nối, khóa đóng, ampe kế: đủ nhỏ để coi là 0, khác 0 để chia được dòng khi chúng mắc song song */
const CONTACT = 1e-9;
/** Vượt mức này chỉ có thể là nguồn lý tưởng nối song song khác hiệu điện thế */
const ABSURD_CURRENT = 1e4;

const number = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): NumberSpec => ({
  id, label, unit, min, max, step, default: value,
});
const U: QuantitySpec = { id: 'U', label: 'Hiệu điện thế', unit: 'V' };
const I: QuantitySpec = { id: 'I', label: 'Cường độ dòng điện', unit: 'A' };
const P: QuantitySpec = { id: 'P', label: 'Công suất', unit: 'W' };

const lampResistance = ({ Un, Pn }: Component['parameters']) => Un! ** 2 / Pn!;

/** Cách một linh kiện tham gia vào phương trình: nhánh có điện trở r và suất điện động e; null là hở mạch */
function branchOf({ type, parameters: p }: Component): { r: number; e: number; contact: boolean } | null {
  switch (type) {
    case 'battery': return { r: p.r!, e: p.U!, contact: false };
    case 'resistor': return { r: p.R!, e: 0, contact: false };
    case 'lamp': return { r: lampResistance(p), e: 0, contact: false };
    case 'switch': return p.closed! >= 0.5 ? { r: CONTACT, e: 0, contact: true } : null;
    case 'ammeter': return { r: CONTACT, e: 0, contact: true };
    default: return null;
  }
}

/** Khử Gauss chọn trụ; trả null nếu hệ suy biến */
function solveLinear(a: number[][], b: number[]): number[] | null {
  const n = b.length;
  for (let k = 0; k < n; k++) {
    let pivot = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(a[i]![k]!) > Math.abs(a[pivot]![k]!)) pivot = i;
    if (Math.abs(a[pivot]![k]!) < 1e-14) return null;
    [a[k], a[pivot]] = [a[pivot]!, a[k]!];
    [b[k], b[pivot]] = [b[pivot]!, b[k]!];
    for (let i = k + 1; i < n; i++) {
      const f = a[i]![k]! / a[k]![k]!;
      if (f === 0) continue;
      for (let j = k; j < n; j++) a[i]![j]! -= f * a[k]![j]!;
      b[i]! -= f * b[k]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i]!;
    for (let j = i + 1; j < n; j++) s -= a[i]![j]! * x[j]!;
    x[i] = s / a[i]![i]!;
  }
  return x;
}

/** Gộp các phần tử nối với nhau thành nhóm */
class Groups {
  private readonly parent: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
  }
  find(i: number): number {
    while (this.parent[i] !== i) i = this.parent[i]!;
    return i;
  }
  join(a: number, b: number): void {
    this.parent[this.find(a)] = this.find(b);
  }
}

interface Branch {
  readonly id: string;
  readonly a: number;
  readonly b: number;
  readonly r: number;
  readonly e: number;
}

/** Làm sạch nhiễu số cỡ 1e-10 để mạch hở hiện đúng 0 */
const clean = (x: number) => (Math.abs(x) < 1e-9 ? 0 : x);

function solve({ components, connections }: Assembly): AssemblyResult {
  const nodes = new Map<string, number>();
  for (const c of components) for (const t of terminalsOf(c.type)) nodes.set(`${c.id}.${t}`, nodes.size);
  const n = nodes.size;
  const ends = (c: Component) => terminalsOf(c.type).map((t) => nodes.get(`${c.id}.${t}`)!) as [number, number];

  const branches: Branch[] = [];
  const contacts = new Groups(n);
  const islands = new Groups(n);
  for (const { id, from, to } of connections) {
    const a = nodes.get(from)!;
    const b = nodes.get(to)!;
    branches.push({ id, a, b, r: CONTACT, e: 0 });
    contacts.join(a, b);
    islands.join(a, b);
  }
  for (const c of components) {
    const branch = branchOf(c);
    if (!branch) continue;
    const [a, b] = ends(c);
    branches.push({ id: c.id, a, b, r: branch.r, e: branch.e });
    if (branch.contact) contacts.join(a, b);
    islands.join(a, b);
  }

  const failed = (message: string, ids: string[]): AssemblyResult => ({
    components: {}, connections: {}, issues: [{ severity: 'error', message, components: ids }],
  });
  const shorted = components.filter((c) => c.type === 'battery' && contacts.find(ends(c)[0]) === contacts.find(ends(c)[1]));
  if (shorted.length > 0) {
    return failed('Đoản mạch: hai cực của nguồn điện nối thẳng với nhau, không qua điện trở hay bóng đèn.', shorted.map((c) => c.id));
  }

  // Ẩn: điện thế mỗi nút, rồi dòng điện mỗi nhánh (chiều a → b bên trong nhánh)
  const size = n + branches.length;
  const m = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const rhs = new Array<number>(size).fill(0);
  branches.forEach(({ a, b, r, e }, k) => {
    const row = n + k;
    m[a]![row]! += 1; // Kirchhoff 1: tổng dòng rời nút bằng 0
    m[b]![row]! -= 1;
    m[row]![a] = 1; // Va − Vb = r·I + e, với e hướng về cực a
    m[row]![b] = -1;
    m[row]![row] = -r;
    rhs[row] = e;
  });
  // Mỗi phần mạch rời nhau cần một nút gốc điện thế
  for (let i = 0; i < n; i++) {
    if (islands.find(i) !== i) continue;
    m[i]!.fill(0);
    m[i]![i] = 1;
    rhs[i] = 0;
  }
  const x = size === 0 ? [] : solveLinear(m, rhs);
  const batteries = components.filter((c) => c.type === 'battery').map((c) => c.id);
  const parallel = 'Các nguồn điện nối song song có hiệu điện thế khác nhau: dòng điện giữa chúng quá lớn.';
  if (!x) return failed(parallel, batteries);
  const currents = new Map(branches.map(({ id }, k) => [id, clean(x[n + k]!)]));
  if ([...currents.values()].some((i) => Math.abs(i) > ABSURD_CURRENT)) return failed(parallel, batteries);

  const issues: AssemblyIssue[] = [];
  const readings: Record<string, Record<string, number>> = {};
  for (const c of components) {
    const [a, b] = ends(c);
    // Vôn kế nối vào hai phần mạch rời nhau không có số đo xác định, kim đứng ở 0
    const voltage = islands.find(a) === islands.find(b) ? clean(x[a]! - x[b]!) : 0;
    const inside = currents.get(c.id) ?? 0;
    switch (c.type) {
      case 'battery': readings[c.id] = { U: voltage, I: clean(-inside), P: clean(-voltage * inside) }; break;
      case 'voltmeter': readings[c.id] = { U: voltage }; break;
      case 'ammeter':
      case 'switch': readings[c.id] = { I: inside }; break;
      default: readings[c.id] = { U: voltage, I: inside, P: voltage * inside };
    }
    if (c.type === 'lamp' && readings[c.id]!.P! > c.parameters.Pn! * 1.2) {
      issues.push({ severity: 'warning', message: `Đèn ${c.id} chạy quá công suất định mức, có thể cháy.`, components: [c.id] });
    }
  }
  return {
    components: readings,
    connections: Object.fromEntries(connections.map(({ id }) => [id, { I: currents.get(id)! }])),
    issues,
  };
}

/**
 * Sơ đồ rút gọn để xét cách mắc: dây nối và khóa gộp hai đầu làm một, vôn kế coi như hở.
 * Khóa luôn coi như đóng, nên xét được cách mắc cả khi học sinh chưa đóng khóa.
 * Linh kiện trong `keep` được giữ thành nhánh riêng, để hỏi được "ampe kế nối tiếp với R1".
 */
function reduced({ components, connections }: Assembly, keep: readonly string[]) {
  const index = new Map(components.flatMap((c) => terminalsOf(c.type).map((t) => `${c.id}.${t}`)).map((end, i) => [end, i]));
  const nodes = new Groups(index.size);
  for (const { from, to } of connections) nodes.join(index.get(from)!, index.get(to)!);
  const endsOf = (c: Component) => terminalsOf(c.type).map((t) => index.get(`${c.id}.${t}`)!) as [number, number];
  const isContact = (c: Component) => (c.type === 'switch' || c.type === 'ammeter') && !keep.includes(c.id);
  for (const c of components) if (isContact(c)) nodes.join(...endsOf(c));
  const edges = components
    .filter((c) => !isContact(c) && (c.type !== 'voltmeter' || keep.includes(c.id)))
    .map((c) => ({ id: c.id, type: c.type, ends: endsOf(c).map((n) => nodes.find(n)) as [number, number] }));
  return { size: index.size, edges };
}

/** Hai đầu của nhánh `id` có còn thông nhau khi bỏ các nhánh `without` không */
function closes({ size, edges }: ReturnType<typeof reduced>, id: string, without: readonly string[]): boolean {
  const rest = new Groups(size);
  for (const e of edges) if (!without.includes(e.id)) rest.join(...e.ends);
  const [a, b] = edges.find((e) => e.id === id)!.ends;
  return a !== b && rest.find(a) === rest.find(b);
}

/** Nối tiếp: mỗi linh kiện nằm trên một mạch kín, và bỏ một cái thì mạch qua mọi cái còn lại đều hở */
function inSeries(assembly: Assembly, ids: readonly string[]): boolean {
  const graph = reduced(assembly, ids);
  // Vôn kế gần như không cho dòng điện qua nên không thể coi là mắc nối tiếp với phần còn lại
  if (graph.edges.some((e) => e.type === 'voltmeter')) return false;
  return ids.every((id) => closes(graph, id, [id]) && ids.every((other) => other === id || !closes(graph, id, [id, other])));
}

/** Song song: các linh kiện có chung cả hai điểm nối, và hai điểm đó khác nhau */
function inParallel(assembly: Assembly, ids: readonly string[]): boolean {
  const { edges } = reduced(assembly, ids);
  const pairs = ids.map((id) => [...edges.find((e) => e.id === id)!.ends].sort((x, y) => x - y));
  return pairs.every(([a, b]) => a !== b && a === pairs[0]![0] && b === pairs[0]![1]);
}

/**
 * Mạch điện một chiều do người học tự nối, giải bằng hai định luật Kirchhoff cho mọi cách mắc.
 * Dòng điện dương là đi từ đầu nối thứ nhất sang đầu thứ hai bên trong linh kiện; với nguồn là dòng đi ra từ cực dương.
 * Phạm vi: trạng thái ổn định; vôn kế có điện trở vô cùng lớn, ampe kế và dây nối coi như bằng 0; điện trở bóng đèn
 * không đổi và lấy theo giá trị định mức (đèn thật có điện trở nhỏ hơn khi còn nguội).
 */
export const circuit: AssemblyModel = {
  kind: 'assembly',
  id: 'physics.circuit',
  version: '1.0.0',
  title: 'Mạch điện một chiều',
  componentTypes: [
    {
      id: 'battery', symbol: 'N', label: 'Nguồn điện', terminals: ['plus', 'minus'], outputs: [U, I, P],
      parameters: [number('U', 'Hiệu điện thế nguồn', 'V', 1, 24, 0.5, 12), number('r', 'Điện trở trong', 'Ω', 0, 5, 0.1, 0)],
    },
    { id: 'switch', symbol: 'K', label: 'Khóa', terminals: ['a', 'b'], outputs: [I], parameters: [number('closed', 'Đóng', '', 0, 1, 1, 0)] },
    { id: 'resistor', symbol: 'R', label: 'Điện trở', terminals: ['a', 'b'], outputs: [U, I, P], parameters: [number('R', 'Điện trở', 'Ω', 1, 100, 1, 10)] },
    {
      id: 'lamp', symbol: 'Đ', label: 'Bóng đèn', terminals: ['a', 'b'], outputs: [U, I, P],
      parameters: [number('Un', 'Hiệu điện thế định mức', 'V', 1, 24, 0.5, 6), number('Pn', 'Công suất định mức', 'W', 0.5, 50, 0.5, 3)],
    },
    { id: 'ammeter', symbol: 'A', label: 'Ampe kế', terminals: ['plus', 'minus'], outputs: [I], parameters: [] },
    { id: 'voltmeter', symbol: 'V', label: 'Vôn kế', terminals: ['plus', 'minus'], outputs: [U], parameters: [] },
  ],
  connectionOutputs: [I],
  relations: [
    { id: 'series', label: 'Mắc nối tiếp', holds: inSeries },
    { id: 'parallel', label: 'Mắc song song', holds: inParallel },
  ],
  solve,
};

function terminalsOf(type: string): readonly string[] {
  return circuit.componentTypes.find((t) => t.id === type)?.terminals ?? [];
}
