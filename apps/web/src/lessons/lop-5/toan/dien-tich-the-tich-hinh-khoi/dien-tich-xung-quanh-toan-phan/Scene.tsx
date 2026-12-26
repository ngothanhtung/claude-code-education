'use client';

import type { ReactNode } from 'react';
import * as THREE from 'three';
import Scene3D, { CAMERA_TILT } from '@/components/Scene3D';
import { C3D, Label3D, Segment, fitScale, mix, smooth, type V3 } from '@/components/Shapes3D';
import { COL } from '@/lib/draw/colors';
import { f5 } from '@/lib/num5';

export interface BoxNetScene {
  cube: boolean;
  /** tô đậm cả hai đáy khi tính diện tích toàn phần */
  total: boolean;
  a: number;
  b: number;
  c: number;
  /** 0..1 mở hai đáy, 1..2 trải bốn mặt bên */
  t: number;
}

/** Một mặt hình chữ nhật từ (x0, y0) đến (x1, y1) trong mặt phẳng z = 0, có viền */
function Face({ x0, y0, x1, y1, color, line, opacity }: { x0: number; y0: number; x1: number; y1: number; color: string; line: string; opacity: number }) {
  const corners: V3[] = [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]];
  return (
    <>
      <mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, 0]} scale={[Math.abs(x1 - x0), Math.abs(y1 - y0), 1]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} transparent opacity={opacity} depthWrite={false} />
      </mesh>
      {corners.map((p, i) => <Segment key={i} a={p} b={corners[(i + 1) % 4]} color={line} />)}
    </>
  );
}

const HALF = Math.PI / 2;

function Net({ cube, total, a, b, c, t }: BoxNetScene) {
  const lid = smooth(t);
  const flat = smooth(t - 1);
  const s = mix(fitScale((a + b * 0.5) * 1.35, (c + b * 0.35) * 1.15), fitScale((2 * a + 2 * b) * 1.12, (c + 2 * b) * 1.12), lid);
  const A = a * s;
  const Bw = b * s;
  const H = c * s;
  const f = (1 - flat) * HALF;
  const side = { color: C3D.side, line: C3D.sideLine, opacity: 0.5 };
  const base = { color: C3D.base, line: C3D.base, opacity: total ? 0.45 : 0.14 };
  const box = (w: number, children?: ReactNode, sign = 1) => (
    <>
      <Face x0={0} x1={sign * w} y0={-H / 2} y1={H / 2} {...side} />
      {children}
    </>
  );
  const open = flat > 0.98;
  return (
    <group rotation={[-CAMERA_TILT * flat, -0.5 * (1 - flat), 0]}>
      <group position={[(-A / 2) * flat, 0, (Bw / 2) * (1 - flat)]}>
        {/* mặt trước là gốc, các mặt khác quay quanh cạnh chung */}
        <Face x0={-A / 2} x1={A / 2} y0={-H / 2} y1={H / 2} {...side} />
        <group position={[A / 2, 0, 0]} rotation={[0, f, 0]}>
          {box(Bw, (
            <group position={[Bw, 0, 0]} rotation={[0, f, 0]}>
              {box(A)}
            </group>
          ))}
        </group>
        <group position={[-A / 2, 0, 0]} rotation={[0, -f, 0]}>
          {box(Bw, undefined, -1)}
        </group>
        <group position={[0, H / 2, 0]} rotation={[-HALF * (1 - lid), 0, 0]}>
          <Face x0={-A / 2} x1={A / 2} y0={0} y1={Bw} {...base} />
        </group>
        <group position={[0, -H / 2, 0]} rotation={[HALF * (1 - lid), 0, 0]}>
          <Face x0={-A / 2} x1={A / 2} y0={0} y1={-Bw} {...base} />
        </group>

        {t < 1 && (
          <>
            <Label3D at={[0, -H / 2 - 0.3, 0.05]} text={`${cube ? 'cạnh' : 'dài'} ${f5(a)} cm`} color={COL.ink} />
            <Label3D anchor="right" at={[-A / 2 - 0.15, 0, 0.05]} text={`${cube ? 'cạnh' : 'cao'} ${f5(c)} cm`} color={COL.bText} />
            {!cube && <Label3D anchor="left" at={[A / 2 + 0.15, -H / 2, -Bw / 2]} text={`rộng ${f5(b)} cm`} color={COL.aText} />}
          </>
        )}
        {open && (
          <>
            <Label3D at={[0, 0, 0.05]} text={`${f5(a)} × ${f5(c)}`} color={COL.ink} />
            <Label3D at={[A / 2 + Bw / 2, 0, 0.05]} text={`${f5(b)} × ${f5(c)}`} color={COL.ink} />
            <Label3D at={[A + Bw, 0, 0.05]} text={`${f5(a)} × ${f5(c)}`} color={COL.ink} />
            <Label3D at={[-A / 2 - Bw / 2, 0, 0.05]} text={`${f5(b)} × ${f5(c)}`} color={COL.ink} />
            {total && (
              <>
                <Label3D at={[0, H / 2 + Bw / 2, 0.05]} text={`${f5(a)} × ${f5(b)}`} color={COL.aText} />
                <Label3D at={[0, -H / 2 - Bw / 2, 0.05]} text={`${f5(a)} × ${f5(b)}`} color={COL.aText} />
              </>
            )}
          </>
        )}
      </group>
    </group>
  );
}

function captionOf({ cube, total, t }: BoxNetScene) {
  if (t === 0) return cube ? 'Hình lập phương có 6 mặt là các hình vuông bằng nhau' : 'Hình hộp chữ nhật có 4 mặt bên và 2 mặt đáy';
  if (t <= 1) return 'Mở hai mặt đáy ra';
  if (t < 2) return 'Trải bốn mặt bên ra';
  if (cube) return total ? 'Diện tích toàn phần gồm 6 hình vuông bằng nhau' : 'Diện tích xung quanh gồm 4 hình vuông bằng nhau';
  return total ? 'Diện tích toàn phần gồm bốn mặt bên và hai mặt đáy' : 'Bốn mặt bên ghép thành một hình chữ nhật';
}

export default function BoxNetScene3D(scene: BoxNetScene) {
  return (
    <Scene3D caption={captionOf(scene)} label="Hình hộp 3D mở hai mặt đáy rồi trải bốn mặt bên thành hình khai triển.">
      <Net {...scene} />
    </Scene3D>
  );
}
