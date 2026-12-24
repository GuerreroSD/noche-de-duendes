import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export type Vec = readonly [x: number, y: number, z: number];

/** Color fijo, o según el punto a lo largo y alrededor de la forma (de 0 a 1). */
export type Paint = string | ((along: number, around: number) => string);

const shine = new Map<string, number>();

/** Da brillo a un color: metal, caramelo, ojos… El resto queda mate, como fieltro. */
export function shiny(color: string, amount: number): string {
  shine.set(color, amount);
  return color;
}

const linear = new Map<string, THREE.Color>();
function toLinear(color: string): THREE.Color {
  let value = linear.get(color);
  if (!value) linear.set(color, (value = new THREE.Color(color)));
  return value;
}

/** Bultos que tapan la luz a lo que tienen cerca; los comparten todas las partes del personaje. */
export class Shade {
  readonly bumps: { x: number; y: number; z: number; r: number; shape: number }[] = [];
  shapes = 0;
}

interface Place {
  scale?: Vec;
  /** Giro en radianes sobre x, y, z. */
  turn?: Vec;
}

interface Point {
  position: THREE.Vector3;
  normal: THREE.Vector3;
}

/** Modela con formas sencillas y las junta en una sola malla con color y sombras suaves. */
export class Figure {
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  private shapes: number[] = [];
  private index: number[] = [];

  constructor(
    private detail: number,
    private shade = new Shade(),
  ) {}

  private n(count: number, least = 5): number {
    return Math.max(least, Math.round(count * this.detail));
  }

  private vertex({ position, normal }: Point, color: string): number {
    this.positions.push(position.x, position.y, position.z);
    this.normals.push(normal.x, normal.y, normal.z);
    const { r, g, b } = toLinear(color);
    this.colors.push(r, g, b, shine.get(color) ?? 0);
    this.shapes.push(this.shade.shapes);
    return this.shapes.length - 1;
  }

  private bump(x: number, y: number, z: number, r: number): void {
    this.shade.bumps.push({ x, y, z, r, shape: this.shade.shapes });
  }

  /** Superficie de filas y columnas; por fuera se ve la cara que sube de izquierda a derecha. */
  private surface(
    rows: number,
    columns: number,
    paint: Paint,
    point: (row: number, column: number) => Point,
    at: Vec = [0, 0, 0],
    { scale = [1, 1, 1], turn = [0, 0, 0] }: Place = {},
  ): this {
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(...at),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),
      new THREE.Vector3(...scale),
    );
    const normals = new THREE.Matrix3().getNormalMatrix(matrix);
    const points = Array.from({ length: (rows + 1) * (columns + 1) }, (_, i) => {
      const { position, normal } = point(Math.floor(i / (columns + 1)) / rows, (i % (columns + 1)) / columns);
      return { position: position.applyMatrix4(matrix), normal: normal.applyMatrix3(normals).normalize() };
    });
    const flat = typeof paint === 'string' ? points.map((p) => this.vertex(p, paint)) : null;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const a = row * (columns + 1) + column;
        let corners = [a, a + columns + 1, a + 1, a + columns + 2];
        if (flat) corners = corners.map((i) => flat[i]);
        else {
          const color = (paint as Exclude<Paint, string>)((row + 0.5) / rows, (column + 0.5) / columns);
          corners = corners.map((i) => this.vertex(points[i], color));
        }
        const [low, high, lowNext, highNext] = corners;
        this.index.push(low, high, lowNext, lowNext, high, highNext);
      }
    }
    this.shade.shapes++;
    return this;
  }

  ball(paint: Paint, r: number, at: Vec, scale: Vec = [1, 1, 1], turn: Vec = [0, 0, 0]): this {
    const size = r < 0.03 ? 7 : r < 0.07 ? 11 : r < 0.13 ? 16 : 22;
    this.bump(at[0], at[1], at[2], r * Math.min(...scale));
    return this.surface(this.n(size * 0.7, 4), this.n(size), paint, (row, column) => {
      const up = (row - 0.5) * Math.PI;
      const around = column * Math.PI * 2;
      const normal = new THREE.Vector3(Math.cos(up) * Math.cos(around), Math.sin(up), Math.cos(up) * Math.sin(around));
      return { position: normal.clone().multiplyScalar(r), normal };
    }, at, { scale, turn });
  }

  /** Media bola con la base hacia abajo: párpados y cascos. */
  dome(paint: Paint, r: number, at: Vec, scale: Vec = [1, 1, 1]): this {
    return this.surface(this.n(6, 4), this.n(14, 8), paint, (row, column) => {
      const up = (row * Math.PI) / 2;
      const around = column * Math.PI * 2;
      const normal = new THREE.Vector3(Math.cos(up) * Math.cos(around), Math.sin(up), Math.cos(up) * Math.sin(around));
      return { position: normal.clone().multiplyScalar(r), normal };
    }, at, { scale });
  }

  /**
   * Tubo suave por varios puntos, con un radio para cada uno y extremos redondeados: brazos,
   * gorros, cuernos, bigotes… `flat` lo aplasta de delante a atrás y `cut` deja los extremos rectos.
   */
  tube(paint: Paint, points: readonly Vec[], radii: readonly number[], { sides = 10, steps = points.length * 4, flat = 1, cut = false } = {}): this {
    const path = points.map((p) => new THREE.Vector3(...p));
    const curve = path.length === 2
      ? new THREE.LineCurve3(path[0], path[1])
      : new THREE.CatmullRomCurve3(path, false, 'centripetal');
    const length = this.n(steps, path.length === 2 ? 1 : 4);
    const { normals, binormals, tangents } = curve.computeFrenetFrames(length);
    const radiusAt = (u: number) => {
      const t = curve.getUtoTmapping(u) * (radii.length - 1);
      const i = Math.min(radii.length - 2, Math.floor(t));
      return THREE.MathUtils.lerp(radii[i], radii[i + 1], THREE.MathUtils.smoothstep(t - i, 0, 1) * 0.5 + (t - i) * 0.5);
    };
    // Cada anillo: punto de la curva, radio, y cuánto mira la normal hacia los extremos.
    const rings: { i: number; push: number; r: number; lean: number }[] = [];
    const start = radiusAt(0);
    const end = radiusAt(1);
    const caps = !cut && (start > 0.02 || end > 0.02) ? [0, 0.35, 0.75] : [0];
    const bulge = cut ? 0 : 1;
    for (const c of caps) {
      const angle = (c * Math.PI) / 2;
      rings.push({ i: 0, push: -start * Math.cos(angle) * bulge, r: start * Math.sin(angle), lean: -Math.cos(angle) });
    }
    for (let i = 0; i <= length; i++) rings.push({ i, push: 0, r: radiusAt(i / length), lean: 0 });
    for (const c of [...caps].reverse()) {
      const angle = (c * Math.PI) / 2;
      rings.push({ i: length, push: end * Math.cos(angle) * bulge, r: end * Math.sin(angle), lean: Math.cos(angle) });
    }
    const spacing = curve.getLength();
    const bumps = Math.max(2, Math.ceil(spacing / (Math.max(...radii) * 1.6)));
    for (let i = 0; i < bumps; i++) {
      const u = i / (bumps - 1);
      const { x, y, z } = curve.getPointAt(u);
      this.bump(x, y, points[0][2] + (z - points[0][2]) * flat, radiusAt(u) * flat);
    }
    const last = rings.length - 1;
    const centers = rings.map(({ i }) => curve.getPointAt(i / length));
    const painted: Paint = typeof paint === 'string'
      ? paint
      : (along, around) => paint(rings[Math.floor(along * last)].i / length, around);
    return this.surface(last, this.n(sides, 4), painted, (row, column) => {
      const ring = Math.round(row * last);
      const { i, push, r, lean } = rings[ring];
      const angle = column * Math.PI * 2;
      const side = normals[i].clone().multiplyScalar(Math.cos(angle)).addScaledVector(binormals[i], -Math.sin(angle));
      const position = centers[ring].clone().addScaledVector(tangents[i], push).addScaledVector(side, r);
      const normal = side.multiplyScalar(Math.sqrt(1 - lean * lean)).addScaledVector(tangents[i], lean);
      position.z = points[0][2] + (position.z - points[0][2]) * flat;
      normal.z /= flat;
      return { position, normal };
    });
  }

  /** Pincho recto. */
  spike(paint: Paint, from: Vec, to: Vec, r: number, sides = 6): this {
    return this.tube(paint, [from, to], [r, r * 0.06], { sides, steps: 1 });
  }

  /** Cuerpo torneado: perfil de [radio, altura] de abajo arriba. `arc` recorta un trozo, con 0 al frente. */
  lathe(
    paint: Paint,
    profile: readonly (readonly [r: number, y: number])[],
    { at = [0, 0, 0] as Vec, scale = [1, 1, 1] as Vec, turn = [0, 0, 0] as Vec, sides = 26, arc = null as [number, number] | null, sharp = false } = {},
  ): this {
    const outline = profile.map(([r, y]) => new THREE.Vector2(r, y));
    const curve = sharp ? null : new THREE.SplineCurve(outline);
    const steps = sharp ? outline.length - 1 : this.n(profile.length * 3, 5);
    for (const { x, y } of outline) this.bump(at[0], at[1] + y, at[2], x * 0.92);
    const [from, to] = arc ?? [-Math.PI, Math.PI];
    return this.surface(steps, this.n(arc ? sides / 2 : sides, 6), paint, (row, column) => {
      const p = curve ? curve.getPoint(row) : outline[Math.round(row * steps)].clone();
      const before = curve ? curve.getPoint(Math.max(0, row - 0.02)) : outline[Math.max(0, Math.round(row * steps) - 1)];
      const after = curve ? curve.getPoint(Math.min(1, row + 0.02)) : outline[Math.min(steps, Math.round(row * steps) + 1)];
      const slope = after.clone().sub(before).normalize();
      // El ángulo 0 mira a +z y crece hacia -x, para que la cara visible quede fuera.
      const angle = from + (to - from) * column;
      const [x, z] = [-Math.sin(angle), Math.cos(angle)];
      const r = Math.max(0, p.x);
      return {
        position: new THREE.Vector3(x * r, p.y, z * r),
        normal: new THREE.Vector3(x * slope.y, -slope.x, z * slope.y),
      };
    }, at, { scale, turn });
  }

  /** Aro horizontal. Con `fluff` parece borreguito. */
  ring(paint: Paint, r: number, thick: number, at: Vec, { fluff = false, scale = [1, 1, 1] as Vec, turn = [0, 0, 0] as Vec } = {}): this {
    const lumps = Math.round((r / thick) * 2.4);
    const spot = (row: number, column: number) => {
      const along = row * Math.PI * 2;
      const around = column * Math.PI * 2;
      const wave = fluff ? 1 + 0.2 * Math.sin(along * lumps + Math.sin(around) * 2) : 1;
      const out = r + thick * wave * Math.cos(around);
      return new THREE.Vector3(Math.cos(along) * out, -thick * wave * Math.sin(around), Math.sin(along) * out);
    };
    const e = 0.004;
    return this.surface(this.n(fluff ? lumps * 4 : 26, 10), this.n(fluff ? 7 : 7, 4), paint, (row, column) => {
      const position = spot(row, column);
      const along = spot(row + e, column).sub(spot(row - e, column));
      const around = spot(row, column + e).sub(spot(row, column - e));
      return { position, normal: along.cross(around).normalize() };
    }, at, { scale, turn });
  }

  /** Bola de lana: pompones y barbas. */
  puff(paint: Paint, r: number, at: Vec, scale: Vec = [1, 1, 1], lumps = 5): this {
    const spot = (row: number, column: number) => {
      const up = (row - 0.5) * Math.PI;
      const around = column * Math.PI * 2;
      const wave = 1 + 0.09 * Math.sin(around * lumps + up * 3) * Math.cos(up) + 0.06 * Math.sin(up * lumps * 1.6);
      return new THREE.Vector3(Math.cos(up) * Math.cos(around), Math.sin(up), Math.cos(up) * Math.sin(around)).multiplyScalar(r * wave);
    };
    this.bump(at[0], at[1], at[2], r * Math.min(...scale));
    const e = 0.01;
    const size = r < 0.08 ? 14 : 22;
    return this.surface(this.n(size * 0.7, 6), this.n(size, 8), paint, (row, column) => {
      const position = spot(row, column);
      const normal = spot(Math.min(1, row + e), column).sub(spot(Math.max(0, row - e), column))
        .cross(spot(row, column + e).sub(spot(row, column - e)));
      // En los polos no hay vuelta que medir.
      if (normal.lengthSq() < 1e-14) normal.copy(position);
      return { position, normal: normal.normalize() };
    }, at, { scale });
  }

  box(color: string, size: Vec, at: Vec, { round = 0.02, turn = [0, 0, 0] as Vec } = {}): this {
    const [w, h, d] = size;
    const geometry = round > 0 && this.detail > 0.6
      ? new RoundedBoxGeometry(w, h, d, 2, Math.min(round, w / 2, h / 2, d / 2))
      : new THREE.BoxGeometry(w, h, d);
    geometry.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn))).translate(...at);
    const { position, normal } = geometry.attributes;
    const first = this.shapes.length;
    for (let i = 0; i < position.count; i++) {
      this.vertex({
        position: new THREE.Vector3().fromBufferAttribute(position, i),
        normal: new THREE.Vector3().fromBufferAttribute(normal, i),
      }, color);
    }
    const order = geometry.index ? Array.from(geometry.index.array) : Array.from({ length: position.count }, (_, i) => i);
    for (const i of order) this.index.push(first + i);
    this.bump(at[0], at[1], at[2], Math.min(w, h, d) * 0.55);
    this.shade.shapes++;
    geometry.dispose();
    return this;
  }

  star(color: string, r: number, at: Vec, turn: Vec = [0, 0, 0], thick = 0.03): this {
    const tips = Array.from({ length: 10 }, (_, i) => {
      const angle = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const reach = i % 2 ? r * 0.46 : r;
      return new THREE.Vector3(Math.cos(angle) * reach, Math.sin(angle) * reach, 0);
    });
    const place = new THREE.Matrix4().compose(
      new THREE.Vector3(...at),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),
      new THREE.Vector3(1, 1, 1),
    );
    for (const side of [1, -1]) {
      const top = new THREE.Vector3(0, 0, thick * side);
      tips.forEach((tip, i) => {
        const next = tips[(i + 1) % 10];
        const corners = side > 0 ? [top, tip, next] : [top, next, tip];
        const normal = corners[1].clone().sub(corners[0]).cross(corners[2].clone().sub(corners[0])).normalize();
        for (const corner of corners) {
          this.index.push(this.vertex({
            position: corner.clone().applyMatrix4(place),
            normal: normal.clone().transformDirection(place),
          }, color));
        }
      });
    }
    this.shade.shapes++;
    return this;
  }

  /** Cuánta luz llega a un punto: menos junto a otros bultos y cerca del suelo. */
  private openness(x: number, y: number, z: number, nx: number, ny: number, nz: number, shape: number): number {
    let open = 1 - 0.4 * Math.max(0, 0.5 - ny * 0.5) * Math.exp(-Math.max(0, y) * 7);
    for (const bump of this.shade.bumps) {
      if (bump.shape === shape) continue;
      const dx = bump.x - x;
      const dy = bump.y - y;
      const dz = bump.z - z;
      const square = dx * dx + dy * dy + dz * dz;
      const reach = (bump.r * bump.r) / square;
      if (reach < 0.02) continue;
      const facing = (nx * dx + ny * dy + nz * dz) / Math.sqrt(square);
      if (facing > -0.15) open *= 1 - Math.min(0.55, (facing * 0.85 + 0.15) * Math.min(1, reach) * 0.8);
    }
    return Math.max(0.3, open);
  }

  /** Malla final, con el origen en `pivot` para poder girarla ahí. */
  build(pivot: Vec = [0, 0, 0]): THREE.BufferGeometry {
    const { positions, normals, colors, shapes } = this;
    for (let i = 0; i < shapes.length; i++) {
      const k = i * 3;
      const open = this.openness(
        positions[k], positions[k + 1], positions[k + 2],
        normals[k], normals[k + 1], normals[k + 2], shapes[i],
      );
      // La sombra tira a color, no a gris.
      const c = i * 4;
      const top = Math.max(colors[c], colors[c + 1], colors[c + 2], 0.001);
      for (let j = 0; j < 3; j++) colors[c + j] *= open ** (1.25 - 0.45 * (colors[c + j] / top));
    }
    const geometry = new THREE.BufferGeometry();
    const place = new Float32Array(positions);
    for (let i = 0; i < place.length; i++) place[i] -= pivot[i % 3];
    geometry.setAttribute('position', new THREE.BufferAttribute(place, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(normals), 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 4));
    geometry.setIndex(shapes.length > 65535 ? new THREE.Uint32BufferAttribute(this.index, 1) : new THREE.Uint16BufferAttribute(this.index, 1));
    geometry.computeBoundingSphere();
    return geometry;
  }

  get empty(): boolean {
    return this.shapes.length === 0;
  }
}
