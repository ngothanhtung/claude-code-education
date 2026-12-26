import type { KeyboardEvent } from 'react';
import { CAPACITY, tint, type Titration } from './useTitration';

/** Hình phẳng của bộ chuẩn độ, cho máy không có WebGL */
export default function TitrationBoard({ titration: t }: { titration: Titration }) {
  const { V, pink, drops } = t.outputs;
  const level = 40 + (V / CAPACITY) * 200;
  const surface = 425 - ((10 + V) / 60) * 75;
  const half = (y: number) => 16 + ((y - 330) / 100) * 64;
  const press = (action: () => void) => ({
    role: 'button', tabIndex: 0, onClick: action,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      action();
    },
  });
  return (
    <div className="bench-scroll">
      <svg className="bench titration" viewBox="0 0 800 500" role="group" aria-label="Bộ dụng cụ chuẩn độ">
        <path className="stand" d="M300 450V30M260 450H480M300 90H392M300 200H392" />
        <rect className="glass" x="392" y="30" width="16" height="220" />
        <rect className="naoh" x="393" y={level} width="14" height={250 - level} />
        {Array.from({ length: 11 }, (_, i) => <path key={i} className="tick" d={`M408 ${40 + i * 20}h${i % 2 ? 6 : 12}`} />)}
        <text x="428" y="46">NaOH 0,1 mol/L</text>
        <path className="glass" d="M396 270L398 300H402L404 270" />
        <g className="lab-press" aria-label={t.open ? 'Đóng khóa burette' : 'Mở khóa burette'} {...press(t.toggle)}>
          <circle cx="400" cy="260" r="26" className="press-hit" />
          <circle cx="400" cy="260" r="10" className="tap" />
          <path className="tap-handle" d={t.open ? 'M400 244V276' : 'M384 260H416'} />
        </g>
        {t.open && <path className="stream" d={`M400 300V${surface}`} strokeDasharray={t.flow < 0.5 ? '3 14' : undefined} />}
        <path d={`M${400 - half(surface)} ${surface}H${400 + half(surface)}L480 430H320Z`}
          fill={`color-mix(in srgb, #E0348B ${Math.round(tint(pink) * 100)}%, #DCEAF5)`} />
        <path className="glass flask" d="M384 310V330L320 430H480L416 330V310" />
        <g className="lab-press" aria-label="Nhỏ phenolphthalein" {...press(t.addIndicator)}>
          <rect x="560" y="340" width="120" height="112" className="press-hit" />
          <rect x="590" y="370" width="60" height="80" rx="8" className="bottle" />
          <rect x="606" y="350" width="28" height="22" rx="4" className="cap" />
          <text x="620" y="476" textAnchor="middle">Phenolphthalein{drops > 0 ? ' (đã nhỏ)' : ''}</text>
        </g>
      </svg>
    </div>
  );
}
