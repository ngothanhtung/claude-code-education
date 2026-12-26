export type Derivative = (y: readonly number[]) => number[];

/** Runge–Kutta bậc 4 cho hệ y' = f(y); sai số toàn cục tỉ lệ với dt⁴ */
export function rk4(f: Derivative, y: readonly number[], dt: number): number[] {
  const at = (k: readonly number[], h: number) => y.map((v, i) => v + h * k[i]!);
  const k1 = f(y);
  const k2 = f(at(k1, dt / 2));
  const k3 = f(at(k2, dt / 2));
  const k4 = f(at(k3, dt));
  return y.map((v, i) => v + (dt / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!));
}
