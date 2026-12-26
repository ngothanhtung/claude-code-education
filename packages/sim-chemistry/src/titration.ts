import type { DynamicModel } from '@simbook/sim-core';

export type TitrationParameters = { Ca: number; Va: number; pKa: number; Cb: number; flow: number };
/** V: thể tích dung dịch base đã nhỏ (mL); drops: số giọt chất chỉ thị */
export type TitrationState = { V: number; drops: number };

/** Dung tích burette và một giọt từ burette, mL */
const BURETTE = 50;
const DROP = 0.05;
const KW = 1e-14;
/** Phenolphthalein coi như một acid yếu; dạng base có màu hồng */
const INDICATOR_PKA = 9.4;

const pour = (s: TitrationState, volume: number): TitrationState => ({ ...s, V: Math.min(BURETTE, s.V + volume) });

/**
 * pH từ phương trình trung hòa điện tích [Na⁺] + [H⁺] = [OH⁻] + [A⁻], đúng cho cả acid mạnh và yếu, trước, tại và sau
 * điểm tương đương. Vế trái trừ vế phải tăng đều theo [H⁺] nên chia đôi khoảng luôn tìm được nghiệm duy nhất.
 */
function solvePH(V: number, { Ca, Va, pKa, Cb }: TitrationParameters): number {
  const total = Va + V;
  const sodium = (Cb * V) / total;
  const acid = (Ca * Va) / total;
  const Ka = 10 ** -pKa;
  let low = -1;
  let high = 15;
  for (let i = 0; i < 60; i++) {
    const pH = (low + high) / 2;
    const h = 10 ** -pH;
    if (sodium + h - KW / h - (acid * Ka) / (Ka + h) > 0) low = pH;
    else high = pH;
  }
  return (low + high) / 2;
}

/**
 * Chuẩn độ một acid đơn chức bằng dung dịch NaOH từ burette, chỉ thị phenolphthalein.
 * Phạm vi: dung dịch loãng ở 25 °C, coi hoạt độ bằng nồng độ, khuấy đều tức thì, thể tích cộng được, bỏ qua thể tích
 * và tính acid của chất chỉ thị, bỏ qua CO₂ trong không khí.
 */
export const titration: DynamicModel<TitrationParameters, TitrationState> = {
  kind: 'dynamic',
  id: 'chemistry.titration',
  version: '1.0.0',
  title: 'Chuẩn độ acid bằng NaOH',
  timeStep: 1 / 120,
  parameters: [
    { id: 'Ca', label: 'Nồng độ acid', unit: 'mol/L', min: 0.001, max: 1, step: 0.001, default: 0.1, role: 'initial' },
    { id: 'Va', label: 'Thể tích mẫu acid', unit: 'mL', min: 5, max: 50, step: 1, default: 10, role: 'initial' },
    { id: 'pKa', label: 'pKa của acid (−7: acid mạnh)', unit: '', min: -7, max: 10, step: 0.01, default: 4.76, role: 'initial' },
    { id: 'Cb', label: 'Nồng độ NaOH', unit: 'mol/L', min: 0.01, max: 1, step: 0.01, default: 0.1, role: 'initial' },
    { id: 'flow', label: 'Tốc độ chảy của burette', unit: 'mL/s', min: 0, max: 2, step: 0.1, default: 0, role: 'live' },
  ],
  outputs: [
    { id: 'V', label: 'Thể tích NaOH đã dùng', unit: 'mL' },
    { id: 'pH', label: 'pH', unit: '' },
    { id: 'pink', label: 'Phần chất chỉ thị có màu hồng', unit: '%' },
    { id: 'drops', label: 'Số giọt phenolphthalein', unit: '' },
  ],
  actions: [
    { id: 'drop', label: 'Thêm một giọt NaOH', parameters: [], apply: (s) => pour(s, DROP) },
    {
      id: 'indicator',
      label: 'Nhỏ phenolphthalein',
      parameters: [{ id: 'drops', label: 'Số giọt', unit: '', min: 1, max: 5, step: 1, default: 2 }],
      apply: (s, _, { drops }) => ({ ...s, drops: s.drops + drops! }),
    },
  ],
  initialize: () => ({ V: 0, drops: 0 }),
  step: (s, { flow }, dt) => (flow > 0 ? pour(s, flow * dt) : s),
  observe(s, p) {
    const pH = solvePH(s.V, p);
    return { V: s.V, pH, pink: s.drops > 0 ? 100 / (1 + 10 ** (INDICATOR_PKA - pH)) : 0, drops: s.drops };
  },
};
