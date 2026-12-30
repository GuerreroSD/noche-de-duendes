import * as THREE from 'three';
import type { Color, Unit } from '../game/rules';
import type { Character, Mood, Role } from './character';
import { squareToWorld } from './coords';

/** Segundos que dura un salto. */
export const LEAP = 0.4;
/** Altura de un muñeco de nieve, que también tapa. */
const SNOWMAN = 1.15;
/** Segundos hasta que el atacante golpea. */
export const IMPACT = LEAP * 0.78;

interface Tween {
  actor: Character;
  elapsed: number;
  duration: number;
  delay: number;
  update(t: number): void;
  finish(): void;
}

interface Entry {
  actor: Character;
  unit: Unit;
}

export type Board = readonly (Unit | null)[];

const { smoothstep, lerp } = THREE.MathUtils;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const overshoot = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
/** Diferencia entre dos ángulos por el camino más corto. */
const shortest = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** Mantiene a los personajes iguales a la posición de la partida y anima los cambios. */
export class PieceSet {
  readonly group = new THREE.Group();
  private entries = new Map<number, Entry>();
  private tweens: Tween[] = [];
  /** Los capturados que aún van por el aire. */
  private flights: Tween[] = [];
  private toppled: { actor: Character; square: number } | null = null;
  private target: THREE.Vector3 | null = null;
  private watchLeft = 0;
  private lastEye = new THREE.Vector3();
  private snowmen: readonly number[] = [];
  /** Señalar con un holograma a quien queda tapado; en la cinemática estorba. */
  holograms = true;

  /** `eye` es la cámara: cuando no pasa nada, todos te miran a ti. */
  constructor(
    private make: (unit: Unit, square: number, last?: Role) => Character,
    private eye: THREE.Object3D,
  ) {}

  at(square: number): Character | undefined {
    return this.entries.get(square)?.actor;
  }

  squares(color?: Color): number[] {
    return [...this.entries].filter(([, { unit }]) => !color || unit.color === color).map(([square]) => square);
  }

  unitAt(square: number): Unit | undefined {
    return this.entries.get(square)?.unit;
  }

  /**
   * Lleva los personajes a `board`. `move` dice quién se ha movido, para que sea él quien salte
   * aunque cambie de tipo al llegar; `center`, de dónde viene el golpe si no hay jugada.
   */
  show(board: Board, { move = null as { from: number; to: number } | null, center = null as number | null, animate = true } = {}): void {
    this.finishAll();
    this.standUp();
    const old = this.entries;
    const next = new Map<number, Entry>();
    const missing = new Map<number, Unit>();
    board.forEach((unit, square) => unit && missing.set(square, unit));

    let hits = false;
    if (move) {
      const mover = old.get(move.from);
      const unit = board[move.to];
      if (mover && unit && mover.unit.color === unit.color) {
        hits = old.has(move.to);
        old.delete(move.from);
        missing.delete(move.to);
        const changed = mover.unit.type !== unit.type;
        const entry = changed ? this.create(unit, move.to) : { actor: mover.actor, unit };
        if (changed) entry.actor.visible = false;
        this.leap(mover.actor, move.to, hits, unit.type === 'n', () => {
          if (changed) {
            this.group.remove(mover.actor);
            entry.actor.visible = true;
            this.pop(entry.actor, 0);
          }
          if (hits) this.shock(move.to);
        });
        next.set(move.to, entry);
      }
    }

    // Los que no se han movido.
    for (const [square, unit] of [...missing]) {
      const entry = old.get(square);
      if (entry && same(entry.unit, unit)) {
        old.delete(square);
        missing.delete(square);
        next.set(square, { actor: entry.actor, unit });
      }
    }
    for (const [square, unit] of missing) {
      const entry = this.create(unit, square);
      this.pop(entry.actor, move ? LEAP : 0);
      next.set(square, entry);
    }
    // Los que sobran han sido capturados: salen volando.
    const origin = center ?? move?.to ?? null;
    for (const [square, { actor }] of old) {
      if (move && square === move.to) {
        const way = squareToWorld(move.to).sub(squareToWorld(move.from));
        this.fling(actor, way, IMPACT);
      } else if (origin !== null) {
        const way = squareToWorld(square).sub(squareToWorld(origin));
        this.fling(actor, way, (move ? LEAP : 0.05) + way.length() * 0.05);
      } else this.group.remove(actor);
    }

    for (const [square, { actor, unit }] of next) {
      actor.userData.square = square;
      actor.resize(sizeOf(unit));
    }
    this.entries = next;
    this.lookAround();
    if (!animate) this.finishAll();
  }

  /** Retira a todos, también a los que van por el aire. */
  clear(): void {
    this.tweens = [];
    this.flights = [];
    this.toppled = null;
    this.target = null;
    this.entries.clear();
    this.group.clear();
  }

  /** Entrada en escena: caen del cielo de uno en uno. */
  enter(): void {
    this.finishAll();
    for (const [square, { actor }] of this.entries) {
      const file = Math.abs((square & 7) - 3.5);
      const rank = square >> 3;
      const delay = 0.15 + file * 0.07 + Math.min(rank, 7 - rank) * 0.16 + Math.random() * 0.06;
      actor.visible = false;
      this.tweens.push({
        actor, elapsed: 0, delay, duration: 0.42,
        update(t) {
          actor.visible = true;
          actor.position.y = 6 * (1 - t * t);
          stretch(actor, 0.25 * t);
        },
        finish: () => {
          actor.visible = true;
          actor.position.y = 0;
          this.bounce(actor, 0.34);
        },
      });
    }
  }

  /** Tumba al rey vencido; la siguiente posición lo vuelve a levantar. */
  topple(square: number): void {
    const actor = this.at(square);
    if (!actor) return;
    this.toppled = { actor, square };
    this.tweens.push({
      actor, elapsed: 0, delay: 0.5, duration: 0.7,
      update: (t) => tilt(actor, t * t),
      finish: () => tilt(actor, 1),
    });
  }

  /** Saltos de alegría de todo un bando. */
  cheer(color: Color, seconds = 1.6): void {
    for (const { actor, unit } of this.entries.values()) {
      if (unit.color !== color) continue;
      actor.wave(seconds);
      actor.feel('happy', seconds);
      const height = 0.25 + Math.random() * 0.35;
      for (let i = 0; i < seconds / 0.5; i++) this.hop(actor, i * 0.5 + Math.random() * 0.12, height);
    }
  }

  /** Un saltito para responder al tocarlo. */
  poke(square: number): void {
    const actor = this.at(square);
    if (actor && !this.tweens.some((tween) => tween.actor === actor)) this.hop(actor, 0, 0.24);
  }

  /** Gesto de fondo de cada uno; al asustarse, tiemblan. */
  setMoods(mood: (square: number, unit: Unit) => Mood): void {
    for (const [square, { actor, unit }] of this.entries) {
      const next = mood(square, unit);
      if (next === 'scared' && actor.userData.mood !== 'scared') actor.tremble(0.7);
      actor.userData.mood = next;
      actor.setMood(next);
    }
  }

  /** Convierte a un bando en hielo; con null, se descongela. */
  dress(color: Color, material: THREE.Material): void {
    for (const { actor, unit } of this.entries.values()) if (unit.color === color) actor.dress(material);
  }

  /** Unos cuantos parpadean o echan una ojeada, para que se les vea vivos. */
  fidget(sleepy: boolean): void {
    for (const { actor } of this.entries.values()) {
      if (Math.random() > 0.22) continue;
      if (sleepy && Math.random() < 0.5) actor.feel('sleepy', 2.5);
      else actor.blink();
    }
  }

  /** Todos miran a una casilla durante unos segundos, o a la persona si es null. */
  watch(square: number | null, seconds = Infinity): void {
    this.target = square === null ? null : squareToWorld(square).setY(0.7);
    this.watchLeft = seconds;
    this.lookAround();
  }

  private lookAround(): void {
    const point = this.target ?? this.eye.position;
    for (const [square, { actor }] of this.entries) {
      // Quien está en esa casilla mira a la cámara.
      const own = this.target && squareToWorld(square).distanceToSquared(point) < 0.6;
      actor.watch(own ? this.eye.position : point);
    }
    this.lastEye.copy(this.eye.position);
    this.findHidden();
  }

  /** Dónde hay muñecos de nieve: pueden esconder a alguien. */
  setSnowmen(squares: readonly number[]): void {
    this.snowmen = squares;
    this.findHidden();
  }

  /** Descubre a quién tapa otro, visto desde la cámara, al menos de cintura para abajo. */
  private findHidden(): void {
    const { x, y, z } = this.eye.position;
    const covers = this.snowmen.map((square) => ({ at: squareToWorld(square), top: SNOWMAN }));
    for (const [square, { actor, unit }] of this.entries) {
      covers.push({ at: squareToWorld(square), top: actor.model.height * sizeOf(unit) });
    }
    for (const [square, { actor, unit }] of this.entries) {
      const at = squareToWorld(square);
      const away = Math.hypot(x - at.x, z - at.z);
      const height = actor.model.height * sizeOf(unit);
      actor.hidden = this.holograms && covers.some((cover) => {
        const dx = cover.at.x - at.x;
        const dz = cover.at.z - at.z;
        const ahead = (dx * (x - at.x) + dz * (z - at.z)) / away;
        const aside = Math.abs(dx * (z - at.z) - dz * (x - at.x)) / away;
        return ahead > 0.5 && aside < 0.42 && cover.top - (ahead * y) / away > height / 2;
      });
    }
  }

  /** Vuelve a crear a todos, por ejemplo al cambiar el nivel de detalle. */
  rebuild(): void {
    this.finishAll();
    for (const [square, entry] of this.entries) {
      this.group.remove(entry.actor);
      const { actor } = this.create(entry.unit, square, entry.actor.role);
      actor.userData.square = square;
      entry.actor = actor;
    }
    this.lookAround();
  }

  /** Avanza las animaciones; devuelve true si algo se ha movido. */
  tick(dt: number): boolean {
    if (this.target && (this.watchLeft -= dt) <= 0) this.watch(null);
    // Al girar la cámara, las cabezas te siguen.
    if (this.lastEye.distanceToSquared(this.eye.position) > 0.02) this.lookAround();
    let moving = this.acting;
    this.tweens = advance(this.tweens, dt, (left) => (this.tweens = left));
    this.flights = advance(this.flights, dt, (left) => (this.flights = left));
    for (const { actor } of this.entries.values()) moving = actor.tick(dt) || moving;
    for (const { actor } of this.flights) actor.tick(dt);
    return moving;
  }

  /** true mientras alguien se desplaza: entonces cambian las sombras. */
  get acting(): boolean {
    return this.tweens.length > 0 || this.flights.length > 0;
  }

  private create(unit: Unit, square: number, last?: Role): Entry {
    const actor = this.make(unit, square, last);
    actor.position.copy(squareToWorld(square));
    // Miran al frente, un poco hacia el centro del tablero.
    actor.facing = ((square & 7) - 3.5) * -0.055;
    actor.rotation.y = actor.facing;
    actor.resize(sizeOf(unit));
    actor.settle();
    this.group.add(actor);
    return { actor, unit };
  }

  private leap(actor: Character, to: number, spin: boolean, high: boolean, done: () => void): void {
    const start = actor.position.clone();
    const end = squareToWorld(to);
    const facing = ((to & 7) - 3.5) * -0.055;
    const from = actor.facing;
    const turn = shortest(Math.atan2(end.x - start.x, end.z - start.z) - from);
    const height = (high ? 1.6 : 0.8) + (spin ? 0.45 : 0);
    actor.facing = facing;
    this.tweens.push({
      actor, elapsed: 0, delay: 0, duration: LEAP,
      update(t) {
        actor.position.lerpVectors(start, end, ease(t));
        actor.position.y = Math.sin(Math.PI * t) * height;
        // Se gira hacia donde salta y, si ataca, da una voltereta de peonza.
        const away = smoothstep(t, 0, 0.25) * (1 - smoothstep(t, 0.7, 1));
        actor.rotation.y = lerp(from, facing, t) + turn * away + (spin ? ease(t) * Math.PI * 2 : 0);
        stretch(actor, 0.2 * Math.sin(Math.PI * t));
      },
      finish: () => {
        actor.position.copy(end);
        actor.rotation.y = facing;
        this.bounce(actor, spin ? 0.4 : 0.24);
        done();
      },
    });
  }

  /** Lo lanza por los aires dando vueltas hasta que sale del tablero. */
  private fling(actor: Character, way: THREE.Vector3, delay: number): void {
    const start = actor.position.clone();
    const speed = way.setY(0).normalize().multiplyScalar(3.6 + Math.random() * 1.4);
    if (speed.lengthSq() < 0.1) speed.set(Math.random() - 0.5, 0, -1).multiplyScalar(4);
    speed.x += (Math.random() - 0.5) * 2.4;
    const roll = Math.random() < 0.5 ? -1 : 1;
    actor.userData.square = undefined;
    actor.hidden = false;
    let screaming = false;
    this.flights.push({
      actor, elapsed: 0, delay, duration: 0.95,
      update(t) {
        if (!screaming) {
          screaming = true;
          actor.wave(2);
          actor.feel('scared', 2);
        }
        actor.position.copy(start).addScaledVector(speed, t);
        actor.position.y = 5.2 * t - 4.6 * t * t;
        actor.rotation.x = -t * 7;
        actor.rotation.z = roll * t * 5;
        actor.scale.setScalar(1 - smoothstep(t, 0.7, 1) * 0.98);
      },
      finish: () => void this.group.remove(actor),
    });
  }

  /** Onda de choque: los de alrededor pegan un bote. */
  private shock(square: number): void {
    const center = squareToWorld(square);
    for (const { actor } of this.entries.values()) {
      const distance = center.distanceTo(actor.position);
      if (distance < 0.5 || distance > 2.3) continue;
      this.hop(actor, distance * 0.045, 0.34 / distance);
      actor.feel('surprised', 0.5);
    }
  }

  private pop(actor: Character, delay: number): void {
    actor.scale.setScalar(0.001);
    this.tweens.push({
      actor, elapsed: 0, delay, duration: 0.34,
      update: (t) => actor.scale.setScalar(Math.max(0.001, overshoot(t))),
      finish: () => actor.scale.setScalar(1),
    });
  }

  private hop(actor: Character, delay: number, height: number): void {
    this.tweens.push({
      actor, elapsed: 0, delay, duration: 0.3,
      update: (t) => void (actor.position.y = Math.sin(Math.PI * t) * height),
      finish: () => {
        actor.position.y = 0;
        this.bounce(actor, 0.18);
      },
    });
  }

  private bounce(actor: Character, strength: number): void {
    this.tweens.push({
      actor, elapsed: 0, delay: 0, duration: 0.32,
      update: (t) => stretch(actor, -strength * Math.sin(Math.PI * 2 * t) * (1 - t)),
      finish: () => stretch(actor, 0),
    });
  }

  private standUp(): void {
    if (!this.toppled) return;
    const { actor, square } = this.toppled;
    actor.rotation.z = 0;
    actor.position.copy(squareToWorld(square));
    this.toppled = null;
  }

  private finishAll(): void {
    while (this.tweens.length > 0) {
      const pending = this.tweens;
      this.tweens = [];
      for (const tween of pending) tween.finish();
    }
  }
}

/** Al terminar una animación puede empezar otra: por eso se apartan antes de avanzar. */
function advance(running: Tween[], dt: number, set: (tweens: Tween[]) => void): Tween[] {
  const added: Tween[] = [];
  set(added);
  const left = running.filter((tween) => {
    tween.elapsed += dt;
    const t = (tween.elapsed - tween.delay) / tween.duration;
    if (t >= 1) {
      tween.finish();
      return false;
    }
    if (t > 0) tween.update(t);
    return true;
  });
  return [...left, ...added];
}

/** Alarga (positivo) o aplasta (negativo) conservando el volumen a ojo. */
function stretch(actor: THREE.Object3D, amount: number): void {
  actor.scale.set(1 - amount / 2, 1 + amount, 1 - amount / 2);
}

/** Cada captura los hace un poco más grandes, sin que lleguen a tapar la casilla de al lado. */
const sizeOf = ({ feats = 0 }: Unit) => 1 + Math.min(feats, 5) * 0.065;

const same = (a: Unit, b: Unit) => a.type === b.type && a.color === b.color;

/** Inclina la pieza hasta apoyarla de lado: `t` va de 0 a 1. */
function tilt(actor: THREE.Object3D, t: number): void {
  const angle = t * Math.PI * 0.46;
  actor.rotation.z = angle;
  actor.position.y = Math.sin(angle) * 0.36;
}
