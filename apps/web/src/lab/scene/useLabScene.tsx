'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';
import { uiFont } from '@/app/fonts';
import type { LabScene } from './LabScene';

type State = 'loading' | 'ready' | 'unsupported';

/** Gắn một cảnh Babylon vào thẻ div `holder` và gọi `sync` sau mỗi lần React vẽ */
export function useLabScene<S extends LabScene>(create: new (canvas: HTMLCanvasElement, font: string) => S, sync: (scene: S) => void) {
  const holder = useRef<HTMLDivElement>(null);
  const scene = useRef<S | null>(null);
  const latest = useRef(sync);
  const [state, setState] = useState<State>('loading');

  useEffect(() => {
    latest.current = sync;
    if (scene.current) sync(scene.current);
  });

  useEffect(() => {
    const box = holder.current!;
    const Create = create;
    let stop = () => {};
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      try {
        box.append(canvas);
        const s = new Create(canvas, uiFont.style.fontFamily);
        latest.current(s);
        scene.current = s;
        const observer = new ResizeObserver(() => s.resize());
        observer.observe(box);
        stop = () => { observer.disconnect(); scene.current = null; s.dispose(); canvas.remove(); };
        setState('ready');
      } catch (e) {
        console.error(e);
        canvas.remove();
        setState('unsupported');
      }
    };
    // Nhãn vẽ bằng canvas nên phải chờ phông chữ
    document.fonts.load(`700 40px ${uiFont.style.fontFamily}`, 'Đ1 Ωđóng mở').then(start, start);
    return () => { cancelled = true; stop(); };
  }, [create]);

  return { holder, scene, state };
}

export function SceneTools({ scene, state, note, fallback }: { scene: RefObject<LabScene | null>; state: State; note: string; fallback: string }) {
  if (state === 'unsupported') {
    return <p className="scene3d-fallback">Trình duyệt này không hiển thị được hình 3D (WebGL đang tắt). {fallback}</p>;
  }
  if (state === 'loading') return null;
  return (
    <div className="scene3d-tools">
      <span>{note}</span>
      <button type="button" onClick={() => scene.current?.zoom(1 / 1.15)} aria-label="Phóng to">+</button>
      <button type="button" onClick={() => scene.current?.zoom(1.15)} aria-label="Thu nhỏ">−</button>
      <button type="button" onClick={() => scene.current?.look('top')}>Từ trên xuống</button>
      <button type="button" onClick={() => scene.current?.look('front')}>Góc nhìn đầu</button>
    </div>
  );
}
