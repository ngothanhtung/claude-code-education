import type { Component, Numbers } from '@simbook/sim-core';
import { fmtG } from '@/lib/format';

const SUB = '₀₁₂₃₄₅₆₇₈₉';
/** R1 → R₁ */
export const nameOf = (id: string) => id.replace(/\d/g, (d) => SUB[Number(d)]);

/** Chữ cạnh linh kiện: số đo của đồng hồ, giá trị của nguồn, điện trở và đèn */
export function valueOf({ type, parameters: p }: Component, outputs?: Numbers): string {
  switch (type) {
    case 'battery': return `${fmtG(p.U)} V`;
    case 'resistor': return `${fmtG(p.R)} Ω`;
    case 'lamp': return `${fmtG(p.Un)} V – ${fmtG(p.Pn)} W`;
    case 'ammeter': return outputs ? `${fmtG(outputs.I)} A` : '– A';
    case 'voltmeter': return outputs ? `${fmtG(outputs.U)} V` : '– V';
    default: return p.closed >= 0.5 ? 'đóng' : 'mở';
  }
}

const leads = (inner: number) => <path d={`M-40 0H${-inner}M${inner} 0H40`} />;

/** Kí hiệu mạch điện theo SGK, vẽ quanh gốc tọa độ. Độ sáng của đèn lấy từ công suất mà mô hình tính. */
export function CircuitSymbol({ component: { type, parameters }, outputs }: { component: Component; outputs?: Numbers }) {
  switch (type) {
    case 'battery':
      return <>{leads(5)}<path d="M-5 -18V18" /><path d="M5 -9V9" strokeWidth={6} /></>;
    case 'switch': {
      const closed = parameters.closed >= 0.5;
      return (
        <>
          {leads(18)}
          <path d={closed ? 'M-18 0H18' : 'M-18 0L14 -18'} />
          <circle className="solid" cx={-18} r={3.5} /><circle className="solid" cx={18} r={3.5} />
        </>
      );
    }
    case 'resistor':
      return <>{leads(24)}<rect className="face" x={-24} y={-10} width={48} height={20} /></>;
    case 'lamp': {
      const glow = Math.min(1, (outputs?.P ?? 0) / parameters.Pn);
      return (
        <>
          <circle className="glow" r={34} opacity={glow * 0.55} />
          {leads(17)}
          <circle className="face" r={17} />
          <circle className="glow" r={17} opacity={glow} />
          <path d="M-12 -12L12 12M-12 12L12 -12" />
        </>
      );
    }
    default:
      return (
        <>
          {leads(17)}
          <circle className="face" r={17} />
          <text className="meter" y={6}>{type === 'ammeter' ? 'A' : 'V'}</text>
        </>
      );
  }
}
