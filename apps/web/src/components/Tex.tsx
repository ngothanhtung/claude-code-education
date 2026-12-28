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

/**
 * KaTeX không có số đo cho chữ Việt như ờ, ả, ậ trong \text{} nên cảnh báo từng chữ, dù chữ vẫn hiện đúng
 * (globals.css vẽ phần chữ bằng Noto Serif). Chỉ bỏ cảnh báo của chữ Việt và ba kí hiệu Sinh học (♀, ♂, •); ký tự lạ khác vẫn được báo.
 */
const VIETNAMESE_METRICS = /^No character metrics for '[ăđĩũơưĂĐĨŨƠƯ\u1ea0-\u1ef9♀♂•]'/;

function withoutVietnameseWarnings<T>(run: () => T): T {
  const warn = console.warn;
  console.warn = (...args: unknown[]) => {
    if (!VIETNAMESE_METRICS.test(String(args[0]))) warn(...args);
  };
  try {
    return run();
  } finally {
    console.warn = warn;
  }
}

const cache = new Map<string, string>();

function render(src: string, display: boolean) {
  const key = (display ? 'D' : 'I') + src;
  let html = cache.get(key);
  if (html === undefined) {
    html = withoutVietnameseWarnings(() =>
      katex.renderToString(fracify(src), {
        displayMode: display,
        throwOnError: false,
        strict: false,
        output: 'html',
        macros: { ...MACROS },
        trust: (ctx) => ctx.command === '\\htmlClass',
      }),
    );
    cache.set(key, html);
  }
  return html;
}

/** Công thức LaTeX (mặc định nằm trong dòng) */
export function Tex({ src, display = false }: { src: string; display?: boolean }) {
  return <span className="tex" dangerouslySetInnerHTML={{ __html: render(src, display) }} />;
}

/** Công thức (sau khi đổi \chia của cấp 2) có gạch phân số hoặc dấu ngoặc hệ phương trình không (dòng cao 2 ô) */
export const hasFrac = (src: string) => /\\frac|\\begin\{cases\}/.test(fracify(src));

/** Nối tên quy tắc với nội dung: " = " trước phép tính bằng lời ("quãng đường : thời gian"), ": " trước công thức hoặc câu văn */
export const ruleSep = (text: string) => (!text.startsWith('$') && / [×:+−] /.test(text) ? ' = ' : ': ');

/** `**đậm**` và `<u>gạch chân</u>` trong phần chữ */
const styled = (s: string) =>
  s.split(/(<u>[^<]+<\/u>|\*\*[^*]+\*\*)/).map((x, i) => (i % 2 === 0 ? x : x[0] === '<' ? <u key={i}>{x.slice(3, -4)}</u> : <b key={i}>{x.slice(2, -2)}</b>));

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
          <Fragment key={i}>{styled(part.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/\/(?=[ˈˌ])/g, '/\u2060'))}</Fragment>
        ),
      )}
    </>
  );
}
