import * as THREE from 'three';
import { words } from './editions';
import { createRun } from './game/run';
import type { Color, PieceType, Unit } from './game/rules';
import type { Mood } from './scene/character';
import type { Shot } from './scene/stage';
import type { Cue } from './script';
import type { Show } from './show';
import { el } from './ui/dom';
import { candyRain, glow } from './ui/pops';

type Point = readonly [x: number, y: number, z: number];
interface Frame {
  at: Point;
  look: Point;
  fov: number;
  light: number;
}

/** Un plano: qué hay en escena, cómo se mueve la cámara y qué pasa en cada momento. */
interface Scene {
  seconds: number;
  caption: string;
  stage?: () => void;
  from: Frame;
  to: Frame;
  beats: [second: number, run: () => void][];
}

/** «e4» → casilla. */
const square = (name: string) => name.charCodeAt(0) - 97 + (Number(name[1]) - 1) * 8;
/** Reparto de un plano: «kd3 pc2» son un rey en d3 y un peón en c2. */
const cast = (text: string, color: Color): [number, Unit][] =>
  text.split(' ').filter(Boolean).map((one) => [square(one.slice(1)), { type: one[0] as PieceType, color }]);

const { smootherstep, lerp } = THREE.MathUtils;
/** Segundos del fundido con el que termina. */
const FADE = 0.6;

function between(from: Frame, to: Frame, t: number): Shot {
  const k = smootherstep(t, 0, 1);
  const mix = (a: Point, b: Point) => new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), k);
  return { position: mix(from.at, to.at), target: mix(from.look, to.look), fov: lerp(from.fov, to.fov, k), light: lerp(from.light, to.light, k) };
}

/** Cielo estrellado, que solo se ve con la cámara baja. */
function createStars(): THREE.Points {
  const spots: number[] = [];
  for (let i = 0; i < 420; i++) {
    const around = Math.random() * Math.PI * 2;
    const up = 0.06 + Math.random() ** 1.6 * 1.3;
    spots.push(Math.cos(around) * Math.cos(up) * 70, Math.sin(up) * 70, Math.sin(around) * Math.cos(up) * 70);
  }
  const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  const stars = new THREE.Points(geometry, new THREE.PointsMaterial({ color: '#fff4d6', size: 2.4, sizeAttenuation: false, fog: false, toneMapped: false }));
  stars.frustumCulled = false;
  return stars;
}

/** Cinemática de inicio, rodada con los personajes del juego. Termina sola, o al saltarla. */
export function playFilm(show: Show): Promise<void> {
  const { stage, pieces, theatre, sounds, effects, lights } = show;
  const { film } = words;
  const run = createRun();
  const { state } = run.night;

  const put = (heroes: string, villains: string, gifts = '') => {
    state.board.fill(null);
    for (const [at, unit] of [...cast(heroes, 'w'), ...cast(villains, 'b')]) state.board[at] = unit;
    state.snowmen = [];
    state.gifts = gifts.split(' ').filter(Boolean).map(square);
    show.setNight(run, false);
  };
  const moods = (hero: Mood, villain: Mood) => pieces.setMoods((_, { color }) => (color === 'w' ? hero : villain));
  const say = (at: string, cue: Cue, line?: string) => {
    const actor = pieces.at(square(at));
    if (actor) theatre.perform(actor, cue, 0, line);
  };
  /** Un villano cae sobre un regalo y se lo lleva. */
  const steal = (from: string, to: string) => {
    const move = { from: square(from), to: square(to) };
    state.board = [...state.board];
    state.board[move.to] = state.board[move.from];
    state.board[move.from] = null;
    pieces.show(state.board, { move });
    pieces.setMoods((_, { color }) => (color === 'w' ? 'scared' : 'happy'));
    sounds.jump(0.4);
    sounds.land(0.4, 0.6);
    effects.puff(move.to, 0.36, 16);
    state.gifts = state.gifts.filter((gift) => gift !== move.to);
    later(0.34, () => {
      show.showProps(state);
      effects.confetti(move.to, 16, 0);
    });
  };
  const firework = (x: number, y: number, z: number, big = false) => {
    effects.firework(new THREE.Vector3(x, y, z), big);
    sounds.boom(0);
  };
  /** Los dos bandos se miran de medio lado. */
  const confront = () => {
    for (const at of pieces.squares()) {
      const actor = pieces.at(at)!;
      actor.facing = actor.rotation.y = pieces.unitAt(at)!.color === 'w' ? 0.75 : -0.75;
    }
    pieces.watch(square('d2'), 60);
    pieces.watch(null);
  };

  const scenes: Scene[] = [
    {
      seconds: 5,
      caption: film.captions[0],
      stage() {
        put('ke3 qc3 rg4 nb4 bh3 pa2 pd4 pf4 pb2 pg2', '', 'c2 d2 f2 e2 a4 h2');
        moods('happy', 'calm');
        show.music.setMood(0.1, false);
      },
      from: { at: [-5.2, 4.4, 9], look: [-0.4, 1.1, -0.6], fov: 42, light: 0.95 },
      to: { at: [-1.6, 2.1, 7.4], look: [0.2, 0.95, 0.8], fov: 40, light: 1 },
      beats: [
        [0.3, () => sounds.jingle(0)],
        [0.9, () => say('d4', 'cheer')],
        [1.9, () => pieces.poke(square('g2'))],
        [2.3, () => say('g2', 'gift')],
        [3.3, () => pieces.cheer('w', 1.3)],
      ],
    },
    {
      seconds: 5,
      caption: film.captions[1],
      from: { at: [2.6, 1.7, 5.8], look: [0.4, 0.95, 1.5], fov: 36, light: 1 },
      to: { at: [1.1, 1.35, 4.9], look: [0.45, 1.0, 1.5], fov: 33, light: 1 },
      beats: [
        [0.8, () => say('e3', 'cheer', film.hero)],
        [1.0, () => pieces.poke(square('e3'))],
        [1.5, () => effects.confetti(square('e3'), 40, 0)],
        [1.6, () => lights.flash(0.8)],
        [3.0, () => say('c3', 'cheer')],
      ],
    },
    {
      seconds: 5.4,
      caption: film.captions[2],
      stage() {
        put('', 'ke6 pc7 pg7 nb8 rh8');
        moods('calm', 'angry');
        show.music.setMood(0.2, true);
      },
      from: { at: [-2.4, 0.75, 4.6], look: [0.4, 0.95, -1.5], fov: 38, light: 0.1 },
      to: { at: [0.25, 0.62, 1.7], look: [0.5, 1.0, -1.5], fov: 40, light: 0.62 },
      beats: [
        [0.5, () => sounds.boom(0)],
        [1.5, () => say('c7', 'plot')],
        [2.7, () => say('e6', 'roar', film.villain)],
        [2.8, () => {
          sounds.boom(0);
          stage.punch(0.09);
          glow('dark');
          effects.wave(square('e6'), '#c58bff', 0);
        }],
      ],
    },
    {
      seconds: 6,
      caption: film.captions[3],
      stage() {
        put('ke1 qd1 pb1 pg1 pa2 ph2', 'pb7 pd7 pf7 ng6 nc6 ke8', 'b3 d3 f3 c4 g4 e4');
        moods('surprised', 'angry');
        show.music.setMood(0.6, true);
      },
      from: { at: [-1.2, 4.6, 9.2], look: [0, 0.4, 0.1], fov: 42, light: 0.7 },
      to: { at: [0.8, 3.3, 7.6], look: [0.2, 0.5, 0.4], fov: 42, light: 0.75 },
      beats: [
        [0.3, () => theatre.crowd('w', 'gasp', 2)],
        [0.8, () => steal('d7', 'd3')],
        [1.35, () => steal('b7', 'b3')],
        [1.5, () => say('d3', 'gift', film.thief)],
        [1.9, () => steal('f7', 'f3')],
        [2.45, () => steal('c6', 'c4')],
        [3.0, () => steal('g6', 'g4')],
        [3.6, () => steal('e8', 'e4')],
        [3.95, () => {
          effects.explode(square('e4'), 0);
          sounds.boom(0);
          stage.punch(0.09);
        }],
        [4.2, () => say('e4', 'cheer')],
        [4.5, () => pieces.cheer('b', 1.3)],
        [4.6, () => say('d1', 'threat')],
      ],
    },
    {
      seconds: 5,
      caption: film.captions[4],
      stage() {
        put('kc2 qb3 ra4 na2 bb1 pc4 pd3 pb4', 'kf2 qg3 rh4 nh2 bg1 pf4 pe3 pg4');
        confront();
        moods('angry', 'angry');
        show.music.setMood(0.9, false);
      },
      from: { at: [0, 1.25, 6.7], look: [0, 0.85, 1.8], fov: 46, light: 0.85 },
      to: { at: [0, 1.9, 8.2], look: [0, 1.15, 1.2], fov: 44, light: 1 },
      beats: [
        [0.7, () => theatre.crowd('b', 'plot', 1)],
        [1.7, () => say('c2', 'charge', film.charge)],
        [1.8, () => {
          sounds.power();
          stage.punch(0.05);
          glow();
        }],
        [3.0, () => theatre.crowd('w', 'charge', 2)],
        [3.2, () => pieces.cheer('w', 1.6)],
        [3.4, () => say('f2', 'roar')],
      ],
    },
    {
      seconds: 4.6,
      caption: '',
      from: { at: [0, 1.9, 8.2], look: [0, 1.15, 1.2], fov: 44, light: 1 },
      to: { at: [0, 2.5, 9.6], look: [0, 2.35, 0], fov: 42, light: 1 },
      beats: [
        [0.05, () => {
          theatre.hush();
          root.append(title);
          lights.flash(1);
          stage.punch(0.09);
          candyRain(24);
        }],
        [0.1, () => firework(-3.2, 4.6, -5, true)],
        [0.5, () => firework(3.4, 5.1, -5, true)],
        [0.6, () => sounds.jingle(0)],
        [1.1, () => firework(0.2, 5.8, -6, true)],
        [1.4, () => pieces.cheer('w', 2)],
        [1.8, () => firework(-4.6, 5.4, -6)],
        [2.4, () => firework(4.8, 4.5, -6)],
        [3.0, () => firework(-1.4, 5.2, -5, true)],
      ],
    },
  ];

  const caption = el('p', { className: 'film-caption', role: 'status' });
  const title = el('div', { className: 'film-title' }, el('strong', {}, words.title), el('span', {}, words.subtitle));
  const sound = el('span', { className: 'film-sound' }, '🔇 Toca para oírla');
  const skip = el('button', { className: 'film-skip' }, 'Saltar ▸▸');
  const veil = el('i', { className: 'film-veil' });
  const root = el('section', { className: 'film' }, veil, caption, sound, skip);
  root.setAttribute('aria-label', 'Cinemática de inicio');

  /** Lo que queda por pasar, con el reloj de la película: si se para la pestaña, espera. */
  let pending: { at: number; run: () => void }[] = [];
  let clock = 0;
  let index = -1;
  let started = 0;
  function later(seconds: number, action: () => void): void {
    pending.push({ at: clock + seconds, run: action });
  }

  function cut(next: number): void {
    index = next;
    started = clock;
    pending = [];
    const scene = scenes[index];
    if (scene.stage) {
      theatre.hush();
      scene.stage();
      // Los cambios de decorado se tapan con un fundido corto.
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
    }
    caption.textContent = scene.caption;
    if (scene.caption) caption.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { duration: 450, easing: 'ease-out' });
    for (const [second, action] of scene.beats) later(second, action);
  }

  return new Promise((resolve) => {
    const stars = createStars();
    const finish = () => {
      if (!show.film) return;
      show.film = null;
      window.removeEventListener('keydown', key);
      theatre.hush();
      pieces.watch(null);
      pieces.holograms = true;
      stage.scene.remove(stars);
      stars.geometry.dispose();
      (stars.material as THREE.Material).dispose();
      document.querySelector('#pops')!.replaceChildren();
      document.body.classList.remove('filming');
      stage.shoot(null);
      root.remove();
      resolve();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish();
    };
    skip.addEventListener('click', finish);
    window.addEventListener('keydown', key);

    document.body.classList.add('filming');
    document.body.append(root);
    stage.scene.add(stars);
    pieces.holograms = false;
    show.wake();
    cut(0);

    show.film = (dt) => {
      // Tras un parón se sigue por donde iba.
      clock += Math.min(dt, 0.1);
      sound.hidden = show.awake;
      if (show.awake) show.music.start();
      const due = pending.filter(({ at }) => at <= clock);
      pending = pending.filter(({ at }) => at > clock);
      for (const { run: action } of due) action();
      let scene = scenes[index];
      if (clock - started >= scene.seconds) {
        if (index === scenes.length - 1) {
          finish();
          return;
        }
        cut(index + 1);
        scene = scenes[index];
      }
      const passed = clock - started;
      stage.shoot(between(scene.from, scene.to, passed / scene.seconds));
      if (index === scenes.length - 1) veil.style.opacity = String(Math.max(0, 1 - (scene.seconds - passed) / FADE));
    };
  });
}
