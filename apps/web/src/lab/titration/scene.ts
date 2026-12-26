import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreateLathe } from '@babylonjs/core/Meshes/Builders/latheBuilder';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateTube } from '@babylonjs/core/Meshes/Builders/tubeBuilder';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { COL } from '@/lib/draw/colors';
import { LabScene, type MaterialOptions } from '../scene/LabScene';
import { CAPACITY, showPH, tint, type Titration } from './useTitration';

/** Burette: vạch 0 và vạch 50 mL; đầu nhỏ giọt; đáy bình trên máy khuấy */
const ZERO = 3.85;
const FULL = 1.85;
const TIP = 1.36;
const FLOOR = 0.18;
/** Bán kính trong của bình tam giác theo độ cao tính từ đáy */
const flaskRadius = (y: number) => 0.5 - (0.35 * Math.max(0, y - 0.04)) / 0.72;
const surfaceOf = (V: number) => 0.13 + 0.4 * ((10 + V) / 60);

/** Bộ chuẩn độ: chỉ vẽ thể tích, tốc độ chảy, pH và màu do mô hình tính */
export class TitrationScene extends LabScene {
  private readonly naoh: Mesh;
  private readonly handle: Mesh;
  private readonly stream: Mesh;
  private readonly droplet: Mesh;
  private readonly solution: StandardMaterial;
  private readonly meter: ReturnType<LabScene['picture']>;
  private liquid: Mesh | null = null;
  private surface = 0;
  private shown = '';
  private volume = -1;
  private flow = 0;
  /** Quãng rơi của giọt, 0 → 1; null là không có giọt */
  private fall: number | null = null;

  constructor(canvas: HTMLCanvasElement, font: string) {
    super(canvas, font, { beta: 1.3, radius: 7.6, target: [0, 1.9, 0] });
    const { scene } = this;
    const rod = (h: number, d: number) => CreateCylinder('rod', { height: h, diameter: d, tessellation: 28 }, scene);
    const steel = { shine: 0.5 };

    const table = this.put(CreateBox('table', { width: 7, height: 0.3, depth: 3.4 }, scene), '#C79A6B', 0, -0.15, 0);
    table.receiveShadows = true;
    this.shadows.removeShadowCaster(table);

    // Giá đỡ và kẹp
    this.put(CreateBox('foot', { width: 1.5, height: 0.08, depth: 0.9 }, scene), '#4A5368', -0.55, 0.04, 0.55);
    this.put(rod(4.1, 0.07), '#B9BFCC', -0.8, 2.05, 0.55, steel);
    for (const y of [3.3, 2.35]) {
      CreateTube('clamp', { path: [new Vector3(-0.8, y, 0.55), new Vector3(0, y, 0.1)], radius: 0.035, tessellation: 10, cap: Mesh.CAP_ALL }, scene).material =
        this.material('#4A5368', steel);
      this.put(CreateCylinder('ring', { height: 0.1, diameter: 0.24, tessellation: 24 }, scene), '#4A5368', 0, y, 0.03, steel);
    }

    // Burette
    this.naoh = this.put(CreateCylinder('naoh', { height: 1, diameter: 0.15, tessellation: 24 }, scene), '#A9CFE8', 0, 0, 0, { alpha: 0.75, emissive: 0.15 });
    this.glass(CreateCylinder('burette', { height: ZERO - FULL + 0.3, diameter: 0.19, tessellation: 28 }, scene), (ZERO + FULL) / 2);
    const marks = this.picture('marks', 0.34, ZERO - FULL, 170, (ctx, w, h) => {
      ctx.fillStyle = ctx.strokeStyle = COL.text;
      ctx.font = `700 40px ${this.font}`;
      ctx.textBaseline = 'middle';
      for (let v = 0; v <= CAPACITY; v += 1) {
        const y = 3 + (v / CAPACITY) * (h - 6);
        ctx.lineWidth = v % 10 === 0 ? 5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(v % 10 === 0 ? 70 : v % 5 === 0 ? 50 : 32, y);
        ctx.stroke();
        if (v % 10 === 0) ctx.fillText(String(v), 82, Math.min(h - 20, Math.max(20, y)));
      }
    });
    marks.mesh.position.set(0.12, (ZERO + FULL) / 2, -0.11);
    this.put(rod(0.2, 0.08), '#DCE6F5', 0, 1.62, 0, steel);
    this.put(CreateCylinder('tip', { height: 0.2, diameterTop: 0.08, diameterBottom: 0.03, tessellation: 20 }, scene), '#DCE6F5', 0, TIP + 0.1, 0, steel);
    const cock = this.put(rod(0.3, 0.11), '#F3F5FB', 0, 1.64, -0.04, steel);
    cock.rotation.x = Math.PI / 2;
    this.handle = this.put(CreateBox('handle', { width: 0.44, height: 0.09, depth: 0.07 }, scene), '#D3332E', 0, 1.64, -0.21, steel);
    this.target(0.5, 'tap', 0, 1.64, -0.15);

    // Máy khuấy và bình tam giác
    this.put(CreateBox('stirrer', { width: 1.3, height: FLOOR - 0.02, depth: 1.2 }, scene), '#D3DAEA', 0, (FLOOR - 0.02) / 2, 0);
    const outline = [[0, 0], [0.5, 0], [0.53, 0.05], [0.19, 0.76], [0.17, 1], [0.2, 1.03]].map(([x, y]) => new Vector3(x, y, 0));
    const flask = this.glass(CreateLathe('flask', { shape: outline, tessellation: 48, sideOrientation: Mesh.DOUBLESIDE }, scene), FLOOR);
    this.shadows.addShadowCaster(flask);
    this.solution = new StandardMaterial('solution', scene);
    this.solution.alpha = 0.82;
    this.solution.specularColor = new Color3(0.2, 0.2, 0.2);

    this.stream = this.put(CreateCylinder('stream', { height: 1, diameter: 0.025, tessellation: 12 }, scene), '#8FC1E3', 0, 0, 0, { emissive: 0.2 });
    this.droplet = this.put(CreateSphere('droplet', { diameter: 0.07, segments: 12 }, scene), '#6FAEDB', 0, 0, 0, { emissive: 0.25, shine: 0.6 });

    // Lọ chỉ thị
    this.put(rod(0.6, 0.46), '#8A4B1E', 1.7, 0.3, -0.35, { shine: 0.4 });
    this.put(rod(0.12, 0.22), '#23262F', 1.7, 0.66, -0.35);
    this.put(CreateSphere('bulb', { diameter: 0.24, segments: 16 }, scene), '#23262F', 1.7, 0.82, -0.35, { shine: 0.3 });
    this.target(0.95, 'indicator', 1.7, 0.45, -0.35);

    // Máy đo pH và điện cực
    const head = this.put(CreateBox('meter', { width: 0.95, height: 0.6, depth: 0.16 }, scene), COL.ink, -2, 0.36, -0.3, { shine: 0.2 });
    head.rotation.x = 0.35;
    this.meter = this.picture('ph', 0.8, 0.44, 400);
    this.meter.mesh.parent = head;
    this.meter.mesh.position.z = -0.086;
    const cable = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      return new Vector3(-1.9 + 1.68 * t, 0.6 + 2.6 * t * (1 - t) + 1.15 * t, -0.2 + 0.2 * t);
    });
    CreateTube('cable', { path: cable, radius: 0.018, tessellation: 8 }, scene).material = this.material('#23262F');
    // Điện cực nghiêng để lọt qua cổ bình mà không chạm đầu burette
    const probe = this.put(rod(1.52, 0.05), '#4A5368', -0.08, 1.005, 0);
    probe.rotation.z = Math.atan2(0.28, 1.49);

    this.label('NaOH 0,1 mol/L', 0.95, 3.6, 0);
    this.label('Phenolphthalein', 1.7, 1.12, -0.35);
  }

  update({ outputs, open, flow }: Titration): void {
    const { V, pH, pink } = outputs;
    const top = ZERO - (V / CAPACITY) * (ZERO - FULL);
    this.naoh.scaling.y = top - 1.7;
    this.naoh.position.y = (top + 1.7) / 2;
    this.handle.rotation.z = open ? Math.PI / 2 : 0;

    // Mức trong bình đổi chậm nên chỉ dựng lại sau mỗi 0,25 mL
    const step = Math.round(V * 4) / 4;
    const surface = surfaceOf(step);
    if (!this.liquid || surface !== this.surface) {
      this.surface = surface;
      this.liquid?.dispose();
      const shape = [[0, 0.02], [0.47, 0.02], [flaskRadius(0.06) - 0.02, 0.06], [flaskRadius(surface) - 0.02, surface], [0, surface]].map(([x, y]) => new Vector3(x, y, 0));
      this.liquid = CreateLathe('liquid', { shape, tessellation: 40, sideOrientation: Mesh.DOUBLESIDE }, this.scene);
      this.liquid.position.y = FLOOR;
      this.liquid.material = this.solution;
      this.liquid.isPickable = false;
      this.liquid.alphaIndex = 1;
    }
    Color3.LerpToRef(Color3.FromHexString('#CFE3F2'), Color3.FromHexString('#E0348B'), tint(pink), this.solution.diffuseColor);
    this.solution.emissiveColor = this.solution.diffuseColor.scale(0.3);

    // Tốc độ chậm hoặc thêm một giọt thì thấy từng giọt rơi
    const single = !open && this.volume >= 0 && V > this.volume && V - this.volume < 0.06;
    if (single || (open && flow < 0.5 && this.fall === null)) this.fall = 0;
    this.volume = V;
    this.flow = open ? flow : 0;
    const bottom = FLOOR + this.surface;
    this.stream.setEnabled(this.flow >= 0.5 || (this.still && this.flow > 0));
    this.stream.scaling.y = TIP - bottom;
    this.stream.position.y = (TIP + bottom) / 2;
    this.droplet.setEnabled(this.fall !== null && !this.still);

    const text = showPH(pH);
    if (text !== this.shown) {
      this.shown = text;
      this.meter.paint((ctx, w, h) => {
        ctx.fillStyle = '#F7F9EE';
        ctx.fillRect(0, 0, w, h);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = COL.text;
        ctx.font = `700 104px ${this.font}`;
        ctx.fillText(`pH ${text}`, w / 2, h / 2 + 8, w - 24);
      });
    }
    this.redraw();
  }

  override pick(clientX: number, clientY: number) {
    const found = this.hit(clientX, clientY, ['tap', 'indicator']);
    return found.hit ? (found.pickedMesh!.metadata as { kind: 'tap' | 'indicator'; id: string }) : null;
  }

  protected override animate(seconds: number): boolean {
    if (this.fall === null) return false;
    this.fall += seconds / 0.32;
    if (this.fall >= 1) this.fall = this.flow > 0 && this.flow < 0.5 && !this.still ? 0 : null;
    this.droplet.setEnabled(this.fall !== null && !this.still);
    // Rơi nhanh dần: quãng đường tỉ lệ với bình phương thời gian
    if (this.fall !== null) this.droplet.position.y = TIP - 0.03 - (TIP - FLOOR - this.surface) * this.fall ** 2;
    this.redraw();
    return true;
  }

  // ---------- dựng hình ----------
  private put(mesh: Mesh, hex: string, x: number, y: number, z: number, options?: MaterialOptions): Mesh {
    mesh.position.set(x, y, z);
    mesh.material = this.material(hex, options);
    mesh.isPickable = false;
    this.shadows.addShadowCaster(mesh);
    return mesh;
  }

  private glass(mesh: Mesh, y: number): Mesh {
    mesh.position.y = y;
    mesh.material = this.material('#C9DCEC', { alpha: 0.28, shine: 0.9 });
    mesh.isPickable = false;
    mesh.alphaIndex = 2;
    return mesh;
  }

  /** Vùng bấm vô hình, to hơn dụng cụ cho ngón tay */
  private target(diameter: number, kind: string, x: number, y: number, z: number): void {
    const mesh = CreateSphere(kind, { diameter, segments: 8 }, this.scene);
    mesh.position.set(x, y, z);
    mesh.visibility = 0;
    mesh.metadata = { kind, id: kind };
  }

  private label(text: string, x: number, y: number, z: number): void {
    const { mesh } = this.picture('label', 1.7, 0.24, 680, (ctx, w, h) => {
      ctx.font = `700 60px ${this.font}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#FFFFFF';
      ctx.fillStyle = COL.text;
      ctx.strokeText(text, w / 2, h / 2 + 4, w - 20);
      ctx.fillText(text, w / 2, h / 2 + 4, w - 20);
    });
    mesh.position.set(x, y, z);
    mesh.billboardMode = TransformNode.BILLBOARDMODE_ALL;
    mesh.renderingGroupId = 1;
  }
}
