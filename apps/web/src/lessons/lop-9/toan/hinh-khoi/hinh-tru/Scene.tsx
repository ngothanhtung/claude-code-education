'use client';

import { useCallback, useMemo } from 'react';
import Scene3D, { CAMERA_TILT } from '@/components/Scene3D';
import { C3D, Curve, Disc, Label3D, Ring, Segment, Solid, Surface, clamp01, fitScale, mix, smooth, type V3 } from '@/components/Shapes3D';
import { COL } from '@/lib/draw/colors';
import { fmt } from '@/lib/format';
import type { Find } from './Lesson';

export interface CylinderScene {
  find: Find;
  /** kích thước thật (cm); `h` là chiều cao hình trụ, hoặc chiều cao mực nước khi tìm h */
  r: number;
  h: number;
  hText: string;
  /** xq, tp: 0..1 mở hai đáy, 1..2 trải mặt xung quanh; V, h: 0..1 đổ nước */
  t: number;
}

const { PI, sin, cos } = Math;

/** Mặt xung quanh trải dần thành hình chữ nhật, hai đáy mở ra như nắp hộp */
function Net({ find, r, h, hText, t }: CylinderScene) {
  const lid = smooth(t);
  const flat = smooth(t - 1);
  const s = mix(fitScale(2 * r * 1.4, h * 1.15), fitScale(2 * PI * r, h + 4 * r), lid); // thu nhỏ xong trước khi trải để không tràn khung
  const R = r * s;
  const H = h * s;

  // Dải dài 2πR bị uốn với độ cong giảm dần từ 1/R về 0, nên độ dài không đổi trong lúc trải
  const at = useCallback(
    (u: number, v: number): V3 => {
      const arc = (u - 0.5) * 2 * PI * R;
      const y = (v - 0.5) * H;
      const c = (1 - flat) / R;
      if (c < 1e-4) return [arc, y, R];
      return [sin(c * arc) / c, y, R - (1 - cos(c * arc)) / c];
    },
    [R, H, flat],
  );
  const edges = useMemo(
    () => [0, 1].map((v) => Array.from({ length: 65 }, (_, i) => at(i / 64, v))),
    [at],
  );
  const right = 1 - flat > 0.5 ? R / (1 - flat) : at(1, 0)[0];
  const baseColor = find === 'tp' ? C3D.base : C3D.glass;

  return (
    <group rotation={[-CAMERA_TILT * flat, 0, 0]}>
      <group position={[0, 0, -R * flat]}>
        <Surface at={at} color={C3D.side} opacity={0.55} />
        {edges.map((pts, i) => <Curve key={i} pts={pts} color={C3D.sideLine} />)}
        <Segment a={at(0, 0)} b={at(0, 1)} color={C3D.sideLine} />
        <Segment a={at(1, 0)} b={at(1, 1)} color={C3D.sideLine} />

        {/* hai đáy quay quanh bản lề là điểm phía trước của mép */}
        {[1, -1].map((side) => (
          <group key={side} position={[0, (side * H) / 2, R]} rotation={[(side * lid * PI) / 2, 0, 0]}>
            <group position={[0, 0, -R]}>
              <Disc r={R} color={baseColor} opacity={find === 'tp' ? 0.5 : 0.3} />
              <Ring r={R} color={find === 'tp' ? C3D.base : C3D.sideLine} />
              {side === 1 && (
                <>
                  <Segment a={[0, 0, 0]} b={[R, 0, 0]} color={C3D.base} />
                  <Label3D at={[R / 2, 0.3, -0.35]} text={`r = ${fmt(r)} cm`} color={COL.aText} />
                </>
              )}
            </group>
          </group>
        ))}

        <Segment a={[right + 0.22, -H / 2, R * flat]} b={[right + 0.22, H / 2, R * flat]} color={C3D.height} />
        <Label3D anchor="left" at={[right + 0.32, 0, R * flat]} text={flat > 0.5 ? 'h' : hText} color={COL.bText} />
        {flat > 0.98 && <Label3D at={[-PI * R * 0.62, -H / 2 - 0.34, R]} text="2πr" color={COL.ink} />}
      </group>
    </group>
  );
}

/** Đổ nước vào bình: thể tích = diện tích đáy × chiều cao mực nước */
function Fill({ find, r, h, hText, t }: CylinderScene) {
  const vessel = find === 'h' ? h * 1.25 : h;
  const s = fitScale(2 * r * 1.4, vessel * 1.15);
  const R = r * s;
  const H = vessel * s;
  const bottom = -H / 2;
  const level = h * s * clamp01(t);
  const marks = Array.from({ length: Math.floor(h * clamp01(t) + 1e-6) }, (_, i) => bottom + (i + 1) * s);
  return (
    <>
      <Disc r={R} y={bottom} color={C3D.base} opacity={0.45} />
      <Solid top={R * 0.985} bottom={R * 0.985} h={level} y={bottom} color={C3D.water} opacity={0.5} />
      {marks.map((y) => <Ring key={y} r={R} y={y} color="#2F7FCC" w={0.014} />)}
      <Solid top={R} bottom={R} h={H} y={bottom} color={C3D.glass} opacity={0.22} open />
      <Ring r={R} y={bottom} color={C3D.base} />
      <Ring r={R} y={H / 2} color={C3D.sideLine} />
      <Segment a={[0, bottom, 0]} b={[R, bottom, 0]} color={C3D.base} />
      <Label3D at={[R / 2, bottom - 0.3, R * 0.6]} text={`r = ${fmt(r)} cm`} color={COL.aText} />
      <Segment a={[R + 0.25, bottom, 0]} b={[R + 0.25, bottom + h * s, 0]} color={C3D.height} />
      <Label3D anchor="left" at={[R + 0.35, bottom + (h * s) / 2, 0]} text={hText} color={COL.bText} />
    </>
  );
}

function captionOf({ find, t }: CylinderScene) {
  if (find === 'V') return 'Mỗi vạch cao 1 cm: thể tích bằng diện tích đáy nhân với chiều cao';
  if (find === 'h') return 'Nước trong bình có dạng hình trụ, chiều cao là mực nước';
  if (t === 0) return 'Hình trụ gồm mặt xung quanh và hai đáy';
  if (t <= 1) return 'Mở hai đáy ra';
  if (t < 2) return 'Cắt dọc một đường sinh rồi trải phẳng mặt xung quanh';
  return find === 'tp'
    ? 'Diện tích toàn phần gồm một hình chữ nhật và hai hình tròn'
    : 'Mặt xung quanh là hình chữ nhật: một cạnh 2πr, một cạnh h';
}

export default function CylinderScene3D(scene: CylinderScene) {
  const isNet = scene.find === 'xq' || scene.find === 'tp';
  return (
    <Scene3D
      caption={captionOf(scene)}
      label={
        isNet
          ? 'Hình trụ 3D: hai đáy mở ra, mặt xung quanh trải phẳng thành hình chữ nhật có một cạnh bằng chu vi đáy, cạnh kia bằng chiều cao.'
          : 'Bình hình trụ 3D được đổ nước dần, mực nước dâng lên theo từng xăng-ti-mét.'
      }
    >
      {isNet ? <Net {...scene} /> : <Fill {...scene} />}
    </Scene3D>
  );
}
