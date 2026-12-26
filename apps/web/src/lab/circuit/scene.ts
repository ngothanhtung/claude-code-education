import '@babylonjs/core/Meshes/instancedMesh';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Matrix, Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder';
import { CreateTube } from '@babylonjs/core/Meshes/Builders/tubeBuilder';
import type { InstancedMesh } from '@babylonjs/core/Meshes/instancedMesh';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { type Component, componentTypeOf, type Numbers } from '@simbook/sim-core';
import { COL } from '@/lib/draw/colors';
import { LabScene, type MaterialOptions } from '../scene/LabScene';
import { flowPeriod, GRID, H, HALF, type Point, W } from './layout';
import { valueOf } from './symbols';
import type { Circuit, Target } from './useCircuit';

export type CircuitView = Pick<Circuit, 'model' | 'components' | 'connections' | 'result' | 'layout' | 'terminals' | 'selected' | 'pending' | 'failed'>;

/** 100 đơn vị trên sơ đồ là 1 đơn vị trong cảnh; tâm bàn ở gốc tọa độ, mép dưới sơ đồ quay về người xem */
const SCALE = 100;
const toWorld = ({ x, y }: Point, height = 0) => new Vector3((x - W / 2) / SCALE, height, (H / 2 - y) / SCALE);
/** Độ cao đầu cọc nối: dây cắm ở đây, con trỏ cũng được chiếu xuống mặt phẳng này */
const POST = 0.32;
const BASE = 0.08;
const VIEW = { beta: 0.58, radius: 10.2 };

/** Vạch màu điện trở theo quy ước quốc tế, 0 → 9 */
const BANDS = ['#1B1B1F', '#7A4A24', '#D3332E', '#E87E22', '#F1CB2B', '#2F9B4B', '#2B5FC0', '#7D4CB4', '#8A8F98', '#FFFFFF'];
const GOLD = '#C9A03C';

interface Part {
  readonly root: TransformNode;
  update(component: Component, outputs?: Numbers): void;
  dispose(): void;
}

interface Wire {
  readonly key: string;
  readonly points: Vector3[];
  readonly lengths: number[];
  readonly meshes: Mesh[];
  marks: InstancedMesh[];
  current: number;
  offset: number;
}

/** Cảnh bàn thí nghiệm: chỉ vẽ trạng thái nhận qua update() và trả lời con trỏ đang chỉ vào đâu */
export class CircuitScene extends LabScene {
  private readonly parts = new Map<string, Part>();
  private readonly wires = new Map<string, Wire>();
  private readonly charge: Mesh;
  private readonly arrow: Mesh;
  private draft: Mesh | null = null;
  private glowTexture: DynamicTexture | null = null;

  constructor(canvas: HTMLCanvasElement, font: string) {
    super(canvas, font, VIEW);
    this.buildTable();
    this.charge = CreateSphere('charge', { diameter: 0.095, segments: 8 }, this.scene);
    this.charge.material = this.material(COL.a, { emissive: 0.45 });
    this.arrow = CreateCylinder('arrow', { height: 0.22, diameterTop: 0, diameterBottom: 0.17, tessellation: 16 }, this.scene);
    this.arrow.material = this.charge.material;
    for (const mesh of [this.charge, this.arrow]) {
      mesh.isVisible = false;
      mesh.isPickable = false;
    }
  }

  // ---------- giao tiếp với React ----------
  update(view: CircuitView): void {
    const { model, components, connections, result, layout, terminals, selected, pending, failed } = view;
    for (const [id, part] of this.parts) {
      if (components.some((c) => c.id === id)) continue;
      part.dispose();
      this.parts.delete(id);
    }
    for (const c of components) {
      let part = this.parts.get(c.id);
      if (!part) this.parts.set(c.id, (part = this.buildPart(c, componentTypeOf(model, c.type).terminals)));
      part.root.position.copyFrom(toWorld(layout[c.id]));
      part.update(c, result.components[c.id]);
      const base = failed.has(c.id) ? '#F0918D' : c.id === selected ? '#A99BE6' : '#D3DAEA';
      for (const mesh of part.root.getChildMeshes(true)) {
        if (mesh.name === 'base') mesh.material = this.material(base);
        if (mesh.name === 'knob') mesh.scaling.setAll(mesh.metadata.id === pending?.from ? 1.6 : 1);
      }
    }

    const at = new Map(terminals.map((t) => [t.end, t]));
    for (const [id, wire] of this.wires) {
      if (!connections.some((c) => c.id === id)) this.dropWire(id, wire);
    }
    for (const { id, from, to } of connections) {
      const [a, b] = [at.get(from)!, at.get(to)!];
      const key = [a.x, a.y, b.x, b.y, id === selected].join();
      let wire = this.wires.get(id);
      if (wire?.key !== key) {
        const offset = wire?.offset ?? 0;
        if (wire) this.dropWire(id, wire);
        const points = curve(toWorld(a, POST), a.side, toWorld(b, POST), b.side);
        wire = { key, points, lengths: lengthsOf(points), meshes: this.buildWire(id, points, id === selected), marks: [], current: 0, offset };
        this.wires.set(id, wire);
      }
      this.setCurrent(wire, result.connections[id]?.I ?? 0);
    }

    this.draft?.dispose();
    this.draft = null;
    const start = pending && at.get(pending.from);
    if (pending && start && Math.hypot(pending.at.x - start.x, pending.at.y - start.y) > 8) {
      this.draft = CreateTube('draft', { path: curve(toWorld(start, POST), start.side, toWorld(pending.at, POST), 0), radius: 0.028, tessellation: 8 }, this.scene);
      this.draft.material = this.material(COL.ink, { emissive: 0.3 });
      this.draft.isPickable = false;
    }
    this.redraw();
  }

  /** Đầu nối được ưu tiên vì nhỏ và nằm sát đầu dây */
  override pick(clientX: number, clientY: number): Target | null {
    const hit = (...kinds: string[]) => this.hit(clientX, clientY, kinds);
    const terminal = hit('terminal');
    const other = hit('component', 'wire');
    const best = terminal.hit && (!other.hit || terminal.distance < other.distance + 0.35) ? terminal : other;
    return best.hit ? (best.pickedMesh!.metadata as Target) : null;
  }

  /** Vị trí con trỏ theo tọa độ sơ đồ; null khi con trỏ chỉ lên trời */
  pointAt(clientX: number, clientY: number): Point | null {
    const { x, y } = this.local(clientX, clientY);
    const { origin, direction } = this.scene.createPickingRay(x, y, Matrix.Identity(), this.camera);
    if (direction.y > -1e-3) return null;
    const p = origin.add(direction.scale((POST - origin.y) / direction.y));
    return { x: p.x * SCALE + W / 2, y: H / 2 - p.z * SCALE };
  }

  /** Điểm trên màn hình của một vị trí ở độ cao đầu nối; ngược với pointAt */
  screenOf(point: Point): { clientX: number; clientY: number } {
    const box = this.canvas.getBoundingClientRect();
    const p = Vector3.Project(toWorld(point, POST), Matrix.Identity(), this.camera.getViewMatrix(true).multiply(this.camera.getProjectionMatrix(true)), this.camera.viewport.toGlobal(box.width, box.height));
    return { clientX: box.left + p.x, clientY: box.top + p.y };
  }

  // ---------- vòng vẽ ----------
  protected override animate(seconds: number): boolean {
    if (this.still || ![...this.wires.values()].some((w) => w.current !== 0)) return false;
    this.moveCharges(seconds);
    return true;
  }

  private moveCharges(seconds: number): void {
    for (const wire of this.wires.values()) {
      if (wire.current === 0) continue;
      const total = wire.lengths.at(-1)!;
      const gap = total / wire.marks.length;
      const step = (GRID / SCALE / flowPeriod(wire.current)) * seconds * Math.sign(wire.current);
      wire.offset = (((wire.offset + step) % gap) + gap) % gap;
      wire.marks.forEach((mark, i) => along(wire, i * gap + wire.offset, mark.position));
    }
  }

  private setCurrent(wire: Wire, current: number): void {
    const total = wire.lengths.at(-1)!;
    const count = current === 0 ? 0 : this.still ? 1 : Math.max(1, Math.round(total / 0.24));
    if (wire.marks.length !== count) {
      wire.marks.forEach((m) => m.dispose());
      wire.marks = Array.from({ length: count }, (_, i) => (this.still ? this.arrow : this.charge).createInstance(`mark${i}`));
      wire.marks.forEach((m) => { m.isPickable = false; });
    }
    wire.current = current;
    if (this.still && count === 1) {
      // Không có chuyển động: một mũi tên giữa dây chỉ chiều dòng điện
      const [mark] = wire.marks;
      along(wire, total / 2, mark.position);
      const ahead = along(wire, total / 2 + 0.05 * Math.sign(current), new Vector3()).subtract(mark.position).normalize();
      mark.rotationQuaternion = Quaternion.FromUnitVectorsToRef(Vector3.Up(), ahead, new Quaternion());
    } else {
      wire.marks.forEach((mark, i) => along(wire, (i * total) / count + (wire.offset % (total / count)), mark.position));
    }
  }

  // ---------- dựng hình ----------
  private buildTable(): void {
    const table = CreateBox('table', { width: 9.4, height: 0.3, depth: 6.2 }, this.scene);
    table.position.y = -0.17;
    table.material = this.material('#C79A6B');
    table.isPickable = false;
    table.receiveShadows = true;

    // Tấm lót kẻ ô khớp với lưới của sơ đồ
    const mat = this.picture('mat', W / SCALE + 0.4, H / SCALE + 0.4, 2100, (ctx, w, h) => {
      const s = w / (W / SCALE + 0.4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = COL.inkLine;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += (GRID / SCALE) * s) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = 0; y <= h; y += (GRID / SCALE) * s) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();
    });
    mat.mesh.rotation.x = Math.PI / 2;
    mat.mesh.position.y = 0;
    mat.mesh.receiveShadows = true;
    mat.material.disableLighting = false;
    mat.material.useAlphaFromDiffuseTexture = false;
    mat.material.emissiveColor = Color3.Black();
    mat.material.specularColor = Color3.Black();
    (mat.material.diffuseTexture as DynamicTexture).hasAlpha = false;
  }

  private buildWire(id: string, path: Vector3[], selected: boolean): Mesh[] {
    const line = CreateTube('wire', { path, radius: selected ? 0.05 : 0.032, tessellation: 10, cap: Mesh.CAP_ALL }, this.scene);
    line.material = selected ? this.material(COL.ink, { emissive: 0.25 }) : this.material('#2E3A5C', { shine: 0.25 });
    line.isPickable = false;
    this.shadows.addShadowCaster(line);
    const hit = CreateTube('wire-hit', { path, radius: 0.1, tessellation: 6 }, this.scene);
    hit.visibility = 0;
    hit.metadata = { kind: 'wire', id } satisfies Target;
    return [line, hit];
  }

  private dropWire(id: string, wire: Wire): void {
    wire.marks.forEach((m) => m.dispose());
    wire.meshes.forEach((m) => { this.shadows.removeShadowCaster(m); m.dispose(); });
    this.wires.delete(id);
  }

  /** Đế nhựa, hai cọc nối, nhãn và phần thân riêng của từng loại linh kiện */
  private buildPart(c: Component, terminals: readonly string[]): Part {
    const { scene } = this;
    const root = new TransformNode(c.id, scene);
    const owned: { dispose(): void }[] = [];
    const put = (mesh: Mesh, hex: string | null, x: number, y: number, z = 0, options?: MaterialOptions) => {
      mesh.parent = root;
      mesh.position.set(x, y, z);
      if (hex) mesh.material = this.material(hex, options);
      return mesh;
    };
    const rod = (name: string, length: number, diameter: number) => {
      const mesh = CreateCylinder(name, { height: length, diameter, tessellation: 28 }, scene);
      mesh.rotation.z = Math.PI / 2;
      return mesh;
    };

    put(CreateBox('base', { width: 0.98, height: BASE, depth: 0.52 }, scene), '#D3DAEA', 0, BASE / 2 + 0.005);
    terminals.forEach((t, i) => {
      const x = ((i === 0 ? -1 : 1) * HALF) / SCALE;
      const hex = t === 'plus' ? '#D3332E' : t === 'minus' ? '#23262F' : '#B78B3A';
      const target: Target = { kind: 'terminal', id: `${c.id}.${t}` };
      put(CreateCylinder('post', { height: POST - BASE, diameter: 0.09, tessellation: 20 }, scene), '#B9BFCC', x, (POST + BASE) / 2, 0, { shine: 0.5 });
      const knob = put(CreateCylinder('knob', { height: 0.11, diameter: 0.17, tessellation: 24 }, scene), hex, x, POST - 0.07, 0, { shine: 0.3 });
      knob.metadata = target;
      const hit = put(CreateSphere('hit', { diameter: 0.38, segments: 8 }, scene), null, x, POST - 0.04);
      hit.visibility = 0;
      hit.metadata = target;
      if (t === 'plus' || t === 'minus') {
        const sign = this.picture('sign', 0.16, 0.16, 64, (ctx, w) => {
          ctx.fillStyle = hex;
          ctx.fillRect(w * 0.15, w * 0.42, w * 0.7, w * 0.16);
          if (t === 'plus') ctx.fillRect(w * 0.42, w * 0.15, w * 0.16, w * 0.7);
        });
        owned.push(sign);
        put(sign.mesh, null, x, BASE + 0.012, -0.17).rotation.x = Math.PI / 2;
      }
    });

    const refresh = this.buildBody(c.type, put, rod, owned);

    // Nhãn luôn quay về người xem và vẽ đè lên trên để không bị che
    const label = this.picture('label', 1.5, 0.27, 600);
    owned.push(label);
    put(label.mesh, null, 0, c.type === 'lamp' ? 1 : c.type === 'switch' ? 0.8 : 0.72, 0.1);
    label.mesh.billboardMode = TransformNode.BILLBOARDMODE_ALL;
    label.mesh.renderingGroupId = 1;

    for (const mesh of root.getChildMeshes()) {
      if (mesh.visibility === 0 || mesh.metadata?.kind === 'terminal') continue;
      if (mesh.isPickable) mesh.metadata = { kind: 'component', id: c.id } satisfies Target;
      if (mesh.isPickable && mesh.name !== 'glass') this.shadows.addShadowCaster(mesh);
    }

    let shown = '';
    return {
      root,
      update: (component, outputs) => {
        refresh(component, outputs);
        // Số chỉ của đồng hồ đã hiện trên mặt đồng hồ
        const [name, value] = [component.id, component.type === 'ammeter' || component.type === 'voltmeter' ? '' : valueOf(component, outputs)];
        if (shown === name + value) return;
        shown = name + value;
        label.paint((ctx, w, h) => this.write(ctx, w, h, name, value));
      },
      dispose: () => {
        root.getChildMeshes().forEach((m) => this.shadows.removeShadowCaster(m));
        owned.forEach((o) => o.dispose());
        root.dispose();
      },
    };
  }

  private write(ctx: CanvasRenderingContext2D, w: number, h: number, name: string, value: string): void {
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 16;
    ctx.strokeStyle = '#FFFFFF';
    // Chỉ số dưới tự vẽ: phông chữ không có sẵn ₁ ₂ ₃
    const [, letter, index] = /^(\D+)(\d*)$/.exec(name) ?? [name, name, ''];
    const words = [
      { text: letter, font: `800 68px ${this.font}`, color: COL.ink, down: 0, gap: 1 },
      { text: index, font: `800 44px ${this.font}`, color: COL.ink, down: 18, gap: 18 },
      { text: value, font: `700 68px ${this.font}`, color: COL.text, down: 0, gap: 0 },
    ].map((x) => { ctx.font = x.font; return { ...x, width: ctx.measureText(x.text).width }; });
    const total = words.reduce((sum, x) => sum + x.width + x.gap, 0);
    const scale = Math.min(1, (w - 24) / total);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, scale);
    let x = -total / 2;
    for (const { text, font, color, down, width, gap } of words) {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.strokeText(text, x, 4 + down);
      ctx.fillText(text, x, 4 + down);
      x += width + gap;
    }
    ctx.restore();
  }

  private buildBody(
    type: string,
    put: (mesh: Mesh, hex: string | null, x: number, y: number, z?: number, options?: MaterialOptions) => Mesh,
    rod: (name: string, length: number, diameter: number) => Mesh,
    owned: { dispose(): void }[],
  ): (component: Component, outputs?: Numbers) => void {
    const { scene } = this;
    switch (type) {
      case 'battery':
        put(rod('cell', 0.38, 0.28), '#2C3350', 0.07, 0.24, 0, { shine: 0.35 });
        put(rod('cell', 0.16, 0.282), GOLD, -0.2, 0.24, 0, { shine: 0.5 });
        put(rod('cell', 0.04, 0.1), '#B9BFCC', -0.29, 0.24, 0, { shine: 0.6 });
        return () => {};

      case 'switch': {
        for (const x of [-0.22, 0.22]) put(CreateBox('clip', { width: 0.07, height: 0.16, depth: 0.13 }, scene), GOLD, x, 0.16, 0, { shine: 0.5 });
        const hinge = put(CreateBox('hinge', { size: 0.02 }, scene), GOLD, -0.22, 0.21);
        const blade = CreateBox('blade', { width: 0.5, height: 0.035, depth: 0.06 }, scene);
        blade.material = this.material('#C98B4A', { shine: 0.6 });
        blade.parent = hinge;
        blade.position.x = 0.24;
        const handle = CreateCylinder('handle', { height: 0.15, diameter: 0.09, tessellation: 20 }, scene);
        handle.material = this.material('#23262F', { shine: 0.3 });
        handle.parent = hinge;
        handle.position.set(0.47, 0.08, 0);
        return ({ parameters }) => { hinge.rotation.z = parameters.closed >= 0.5 ? 0 : 0.75; };
      }

      case 'resistor': {
        put(rod('lead', 0.8, 0.03), '#B9BFCC', 0, 0.24, 0, { shine: 0.6 });
        put(rod('body', 0.46, 0.2), '#E4CFA4', 0, 0.24);
        const bands = [-0.15, -0.07, 0.01, 0.15].map((x) => put(rod('band', 0.04, 0.207), GOLD, x, 0.24));
        // R là số nguyên 1–100: hai chữ số có nghĩa, bậc nhân, sai số (nhũ vàng)
        return ({ parameters: { R } }) => {
          const power = R < 10 ? -1 : R < 100 ? 0 : 1;
          const digits = Math.round(R / 10 ** power);
          const colors = [BANDS[Math.floor(digits / 10)], BANDS[digits % 10], power < 0 ? GOLD : BANDS[power]];
          colors.forEach((hex, i) => { bands[i].material = this.material(hex); });
        };
      }

      case 'lamp': {
        put(CreateCylinder('socket', { height: 0.16, diameter: 0.22, tessellation: 28 }, scene), '#9AA1B2', 0, 0.16, 0, { shine: 0.5 });
        const filament = put(CreateTorus('filament', { diameter: 0.12, thickness: 0.022, tessellation: 20 }, scene), null, 0, 0.44);
        filament.rotation.x = Math.PI / 2;
        const glass = put(CreateSphere('glass', { diameter: 0.44, segments: 24 }, scene), null, 0, 0.44);
        const hot = new StandardMaterial('filament', scene);
        const bulb = new StandardMaterial('glass', scene);
        bulb.specularColor = new Color3(0.7, 0.7, 0.7);
        filament.material = hot;
        glass.material = bulb;
        const halo = this.glow(1.5);
        halo.mesh.billboardMode = TransformNode.BILLBOARDMODE_ALL;
        put(halo.mesh, null, 0, 0.44);
        const pool = this.glow(2.4);
        put(pool.mesh, null, 0, 0.012).rotation.x = Math.PI / 2;
        owned.push(hot, bulb, halo.material, pool.material);
        const [cold, bright] = [Color3.FromHexString('#8A8F98'), Color3.FromHexString(COL.mark)];
        const paleGlass = Color3.FromHexString('#DCE6F5');
        return ({ parameters }, outputs) => {
          const glow = Math.min(1, (outputs?.P ?? 0) / parameters.Pn);
          hot.diffuseColor = cold;
          hot.emissiveColor = Color3.FromHexString('#FF9A2E').scale(Math.min(1, glow * 3));
          bulb.diffuseColor = Color3.Lerp(paleGlass, bright, glow);
          bulb.emissiveColor = bright.scale(glow * 0.75);
          bulb.alpha = 0.34 + 0.5 * glow;
          halo.material.alpha = 0.85 * glow;
          pool.material.alpha = 0.6 * glow;
          halo.mesh.setEnabled(glow > 0);
          pool.mesh.setEnabled(glow > 0);
        };
      }

      default: {
        // Đồng hồ: mặt nghiêng về người xem, số lấy nguyên từ mô hình
        const head = put(CreateBox('head', { width: 0.6, height: 0.4, depth: 0.12 }, scene), type === 'ammeter' ? COL.b : COL.ink, 0, 0.27, 0.03, { shine: 0.2 });
        head.rotation.x = 0.8;
        const face = this.picture('face', 0.53, 0.33, 320);
        owned.push(face);
        face.mesh.parent = head;
        face.mesh.position.z = -0.064;
        let shown = '';
        return (component, outputs) => {
          const value = valueOf(component, outputs);
          if (shown === value) return;
          shown = value;
          face.paint((ctx, w, h) => {
            ctx.fillStyle = '#F7F9EE';
            ctx.fillRect(0, 0, w, h);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = COL.text;
            ctx.font = `700 84px ${this.font}`;
            ctx.fillText(value, w / 2, h / 2 + 6, w - 24);
          });
        };
      }
    }
  }

  /** Quầng sáng mờ dần ra ngoài; các đèn dùng chung một ảnh */
  private glow(size: number) {
    if (!this.glowTexture) {
      const t = (this.glowTexture = new DynamicTexture('glow', 256, this.scene, true));
      t.hasAlpha = true;
      const ctx = t.getContext() as unknown as CanvasRenderingContext2D;
      const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
      g.addColorStop(0, 'rgba(255, 221, 87, 0.95)');
      g.addColorStop(0.45, 'rgba(255, 227, 110, 0.4)');
      g.addColorStop(1, 'rgba(255, 227, 110, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      t.update();
    }
    const material = new StandardMaterial('glow', this.scene);
    material.diffuseTexture = this.glowTexture;
    material.useAlphaFromDiffuseTexture = true;
    material.emissiveColor = Color3.White();
    material.disableLighting = true;
    const mesh = CreatePlane('glow', { size }, this.scene);
    mesh.material = material;
    mesh.isPickable = false;
    return { mesh, material };
  }
}

// ---------- đường cong của dây ----------
/** Dây mềm vồng lên: rời cọc về phía ngoài linh kiện, càng xa càng vồng cao để vượt qua các linh kiện ở giữa */
function curve(a: Vector3, sideA: number, b: Vector3, sideB: number): Vector3[] {
  const reach = Vector3.Distance(a, b);
  const lift = new Vector3(0, 0.18 + reach * 0.24, 0);
  const out = Math.min(0.55, 0.15 + reach * 0.16);
  const p = a.add(lift).addInPlaceFromFloats(sideA * out, 0, 0);
  const q = b.add(lift).addInPlaceFromFloats(sideB * out, 0, 0);
  return Array.from({ length: 33 }, (_, i) => {
    const t = i / 32;
    const u = 1 - t;
    return a.scale(u * u * u).addInPlace(p.scale(3 * u * u * t)).addInPlace(q.scale(3 * u * t * t)).addInPlace(b.scale(t * t * t));
  });
}

const lengthsOf = (points: readonly Vector3[]): number[] =>
  points.reduce<number[]>((sum, p, i) => [...sum, i === 0 ? 0 : sum[i - 1] + Vector3.Distance(p, points[i - 1])], []);

/** Vị trí cách đầu dây một quãng `distance`, đo dọc theo dây */
function along({ points, lengths }: Pick<Wire, 'points' | 'lengths'>, distance: number, out: Vector3): Vector3 {
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < distance) i++;
  const t = (distance - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
  return Vector3.LerpToRef(points[i - 1], points[i], t, out);
}
