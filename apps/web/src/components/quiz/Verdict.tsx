import type { CSSProperties, ReactNode } from 'react';

const PRAISE = ['Đúng rồi!', 'Chính xác!', 'Giỏi lắm!', 'Tuyệt vời!'];
/** Lời khen cố định theo từng câu, để xem lại không bị đổi chữ */
export const praise = (seed: string) => PRAISE[[...seed].reduce((s, c) => s + c.charCodeAt(0), 0) % PRAISE.length];

/** Giấy màu: hướng bay cố định, chỉ để trang trí */
const BITS = Array.from({ length: 18 }, (_, i) => {
  const a = ((i * 137.5) % 170) - 85;
  const r = 70 + ((i * 53) % 90);
  return {
    '--x': `${Math.round(Math.sin((a * Math.PI) / 180) * r * 1.7)}px`,
    '--y': `${Math.round(-Math.cos((a * Math.PI) / 180) * r)}px`,
    '--r': `${(i * 97) % 540}deg`,
    '--c': `var(${['--ink', '--car-a', '--car-b', '--warn-text'][i % 4]})`,
    '--d': `${(i % 5) * 25}ms`,
  } as CSSProperties;
});

/** Khung phản hồi sau khi chấm. `fresh` = vừa bấm Kiểm tra: dấu tích tự vẽ, câu đúng có giấy màu */
export default function Verdict({ kind, fresh, title, children }: {
  kind: 'ok' | 'half' | 'bad';
  fresh: boolean;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={`quiz-explain is-${kind}${fresh ? ' is-fresh' : ''}`} role="status">
      <span className="quiz-stamp" aria-hidden="true">
        <svg viewBox="0 0 48 48">
          <path pathLength={1} d={kind === 'ok' ? 'M12 25.5 L21 34.5 L37 14' : kind === 'half' ? 'M13 25 L35 25' : 'M15 15 L33 33 M33 15 L15 33'} />
        </svg>
        {kind === 'ok' && fresh && BITS.map((b, i) => <i key={i} style={b} />)}
      </span>
      <div>
        <p className="quiz-verdict">{title}</p>
        {children}
      </div>
    </div>
  );
}
