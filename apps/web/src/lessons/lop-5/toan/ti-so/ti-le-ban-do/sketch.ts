import type p5 from 'p5';
import { COL } from '@/lib/draw/colors';
import { caption } from '@/lib/draw/geometry';
import { drawPaper, spanArrow } from '@/lib/draw/scene';
import { txt } from '@/lib/draw/primary';
import { f5 } from '@/lib/num5';

export interface MapScene {
  d: number;
  scale: number;
  /** đổi số xăng-ti-mét ngoài thực tế ra m hoặc km */
  real: (cm: number) => string;
  findReal: boolean;
  /** số xăng-ti-mét đã đo trên bản đồ */
  t: number;
  done: boolean;
}

const CM = 58; // 1 cm trên bản đồ

export function drawMap(p: p5, s: MapScene) {
  drawPaper(p);
  const w = s.d * CM;
  const x0 = 400 - w / 2;
  const x1 = x0 + w;

  // tờ bản đồ
  p.stroke('#CBB98A');
  p.strokeWeight(2);
  p.fill('#FBF5E2');
  p.rect(50, 66, 700, 178, 10);
  p.noStroke();
  p.fill('#CFE5F7');
  p.beginShape();
  p.vertex(51, 204);
  for (let x = 51; x <= 749; x += 14) p.vertex(x, 206 + 7 * Math.sin(x / 60));
  p.vertex(749, 206 + 7 * Math.sin(749 / 60));
  // hai góc dưới bo tròn theo tờ bản đồ
  for (let i = 0; i <= 6; i++) p.vertex(740 + 9 * Math.cos((i * Math.PI) / 12), 234 + 9 * Math.sin((i * Math.PI) / 12));
  for (let i = 0; i <= 6; i++) p.vertex(60 - 9 * Math.sin((i * Math.PI) / 12), 234 + 9 * Math.cos((i * Math.PI) / 12));
  p.endShape(p.CLOSE);
  txt(p, `Tỉ lệ 1 : ${f5(s.scale)}`, 734, 88, { size: 16, col: COL.restText, align: 'right' });

  p.stroke(COL.muted);
  p.strokeWeight(3);
  p.line(x0, 140, x1, 140);
  p.stroke(COL.a);
  p.strokeWeight(5);
  p.line(x0, 140, x0 + s.t * CM, 140);
  for (const [x, name] of [[x0, 'A'], [x1, 'B']] as const) {
    p.noStroke();
    p.fill(COL.ink);
    p.circle(x, 140, 15);
    txt(p, name, x, 114, { size: 19, col: COL.ink });
  }
  // thước
  const marks = Math.floor(s.d + 1e-9);
  p.noStroke();
  p.fill('#FFE99A');
  p.rect(x0 - 8, 154, w + 16, 32, 4);
  for (let i = 0; i <= marks; i++) {
    p.stroke(COL.text);
    p.strokeWeight(1.5);
    p.line(x0 + i * CM, 154, x0 + i * CM, 166);
    txt(p, String(i), x0 + i * CM, 176, { size: 13 });
  }

  // độ dài thật: mỗi đoạn ứng với 1 cm trên bản đồ
  const y = 326;
  const done = s.t + 1e-9;
  for (let i = 0; i < Math.ceil(s.d - 1e-9); i++) {
    const a = x0 + i * CM;
    const b = Math.min(a + CM, x1);
    const k = Math.min(1, s.d - i);
    const on = done >= i + k;
    p.stroke(COL.b);
    p.strokeWeight(1.5);
    p.fill(on ? '#9FD9CF' : '#FFFFFF');
    p.rect(a, y - 17, b - a, 34);
    // đoạn lẻ quá hẹp thì ghi số ở phía trên
    const narrow = b - a < CM - 1;
    if (on && (!narrow || w > 220)) txt(p, s.real(s.scale * k), (a + b) / 2, narrow ? y - 30 : y, { size: 13, col: COL.bText });
  }
  txt(p, 'Ngoài thực tế', x0, y - 36, { size: 16, col: COL.bText, align: 'left' });
  spanArrow(p, x0, x1, y + 40, s.done || !s.findReal ? s.real(s.scale * s.d) : '?');

  caption(p, s.t === 0 ? `1 cm trên bản đồ ứng với ${f5(s.scale)} cm, tức là ${s.real(s.scale)}` : s.done ? `${f5(s.d)} cm trên bản đồ ứng với ${s.real(s.scale * s.d)} ngoài thực tế` : 'Đo từng xăng-ti-mét trên bản đồ');
  const known = s.done;
  txt(p, s.findReal ? `${f5(s.d)} × ${f5(s.scale)} = ${known ? f5(s.d * s.scale) : '?'} (cm)` : `${f5(s.d * s.scale)} : ${f5(s.scale)} = ${known ? f5(s.d) : '?'} (cm)`, 400, 442, { size: 25 });
}
