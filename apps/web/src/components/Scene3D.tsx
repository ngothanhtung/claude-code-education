'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { uiFont } from '@/app/fonts';

/** Vị trí camera ban đầu: nhìn thẳng, hơi từ trên xuống. Vùng nhìn thấy ở gốc tọa độ rộng khoảng 11 × 7 đơn vị. */
const CAMERA: [number, number, number] = [0, 3.4, 12];
/** Góc nhìn xuống của camera; nghiêng hình phẳng đi góc này thì hình quay thẳng về người xem */
export const CAMERA_TILT = Math.atan2(CAMERA[1], CAMERA[2]);
const MIN_DIST = 6;
const MAX_DIST = 20;

function hasWebGL() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

/** Kéo chuột / chạm để xoay. Con lăn vẫn cuộn trang (phóng to bằng nút). */
function Orbit({ api }: { api: RefObject<OrbitControls | null> }) {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);

  useLayoutEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.addEventListener('change', () => invalidate());
    controls.saveState();
    api.current = controls;
    return () => {
      controls.dispose();
      api.current = null;
    };
  }, [camera, gl, invalidate, api]);

  return null;
}

interface Scene3DProps {
  /** mô tả cho trình đọc màn hình */
  label: string;
  /** câu ngắn phía trên hình: bước đang xem */
  caption: string;
  children: ReactNode;
}

/**
 * Khung cảnh 3D của bài học (three.js qua React Three Fiber), thay cho SimCanvas khi bài cần không gian ba chiều.
 * Chỉ vẽ lại khi số liệu đổi hoặc khi xoay hình (frameloop="demand").
 * Import bằng next/dynamic với ssr: false để three.js chỉ tải ở bài dùng tới.
 */
export default function Scene3D({ label, caption, children }: Scene3DProps) {
  const controls = useRef<OrbitControls | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unsupported'>('loading');

  // Nhãn là ảnh vẽ bằng canvas nên phải chờ font chữ tải xong
  useEffect(() => {
    let cancelled = false;
    const start = () => {
      if (!cancelled) setStatus(hasWebGL() ? 'ready' : 'unsupported');
    };
    document.fonts.load(`700 40px ${uiFont.style.fontFamily}`, 'rhlπ đườ').then(start, start);
    return () => {
      cancelled = true;
    };
  }, []);

  const zoom = (factor: number) => {
    const c = controls.current;
    if (!c) return;
    const d = Math.min(MAX_DIST, Math.max(MIN_DIST, c.object.position.length() * factor));
    c.object.position.setLength(d);
    c.update();
  };

  return (
    <div className="scene3d">
      <div className="scene3d-view" role="img" aria-label={label}>
        {status === 'ready' && (
          <Canvas flat frameloop="demand" dpr={[1, 2]} camera={{ position: CAMERA, fov: 32 }}>
            <ambientLight intensity={1.9} />
            <directionalLight position={[4, 8, 7]} intensity={1.6} />
            <Orbit api={controls} />
            {children}
          </Canvas>
        )}
        {status === 'unsupported' && (
          <p className="scene3d-fallback">Trình duyệt này không hiển thị được hình 3D (WebGL đang tắt).</p>
        )}
      </div>
      <p className="scene3d-caption">{caption}</p>
      {status === 'ready' && (
        <div className="scene3d-tools">
          <span>Kéo để xoay hình</span>
          <button type="button" onClick={() => zoom(1 / 1.15)} aria-label="Phóng to">+</button>
          <button type="button" onClick={() => zoom(1.15)} aria-label="Thu nhỏ">−</button>
          <button type="button" onClick={() => controls.current?.reset()}>Góc nhìn đầu</button>
        </div>
      )}
    </div>
  );
}
