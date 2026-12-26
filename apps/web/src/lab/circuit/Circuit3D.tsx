'use client';

import { type PointerEvent, useRef } from 'react';
import { SceneTools, useLabScene } from '../scene/useLabScene';
import type { Point } from './layout';
import { CircuitScene } from './scene';
import type { Circuit } from './useCircuit';

/** Bàn thí nghiệm 3D bằng Babylon.js. Đổi thao tác con trỏ ra tọa độ bàn rồi giao cho useCircuit, như bản 2D. */
export default function Circuit3D({ circuit }: { circuit: Circuit }) {
  const { holder, scene, state } = useLabScene(CircuitScene, (s) => s.update(circuit));
  /** Bấm vào chỗ trống: chưa biết là xoay bàn hay bỏ chọn cho tới khi nhả */
  const empty = useRef<Point | null>(null);

  const pointOf = (e: PointerEvent) => scene.current?.pointAt(e.clientX, e.clientY);

  // Bắt ở pha capture: khi con trỏ trúng linh kiện thì camera của Babylon không nhận được sự kiện
  const onDown = (e: PointerEvent) => {
    if (!scene.current || e.button !== 0 || !e.isPrimary) return;
    const target = scene.current.pick(e.clientX, e.clientY);
    const at = pointOf(e);
    empty.current = target ? null : { x: e.clientX, y: e.clientY };
    if (!target || !at) return;
    e.stopPropagation();
    holder.current!.focus({ preventScroll: true });
    if (circuit.press(target, at)) holder.current!.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!scene.current || !e.isPrimary) return;
    const at = pointOf(e);
    if (at) circuit.drag(at);
    if (e.buttons === 0) holder.current!.style.cursor = scene.current.pick(e.clientX, e.clientY) ? 'pointer' : 'grab';
  };
  const onUp = (e: PointerEvent) => {
    if (!e.isPrimary) return;
    const from = empty.current;
    empty.current = null;
    const at = pointOf(e);
    if (from) {
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 6) circuit.press(null, at ?? { x: 0, y: 0 });
    } else if (at) circuit.release(at);
    else circuit.cancel();
  };

  return (
    <div className="lab3d">
      <div ref={holder} className="lab3d-view" role="group" tabIndex={0}
        aria-label={`${circuit.definition.title}, bàn thí nghiệm 3D. Nối dây bằng bàn phím: chuyển sang Sơ đồ mạch.`}
        onPointerDownCapture={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={circuit.cancel}
        onKeyDown={(e) => circuit.selected && circuit.onItemKey(e, circuit.selected)} />
      <SceneTools scene={scene} state={state} note="Kéo chỗ trống để xoay bàn" fallback="Hãy dùng Sơ đồ mạch." />
    </div>
  );
}
