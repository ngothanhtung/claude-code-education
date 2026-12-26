/** Số mũ của [độ dài, khối lượng, thời gian, cường độ dòng điện, nhiệt độ, lượng chất] */
type Dimension = readonly [number, number, number, number, number, number];
/** giá trị SI = giá trị × factor + offset */
interface Unit {
  readonly dimension: Dimension;
  readonly factor: number;
  readonly offset: number;
}

const unit = (dimension: Dimension, factor = 1, offset = 0): Unit => ({ dimension, factor, offset });

const NONE: Dimension = [0, 0, 0, 0, 0, 0];
const LENGTH: Dimension = [1, 0, 0, 0, 0, 0];
const AREA: Dimension = [2, 0, 0, 0, 0, 0];
const VOLUME: Dimension = [3, 0, 0, 0, 0, 0];
const MASS: Dimension = [0, 1, 0, 0, 0, 0];
const TIME: Dimension = [0, 0, 1, 0, 0, 0];
const SPEED: Dimension = [1, 0, -1, 0, 0, 0];
const ENERGY: Dimension = [2, 1, -2, 0, 0, 0];
const POWER: Dimension = [2, 1, -3, 0, 0, 0];
const TEMPERATURE: Dimension = [0, 0, 0, 0, 1, 0];

const UNITS = {
  '': unit(NONE),
  '%': unit(NONE, 0.01),
  rad: unit(NONE),
  '°': unit(NONE, Math.PI / 180),
  mm: unit(LENGTH, 1e-3),
  cm: unit(LENGTH, 1e-2),
  m: unit(LENGTH),
  km: unit(LENGTH, 1e3),
  'mm²': unit(AREA, 1e-6),
  'cm²': unit(AREA, 1e-4),
  'm²': unit(AREA),
  'cm³': unit(VOLUME, 1e-6),
  mL: unit(VOLUME, 1e-6),
  L: unit(VOLUME, 1e-3),
  'm³': unit(VOLUME),
  'mL/s': unit([3, 0, -1, 0, 0, 0], 1e-6),
  g: unit(MASS, 1e-3),
  kg: unit(MASS),
  tấn: unit(MASS, 1e3),
  s: unit(TIME),
  phút: unit(TIME, 60),
  giờ: unit(TIME, 3600),
  Hz: unit([0, 0, -1, 0, 0, 0]),
  '1/s': unit([0, 0, -1, 0, 0, 0]),
  'rad/s': unit([0, 0, -1, 0, 0, 0]),
  'm/s': unit(SPEED),
  'km/giờ': unit(SPEED, 1 / 3.6),
  'm/s²': unit([1, 0, -2, 0, 0, 0]),
  'kg/m': unit([-1, 1, 0, 0, 0, 0]),
  N: unit([1, 1, -2, 0, 0, 0]),
  Pa: unit([-1, 1, -2, 0, 0, 0]),
  J: unit(ENERGY),
  kJ: unit(ENERGY, 1e3),
  kWh: unit(ENERGY, 3.6e6),
  W: unit(POWER),
  kW: unit(POWER, 1e3),
  A: unit([0, 0, 0, 1, 0, 0]),
  mA: unit([0, 0, 0, 1, 0, 0], 1e-3),
  V: unit([2, 1, -3, -1, 0, 0]),
  'Ω': unit([2, 1, -3, -2, 0, 0]),
  K: unit(TEMPERATURE),
  '°C': unit(TEMPERATURE, 1, 273.15),
  mol: unit([0, 0, 0, 0, 0, 1]),
  'mol/L': unit([-3, 0, 0, 0, 0, 1], 1e3),
} satisfies Record<string, Unit>;

export type UnitSymbol = keyof typeof UNITS;
export const isUnit = (symbol: string): symbol is UnitSymbol => Object.hasOwn(UNITS, symbol);

const find = (symbol: string): Unit => {
  if (!isUnit(symbol)) throw new RangeError(`Không có đơn vị "${symbol}"`);
  return UNITS[symbol];
};

export function areCompatible(a: string, b: string): boolean {
  const other = find(b).dimension;
  return find(a).dimension.every((exponent, i) => exponent === other[i]);
}

/** Đổi đơn vị; báo lỗi khi khác thứ nguyên. Nhiệt độ được hiểu là nhiệt độ, không phải độ chênh. */
export function convert(value: number, from: string, to: string): number {
  if (!areCompatible(from, to)) throw new RangeError(`Không đổi được "${from}" sang "${to}"`);
  if (from === to) return value;
  const a = find(from);
  const b = find(to);
  return (value * a.factor + a.offset - b.offset) / b.factor;
}
