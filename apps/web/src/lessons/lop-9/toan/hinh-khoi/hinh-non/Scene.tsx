'use client';

import { useCallback, useMemo } from 'react';
import Scene3D, { CAMERA_TILT } from '@/components/Scene3D';
import { C3D, Curve, Disc, Label3D, Ring, Segment, Solid, Surface, clamp01, fitScale, mix, smooth, type V3 } from '@/components/Shapes3D';
import { COL } from '@/lib/draw/colors';
import { fmt } from '@/lib/format';
import type { Find } from './Lesson';

export interface ConeScene {
  find: Find;
  /** kích thước thật (cm) */
  r: number;
  h: number;
  l: number;
  hText: string;
  lText: string;
  /** l: 0..1 quay tam giác một vòng; xq, tp: 0..1 mở đáy, 1..2 trải mặt xung quanh; V: 0..3 lần đổ nước */
  t: number;
}

const { PI, sin, cos, asin } = Math;

/** Quay tam giác vuông quanh cạnh h tạo thành hình nón */
function Sweep({ r, h, hText, lText, t }: ConeScene) {
  const s = fitScale(2 * r * 1.4, h * 1.15);
  const R = r * s;
  const H = h * s;
  const turn = 2 * PI * clamp01(t);
  const side = useCallback(
    (u: number, v: number): V3 => [R * v * cos(u * turn), H / 2 - H * v, -R * v * sin(u * turn)],
    [R, H, turn],
  );
  const base = useCallback(
    (u: number, v: number): V3 => [R * v * cos(u * turn), -H / 2, -R * v * sin(u * turn)],
    [R, H, turn],
  );
  const triangle = useCallback(
    (u: number, v: number): V3 => [R * u * v * cos(turn), H / 2 - H * v, -R * u * v * sin(turn)],
    [R, H, turn],
  );
  const rim = useMemo(() => Array.from({ length: 65 }, (_, i) => base(i / 64, 1)), [base]);
  const x = cos(turn);
  const z = -sin(turn);
  const top: V3 = [0, H / 2, 0];
  const foot: V3 = [0, -H / 2, 0];
  const edge: V3 = [R * x, -H / 2, R * z];
  return (
    <>
      {t > 0 && (
        <>
          <Surface at={side} color={C3D.side} opacity={0.4} />
          <Surface at={base} color={C3D.base} opacity={0.25} />
          <Curve pts={rim} color={C3D.base} />
        </>
      )}
      <Surface at={triangle} color={C3D.section} opacity={0.75} nu={1} />
      <Segment a={foot} b={top} color={C3D.height} w={0.045} />
      <Segment a={foot} b={edge} color={C3D.base} w={0.045} />
      <Segment a={top} b={edge} color={C3D.sideLine} w={0.045} />
      <Label3D anchor={x < 0 ? 'left' : 'right'} at={[x < 0 ? 0.12 : -0.12, 0, 0]} text={hText} color={COL.bText} />
      <Label3D at={[(R * x) / 2, -H / 2 - 0.32, (R * z) / 2]} text={`r = ${fmt(r)} cm`} color={COL.aText} />
      <Label3D anchor={x < 0 ? 'right' : 'left'} at={[(R / 2 + 0.15) * x, 0.2, (R / 2 + 0.15) * z]} text={lText} color={COL.ink} />
    </>
  );
}

/** Mặt xung quanh trải dần thành hình quạt tròn bán kính l, đáy mở ra như nắp */
function Net({ find, r, h, l, lText, t }: ConeScene) {
  const lid = smooth(t);
  const flat = smooth(t - 1);
  const angle = (2 * PI * r) / l; // góc ở tâm của hình quạt
  // khung bao của hình quạt (kể cả khi góc lớn hơn 180°), đỉnh ở gốc tọa độ
  const wide = angle >= PI ? l : l * sin(angle / 2);
  const up = Math.max(0, -l * cos(angle / 2));
  const s = mix(fitScale(2 * r * 1.4, h * 1.15), fitScale(2 * wide, up + l + 2 * r), lid); // thu nhỏ xong trước khi trải để không tràn khung
  const R = r * s;
  const L = l * s;

  // Nón có nửa góc ở đỉnh tăng dần tới 90° (mặt phẳng): khoảng cách tới đỉnh và góc của hình quạt không đổi.
  // Đồng thời quay cả hình quanh trục ngang để mặt quạt hướng về người xem.
  const half = mix(asin(r / l), PI / 2, flat);
  const tip = (flat * PI) / 2;
  const point = useCallback(
    (dist: number, phi: number): V3 => {
      const theta = phi / sin(half);
      const x = dist * sin(half) * sin(theta);
      const y = -dist * cos(half);
      const z = dist * sin(half) * cos(theta);
      return [x, y * cos(tip) - z * sin(tip), y * sin(tip) + z * cos(tip)];
    },
    [half, tip],
  );
  const at = useCallback((u: number, v: number) => point(L * v, (u - 0.5) * angle), [point, L, angle]);
  const arc = useMemo(() => Array.from({ length: 65 }, (_, i) => at(i / 64, 1)), [at]);
  const hinge = point(L, 0);
  const apexY = mix((h * s) / 2, ((l + 2 * r - up) * s) / 2, lid);
  const slant = angle * (0.25 + flat / 4);
  const mid = point(L / 2, slant);
  const arcLabel = point(L + 0.15, -angle * 0.3);

  return (
    <group rotation={[-CAMERA_TILT * flat, 0, 0]}>
      <group position={[0, apexY, 0]}>
        <Surface at={at} color={C3D.side} opacity={0.55} />
        <Curve pts={arc} color={C3D.sideLine} />
        <Segment a={[0, 0, 0]} b={at(0, 1)} color={C3D.sideLine} />
        <Segment a={[0, 0, 0]} b={at(1, 1)} color={C3D.sideLine} />
        <Segment a={[0, 0, 0]} b={point(L, slant)} color={C3D.sideLine} />

        <group position={hinge} rotation={[(-lid * PI) / 2, 0, 0]}>
          <group position={[0, 0, -R]}>
            <Disc r={R} color={find === 'tp' ? C3D.base : C3D.glass} opacity={find === 'tp' ? 0.5 : 0.3} />
            <Ring r={R} color={find === 'tp' ? C3D.base : C3D.sideLine} />
            <Segment a={[0, 0, 0]} b={[R, 0, 0]} color={C3D.base} />
            <Label3D at={[R / 2, 0, 0.32]} text={`r = ${fmt(r)} cm`} color={COL.aText} />
          </group>
        </group>

        <Label3D anchor="left" at={[mid[0] + 0.15, mid[1] + 0.2 + 0.3 * flat * sin(slant), mid[2]]} text={lText} color={COL.ink} />
        {flat > 0.98 && <Label3D anchor="right" at={arcLabel} text="2πr" color={COL.ink} />}
      </group>
    </group>
  );
}

/** Phần đầu mỗi lần đổ (từ lần 2) dành để múc đầy lại hình nón */
const REFILL = 0.2;

/** Hình nón (úp ngược như cái phễu) đổ 3 lần nước thì đầy hình trụ cùng đáy, cùng chiều cao */
function Pour({ r, h, hText, t }: ConeScene) {
  const s = fitScale(2 * r * 1.4, 2.25 * h);
  const R = r * s;
  const H = h * s;
  const gap = 0.25 * H;
  const bottom = -(2 * H + gap) / 2;
  const apex = bottom + H + gap;

  const n = Math.min(2, Math.floor(t));
  const part = Math.min(1, t - n);
  const refill = n > 0 && part < REFILL ? part / REFILL : 1;
  const poured = n === 0 ? part : clamp01((part - REFILL) / (1 - REFILL));
  // thể tích nước tỉ lệ với lập phương chiều cao mực nước trong phễu
  const left = Math.cbrt(refill < 1 ? refill : 1 - poured);
  const level = ((n + poured) / 3) * H;
  const inside = 0.985;

  return (
    <>
      <Solid top={R * inside} bottom={R * inside} h={level} y={bottom} color={C3D.water} opacity={0.5} />
      <Solid top={R} bottom={R} h={H} y={bottom} color={C3D.glass} opacity={0.22} open />
      {[0, 1].map((k) => <Ring key={k} r={R} y={bottom + k * H} color={C3D.sideLine} />)}
      {[1, 2].map((k) => <Ring key={k} r={R} y={bottom + (k * H) / 3} color="#2F7FCC" w={0.016} />)}

      {poured > 0 && poured < 1 && <Segment a={[0, apex, 0]} b={[0, bottom + level, 0]} color={C3D.water} w={0.05} />}

      <Solid top={R * inside * left} bottom={0} h={H * left} y={apex} color={C3D.water} opacity={0.6} />
      <Solid top={R} bottom={0} h={H} y={apex} color={C3D.side} opacity={0.25} open />
      <Ring r={R} y={apex + H} color={C3D.sideLine} />
      <Segment a={[0, apex + H, 0]} b={[R, apex + H, 0]} color={C3D.base} />
      <Label3D anchor="left" at={[R + 0.15, apex + H, 0]} text={`r = ${fmt(r)} cm`} color={COL.aText} />

      {[apex, bottom].map((y) => (
        <group key={y}>
          <Segment a={[-R - 0.25, y, 0]} b={[-R - 0.25, y + H, 0]} color={C3D.height} />
          <Label3D anchor="right" at={[-R - 0.35, y + H / 2, 0]} text={hText} color={COL.bText} />
        </group>
      ))}
    </>
  );
}

function captionOf({ find, t }: ConeScene) {
  if (find === 'l') {
    if (t === 0) return 'Tam giác vuông có hai cạnh góc vuông là h và r, cạnh huyền là đường sinh l';
    return t < 1 ? 'Quay tam giác vuông một vòng quanh cạnh h' : 'Cạnh huyền của tam giác vuông là đường sinh của hình nón';
  }
  if (find === 'V') {
    if (t === 0) return 'Hình nón đầy nước và hình trụ rỗng có cùng đáy, cùng chiều cao';
    return t < 3 ? `Đổ nước từ hình nón sang hình trụ: lần ${Math.floor(t) + 1}` : 'Đổ đúng 3 lần thì đầy hình trụ';
  }
  if (t === 0) return 'Hình nón gồm mặt xung quanh và một đáy';
  if (t <= 1) return 'Mở đáy ra';
  if (t < 2) return 'Cắt dọc một đường sinh rồi trải phẳng mặt xung quanh';
  return find === 'tp'
    ? 'Diện tích toàn phần gồm một hình quạt tròn và một hình tròn'
    : 'Mặt xung quanh là hình quạt tròn: bán kính l, độ dài cung 2πr';
}

const LABEL: Record<Find, string> = {
  l: 'Tam giác vuông quay một vòng quanh cạnh góc vuông tạo thành hình nón; cạnh huyền là đường sinh.',
  xq: 'Hình nón 3D: đáy mở ra, mặt xung quanh trải phẳng thành hình quạt tròn có bán kính bằng đường sinh.',
  tp: 'Hình nón 3D trải phẳng thành một hình quạt tròn và một hình tròn đáy.',
  V: 'Nước từ hình nón chảy sang hình trụ cùng đáy, cùng chiều cao; đổ ba lần thì đầy hình trụ.',
};

export default function ConeScene3D(scene: ConeScene) {
  const View = scene.find === 'l' ? Sweep : scene.find === 'V' ? Pour : Net;
  return (
    <Scene3D caption={captionOf(scene)} label={LABEL[scene.find]}>
      <View {...scene} />
    </Scene3D>
  );
}
