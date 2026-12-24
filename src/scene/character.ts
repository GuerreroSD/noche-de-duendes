import * as THREE from 'three';
import type { Color, PieceType } from '../game/rules';
import { GHOSTS } from './finish';
import type { Model, Pose } from './rig';

export type Mood = 'calm' | 'happy' | 'angry' | 'scared' | 'sad' | 'sleepy' | 'surprised';

/** Cambios sobre el gesto de reposo de cada personaje. */
const MOODS: Record<Mood, Partial<Pose>> = {
  calm: {},
  happy: { brow: -0.7, lid: 0.02, smile: 1, arms: 0.22, pupil: 1.12 },
  angry: { brow: 1.1, lid: 0.32, smile: -0.7, pupil: 0.85, arms: 0.12 },
  scared: { brow: -1.1, lid: 0, smile: -1, pupil: 0.5, arms: 0.5 },
  sad: { brow: -1.1, lid: 0.4, smile: -1, arms: 0 },
  sleepy: { brow: -0.2, lid: 1, smile: 0.15, arms: 0 },
  surprised: { brow: -0.9, lid: 0, smile: 0.1, pupil: 0.65, arms: 0.35 },
};

/** Movimiento de la boca al hablar: `open` va de 0 a 1 según el segundo. */
export interface Speech {
  duration: number;
  open(second: number): number;
}

/** Quién es: pieza, bando y versión, de la que dependen su aspecto y su voz. */
export interface Role {
  type: PieceType;
  color: Color;
  variant: number;
}

type Track = keyof Pose | 'yaw' | 'pitch' | 'lookX' | 'lookY' | 'size';
/** Rapidez con la que cada rasgo alcanza su sitio. */
const SPEED: Record<Track, number> = {
  brow: 16, lid: 22, smile: 14, pupil: 14, arms: 13, yaw: 9, pitch: 9, lookX: 18, lookY: 18, size: 7,
};
const TRACKS = Object.keys(SPEED) as Track[];
const BLINK = 0.17;
const { clamp } = THREE.MathUtils;

/** Un duende sobre su casilla: cuerpo, cabeza que mira, cara que siente y brazos. */
export class Character extends THREE.Group {
  private inner = new THREE.Group();
  private head = new THREE.Group();
  private parts: Partial<Record<'pupils' | 'lids' | 'brows' | 'smile' | 'mouth' | 'jaw', THREE.Mesh>> = {};
  private arms: { mesh: THREE.Mesh; side: number }[] = [];
  private held: THREE.Mesh | null = null;
  private ghosts: THREE.Mesh[] = [];
  private now: Record<Track, number>;
  private goal: Record<Track, number>;
  private base: Mood = 'calm';
  private flash: { mood: Mood; left: number } | null = null;
  private speech: (Speech & { at: number }) | null = null;
  private clock = Math.random() * 10;
  private blinkLeft = 0;
  private trembleLeft = 0;
  private waveLeft = 0;
  private restless = true;
  /** Giro del cuerpo en reposo. */
  facing = 0;

  constructor(
    readonly role: Role,
    readonly model: Model,
    material: THREE.Material,
  ) {
    super();
    const mesh = (geometry: THREE.BufferGeometry, at: readonly number[], parent: THREE.Object3D, shadow: boolean) => {
      const part = new THREE.Mesh(geometry, material);
      part.position.set(at[0], at[1], at[2]);
      part.castShadow = part.receiveShadow = shadow;
      parent.add(part);
      return part;
    };
    const { neck, face } = model;
    /** Las partes de la cara cuelgan del cuello. */
    const local = (at: readonly number[]) => at.map((value, i) => value - neck[i]);
    this.add(this.inner);
    mesh(model.body, [0, 0, 0], this.inner, true);
    this.head.position.set(neck[0], neck[1], neck[2]);
    this.head.rotation.order = 'YXZ';
    this.inner.add(this.head);
    mesh(model.head, [0, 0, 0], this.head, true);
    this.parts.pupils = mesh(model.pupils, local(face.at), this.head, false);
    this.parts.lids = mesh(model.lids, local(face.at), this.head, false);
    this.parts.brows = mesh(model.brows.geometry, local(model.brows.at), this.head, false);
    for (const name of ['smile', 'mouth', 'jaw'] as const) {
      const part = model[name];
      if (part) this.parts[name] = mesh(part.geometry, local(part.at), this.head, name === 'jaw');
    }
    this.arms = model.arms.map(({ geometry, at, side }) => ({ mesh: mesh(geometry, at, this.inner, true), side }));
    if (model.held) {
      const arm = this.arms.at(-1)!.mesh;
      this.held = mesh(model.held.geometry, model.held.at.map((value, i) => value - arm.position.getComponent(i)), arm, true);
    }
    this.goal = { brow: 0, lid: 0, smile: 0.5, pupil: 1, arms: 0, yaw: 0, pitch: 0, lookX: 0, lookY: 0, size: 1 };
    this.now = { ...this.goal };
    this.express();
    this.settle();
  }

  /** Estado de fondo, según cómo le va en el tablero. */
  setMood(mood: Mood): void {
    if (mood === this.base) return;
    this.base = mood;
    this.express();
  }

  /** Gesto pasajero. */
  feel(mood: Mood, seconds: number): void {
    this.flash = { mood, left: seconds };
    this.express();
  }

  say(speech: Speech): void {
    this.speech = { ...speech, at: 0 };
  }

  blink(): void {
    this.blinkLeft = BLINK;
  }

  tremble(seconds = 0.6): void {
    this.trembleLeft = seconds;
  }

  /** Brazos en alto, agitándolos. */
  wave(seconds: number): void {
    this.waveLeft = seconds;
  }

  /** Crece poco a poco hasta ese tamaño; 1 es el normal. */
  resize(size: number): void {
    this.goal.size = size;
  }

  /** Cambia la piel entera, por ejemplo al congelarse. */
  dress(material: THREE.Material): void {
    this.traverse((part) => {
      if (part instanceof THREE.Mesh && !this.ghosts.includes(part)) part.material = material;
    });
  }

  /** Escondido detrás de otro: asoma como una silueta con los ojos encendidos. */
  set hidden(value: boolean) {
    if (value && this.ghosts.length === 0) this.haunt();
    for (const ghost of this.ghosts) ghost.visible = value;
  }

  private haunt(): void {
    const { body, eyes } = GHOSTS[this.role.color];
    const parts: THREE.Mesh[] = [];
    this.traverse((part) => part.castShadow && parts.push(part as THREE.Mesh));
    const shade = (part: THREE.Mesh, material: THREE.Material, renderOrder: number) => {
      const ghost = new THREE.Mesh(part.geometry, material);
      ghost.renderOrder = renderOrder;
      ghost.raycast = () => {};
      part.add(ghost);
      return ghost;
    };
    this.ghosts = [...parts.map((part) => shade(part, body, 20)), shade(this.parts.pupils!, eyes, 21)];
  }

  /** Altura actual de la coronilla. */
  get top(): number {
    return this.model.height * this.now.size;
  }

  /** Gira la cabeza hacia un punto del mundo; lo que no alcanza el cuello lo hacen los ojos. */
  watch(point: THREE.Vector3): void {
    const { neck, turn } = this.model;
    const x = point.x - this.position.x;
    const y = point.y - this.position.y - neck[1];
    const z = point.z - this.position.z;
    const wanted = Math.atan2(x, z) - this.facing;
    const yaw = Math.atan2(Math.sin(wanted), Math.cos(wanted));
    const pitch = -Math.atan2(y, Math.hypot(x, z)) * 0.9;
    this.goal.yaw = clamp(yaw, -turn.side, turn.side);
    this.goal.pitch = clamp(pitch, -turn.up, turn.down);
    this.goal.lookX = clamp((yaw - this.goal.yaw) * 0.8, -1, 1);
    this.goal.lookY = clamp((this.goal.pitch - pitch) * 0.8, -1, 1);
  }

  private express(): void {
    const mood = this.flash?.mood ?? this.base;
    const rest: Pose = { brow: 0, lid: 0, smile: 0.5, pupil: 1, arms: 0, ...this.model.face.rest };
    Object.assign(this.goal, rest, MOODS[mood]);
  }

  /** Coloca todo en su sitio sin animar. */
  settle(): void {
    Object.assign(this.now, this.goal);
    this.arrange();
  }

  /** Avanza los gestos; devuelve true si hay algo nuevo que dibujar. */
  tick(dt: number): boolean {
    if (this.flash && (this.flash.left -= dt) <= 0) {
      this.flash = null;
      this.express();
    }
    let moving = this.restless;
    for (const track of TRACKS) {
      const gap = this.goal[track] - this.now[track];
      if (gap === 0) continue;
      this.now[track] = Math.abs(gap) < 0.004 ? this.goal[track] : this.now[track] + gap * (1 - Math.exp(-dt * SPEED[track]));
      moving = true;
    }
    this.restless = this.speech !== null || this.blinkLeft > 0 || this.trembleLeft > 0 || this.waveLeft > 0;
    if (this.speech && (this.speech.at += dt) > this.speech.duration) this.speech = null;
    this.blinkLeft = Math.max(0, this.blinkLeft - dt);
    this.trembleLeft = Math.max(0, this.trembleLeft - dt);
    this.waveLeft = Math.max(0, this.waveLeft - dt);
    if (!moving && !this.restless) return false;
    this.clock += dt;
    this.arrange();
    return true;
  }

  private arrange(): void {
    const { now, parts, model, clock } = this;
    const { size } = model.face;
    const { pupils, lids, brows, smile, mouth, jaw } = parts;
    const open = this.speech ? clamp(this.speech.open(this.speech.at), 0, 1) : 0;
    const blink = this.blinkLeft > 0 ? Math.sin((this.blinkLeft / BLINK) * Math.PI) : 0;

    this.head.rotation.set(now.pitch - open * 0.06, now.yaw, Math.sin(clock * 9) * open * 0.05);
    pupils!.position.x = model.face.at[0] - model.neck[0] + now.lookX * size * 0.3;
    pupils!.position.y = model.face.at[1] - model.neck[1] + now.lookY * size * 0.3;
    // Al hundirse en el ojo solo asoma el centro: pupilas pequeñas de susto.
    pupils!.position.z = model.face.at[2] - model.neck[2] + (now.pupil - 1) * size * 0.19;
    // El párpado es media bola: girarla hacia delante cierra el ojo.
    lids!.rotation.x = -0.95 + Math.max(clamp(now.lid, 0, 1), blink) * 2.35;
    brows!.scale.y = Math.abs(now.brow) < 0.12 ? 0.12 : now.brow;
    brows!.position.y = model.brows.at[1] - model.neck[1] + (now.brow < 0 ? -now.brow * size * 0.35 : -now.brow * size * 0.22) + open * size * 0.15;
    if (smile) {
      smile.scale.y = Math.abs(now.smile) < 0.1 ? 0.1 : now.smile;
      smile.visible = open < 0.12;
    }
    if (mouth) {
      mouth.visible = open >= 0.12;
      mouth.scale.set(1 - open * 0.12, Math.max(0.05, open), 1);
    }
    if (jaw) jaw.rotation.x = open * model.bite;
    // Sin boca ni mandíbula, lo que se abre es la tapa.
    if (!mouth && !jaw) this.head.rotation.x -= model.turn.rest + open * model.bite;

    const wave = this.waveLeft > 0 ? 1 : 0;
    for (const { mesh, side } of this.arms) {
      const lift = Math.max(now.arms, wave * 0.92);
      const swing = wave * Math.sin(clock * 17 + side) * 0.28 + open * Math.sin(clock * 13 + side * 2) * 0.12;
      mesh.rotation.z = side * lift * 2.2 + swing;
      mesh.rotation.x = -lift * 0.35;
      if (this.held && side > 0) this.held.rotation.set(-mesh.rotation.x, 0, -mesh.rotation.z * 0.9);
    }
    this.inner.scale.setScalar(now.size);
    this.inner.position.x = this.trembleLeft > 0 ? Math.sin(clock * 62) * 0.014 : 0;
  }
}
