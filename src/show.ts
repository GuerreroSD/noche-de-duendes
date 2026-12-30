import * as THREE from 'three';
import { Mixer } from './audio/mixer';
import { Music } from './audio/music';
import { Sounds } from './audio/sounds';
import { Voices, voiceOf } from './audio/voices';
import { pick } from './editions';
import {
  attacked, type Color, inCheck, kingOf, type Move, opposite, type Outcome, type PieceType, type State, type Unit, VALUE,
} from './game/rules';
import { type Gain, isBoss, type Run, type Surprise } from './game/run';
import { createBoard, createGround, FairyLights, finishBoard } from './scene/board';
import { modelOf } from './scene/cast';
import { Character, type Role } from './scene/character';
import { squareToWorld } from './scene/coords';
import { Effects } from './scene/effects';
import { finishFor, iceFor } from './scene/finish';
import { Highlights, type Marks } from './scene/highlights';
import { IMPACT, LEAP, PieceSet } from './scene/pieceSet';
import { palette } from './scene/palette';
import { scenery } from './scene/scenery';
import { createStage, type Quality, reducedMotion, type Stage } from './scene/stage';
import { applyAct } from './scene/themes';
import { lineFor } from './script';
import type { Settings } from './settings';
import { Theatre } from './theatre';
import { Hud } from './ui/hud';
import { banner, candyRain, glow, pop, roulette, shout, sparks } from './ui/pops';

const DETAIL: Record<Quality, number> = { high: 1, medium: 0.75, low: 0.5 };
/** Segundos entre parpadeos: cada uno obliga a dibujar. */
const PACE: Record<Quality, number> = { high: 1.6, medium: 2.2, low: 5 };

/** Al ganar: «Jingle Bells» (1857), «En la gruta del rey de la montaña» (1875) con final feliz, o «Auld Lang Syne». */
const VICTORY = pick<[number, number][]>({
  christmas: [
    [4, 0.18], [4, 0.18], [4, 0.36], [4, 0.18], [4, 0.18], [4, 0.36],
    [4, 0.18], [7, 0.18], [0, 0.27], [2, 0.09], [4, 0.5],
  ],
  halloween: [
    [0, 0.15], [2, 0.15], [3, 0.15], [5, 0.15], [7, 0.15], [3, 0.15], [7, 0.3],
    [8, 0.15], [4, 0.15], [8, 0.3], [7, 0.15], [11, 0.15], [12, 0.12], [16, 0.12], [19, 0.5],
  ],
  newyear: [
    [-5, 0.2], [0, 0.3], [0, 0.1], [0, 0.2], [4, 0.2], [2, 0.3], [0, 0.1], [2, 0.2], [4, 0.2], [0, 0.3], [0, 0.1], [4, 0.2], [7, 0.2], [9, 0.6],
  ],
});
/** Campanillas al empezar cada noche. */
const OPENING = pick<[number, number][]>({
  christmas: [[7, 0.12], [12, 0.12], [16, 0.2]],
  halloween: [[0, 0.14], [6, 0.14], [12, 0.14], [15, 0.24]],
  newyear: [[4, 0.22], [0, 0.22], [2, 0.22], [-5, 0.4]],
});

/** Todo lo que se ve y se oye. No decide nada de la partida: solo la representa. */
export class Show {
  readonly stage: Stage;
  readonly board = createBoard();
  readonly pieces: PieceSet;
  readonly sounds: Sounds;
  readonly theatre: Theatre;
  readonly hud = new Hud();
  private mixer: Mixer;
  private voices: Voices;
  readonly music: Music;
  /** Se llama en cada fotograma mientras haya cinemática. */
  film: ((dt: number) => void) | null = null;
  private highlights = new Highlights();
  readonly effects = new Effects();
  readonly lights = new FairyLights();
  private props = new THREE.Group();
  private village = new THREE.Group();
  private portraits = new Map<string, string>();
  private night = 1;
  private frozen = false;
  /** Cambia con cada noche: descarta los efectos que quedaran pendientes de la anterior. */
  private epoch = 0;
  private slowed = { rate: 1, left: 0 };

  constructor(
    canvas: HTMLCanvasElement,
    private settings: Settings,
  ) {
    this.stage = createStage(canvas, settings.quality !== 'low');
    this.pieces = new PieceSet((unit, square, last) => this.cast(unit, square, last), this.stage.camera);
    this.mixer = new Mixer(settings.audio);
    this.sounds = new Sounds(this.mixer);
    this.voices = new Voices(this.mixer);
    this.music = new Music(this.mixer);
    this.theatre = new Theatre(this.pieces, this.voices, this.stage.camera, () => PACE[this.settings.quality]);
    this.stage.scene.add(
      createGround(), this.board, this.lights.mesh, this.pieces.group, this.highlights.group, this.effects.group, this.props, this.village,
    );
    this.furnish();
    this.stage.setQuality(settings.quality);
    for (const event of ['pointerdown', 'keydown']) {
      window.addEventListener(event, () => {
        this.mixer.unlock();
        this.music.start();
      });
    }
  }

  start(): void {
    this.stage.start((dt) => {
      this.film?.(dt);
      this.theatre.tick(dt);
      const { slowed } = this;
      slowed.left -= dt;
      const step = slowed.left > 0 ? dt * slowed.rate : dt;
      const moving = this.pieces.tick(step);
      const sparkling = this.effects.tick(step);
      const glowing = this.lights.tick(dt);
      if (this.pieces.acting) this.stage.invalidate();
      return moving || sparkling || glowing;
    });
  }

  /** Intenta que suene ya: algunos navegadores esperan a que se toque algo. */
  wake(): void {
    this.mixer.unlock();
  }

  get awake(): boolean {
    return this.mixer.awake;
  }

  private get shiny(): boolean {
    return this.settings.quality !== 'low';
  }

  private get detail(): number {
    return DETAIL[this.settings.quality];
  }

  /** Elige actor para una pieza: hay tres peones distintos y un Krampus por noche de jefe. */
  private cast(unit: Unit, square: number, last?: Role): Character {
    const boss = isBoss(this.night) ? Math.min(3, this.night / 3) : 0;
    const variant = last?.variant ?? (unit.type === 'k' && unit.color === 'b' ? boss : square & 7);
    const role: Role = { type: unit.type, color: unit.color, variant };
    return new Character(role, modelOf(role, this.detail), finishFor(this.shiny));
  }

  private furnish(): void {
    finishBoard(this.board, this.shiny);
    this.village.clear();
    this.village.add(scenery.surroundings(this.shiny, this.detail));
  }

  useSettings(next: Settings): void {
    const { quality } = this.settings;
    this.settings = next;
    this.mixer.set(next.audio);
    this.mixer.unlock();
    this.music.start();
    if (quality === next.quality) return;
    this.portraits.clear();
    this.furnish();
    this.pieces.rebuild();
    if (this.frozen) this.pieces.dress('b', iceFor(this.shiny));
    this.stage.setQuality(next.quality);
    this.stage.invalidate();
  }

  /** Cara de un personaje para los menús. */
  portrait = (type: PieceType, color: Color): string => {
    const key = color + type;
    let image = this.portraits.get(key);
    if (!image) {
      const actor = this.cast({ type, color }, 0, { type, color, variant: 0 });
      actor.setMood(color === 'w' ? 'happy' : 'angry');
      actor.settle();
      image = this.stage.portrait(actor, actor.model.height, palette.portraits[color]);
      this.portraits.set(key, image);
    }
    return image;
  };

  /** Ejecuta algo dentro de unos segundos, salvo que para entonces haya cambiado la noche. */
  private later(seconds: number, run: () => void): void {
    const { epoch } = this;
    setTimeout(() => epoch === this.epoch && run(), seconds * 1000);
  }

  /** Cámara lenta o pausa brevísima para los grandes momentos. */
  private slow(rate: number, seconds: number): void {
    if (!reducedMotion()) this.slowed = { rate, left: seconds };
  }

  /** Dónde se ve una casilla, a cierta altura, en fracciones de la escena. */
  private spot(square: number, height = 0.9): [number, number] {
    const { x, y } = squareToWorld(square).setY(height).project(this.stage.camera);
    return [(x + 1) / 2, (1 - y) / 2];
  }

  popAt(text: string, square: number, kind = '', delay = 0): void {
    pop(text, ...this.spot(square), kind, delay);
  }

  mark(marks: Marks): void {
    this.highlights.set(marks);
    this.stage.invalidate();
  }

  // ---------------------------------------------------------------- Noches

  setNight(run: Run, announce: boolean): void {
    this.epoch++;
    this.night = run.number;
    this.frozen = false;
    this.hud.reset();
    this.effects.clear();
    applyAct(run.number, this.stage.scene);
    this.pieces.clear();
    this.pieces.show(run.night.state.board, { animate: false });
    this.showProps(run.night.state);
    if (run.night.frozen) this.freeze();
    this.stage.invalidate();
    if (!announce) return;
    this.pieces.enter();
    for (let i = 0; i < 7; i++) this.sounds.land(0.55 + i * 0.15, 0.2 + (i % 3) * 0.2);
    const { board } = run.night.state;
    if (isBoss(run.number)) {
      this.sounds.chime([[-12, 0.25], [-11, 0.25], [-12, 0.4]]);
      this.later(1.45, () => {
        this.theatre.act(kingOf(run.night.state, 'b'), 'roar');
        this.sounds.boom(0.1);
        this.stage.punch(0.07);
        glow('dark');
        this.theatre.crowd('w', 'gasp', 2, 0.5);
      });
    } else {
      this.sounds.chime(OPENING);
      this.sounds.jingle(0.4);
      this.later(1.5, () => this.theatre.act(board.findIndex((unit) => unit?.type === 'k'), 'cheer'));
    }
  }

  showProps({ snowmen, gifts }: State): void {
    this.props.clear();
    this.pieces.setSnowmen(snowmen);
    for (const [squares, create] of [[snowmen, scenery.obstacle], [gifts, scenery.present]] as const) {
      for (const square of squares) {
        const mesh = create(this.shiny, this.detail);
        mesh.position.copy(squareToWorld(square));
        mesh.rotation.y = (square % 5) * 0.12 - 0.24;
        this.props.add(mesh);
      }
    }
    this.stage.invalidate();
  }

  setMusic(run: Run): void {
    const { combo, frenzy } = run.night;
    this.music.setMood(Math.min(1, (combo - 1) / 8 + (frenzy > 0 ? 0.5 : 0)), run.phase === 'night' && isBoss(run.number));
  }

  /** Cada uno pone cara según lo que le puede pasar: asustado si lo pueden capturar. */
  readBoard({ state, frenzy, frozen }: Run['night']): void {
    this.pieces.setMoods((square, { color }) => {
      if (color === 'w' && frozen) return 'happy';
      if (attacked(state, square, opposite(color))) return 'scared';
      return color === 'w' && frenzy > 0 ? 'angry' : 'calm';
    });
  }

  // ---------------------------------------------------------------- Jugadas

  /** Salto, golpe, víctimas por los aires y lo que opinan todos de ello. */
  move(before: State, move: Move, { state, captured, blasted, grew, spawned }: Outcome): void {
    const { theatre, sounds, effects } = this;
    const { type, color } = before.board[move.from]!;
    const rival = opposite(color);
    const hit = captured.length > 0;
    const weight = Math.min(1, 0.15 + VALUE[type] / 9 + (type === 'k' ? 0.8 : 0));
    this.pieces.watch(hit ? move.to : null, 1.1);

    // Las frases se reparten antes de que las figuras cambien de sitio.
    if (hit) {
      theatre.act(move.to, 'hurt', IMPACT);
      theatre.act(move.from, 'attack', 0.02);
      theatre.maybe(0.45, () => theatre.crowd(rival, 'gasp', 1, IMPACT + 0.2));
      if (color === 'b') theatre.maybe(0.5, () => theatre.crowd('b', 'cheer', 1, IMPACT + 0.55));
    } else if (color === 'w' && attacked(state, move.to, 'b')) theatre.maybe(0.6, () => theatre.act(move.from, 'risk', LEAP));
    else theatre.maybe(color === 'w' ? 0.4 : 0.3, () => theatre.act(move.from, 'move'));

    this.pieces.show(state.board, { move });
    sounds.jump(weight);
    sounds.land(LEAP, weight);
    effects.puff(move.to, LEAP * 0.95, 8 + Math.round(weight * 10));
    if (hit) {
      sounds.bonk(IMPACT, weight);
      sounds.fly(IMPACT + 0.05);
      effects.wave(move.to, color === 'w' ? '#ffffff' : '#c58bff', IMPACT);
    }
    if (blasted.length > 0) {
      sounds.boom(IMPACT + 0.05);
      effects.explode(move.to, IMPACT + 0.05);
      this.popAt('¡BUM!', move.to, 'big boom', 0.3);
    }
    if (grew) {
      this.popAt('¡Sube de rango!', move.to, 'gift', 0.7);
      theatre.act(move.to, 'grow', LEAP + 0.45);
      sounds.boing(LEAP + 0.1);
    }
    if (spawned !== null) this.popAt('¡Aprendiz!', spawned, 'gift', 0.6);
    if (inCheck(state, rival) && rival === 'b') {
      const king = kingOf(state, 'b');
      this.popAt('¡JAQUE!', king, 'big', LEAP + 0.15);
      theatre.act(king, 'cornered', LEAP + 0.25);
    }
  }

  /** Celebra las capturas: suben de nota, sueltan confeti y la magia vuela al marcador. */
  celebrate(run: Run, gains: Gain[], at = IMPACT): void {
    if (gains.length === 0) return;
    const top = gains.at(-1)!.combo;
    const total = gains.reduce((sum, gain) => sum + gain.points, 0);
    const last = run.night.points >= run.night.target;
    this.hud.hold(total);
    this.later(at, () => {
      this.lights.flash(top / 8);
      this.stage.punch(0.015 + top * 0.007);
      if (top >= 4) glow();
      // El golpe que gana la noche se saborea despacio.
      if (last) this.slow(0.3, 0.7);
      else if (top >= 5) this.slow(0.05, 0.07);
    });
    // Lejos de los números, para que no se pisen.
    shout(top, this.spot(gains[0].square)[1] < 0.5 ? 0.78 : 0.34, at + 0.15 + gains.length * 0.12);
    if (top >= 7 || total >= 300) candyRain(14);
    if (top >= 3) this.theatre.crowd('w', 'cheer', top >= 6 ? 3 : 1, at + 0.5);
    gains.forEach((gain, i) => {
      const delay = at + i * 0.16;
      this.effects.confetti(gain.square, 18 + gain.combo * 9, delay);
      this.sounds.combo(gain.combo, delay);
      const size = gain.points >= 200 ? 'huge' : gain.points >= 60 ? 'big' : '';
      this.popAt(gain.combo > 1 ? `+${gain.base} ×${gain.combo}` : `+${gain.base}`, gain.square, size, delay);
      this.later(delay + 0.2, () => {
        sparks(...this.spot(gain.square, 0.6), Math.min(12, 3 + gain.combo), this.hud.bar, () => {
          this.hud.land(gain.points, run);
          this.sounds.coin(gain.combo);
        });
      });
    });
  }

  /** Abre un regalo del tablero: ruleta y premio. `run` ya lo tiene cobrado. */
  async unwrap(run: Run, square: number, { icon, text, gains, spawned }: Surprise): Promise<void> {
    const { epoch } = this;
    this.showProps(run.night.state);
    await roulette(icon, ...this.spot(square, 1.3), (turn) => this.sounds.tick(turn));
    if (epoch !== this.epoch) return;
    pop(text, ...this.spot(square, 0.1), 'big prize');
    this.theatre.act(square, 'gift', 0.8);
    this.sounds.chime([[12, 0.08], [16, 0.08], [19, 0.08], [24, 0.14]]);
    this.effects.confetti(square, 50, 0);
    this.lights.flash(0.7);
    this.pieces.show(run.night.state.board, { center: square });
    if (gains.length > 0) {
      this.sounds.boom(0);
      this.effects.explode(square, 0);
      this.celebrate(run, gains, 0.1);
    }
    if (spawned !== null) this.theatre.act(spawned, 'select', 0.4);
    if (run.night.frozen) this.freeze();
    this.stage.invalidate();
  }

  freeze(): void {
    this.frozen = true;
    this.pieces.dress('b', iceFor(this.shiny));
    this.sounds.freeze();
    glow('ice');
    this.stage.invalidate();
  }

  thaw(): void {
    this.frozen = false;
    this.pieces.dress('b', finishFor(this.shiny));
    this.sounds.land(0, 0.8);
    this.stage.invalidate();
  }

  /** Jaque a Papá Noel. */
  alarm(king: number): void {
    this.sounds.alarm(0.25);
    this.effects.wave(king, '#ff2d1a', 0.25);
    this.theatre.act(king, 'check', 0.3);
  }

  /** Jaque mate: Krampus sale volando. */
  banish(run: Run, gain: Gain): void {
    this.theatre.act(gain.square, 'hurt', 0.05);
    this.pieces.show(run.night.state.board, { center: gain.square });
    this.sounds.boom(0.05);
    this.sounds.fly(0.15);
    this.effects.explode(gain.square, 0.05);
    this.celebrate(run, [gain], 0.05);
    candyRain(20);
  }

  /** Se acaba de batir el récord. */
  record(score: number): void {
    this.later(1.1, () => {
      banner('🏆 ¡NUEVO RÉCORD! 🏆', `${score} de magia en esta aventura`, 'record');
      this.sounds.chime([[0, 0.08], [7, 0.08], [12, 0.08], [16, 0.08], [19, 0.08], [24, 0.3]]);
      this.lights.flash(1);
      candyRain(24);
    });
  }

  arrive(run: Run, square: number): void {
    this.pieces.show(run.night.state.board);
    this.sounds.boing();
    this.effects.puff(square, 0.1, 16);
    this.theatre.act(square, 'arrive', 0.2);
    this.stage.invalidate();
  }

  frenzy(): void {
    glow();
    this.stage.punch(0.09);
    this.lights.flash(1);
    this.pieces.cheer('w', 1.1);
    this.sounds.power();
    this.sounds.jingle(0.2);
    this.theatre.crowd('w', 'charge', 3, 0.05);
    this.theatre.crowd('b', 'threat', 1, 0.8);
  }

  win(): void {
    this.pieces.setMoods((_, { color }) => (color === 'w' ? 'happy' : 'sad'));
    this.sounds.chime(VICTORY, 0.2);
    this.sounds.jingle(0.6);
    this.pieces.cheer('w', 2.2);
    this.lights.flash(1);
    this.theatre.crowd('w', 'cheer', 4, 0.15);
    this.theatre.crowd('b', 'defeat', 2, 0.7);
    this.stage.punch(0.08);
    candyRain();
    for (const square of [18, 21, 42, 45, 27]) this.effects.confetti(square, 40, Math.random() * 0.4);
  }

  lose(king: number, mate: boolean): void {
    this.pieces.setMoods((_, { color }) => (color === 'w' ? 'sad' : 'happy'));
    if (king >= 0) {
      this.theatre.act(king, 'defeat', 0.3);
      if (mate) {
        this.pieces.topple(king);
        this.sounds.bonk(1.15, 1);
      }
    }
    this.sounds.chime([[4, 0.2], [2, 0.2], [0, 0.2], [-5, 0.4]], 0.3);
    this.pieces.cheer('b', 1.6);
    this.theatre.crowd('b', 'cheer', 3, 0.7);
  }

  /** Lo que se compra en el taller se presenta solo. */
  greet(type: PieceType): void {
    const text = lineFor(type, 'w', 'select');
    if (text) this.voices.say(text, voiceOf(type, 'w', 0), 'plain');
  }
}
