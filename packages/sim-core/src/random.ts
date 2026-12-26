/** Bộ sinh số giả ngẫu nhiên có hạt giống (mulberry32): cùng seed thì cùng dãy số trên mọi thiết bị */
export class Random {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** Số trong [0, 1) */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Phân phối chuẩn (Box–Muller), dùng cho sai số phép đo */
  normal(mean = 0, deviation = 1): number {
    const r = Math.sqrt(-2 * Math.log(1 - this.next()));
    return mean + deviation * r * Math.cos(2 * Math.PI * this.next());
  }

  save(): number {
    return this.state;
  }
}
