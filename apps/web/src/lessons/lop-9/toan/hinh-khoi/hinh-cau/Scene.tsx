'use client';

import * as THREE from 'three';
import Scene3D from '@/components/Scene3D';
import { C3D, Disc, Label3D, Ring, Segment, Solid, mix, smooth, type V3 } from '@/components/Shapes3D';
import { COL } from '@/lib/draw/colors';
import type { Find } from './Lesson';

export interface SphereScene {
  find: Find;
  rText: string;
  /** S: 0..1 tách bốn hình tròn lớn, 1..2 xếp thẳng hàng; V: 0..1 đặt hình cầu vào hình trụ, 1..2 đổ nước bằng thể tích hình cầu */
  t: number;
}

function Ball({ r, opacity }: { r: number; opacity: number }) {
  return (
    <mesh renderOrder={1}>
      <sphereGeometry args={[r, 64, 40]} />
      <meshStandardMaterial color={C3D.side} transparent opacity={opacity} side={THREE.FrontSide} depthWrite={false} roughness={0.45} />
    </mesh>
  );
}

/** Diện tích mặt cầu bằng tổng diện tích bốn hình tròn cùng bán kính */
function FourDiscs({ rText, t }: SphereScene) {
  const R = mix(2.2, 1.12, smooth(t));
  const k = smooth(t);
  const lay = smooth(t - 1);
  const x0 = -3.6 * k;
  return (
    <>
      <group position={[x0, 0, 0]}>
        <Ball r={R} opacity={0.55} />
        <Ring r={R} color={C3D.base} />
        <Segment a={[0, 0, 0]} b={[R, 0, 0]} color={C3D.base} />
        <Label3D at={[R / 2, 0.32, 0]} text={rText} color={COL.aText} />
      </group>
      {t > 0 && [0, 1, 2, 3].map((i) => {
        // bốn hình tròn lớn trượt ra khỏi hình cầu rồi quay về phía người xem
        const to: V3 = [0.1 + (i % 2) * 2.7, i < 2 ? 1.35 : -1.35, 0];
        return (
          <group key={i} position={[mix(x0, to[0] + 0.6, k), to[1] * k, 0]} rotation={[(Math.PI / 2) * lay * 0.92, 0, 0]}>
            <Disc r={R} color={C3D.base} opacity={0.4} />
            <Ring r={R} color={C3D.base} />
            {lay > 0.95 && <Label3D at={[0, 0, 0]} text="πR²" color={COL.aText} />}
          </group>
        );
      })}
    </>
  );
}

/** Thể tích hình cầu bằng 2/3 thể tích hình trụ vừa khít */
function InCylinder({ rText, t }: SphereScene) {
  const R = 1.95;
  const drop = smooth(t);
  const k = smooth(t - 1);
  const level = ((2 * R * 2) / 3) * k;
  return (
    <group position={[-0.6, 0, 0]}>
      <Solid top={R} bottom={R} h={2 * R} y={-R} color={C3D.glass} opacity={0.2} open />
      <Ring r={R} y={-R} color={C3D.sideLine} />
      <Ring r={R} y={R} color={C3D.sideLine} />
      <Solid top={R * 0.985} bottom={R * 0.985} h={level} y={-R} color={C3D.water} opacity={0.5} />
      {k > 0 && <Ring r={R} y={-R + level} color="#2F7FCC" />}
      {k < 1 && (
        <group position={[0, (1 - drop) * 0.9, 0]}>
          <Ball r={R * 0.985} opacity={0.6 * (1 - k)} />
          <Segment a={[0, 0, 0]} b={[R, 0, 0]} color={C3D.base} />
          <Label3D at={[R / 2, 0.32, 0]} text={rText} color={COL.aText} />
        </group>
      )}
      <Segment a={[R + 0.35, -R, 0]} b={[R + 0.35, R, 0]} color={C3D.height} />
      <Label3D anchor="left" at={[R + 0.5, R * 0.55, 0]} text="cao 2R" color={COL.bText} />
      {k > 0.98 && <Label3D anchor="left" at={[R + 0.5, -R + level * 0.6, 0]} text="nước cao 2/3" color="#1F66A8" />}
    </group>
  );
}

export default function SphereScene3D(scene: SphereScene) {
  const area = scene.find === 'S';
  const { t } = scene;
  return (
    <Scene3D
      caption={
        area
          ? t === 0 ? 'Mặt cầu bán kính R và một hình tròn lớn' : t < 2 ? 'Lấy ra bốn hình tròn có cùng bán kính R' : 'Diện tích mặt cầu bằng diện tích của bốn hình tròn đó'
          : t < 1 ? 'Hình trụ vừa khít hình cầu: bán kính đáy R, chiều cao 2R' : 'Lượng nước bằng thể tích hình cầu chiếm 2/3 hình trụ'
      }
      label={area ? 'Hình cầu 3D và bốn hình tròn cùng bán kính.' : 'Hình cầu 3D nằm vừa khít trong hình trụ, nước dâng tới hai phần ba chiều cao.'}
    >
      {area ? <FourDiscs {...scene} /> : <InCylinder {...scene} />}
    </Scene3D>
  );
}
