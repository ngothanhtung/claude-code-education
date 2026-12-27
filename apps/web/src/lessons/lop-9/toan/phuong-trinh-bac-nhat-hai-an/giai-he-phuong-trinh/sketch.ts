import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption, clamp01, formulaLine } from '@/lib/draw/geometry';
import { drawPaper } from '@/lib/draw/scene';
import { dot, graph, guides, inBox, legend, plane } from '@/lib/draw/math9';
import { qUni, qVal, type Q } from '@/lib/alg';

export interface SystemScene {
  lines: readonly { a: number; b: number; c: number; label: string }[];
  /** nghiệm duy nhất, hoặc 'none' / 'many' */
  root: { x: Q; y: Q } | 'none' | 'many';
  /** 0..1 đường thứ nhất, 1..2 đường thứ hai, 2..3 giao điểm */
  t: number;
  done: boolean;
}

export function drawSystem(p: p5, s: SystemScene) {
  drawPaper(p);
  const v = plane(p);
  const cols = [COL.a, COL.b];
  s.lines.forEach((l, i) => {
    const k = clamp01(s.t - i);
    // hai đường trùng nhau: đường sau vẽ mảnh hơn để vẫn thấy đường trước
    graph(p, v, (x) => (l.c - l.a * x) / l.b, cols[i], k, i === 1 && s.root === 'many' ? 1.5 : 4);
  });
  legend(p, s.lines.map((l) => l.label), [COL.aText, COL.bText]);
  const k = clamp01(s.t - 2);
  let end = '';
  if (typeof s.root === 'object') {
    const [x, y] = [qVal(s.root.x), qVal(s.root.y)];
    const seen = inBox(v, x, y);
    if (k > 0 && seen) {
      guides(p, v, x, y);
      const name = s.done ? `(${qUni(s.root.x)}; ${qUni(s.root.y)})` : '?';
      dot(p, [v.X(x), v.Y(y)], name, x < 6 ? 24 + name.length * 4 : -24 - name.length * 4, -16);
    }
    end = seen ? 'Tọa độ giao điểm là nghiệm của hệ' : 'Hai đường thẳng cắt nhau ở ngoài khung hình';
    if (s.done) formulaLine(p, `x = ${qUni(s.root.x)};  y = ${qUni(s.root.y)}`, 462);
  } else {
    end = s.root === 'none' ? 'Hai đường thẳng song song: hệ vô nghiệm' : 'Hai đường thẳng trùng nhau: hệ có vô số nghiệm';
  }
  caption(p, s.t < 1 ? 'Các nghiệm của phương trình thứ nhất' : s.t < 2 ? 'Các nghiệm của phương trình thứ hai' : s.done ? end : 'Tìm điểm chung của hai đường thẳng');
}
