import katex from 'katex';
import { Fragment } from 'react';
import { fracify } from '@/lib/tex-frac';

/**
 * Macro dùng chung:
 *  \blank – ô trống "?" (dùng class .blank)
 *  \chiaTH – dấu chia ":" của chương trình tiểu học (bài lớp 5)
 *  \chia   – phép chia cấp 2: fracify() đổi `a \times b \chia c` thành \frac{a \times b}{c};
 *            chỗ nào không tách được tử/mẫu thì vẫn hiện ":"
 */
const MACROS = {
  '\\blank': '\\htmlClass{blank}{?}',
  '\\chiaTH': '\\mathbin{:}',
  '\\chia': '\\mathbin{:}',
};

const cache = new Map<string, string>();

function render(src: string, display: boolean) {
  const key = (display ? 'D' : 'I') + src;
  let html = cache.get(key);
  if (html === undefined) {
    html = katex.renderToString(fracify(src), {
      displayMode: display,
      throwOnError: false,
      strict: false,
      output: 'html',
      macros: { ...MACROS },
      trust: (ctx) => ctx.command === '\\htmlClass',
    });
    cache.set(key, html);
  }
  return html;
}

/** Công thức LaTeX (mặc định nằm trong dòng) */
export function Tex({ src, display = false }: { src: string; display?: boolean }) {
  return <span className="tex" dangerouslySetInnerHTML={{ __html: render(src, display) }} />;
}

/** Công thức (sau khi đổi \chia của cấp 2) có gạch phân số không */
export const hasFrac = (src: string) => fracify(src).includes('\\frac');

/** Chữ có lẫn công thức: "Tổng vận tốc là $v_1 + v_2$".
 *  bigFrac: phân số cỡ đầy đủ (\displaystyle) – dùng trong vở, nơi dòng có phân số cao 2 ô */
export function Rich({ text, bigFrac = false }: { text: string; bigFrac?: boolean }) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('$') && part.endsWith('$') && part.length > 1 ? (
          <Tex key={i} src={bigFrac && hasFrac(part.slice(1, -1)) ? `\\displaystyle ${part.slice(1, -1)}` : part.slice(1, -1)} />
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
