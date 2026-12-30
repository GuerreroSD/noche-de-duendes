import * as THREE from 'three';
import { type Voices, voiceOf } from './audio/voices';
import type { Color } from './game/rules';
import type { Character } from './scene/character';
import type { PieceSet } from './scene/pieceSet';
import { type Cue, lineFor, MANNER } from './script';
import { type Bubble, bubble } from './ui/pops';

const LOUD: Cue[] = ['hurt', 'roar', 'charge', 'annoyed', 'cornered'];
/** Segundos sin tocar nada antes de que empiecen a aburrirse y a dormirse. */
const BORED = 7;
const SLEEPY = 32;

const collide = (a: Bubble['box'], b: Bubble['box']) =>
  Math.abs(a.x - b.x) < (a.width + b.width) * 0.47 && Math.abs(a.y - b.y) < (a.height + b.height) * 0.45;

/** Hace actuar a los personajes: qué dicen, con qué cara y qué hacen cuando nadie juega. */
export class Theatre {
  /** Cuándo pueden entretenerse solos. */
  idle = false;
  private still = 0;
  private nextBlink = 1;
  private nextJoke = BORED;
  private talking: { actor: Character; bubble: Bubble; left: number }[] = [];
  private point = new THREE.Vector3();

  constructor(
    private pieces: PieceSet,
    private voices: Voices,
    private camera: THREE.Camera,
    /** Segundos entre parpadeos: más en equipos que dibujan con el procesador. */
    private pace: () => number,
  ) {}

  /** Alguien ha hecho algo: se les pasa el aburrimiento. */
  stir(): void {
    this.still = 0;
    this.nextJoke = BORED + Math.random() * 5;
  }

  /** El personaje de esa casilla reacciona. Se elige ahora aunque hable después. */
  act(square: number, cue: Cue, delay = 0): void {
    const actor = this.pieces.at(square);
    if (actor) this.perform(actor, cue, delay);
  }

  perform(actor: Character, cue: Cue, delay = 0, line?: string): void {
    const { type, color, variant } = actor.role;
    const text = line ?? lineFor(type, color, cue);
    if (!text) return;
    const start = () => {
      if (!actor.parent) return; // Ya no está en escena.
      const { mood, tone } = MANNER[cue];
      const volume = cue === 'plot' || cue === 'bored' || cue === 'asleep' ? 0.7 : 1;
      const speech = this.voices.say(text, voiceOf(type, color, variant), tone, volume);
      actor.feel(mood, Math.max(0.9, speech.duration + 0.4));
      actor.say(speech);
      if (cue === 'charge' || cue === 'cheer') actor.wave(speech.duration + 0.3);
      if (cue === 'threat' || cue === 'check' || cue === 'risk') actor.tremble();
      const left = speech.duration + 0.8;
      // Cada uno dice una sola cosa a la vez.
      const said = this.talking.findIndex((other) => other.actor === actor);
      if (said >= 0) this.talking.splice(said, 1)[0].bubble.remove();
      this.talking.push({ actor, left, bubble: bubble(text, color, LOUD.includes(cue), left) });
      this.follow();
    };
    if (delay > 0) setTimeout(start, delay * 1000);
    else start();
  }

  /** Corta lo que se estuviera diciendo. */
  hush(): void {
    for (const { bubble } of this.talking) bubble.remove();
    this.talking = [];
  }

  /** Unos cuantos de un bando reaccionan a la vez, cada uno a su manera. */
  crowd(color: Color, cue: Cue, count: number, delay = 0): void {
    const squares = this.pieces.squares(color);
    for (let i = 0; i < count && squares.length > 0; i++) {
      const [square] = squares.splice(Math.floor(Math.random() * squares.length), 1);
      this.act(square, cue, delay + i * (0.16 + Math.random() * 0.14));
    }
  }

  /** Con probabilidad `chance`, para que no hablen siempre. */
  maybe(chance: number, scene: () => void): void {
    if (Math.random() < chance) scene();
  }

  /** Los bocadillos van con quien habla, aunque salga volando. Si dos se pisan, queda el último. */
  private follow(): void {
    for (const { actor, bubble } of this.talking) {
      const { x, y } = this.point.copy(actor.position).setY(actor.position.y + actor.top + 0.12).project(this.camera);
      bubble.move((x + 1) / 2, (1 - y) / 2);
    }
    this.talking = this.talking.filter(({ bubble }, i, all) => {
      const covered = all.slice(i + 1).some((later) => collide(bubble.box, later.bubble.box));
      if (covered) bubble.remove();
      return !covered;
    });
  }

  /** Parpadeos, miradas y tonterías mientras nadie mueve. */
  tick(dt: number): void {
    this.talking = this.talking.filter((talk) => (talk.left -= dt) > 0);
    this.follow();
    this.nextBlink -= dt;
    if (this.nextBlink <= 0) {
      this.nextBlink = this.pace() * (0.7 + Math.random() * 0.6);
      this.pieces.fidget(this.still > SLEEPY);
    }
    if (!this.idle || document.querySelector('dialog')) return;
    this.still += dt;
    if (this.still < this.nextJoke) return;
    this.nextJoke = this.still + 5 + Math.random() * 6;
    const color: Color = Math.random() < 0.65 ? 'w' : 'b';
    this.crowd(color, this.still > SLEEPY ? 'asleep' : 'bored', 1);
  }
}
