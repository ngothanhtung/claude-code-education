import '@babylonjs/core/Culling/ray';
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent';
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { Camera } from '@babylonjs/core/Cameras/camera';
import { Engine } from '@babylonjs/core/Engines/engine';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { Scene } from '@babylonjs/core/scene';

export interface MaterialOptions {
  emissive?: number;
  shine?: number;
  alpha?: number;
}

export interface ViewOptions {
  /** Góc nghiêng so với phương thẳng đứng, radian */
  beta: number;
  radius: number;
  target?: [number, number, number];
}

/** Nhìn từ phía người ngồi trước bàn */
const FRONT = -Math.PI / 2;

/**
 * Nền chung của các phòng thí nghiệm Babylon.js: camera, đèn, bóng đổ, vật liệu, nhãn và vòng vẽ theo nhu cầu.
 * Lớp con dựng dụng cụ và chỉ vẽ số liệu nhận được, không tự tính khoa học.
 */
export abstract class LabScene {
  protected readonly engine: Engine;
  protected readonly scene: Scene;
  protected readonly camera: ArcRotateCamera;
  protected readonly shadows: ShadowGenerator;
  protected readonly still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly materials = new Map<string, StandardMaterial>();
  private frames = 3;

  /** Báo lỗi nếu trình duyệt không có WebGL */
  constructor(protected readonly canvas: HTMLCanvasElement, protected readonly font: string, private readonly view: ViewOptions) {
    this.engine = new Engine(canvas, true);
    this.engine.setHardwareScalingLevel(1 / Math.min(devicePixelRatio || 1, 2));
    this.scene = new Scene(this.engine);
    this.scene.clearColor = Color4.FromHexString('#DFE6F4FF');
    this.scene.skipPointerMovePicking = true;

    const camera = (this.camera = new ArcRotateCamera('camera', FRONT, view.beta, view.radius, new Vector3(...(view.target ?? [0, 0, 0])), this.scene));
    camera.fovMode = Camera.FOVMODE_HORIZONTAL_FIXED;
    camera.fov = 0.92;
    camera.minZ = 0.1;
    camera.lowerBetaLimit = 0.05;
    camera.upperBetaLimit = 1.5;
    camera.lowerRadiusLimit = view.radius * 0.4;
    camera.upperRadiusLimit = view.radius * 1.4;
    camera.panningSensibility = 0;
    // Con lăn vẫn cuộn trang, phóng to bằng nút hoặc chụm hai ngón như các hình 3D khác
    camera.inputs.removeByType('ArcRotateCameraMouseWheelInput');
    camera.inputs.removeByType('ArcRotateCameraKeyboardMoveInput');
    camera.attachControl(true);

    const sky = new HemisphericLight('sky', new Vector3(0, 1, -0.3), this.scene);
    sky.intensity = 0.62;
    sky.groundColor = Color3.FromHexString('#9AA3BE');
    const sun = new DirectionalLight('sun', new Vector3(-0.45, -1, 0.5), this.scene);
    sun.position = new Vector3(4, 8, -5);
    sun.intensity = 0.55;
    // Dải chiều sâu ôm sát vật đổ bóng; mặc định lấy theo camera, quá rộng nên mất bóng
    sun.autoCalcShadowZBounds = true;
    this.shadows = new ShadowGenerator(2048, sun);
    this.shadows.usePercentageCloserFiltering = true;
    this.shadows.setDarkness(0.45);
    this.shadows.bias = 0.002;

    this.engine.runRenderLoop(() => this.tick());
  }

  /** Vật bấm được dưới con trỏ, đọc từ mesh.metadata = { kind, id } */
  abstract pick(clientX: number, clientY: number): { kind: string; id: string } | null;

  zoom(factor: number): void {
    const { camera } = this;
    camera.radius = Math.min(camera.upperRadiusLimit!, Math.max(camera.lowerRadiusLimit!, camera.radius * factor));
    this.redraw();
  }

  /** `top`: nhìn thẳng từ trên xuống, giống sơ đồ */
  look(from: 'front' | 'top'): void {
    this.camera.alpha = FRONT;
    this.camera.beta = from === 'top' ? this.camera.lowerBetaLimit! : this.view.beta;
    this.camera.radius = this.view.radius;
    this.redraw();
  }

  resize(): void {
    this.engine.resize();
    this.redraw();
  }

  dispose(): void {
    this.scene.dispose();
    this.engine.dispose();
  }

  /** Chuyển động riêng của cảnh; trả về true nếu cần vẽ tiếp khung sau */
  protected animate(_seconds: number): boolean {
    return false;
  }

  /** Có thay đổi: vẽ lại vài khung rồi nghỉ */
  protected redraw(): void {
    this.frames = 3;
  }

  /** Chỉ vẽ khi có thay đổi, camera còn trôi hoặc cảnh đang chuyển động */
  private tick(): void {
    const { camera } = this;
    const moving = this.animate(Math.min(this.engine.getDeltaTime(), 100) / 1000);
    const turning = camera.inertialAlphaOffset !== 0 || camera.inertialBetaOffset !== 0 || camera.inertialRadiusOffset !== 0;
    if (this.frames <= 0 && !moving && !turning) return;
    this.scene.render();
    this.frames = this.scene.isReady() ? this.frames - 1 : 3;
  }

  protected hit(clientX: number, clientY: number, kinds: readonly string[]) {
    const { x, y } = this.local(clientX, clientY);
    return this.scene.pick(x, y, (m: AbstractMesh) => m.isPickable && m.isEnabled() && kinds.includes(m.metadata?.kind));
  }

  protected local(clientX: number, clientY: number): { x: number; y: number } {
    const box = this.canvas.getBoundingClientRect();
    return { x: clientX - box.left, y: clientY - box.top };
  }

  protected material(hex: string, { emissive = 0, shine = 0.08, alpha = 1 }: MaterialOptions = {}): StandardMaterial {
    const key = `${hex}/${emissive}/${shine}/${alpha}`;
    let m = this.materials.get(key);
    if (!m) {
      m = new StandardMaterial(key, this.scene);
      m.diffuseColor = Color3.FromHexString(hex);
      m.emissiveColor = m.diffuseColor.scale(emissive);
      m.specularColor = new Color3(shine, shine, shine);
      m.alpha = alpha;
      this.materials.set(key, m);
    }
    return m;
  }

  /** Tấm phẳng mang hình vẽ từ canvas 2D, không chịu ánh sáng */
  protected picture(name: string, width: number, height: number, pixels: number, draw?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
    const size = { width: pixels, height: Math.round((pixels * height) / width) };
    const texture = new DynamicTexture(name, size, this.scene, true);
    texture.hasAlpha = true;
    texture.anisotropicFilteringLevel = 8;
    const material = new StandardMaterial(name, this.scene);
    material.diffuseTexture = texture;
    material.useAlphaFromDiffuseTexture = true;
    material.emissiveColor = Color3.White();
    material.disableLighting = true;
    const mesh = CreatePlane(name, { width, height }, this.scene);
    mesh.material = material;
    mesh.isPickable = false;
    const paint = (fn: NonNullable<typeof draw>) => {
      const ctx = texture.getContext() as unknown as CanvasRenderingContext2D;
      ctx.clearRect(0, 0, size.width, size.height);
      fn(ctx, size.width, size.height);
      texture.update();
    };
    if (draw) paint(draw);
    return { mesh, material, paint, dispose: () => { texture.dispose(); material.dispose(); } };
  }
}
