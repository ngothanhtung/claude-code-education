'use client';

import type { PointerEvent } from 'react';
import { SceneTools, useLabScene } from '../scene/useLabScene';
import { TitrationScene } from './scene';
import type { Titration } from './useTitration';

export default function Titration3D({ titration }: { titration: Titration }) {
  const { holder, scene, state } = useLabScene(TitrationScene, (s) => s.update(titration));

  // Bắt ở pha capture để camera không xoay khi bấm trúng dụng cụ
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || !e.isPrimary) return;
    const target = scene.current?.pick(e.clientX, e.clientY);
    if (!target) return;
    e.stopPropagation();
    if (target.kind === 'tap') titration.toggle();
    else titration.addIndicator();
  };
  return (
    <div className="lab3d">
      <div ref={holder} className="lab3d-view" role="img"
        aria-label={`Bộ chuẩn độ 3D. Khóa burette ${titration.open ? 'đang mở' : 'đang đóng'}. Dung dịch trong bình: ${titration.color}.`}
        onPointerDownCapture={onDown}
        onPointerMove={(e) => {
          if (e.buttons === 0) e.currentTarget.style.cursor = scene.current?.pick(e.clientX, e.clientY) ? 'pointer' : 'grab';
        }} />
      <SceneTools scene={scene} state={state} note="Kéo để xoay, bấm vào khóa hoặc lọ chỉ thị" fallback="Hãy dùng Hình phẳng." />
    </div>
  );
}
