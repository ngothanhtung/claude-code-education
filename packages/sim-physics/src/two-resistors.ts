import type { DirectModel, ParameterSpec, QuantitySpec } from '@simbook/sim-core';

export type TwoResistorsParameters = { U: number; R1: number; R2: number };

const parameters: readonly ParameterSpec<keyof TwoResistorsParameters>[] = [
  { id: 'U', label: 'Hiệu điện thế', unit: 'V', min: 0, max: 24, step: 0.5, default: 12, role: 'live' },
  { id: 'R1', label: 'Điện trở R₁', unit: 'Ω', min: 1, max: 100, step: 1, default: 10, role: 'live' },
  { id: 'R2', label: 'Điện trở R₂', unit: 'Ω', min: 1, max: 100, step: 1, default: 20, role: 'live' },
];
const outputs: readonly QuantitySpec[] = [
  { id: 'R', label: 'Điện trở tương đương', unit: 'Ω' },
  { id: 'I', label: 'Cường độ mạch chính', unit: 'A' },
  { id: 'U1', label: 'Hiệu điện thế U₁', unit: 'V' },
  { id: 'U2', label: 'Hiệu điện thế U₂', unit: 'V' },
  { id: 'I1', label: 'Cường độ I₁', unit: 'A' },
  { id: 'I2', label: 'Cường độ I₂', unit: 'A' },
  { id: 'P', label: 'Công suất toàn mạch', unit: 'W' },
];

/** Phạm vi: nguồn, dây nối và ampe kế lý tưởng; điện trở không đổi theo nhiệt độ */
export const resistorsInSeries: DirectModel<TwoResistorsParameters> = {
  kind: 'direct', id: 'physics.resistors-series', version: '1.0.0', title: 'Hai điện trở nối tiếp', parameters, outputs,
  solve({ U, R1, R2 }) {
    const R = R1 + R2;
    const I = U / R;
    return { R, I, U1: I * R1, U2: I * R2, I1: I, I2: I, P: U * I };
  },
};

export const resistorsInParallel: DirectModel<TwoResistorsParameters> = {
  kind: 'direct', id: 'physics.resistors-parallel', version: '1.0.0', title: 'Hai điện trở song song', parameters, outputs,
  solve({ U, R1, R2 }) {
    const R = (R1 * R2) / (R1 + R2);
    const I = U / R;
    return { R, I, U1: U, U2: U, I1: U / R1, I2: U / R2, P: U * I };
  },
};
