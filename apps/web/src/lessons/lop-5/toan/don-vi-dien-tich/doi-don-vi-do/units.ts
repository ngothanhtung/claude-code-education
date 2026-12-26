/**
 * Bảng đơn vị đo và phép dời dấu phẩy, tính trên chuỗi chữ số (không dùng số thực
 * để tránh sai số kiểu 0,1 + 0,2).
 */

export type Kind = 'dai' | 'khoiluong' | 'dientich' | 'thetich';

export interface KindInfo {
  label: string;
  /** tên đại lượng dùng trong câu, ví dụ "diện tích" */
  name: string;
  /** đơn vị từ lớn đến bé */
  units: readonly string[];
  /**
   * Số chữ số (số ô) của mỗi đơn vị trong bảng. Trừ cột đầu, đó là số mũ của 10 giữa đơn vị đứng trước và đơn vị này:
   * 1 km = 1 000 m → cột m có 3 ô; 1 ha = 10 000 m² → cột m² có 4 ô.
   */
  digits: readonly number[];
  /** quan hệ giữa các đơn vị, in ở mục "Cần nhớ" (công thức) */
  relations: string;
  /** đề mặc định khi chọn đại lượng này */
  preset: { value: string; from: number; to: number };
}

export const KINDS: Record<Kind, KindInfo> = {
  dai: {
    label: 'Độ dài',
    name: 'độ dài',
    units: ['km', 'm', 'dm', 'cm', 'mm'],
    digits: [2, 3, 1, 1, 1],
    relations: '$1\\,\\text{km} = 1\\,000\\,\\text{m}$; $1\\,\\text{m} = 10\\,\\text{dm} = 100\\,\\text{cm} = 1\\,000\\,\\text{mm}$',
    preset: { value: '2.5', from: 0, to: 1 },
  },
  khoiluong: {
    label: 'Khối lượng',
    name: 'khối lượng',
    units: ['tấn', 'tạ', 'yến', 'kg', 'g'],
    digits: [2, 1, 1, 1, 3],
    relations: '$1\\,\\text{tấn} = 10\\,\\text{tạ} = 100\\,\\text{yến} = 1\\,000\\,\\text{kg}$; $1\\,\\text{kg} = 1\\,000\\,\\text{g}$',
    preset: { value: '3.2', from: 0, to: 3 },
  },
  dientich: {
    label: 'Diện tích',
    name: 'diện tích',
    units: ['km²', 'ha', 'm²', 'dm²', 'cm²', 'mm²'],
    digits: [2, 2, 4, 2, 2, 2],
    relations: '$1\\,\\text{km}^2 = 100\\,\\text{ha}$; $1\\,\\text{ha} = 10\\,000\\,\\text{m}^2$; $1\\,\\text{m}^2 = 100\\,\\text{dm}^2$',
    preset: { value: '3.5', from: 1, to: 2 },
  },
  thetich: {
    label: 'Thể tích',
    name: 'thể tích',
    units: ['m³', 'dm³', 'cm³'],
    digits: [3, 3, 3],
    relations: '$1\\,\\text{m}^3 = 1\\,000\\,\\text{dm}^3$; $1\\,\\text{dm}^3 = 1\\,000\\,\\text{cm}^3$',
    preset: { value: '1.25', from: 0, to: 1 },
  },
};

/** Ô đầu tiên bên phải đơn vị thứ u (vị trí dấu phẩy khi viết số đo theo đơn vị đó) */
export const edgeOf = (kind: KindInfo, u: number) => kind.digits.slice(0, u + 1).reduce((a, b) => a + b, 0);

/** Tách "3.5" thành phần nguyên và phần thập phân */
export function splitDecimal(value: string) {
  const [int, frac = ''] = value.split('.');
  return { int, frac };
}

/** Nhân với 10^shift (shift âm là chia), trả về chuỗi chuẩn có dấu chấm */
export function shiftDecimal(value: string, shift: number): string {
  const { int, frac } = splitDecimal(value);
  let digits = int + frac;
  let point = int.length + shift;
  if (point > digits.length) digits = digits + '0'.repeat(point - digits.length);
  if (point <= 0) {
    digits = '0'.repeat(1 - point) + digits;
    point = 1;
  }
  let i = digits.slice(0, point).replace(/^0+(?=\d)/, '');
  const f = digits.slice(point).replace(/0+$/, '');
  if (i === '') i = '0';
  return f ? `${i}.${f}` : i;
}

/** "35000.5" -> "35 000,5" (nhóm 3 chữ số khi phần nguyên từ 4 chữ số trở lên, như SGK Toán 5) */
export function viNumber(value: string): string {
  const { int, frac } = splitDecimal(value);
  const grouped = int.length >= 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') : int;
  return frac ? `${grouped},${frac}` : grouped;
}

/** 10^n viết kiểu SGK: 100, 1 000, 10 000… */
export const powerOf10 = (n: number) => viNumber('1' + '0'.repeat(n));

export interface Placement {
  /** tổng số ô chữ số của bảng */
  cells: number;
  /** ô chứa chữ số đầu tiên / cuối cùng của số ban đầu */
  first: number;
  last: number;
  /** chữ số theo thứ tự từ ô `first` */
  digits: string;
  /** vị trí dấu phẩy (ranh giới giữa ô b-1 và ô b) lúc đầu và lúc cuối */
  b0: number;
  b1: number;
  fits: boolean;
}

/** Viết số vào bảng: chữ số hàng đơn vị nằm ở ô cuối cùng của đơn vị `from` */
export function place(value: string, kind: KindInfo, from: number, to: number): Placement {
  const { int, frac } = splitDecimal(value);
  const cells = edgeOf(kind, kind.units.length - 1);
  const ones = edgeOf(kind, from) - 1;
  const first = ones - int.length + 1;
  const last = ones + frac.length;
  return {
    cells,
    first,
    last,
    digits: int + frac,
    b0: edgeOf(kind, from),
    b1: edgeOf(kind, to),
    fits: first >= 0 && last <= cells - 1,
  };
}
