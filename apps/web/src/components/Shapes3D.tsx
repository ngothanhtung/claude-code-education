'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { uiFont } from '@/app/fonts';
import { COL } from '@/lib/draw/colors';

/** Các khối dựng hình dùng chung cho cảnh 3D (đặt trong Scene3D). Đơn vị là đơn vị cảnh, không phải cm. */

export type V3 = [x: number, y: number, z: number];

/** Màu theo vai trò: đáy và bán kính đỏ, chiều cao xanh, mặt xung quanh và đường sinh tím */
export const C3D = {
  base: COL.a,
  height: COL.b,
  side: '#8B78E6',
  sideLine: COL.ink,
  glass: '#A9BEE6',
  water: '#4A9BE8',
  section: COL.rest,
} as const;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};

/** Tỉ lệ cm → đơn vị cảnh để hình w × h (cm) nằm gọn trong khung, chừa chỗ cho nhãn */
export const fitScale = (w: number, h: number) => Math.min(8.4 / w, 4.7 / h);

function useDisposable<T extends { dispose: () => void }>(make: () => T, deps: unknown[]): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(make, deps);
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

/** Đoạn thẳng có bề dày (nét mảnh của WebGL khó thấy trên máy chiếu) */
export function Segment({ a, b, color, w = 0.032 }: { a: V3; b: V3; color: string; w?: number }) {
  const { mid, quat, len } = useMemo(() => {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const dir = to.clone().sub(from);
    const length = Math.max(dir.length(), 1e-4);
    return {
      mid: from.add(to).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.divideScalar(length)),
      len: length,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...a, ...b]);
  return (
    <mesh position={mid} quaternion={quat} scale={[w, len, w]}>
      <cylinderGeometry args={[1, 1, 1, 10]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

/** Đường cong đi qua các điểm */
export function Curve({ pts, color, w = 0.032 }: { pts: V3[]; color: string; w?: number }) {
  const geo = useDisposable(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), pts.length * 2, w, 8),
    [pts, w],
  );
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

/** Đường tròn nằm ngang, tâm (0, y, 0) */
export function Ring({ r, y = 0, color, w = 0.032 }: { r: number; y?: number; color: string; w?: number }) {
  return (
    <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[r, w, 8, 80]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

/** Hình tròn nằm ngang, tâm (0, y, 0) */
export function Disc({ r, y = 0, color, opacity = 0.45 }: { r: number; y?: number; color: string; opacity?: number }) {
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[r, 80]} />
      <meshStandardMaterial color={color} side={THREE.DoubleSide} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

/** Mặt cong cho bởi tham số: at(u, v) với u, v từ 0 đến 1. `at` phải được useMemo/useCallback theo số liệu. */
export function Surface({ at, color, opacity = 0.5, nu = 96, nv = 1 }: {
  at: (u: number, v: number) => V3; color: string; opacity?: number; nu?: number; nv?: number;
}) {
  const geo = useDisposable(() => {
    const pos: number[] = [];
    const index: number[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...at(i / nu, j / nv));
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * (nu + 1) + i;
        index.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }, [at, nu, nv]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

/** Khối trụ (hoặc nón cụt) đứng, đáy dưới ở độ cao y */
export function Solid({ top, bottom, h, y, color, opacity, open = false }: {
  top: number; bottom: number; h: number; y: number; color: string; opacity: number; open?: boolean;
}) {
  if (h < 1e-3) return null;
  return (
    <mesh position={[0, y + h / 2, 0]}>
      <cylinderGeometry args={[top, bottom, h, 80, 1, open]} />
      <meshStandardMaterial color={color} side={open ? THREE.DoubleSide : THREE.FrontSide} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

const ANCHOR = { left: 0, center: 0.5, right: 1 } as const;

/** Nhãn chữ luôn quay về người xem, không bị hình che. `anchor`: cạnh nào của nhãn nằm tại điểm `at` */
export function Label3D({ at, text, color, size = 0.46, anchor = 'center' }: {
  at: V3; text: string; color: string; size?: number; anchor?: keyof typeof ANCHOR;
}) {
  const texture = useDisposable(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const font = `700 56px ${uiFont.style.fontFamily}`;
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(text).width) + 40;
    canvas.height = 84;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.roundRect(0, 0, canvas.width, canvas.height, 20);
    ctx.fill();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 3);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, color]);
  const { width, height } = texture.image as HTMLCanvasElement;
  return (
    <sprite position={at} center={[ANCHOR[anchor], 0.5]} scale={[(size * width) / height, size, 1]} renderOrder={10}>
      <spriteMaterial key={texture.uuid} map={texture} depthTest={false} transparent />
    </sprite>
  );
}
