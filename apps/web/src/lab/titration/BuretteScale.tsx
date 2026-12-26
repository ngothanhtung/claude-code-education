import { CAPACITY } from './useTitration';

/** 1 mL cao 100 đơn vị; khung nhìn dài 2 mL quanh mặt thoáng */
const ML = 100;

/** Hình phóng to vạch chia quanh mặt thoáng, để học sinh tự đọc thể tích. Không ghi sẵn số đo. */
export default function BuretteScale({ V }: { V: number }) {
  const first = Math.max(0, Math.ceil((V - 1) * 10));
  const last = Math.min(CAPACITY * 10, Math.floor((V + 1) * 10));
  const y = (value: number) => 100 + (value - V) * ML;
  return (
    <figure className="burette-scale">
      <svg viewBox="0 0 120 200" role="img" aria-label="Vạch chia burette quanh mặt thoáng">
        <rect x="18" y="0" width="60" height="200" className="tube" />
        <path className="fluid" d="M18 95Q48 105 78 95V200H18Z" />
        {Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i).map((n) => {
          const whole = n % 10 === 0;
          return (
            <g key={n}>
              <path className="mark" d={`M78 ${y(n / 10)}h${whole ? -34 : n % 5 === 0 ? -24 : -15}`} strokeWidth={whole ? 2.4 : 1.4} />
              {whole && <text x="84" y={y(n / 10) + 6}>{n / 10}</text>}
            </g>
          );
        })}
        <path className="eye" d="M4 100h12m-5 -4l5 4l-5 4" />
      </svg>
      <figcaption>Phóng to mặt thoáng (mL)</figcaption>
    </figure>
  );
}
