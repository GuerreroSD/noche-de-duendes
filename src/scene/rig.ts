import type * as THREE from 'three';
import { Figure, Shade, shiny, type Vec } from './figure';

export const WHITE = '#fffaf2';
export const DARK = shiny('#20130f', 0.5);
export const TONGUE = shiny('#ff5a78', 0.5);
const EYE = shiny('#fffdf8', 0.7);
const GLINT = shiny('#ffffff', 1);
const PUPIL = shiny('#120b0c', 1);
export const MOUTH = '#5b0f20';

/** Gesto: de -1 (susto o pena) a 1 (enfado o alegría), según el rasgo. */
export interface Pose {
  /** Cejas: 1 enfadadas, -1 preocupadas. */
  brow: number;
  /** Párpados: 0 abiertos, 1 cerrados. */
  lid: number;
  /** Boca: 1 sonrisa, -1 puchero. */
  smile: number;
  pupil: number;
  /** Brazos: 0 abajo, 1 en alto. */
  arms: number;
}

export interface Face {
  /** Punto medio entre los ojos. */
  at: Vec;
  /** Distancia de cada ojo a ese punto. */
  gap: number;
  size: number;
  iris: string;
  pupil?: 'round' | 'cat' | 'goat';
  white?: string;
  lid: string;
  brow: string;
  /** Grosor de las cejas. */
  bushy?: number;
  /** Boca dibujada en la cara; quien no la tiene habla con la mandíbula. */
  mouth?: { at: Vec; width: number; color?: string };
  /** Gesto de reposo, que da carácter. */
  rest?: Partial<Pose>;
}

/** Mallas listas para montar un personaje, y dónde gira cada una. */
export interface Model {
  body: THREE.BufferGeometry;
  head: THREE.BufferGeometry;
  /** `side`: -1 el de la izquierda de la pantalla, 1 el de la derecha. */
  arms: { geometry: THREE.BufferGeometry; at: Vec; side: number }[];
  jaw: { geometry: THREE.BufferGeometry; at: Vec } | null;
  /** Lo que lleva en la mano derecha de la pantalla: se mantiene derecho aunque suba el brazo. */
  held: { geometry: THREE.BufferGeometry; at: Vec } | null;
  pupils: THREE.BufferGeometry;
  lids: THREE.BufferGeometry;
  brows: { geometry: THREE.BufferGeometry; at: Vec };
  smile: { geometry: THREE.BufferGeometry; at: Vec } | null;
  mouth: { geometry: THREE.BufferGeometry; at: Vec } | null;
  neck: Vec;
  face: Face;
  /** Cuánto se abre la mandíbula o la tapa, en radianes. */
  bite: number;
  turn: Turn;
  height: number;
}

/** Hasta dónde gira la cabeza, en radianes, y cuánto queda abierta la tapa en reposo. */
export interface Turn {
  side: number;
  up: number;
  down: number;
  rest: number;
}

/** Maniquí: cada parte se modela en coordenadas del personaje y luego gira en su articulación. */
export class Rig {
  private shade = new Shade();
  readonly body: Figure;
  readonly head: Figure;
  readonly jaw: Figure;
  readonly held: Figure;
  /** Por dónde lo agarra. */
  grip: Vec = [0.24, 0.3, 0.1];
  /** Brazo de -x y brazo de +x. */
  readonly arms: [Figure, Figure];
  neck: Vec = [0, 0.5, 0];
  shoulders: [Vec, Vec] = [[-0.1, 0.42, 0], [0.1, 0.42, 0]];
  hinge: Vec = [0, 0.7, 0.18];
  bite = 0.5;
  turn: Turn = { side: 1.1, up: 0.72, down: 0.3, rest: 0 };
  height = 1;
  face!: Face;

  constructor(private detail: number) {
    const figure = () => new Figure(detail, this.shade);
    this.body = figure();
    this.head = figure();
    this.jaw = figure();
    this.held = figure();
    this.arms = [figure(), figure()];
  }

  /** Ojos sobre la cabeza ya modelada. */
  look(face: Face): void {
    this.face = face;
    const { at: [x, y, z], gap, size } = face;
    for (const side of [-1, 1]) {
      this.head.ball(face.white ?? EYE, size, [x + side * gap, y, z], [1, 1.12, 0.8]);
    }
  }

  build(): Model {
    const { face, neck } = this;
    const { at: [x, y, z], gap, size } = face;
    const small = () => new Figure(this.detail);
    const pupils = small();
    const lids = small();
    const brows = small();
    const slit: Vec = face.pupil === 'cat' ? [0.42, 1.5, 0.75] : face.pupil === 'goat' ? [1.35, 0.5, 0.75] : [1, 1.05, 0.75];
    const thick = face.bushy ?? 0.016;
    const width = size * 1.15;
    const browAt: Vec = [x, y + size * 1.28, z + size * 0.72];
    for (const side of [-1, 1]) {
      const eye = x + side * gap;
      pupils.ball(face.iris, size * 0.64, [eye, y, z + size * 0.4], [1, 1.08, 0.75]);
      pupils.ball(PUPIL, size * 0.38, [eye, y, z + size * 0.66], slit);
      pupils.ball(GLINT, size * 0.17, [eye + size * 0.2, y + size * 0.3, z + size * 0.88]);
      lids.dome(face.lid, size * 1.13, [side * gap, 0, 0], [1.02, 1, 1]);
      const end = (k: number): Vec => [
        x + side * (gap + k * width),
        browAt[1] + k * size * 0.42 + (1 - Math.abs(k)) * size * 0.08,
        browAt[2] - (gap + k * width) ** 2 * 1.1 + gap * gap * 0.6,
      ];
      brows.tube(face.brow, [end(-0.95), end(0), end(0.95)], [thick * 0.9, thick * 1.15, thick * 0.45], { sides: 7, steps: 7 });
    }
    const joint = (figure: Figure, at: Vec) => ({ geometry: figure.build(at), at });
    let smile: Model['smile'] = null;
    let mouth: Model['mouth'] = null;
    if (face.mouth) {
      const { at, width: w, color = DARK } = face.mouth;
      const bend = (k: number, up: number): Vec => [at[0] + k * w * 0.5, at[1] + up * w, at[2] - k * k * w * 0.16];
      smile = joint(
        small().tube(color, [bend(-1, 0.2), bend(-0.55, -0.02), bend(0, -0.1), bend(0.55, -0.02), bend(1, 0.2)],
          [w * 0.03, w * 0.055, w * 0.065, w * 0.055, w * 0.03], { sides: 6, steps: 10 }),
        at,
      );
      const open: Vec = [at[0], at[1] + w * 0.08, at[2]];
      mouth = joint(
        small()
          .ball(MOUTH, w * 0.46, [open[0], open[1] - w * 0.4, open[2] - w * 0.06], [1, 0.95, 0.34])
          .ball(TONGUE, w * 0.3, [open[0], open[1] - w * 0.62, open[2] + w * 0.03], [1, 0.62, 0.4])
          .ball(WHITE, w * 0.3, [open[0], open[1] - w * 0.1, open[2] + w * 0.05], [1.05, 0.34, 0.24]),
        open,
      );
    }
    return {
      body: this.body.build(),
      head: this.head.build(neck),
      arms: this.arms.flatMap((arm, i) => (arm.empty ? [] : [{ ...joint(arm, this.shoulders[i]), side: i * 2 - 1 }])),
      jaw: this.jaw.empty ? null : joint(this.jaw, this.hinge),
      held: this.held.empty ? null : joint(this.held, this.grip),
      pupils: pupils.build([x, y, z]),
      lids: lids.build(),
      brows: joint(brows, browAt),
      smile,
      mouth,
      neck,
      face,
      bite: this.bite,
      turn: this.turn,
      height: this.height,
    };
  }
}
