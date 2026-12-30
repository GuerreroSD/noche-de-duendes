import { type Figure, shiny, type Vec } from './figure';
import { crown, GOLD, stand } from './heroes';
import { DARK, MOUTH, Rig, TONGUE, WHITE } from './rig';
import { glove, stripes } from './treaters';
import { claw, rags } from './villains';

const PAPER = '#f1ead6';
const PAPER_DARK = '#cfc4a4';
const RED = '#c23a34';
const BONE = shiny('#f3ead0', 0.4);
const STEEL = shiny('#8d97ab', 0.9);
const BRASS = shiny('#b98a3c', 0.8);
const YELLOW = shiny('#ffe04a', 0.8);
const WOOD = '#6e4a2c';
const LEATHER = shiny('#8a5230', 0.4);
const LEATHER_DARK = shiny('#5a3220', 0.4);
const GREY = '#8c8794';
const PEARL = shiny('#fff4e6', 1);
const SIDES = [-1, 1];

const base = (f: Figure, r: number) => stand(f, r, '#3a3036', shiny('#5a4a50', 0.6), shiny('#c9a24a', 0.6));

/** Taza de café humeante. */
function mug(f: Figure, [x, y, z]: Vec, r: number): void {
  f.lathe(shiny('#e8e2d2', 0.7), [[r * 0.8, y], [r, y + r * 0.2], [r, y + r * 1.9]], { at: [x, 0, z], sides: 14 });
  f.lathe('#3f2414', [[r * 0.98, y + r * 1.75], [0, y + r * 1.78]], { at: [x, 0, z], sides: 14, sharp: true });
  f.ring(shiny('#e8e2d2', 0.7), r * 0.55, r * 0.17, [x + r * 1.15, y + r, z], { turn: [Math.PI / 2, 0, 0] });
  f.tube('#ffffff', [[x, y + r * 2.2, z], [x + r * 0.4, y + r * 2.9, z], [x - r * 0.2, y + r * 3.6, z]], [r * 0.2, r * 0.26, r * 0.04], { sides: 6 });
}

/** Lunes: una hoja de calendario con corbata, con café o recién levantada. */
export function monday(rig: Rig, variant: number): void {
  const { body, head } = rig;
  const shirt = ['#9fb4cf', '#a8a07e', '#b79ac4'][variant];
  const trousers = ['#4c4a5e', '#5b4636', '#7d6aa0'][variant];
  const ink = ['#c23a34', '#3b5a9c', '#7a3f8c'][variant];
  base(body, 0.31);
  for (const s of SIDES) {
    body.tube(variant === 2 ? shiny('#e88aa8', 0.1) : '#2c2430', [[s * 0.08, 0.108, -0.03], [s * 0.092, 0.1, 0.07], [s * 0.096, 0.108, 0.14]], [0.056, 0.062, 0.05]);
    body.tube(trousers, [[s * 0.072, 0.13, 0], [s * 0.062, 0.27, 0]], [0.052, 0.058]);
  }
  body.lathe(shirt, [[0.12, 0.23], [0.162, 0.27], [0.15, 0.38], [0.1, 0.47], [0.06, 0.5]]);
  body.ring(DARK, 0.152, 0.016, [0, 0.27, 0]);
  if (variant !== 2) {
    for (const s of SIDES) body.spike(WHITE, [s * 0.015, 0.485, 0.09], [s * 0.095, 0.43, 0.135], 0.036, 4);
    body.tube(ink, [[0, 0.462, 0.125], [0.012, 0.38, 0.165], [0.004, 0.27, 0.185]], [0.02, 0.034, 0.022], { flat: 0.45, sides: 7 });
  } else for (const y of [0.42, 0.35, 0.28]) body.ball(WHITE, 0.014, [0, y, 0.15]);
  rig.shoulders = [[-0.12, 0.43, 0], [0.12, 0.43, 0]];
  SIDES.forEach((s, i) => glove(rig.arms[i], s, [s * 0.12, 0.43, 0], [s * 0.225, 0.32, 0.09], shirt, WHITE, PAPER_DARK, 0.038));
  rig.grip = [0.25, 0.28, 0.13];
  if (variant === 1) mug(rig.held, [0.265, 0.25, 0.17], 0.048);
  else if (variant === 0) {
    rig.held.box(LEATHER, [0.2, 0.14, 0.06], [0.265, 0.17, 0.13], { round: 0.015 }).box(BRASS, [0.03, 0.03, 0.07], [0.265, 0.2, 0.13], { round: 0.004 });
    rig.held.ring(LEATHER_DARK, 0.036, 0.011, [0.265, 0.255, 0.13], { turn: [Math.PI / 2, 0, 0] });
  } else {
    // El osito con el que duerme.
    rig.held.ball('#b98a5c', 0.056, [0.265, 0.2, 0.14]).ball('#b98a5c', 0.046, [0.265, 0.275, 0.15]).ball('#e8c79a', 0.02, [0.265, 0.268, 0.19]);
    for (const s of SIDES) rig.held.ball('#b98a5c', 0.02, [0.265 + s * 0.036, 0.312, 0.145]).ball(DARK, 0.007, [0.265 + s * 0.018, 0.285, 0.19]);
  }

  // La cabeza es el taco del calendario: varias hojas y la de arriba, arrugada.
  rig.neck = [0, 0.49, 0];
  head.box(PAPER_DARK, [0.43, 0.42, 0.1], [0, 0.71, -0.02], { round: 0.02 });
  head.box(PAPER, [0.42, 0.41, 0.05], [0, 0.712, 0.045], { round: 0.02 });
  head.box(ink, [0.44, 0.12, 0.125], [0, 0.885, 0.018], { round: 0.025 });
  head.tube(PAPER_DARK, [[0.205, 0.505, 0.06], [0.17, 0.53, 0.1], [0.12, 0.515, 0.085]], [0.012, 0.03, 0.006], { flat: 0.6, sides: 6 });
  for (const s of SIDES) for (const k of [0.07, 0.155]) head.ring(STEEL, 0.032, 0.01, [s * k, 0.945, 0.02], { turn: [0, 0, Math.PI / 2] });
  // «LUN», en letra de molde.
  const stroke = (points: Vec[]) => points.slice(1).forEach((to, i) => head.tube(WHITE, [points[i], to], [0.009, 0.009], { sides: 5, steps: 1 }));
  const z = 0.086;
  stroke([[-0.085, 0.912, z], [-0.085, 0.862, z], [-0.05, 0.862, z]]);
  stroke([[-0.02, 0.912, z], [-0.02, 0.862, z], [0.018, 0.862, z], [0.018, 0.912, z]]);
  stroke([[0.05, 0.862, z], [0.05, 0.912, z], [0.088, 0.862, z], [0.088, 0.912, z]]);
  for (const s of SIDES) head.ball('#a99bb0', 0.066, [s * 0.09, 0.705, 0.068], [1.08, 1, 0.22]);
  if (variant === 0) head.box('#ffe45a', [0.09, 0.09, 0.012], [-0.15, 0.55, 0.078], { round: 0.003, turn: [0, 0, 0.18] });
  else if (variant === 1) {
    head.ring('#8a5a34', 0.05, 0.007, [0.135, 0.57, 0.073], { turn: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 4; i++) head.spike('#6b4a34', [-0.09 + i * 0.05, 0.94, -0.03], [-0.14 + i * 0.075, 1.04 + (i % 2) * 0.04, -0.05], 0.03, 5);
  } else {
    head.tube(stripes(8, ink, '#e6d6f0'), [[0, 0.955, -0.03], [0.04, 1.08, -0.05], [0.16, 1.12, -0.05], [0.27, 1.01, -0.02]], [0.13, 0.1, 0.06, 0.02], { sides: 14, steps: 24 });
    head.ring('#e6d6f0', 0.125, 0.028, [0, 0.975, -0.045], { fluff: true }).puff(WHITE, 0.045, [0.29, 0.975, -0.015]);
  }
  rig.look({
    at: [0, 0.715, 0.082], gap: 0.09, size: 0.057, iris: ['#7a4a2c', '#4a6a8c', '#8a4a7a'][variant], lid: '#d2c6b4', brow: '#4a3c34', bushy: 0.018,
    mouth: { at: [0, 0.588, 0.088], width: 0.14 }, rest: { brow: 0.35, smile: -0.7, lid: [0.3, 0.38, 0.44][variant], pupil: 0.85 },
  });
  rig.height = [0.99, 1.06, 1.12][variant];
}

/** Muelle vertical. */
function spring(f: Figure, x: number, z: number, from: number, to: number, r: number): void {
  const turns = 4;
  const points = Array.from({ length: turns * 6 + 1 }, (_, i): Vec => {
    const a = (i / 6) * Math.PI * 2;
    return [x + Math.sin(a) * r, from + ((to - from) * i) / (turns * 6), z + Math.cos(a) * r];
  });
  f.tube(STEEL, points, points.map(() => 0.012), { sides: 5, steps: 44 });
}

/** Despertador: dos campanas, un martillo y patas de muelle. */
export function alarmClock(rig: Rig): void {
  const { body, head, jaw } = rig;
  const shell = shiny('#3f7c86', 0.7);
  base(body, 0.35);
  for (const s of SIDES) {
    body.tube('#2c2430', [[s * 0.12, 0.105, -0.02], [s * 0.13, 0.1, 0.13]], [0.062, 0.07]);
    spring(body, s * 0.12, 0.02, 0.15, 0.42, 0.045);
  }
  body.lathe(shell, [[0.09, 0.4], [0.17, 0.43], [0.15, 0.5], [0.06, 0.53]]);
  body.ring(BRASS, 0.165, 0.016, [0, 0.44, 0]);
  rig.shoulders = [[-0.2, 0.68, 0.02], [0.2, 0.68, 0.02]];
  SIDES.forEach((s, i) => glove(rig.arms[i], s, [s * 0.24, 0.68, 0.0], [s * 0.35, 0.58, 0.1], STEEL, BRASS, WHITE, 0.03));

  rig.neck = [0, 0.5, 0];
  rig.turn = { side: 0.8, up: 0.45, down: 0.2, rest: 0 };
  // Caja redonda, mirando al frente.
  head.tube(shell, [[0, 0.76, -0.13], [0, 0.76, 0.1]], [0.27, 0.285], { sides: 28, steps: 2, cut: true });
  head.ball(shell, 0.27, [0, 0.76, -0.13], [1, 1, 0.35]);
  head.ball(shiny('#f6efd8', 0.4), 0.268, [0, 0.76, 0.1], [1, 1, 0.16]);
  head.ring(BRASS, 0.278, 0.03, [0, 0.76, 0.1], { turn: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    head.ball(i % 3 ? '#8c7a5c' : RED, i % 3 ? 0.012 : 0.019, [Math.sin(a) * 0.228, 0.76 + Math.cos(a) * 0.228, 0.127], [1, 1, 0.5]);
  }
  // Las siete menos diez: nariz de agujas.
  head.tube(DARK, [[0, 0.755, 0.158], [-0.045, 0.69, 0.158]], [0.014, 0.008], { sides: 6, steps: 1 }).ball(RED, 0.026, [0, 0.755, 0.16]);
  for (const s of SIDES) {
    head.tube(BRASS, [[s * 0.13, 1.0, -0.01], [s * 0.155, 1.06, -0.01]], [0.02, 0.02], { sides: 7, steps: 1 });
    head.lathe(BRASS, [[0.118, 0], [0.108, 0.04], [0.06, 0.09], [0, 0.102]], { at: [s * 0.155, 1.055, -0.01], turn: [0, 0, -s * 0.42] });
    head.ball(BRASS, 0.024, [s * 0.202, 1.16, -0.01]);
  }
  head.tube(STEEL, [[0, 1.03, -0.01], [0, 1.15, -0.01]], [0.014, 0.014], { sides: 6, steps: 1 }).ball(RED, 0.042, [0, 1.17, -0.01], [1.35, 0.9, 0.9]);
  // Boca llena de dientes.
  head.ball(MOUTH, 0.105, [0, 0.635, 0.118], [1.25, 0.5, 0.35]);
  for (let i = 0; i < 6; i++) head.spike(BONE, [(i - 2.5) * 0.038, 0.672, 0.148], [(i - 2.5) * 0.037, 0.628, 0.156], 0.019, 5);
  rig.hinge = [0, 0.65, 0.06];
  rig.bite = 0.45;
  jaw.ball(shell, 0.115, [0, 0.592, 0.118], [1.25, 0.42, 0.5]).ball(TONGUE, 0.05, [0, 0.622, 0.15], [1.3, 0.35, 0.6]);
  for (let i = 0; i < 5; i++) jaw.spike(BONE, [(i - 2) * 0.042, 0.602, 0.158], [(i - 2) * 0.041, 0.65, 0.16], 0.018, 5);
  rig.look({
    at: [0, 0.832, 0.138], gap: 0.092, size: 0.066, white: YELLOW, iris: '#d9480f', pupil: 'cat', lid: shell, brow: '#23353c', bushy: 0.024,
    rest: { brow: 0.85, lid: 0.12, smile: 0.4 },
  });
  rig.height = 1.24;
}

/** Aguafiestas: el vecino en bata, con gorro de dormir y un paraguas para pinchar globos. */
export function killjoy(rig: Rig): void {
  const { body, head } = rig;
  const robe = '#6d7a4e';
  const check = '#8f9a62';
  const skin = '#d9b896';
  base(body, 0.32);
  for (const s of SIDES) {
    body.ball('#8c5a7a', 0.075, [s * 0.09, 0.11, 0.08], [0.9, 0.6, 1.45]).puff('#e6cfe0', 0.036, [s * 0.09, 0.15, 0.13]);
    body.tube(skin, [[s * 0.075, 0.13, 0], [s * 0.07, 0.24, 0]], [0.032, 0.036]);
  }
  body.lathe((along, around) => ((Math.floor(along * 6) + Math.floor(around * 16)) % 2 ? robe : check), [[0.205, 0.2], [0.205, 0.26], [0.16, 0.42], [0.135, 0.57], [0.075, 0.68]]);
  for (const s of SIDES) body.tube('#4c5636', [[s * 0.07, 0.665, 0.07], [s * 0.06, 0.55, 0.14], [0.01, 0.42, 0.175]], [0.036, 0.038, 0.02], { flat: 0.6 });
  body.ring('#4c5636', 0.168, 0.02, [0, 0.4, 0]);
  for (const s of SIDES) body.tube('#4c5636', [[0, 0.4, 0.18], [s * 0.05, 0.32, 0.2], [s * 0.045, 0.25, 0.205]], [0.018, 0.017, 0.022], { sides: 7 });
  rig.shoulders = [[-0.13, 0.6, 0.01], [0.13, 0.6, 0.01]];
  glove(rig.arms[0], -1, [-0.13, 0.6, 0.01], [-0.25, 0.46, 0.08], robe, check, skin, 0.046);
  glove(rig.arms[1], 1, [0.13, 0.6, 0.01], [0.265, 0.53, 0.12], robe, check, skin, 0.046);
  // Paraguas cerrado, punta arriba.
  rig.grip = [0.29, 0.5, 0.14];
  const at: Vec = [0.315, 0, 0.15];
  rig.held.tube(WOOD, [[0.255, 0.2, 0.15], [0.262, 0.13, 0.15], [0.305, 0.125, 0.15], [0.315, 0.22, 0.15], [0.315, 0.6, 0.15]], [0.016, 0.018, 0.018, 0.016, 0.014], { sides: 7 });
  rig.held.lathe('#4a3f6e', [[0.02, 0.58], [0.062, 0.62], [0.05, 0.85], [0.018, 1.13]], { at, sides: 12 }).spike(STEEL, [0.315, 1.12, 0.15], [0.315, 1.27, 0.15], 0.013, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    rig.held.spike('#5f5290', [at[0] + Math.sin(a) * 0.045, 0.85, at[2] + Math.cos(a) * 0.045], [at[0] + Math.sin(a) * 0.085, 0.585, at[2] + Math.cos(a) * 0.085], 0.024, 4);
  }

  rig.neck = [0, 0.67, 0];
  head.ball(skin, 0.186, [0, 0.85, 0.01], [1.0, 1.04, 1]);
  head.ball(skin, 0.09, [0, 0.74, 0.095], [1.3, 0.8, 0.95]);
  for (const s of SIDES) {
    head.ball(skin, 0.05, [s * 0.19, 0.85, 0], [0.55, 1.1, 0.9]);
    // Tapones en los oídos y ojeras.
    head.ball(shiny('#ff9d3c', 0.3), 0.024, [s * 0.215, 0.85, 0.01]);
    head.ball('#a9848c', 0.06, [s * 0.078, 0.852, 0.145], [1.08, 1, 0.45]);
    for (const k of [0, 1]) head.spike(GREY, [s * 0.165, 0.79 - k * 0.04, 0.03], [s * 0.245, 0.75 - k * 0.05, 0.02], 0.032, 5);
    head.tube(GREY, [[0, 0.778, 0.2], [s * 0.05, 0.765, 0.2], [s * 0.1, 0.725, 0.17]], [0.022, 0.026, 0.005]);
  }
  head.tube(shiny('#d98a78', 0.2), [[0, 0.86, 0.17], [0, 0.815, 0.25], [0, 0.795, 0.245]], [0.03, 0.048, 0.03]);
  // Gorro de dormir, tieso como una mitra.
  head.tube(stripes(9, '#e6dcc0', '#5a6f9c'), [[0, 0.94, -0.02], [0, 1.12, -0.05], [0.03, 1.3, -0.07], [0.13, 1.38, -0.05], [0.2, 1.3, -0.02]], [0.178, 0.135, 0.075, 0.045, 0.02], { sides: 18, steps: 34 });
  head.ring('#e6dcc0', 0.176, 0.036, [0, 0.965, -0.015], { fluff: true, turn: [-0.12, 0, 0] }).puff(WHITE, 0.05, [0.215, 1.255, -0.01]);
  rig.look({
    at: [0, 0.875, 0.142], gap: 0.075, size: 0.053, iris: '#5a7a3a', lid: '#b8957c', brow: '#5e5a66', bushy: 0.026,
    mouth: { at: [0, 0.708, 0.185], width: 0.11 }, rest: { brow: 0.75, lid: 0.32, smile: -0.8 },
  });
  rig.height = 1.36;
}

/** Maleta tragona: la tapa es la mandíbula y por la lengua asoma una corbata. */
export function suitcase(rig: Rig): void {
  const { body, head } = rig;
  base(body, 0.37);
  for (const x of SIDES) for (const z of SIDES) body.tube(DARK, [[x * 0.21 - 0.02, 0.105, z * 0.17], [x * 0.21 + 0.02, 0.105, z * 0.17]], [0.045, 0.045], { sides: 12, steps: 1, cut: true });
  body.box(LEATHER, [0.62, 0.32, 0.5], [0, 0.31, 0], { round: 0.05 });
  body.box(MOUTH, [0.54, 0.03, 0.42], [0, 0.468, 0], { round: 0.01 }).ring(BRASS, 0.01, 0.01, [0, 0.47, 0]);
  for (const s of SIDES) {
    body.box(LEATHER_DARK, [0.075, 0.33, 0.515], [s * 0.18, 0.31, 0], { round: 0.012 }).box(BRASS, [0.09, 0.05, 0.02], [s * 0.18, 0.36, 0.262], { round: 0.006 });
    for (const z of SIDES) for (const y of [0.18, 0.44]) body.ball(BRASS, 0.05, [s * 0.29, y, z * 0.23], [0.75, 0.75, 0.75]);
  }
  // Pegatinas de viejos viajes.
  body.ball('#4b9fb8', 0.055, [0.0, 0.25, 0.25], [1.1, 0.9, 0.12]).star(YELLOW, 0.032, [0, 0.25, 0.262], [0, 0, 0], 0.01);
  body.box('#e8c04a', [0.09, 0.07, 0.012], [-0.05, 0.36, 0.252], { round: 0.004, turn: [0, 0, 0.25] });
  const teeth = (f: Figure, y: number, tall: number) => {
    for (let i = 0; i < 8; i++) f.spike(BONE, [(i - 3.5) * 0.073, y, 0.222], [(i - 3.5) * 0.073, y + tall * (i % 2 ? 0.75 : 1), 0.228], 0.034, 6);
    for (const s of SIDES) for (let i = 0; i < 4; i++) f.spike(BONE, [s * 0.275, y, 0.13 - i * 0.09], [s * 0.28, y + tall * 0.75, 0.13 - i * 0.09], 0.03, 6);
  };
  teeth(body, 0.47, 0.09);
  body.tube(TONGUE, [[0.04, 0.47, -0.08], [0.04, 0.51, 0.1], [0.05, 0.49, 0.27], [0.07, 0.38, 0.32], [0.08, 0.25, 0.32], [0.11, 0.18, 0.36]], [0.07, 0.075, 0.066, 0.06, 0.05, 0.026], { sides: 12, steps: 24 });
  // Ropa que no acabó de cerrar.
  body.tube(stripes(7, '#3558c8', WHITE), [[-0.16, 0.47, 0.1], [-0.17, 0.49, 0.25], [-0.175, 0.4, 0.29], [-0.17, 0.27, 0.285]], [0.034, 0.036, 0.034, 0.045], { flat: 0.55, steps: 20 });

  rig.neck = [0, 0.48, -0.25];
  head.box(LEATHER, [0.62, 0.17, 0.5], [0, 0.59, 0], { round: 0.05 }).box(MOUTH, [0.54, 0.02, 0.42], [0, 0.51, 0], { round: 0.005 });
  for (const s of SIDES) {
    head.box(LEATHER_DARK, [0.075, 0.175, 0.515], [s * 0.18, 0.592, 0], { round: 0.012 });
    for (const z of SIDES) head.ball(BRASS, 0.05, [s * 0.29, 0.64, z * 0.23], [0.75, 0.75, 0.75]);
    head.ball(LEATHER, 0.1, [s * 0.13, 0.665, 0.135], [1, 0.95, 1]);
  }
  teeth(head, 0.51, -0.085);
  head.tube(LEATHER_DARK, [[-0.09, 0.67, -0.1], [-0.075, 0.76, -0.1], [0.075, 0.76, -0.1], [0.09, 0.67, -0.1]], [0.022, 0.026, 0.026, 0.022], { sides: 8 });
  head.box(PAPER, [0.075, 0.12, 0.01], [0.16, 0.7, -0.09], { round: 0.004, turn: [0.3, 0.3, 0.5] });
  rig.bite = 0.42;
  rig.turn = { side: 0.12, up: 0.3, down: 0, rest: 0.34 };
  rig.look({
    at: [0, 0.715, 0.17], gap: 0.13, size: 0.078, white: YELLOW, iris: '#c23a1f', pupil: 'cat', lid: LEATHER, brow: '#33190e', bushy: 0.027,
    rest: { brow: 0.85, lid: 0.12 },
  });
  rig.height = 1.0;
}

/** Doña Nostalgia: toda en sepia, con perlas, plumas y la foto de una fiesta mejor. */
export function nostalgia(rig: Rig): void {
  const { body, head } = rig;
  const gown = '#a98a6c';
  const lace = '#e0cfae';
  const skin = '#ecdcc6';
  const hair = '#8d8790';
  base(body, 0.37);
  body.lathe(gown, [[0.26, 0.08], [0.29, 0.14], [0.215, 0.32], [0.15, 0.52], [0.112, 0.68], [0.138, 0.82], [0.1, 0.91], [0.05, 0.96]]);
  // Flecos de charlestón en tres pisos.
  rags(body, lace, 0.21, 0.262, 0.12, 18);
  rags(body, '#8c6e54', 0.34, 0.22, 0.12, 16);
  rags(body, lace, 0.47, 0.172, 0.11, 14);
  body.ring('#6e4f3c', 0.115, 0.022, [0, 0.67, 0]);
  body.ball(shiny('#8a2f4c', 0.8), 0.034, [0, 0.67, 0.13]);
  // Collar de perlas de tres vueltas.
  for (const [r, drop, count] of [[0.085, 0.05, 11], [0.105, 0.13, 13]]) {
    for (let i = 0; i < count; i++) {
      const a = ((i / (count - 1)) * 2 - 1) * 1.45;
      body.ball(PEARL, 0.017, [Math.sin(a) * r * 1.1, 0.925 - Math.cos(a) * drop, 0.045 + Math.cos(a) * r]);
    }
  }
  // Estola de plumas.
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i - 4) * 0.42;
    body.puff('#6f5f74', 0.062, [Math.sin(a) * 0.17, 0.86 - Math.abs(i - 4) * 0.012, Math.cos(a) * 0.13], [1, 1, 1], 6);
  }
  rig.shoulders = [[-0.13, 0.85, 0.01], [0.13, 0.85, 0.01]];
  SIDES.forEach((s, i) => glove(rig.arms[i], s, [s * 0.13, 0.85, 0.01], [s * 0.265, 0.72, 0.1], skin, PEARL, '#6e4f3c', 0.035));
  // Retrato enmarcado.
  rig.grip = [0.295, 0.68, 0.13];
  rig.held.box(BRASS, [0.2, 0.25, 0.03], [0.325, 0.8, 0.16], { round: 0.012 }).box('#e6d3a8', [0.15, 0.2, 0.034], [0.325, 0.8, 0.162], { round: 0.004 });
  rig.held.ball('#8c6e4c', 0.032, [0.325, 0.83, 0.18], [1, 1.1, 0.3]).ball('#8c6e4c', 0.055, [0.325, 0.75, 0.18], [1, 0.7, 0.2]);

  rig.neck = [0, 0.93, 0];
  head.ball(skin, 0.186, [0, 1.11, 0], [1, 1.02, 1]);
  head.ball(hair, 0.202, [0, 1.145, -0.04], [1.04, 0.98, 0.96]);
  for (const s of SIDES) {
    // Ondas al agua pegadas a la frente.
    head.tube(hair, [[s * 0.01, 1.28, 0.115], [s * 0.095, 1.25, 0.15], [s * 0.165, 1.17, 0.12], [s * 0.19, 1.07, 0.09], [s * 0.15, 1.03, 0.14]], [0.034, 0.05, 0.042, 0.036, 0.008]);
    head.ball('#b39aa6', 0.062, [s * 0.077, 1.11, 0.142], [1.05, 1.05, 0.55], [0, s * 0.3, 0]);
    head.tube(DARK, [[s * 0.118, 1.13, 0.17], [s * 0.168, 1.16, 0.155]], [0.011, 0.002], { sides: 5, steps: 2 });
    head.ball(PEARL, 0.022, [s * 0.19, 1.03, 0.04]).ball(PEARL, 0.027, [s * 0.19, 0.985, 0.04]);
  }
  head.ball('#dcc3a8', 0.027, [0, 1.07, 0.186], [0.9, 1, 1.2]);
  head.ball(DARK, 0.008, [-0.075, 1.015, 0.168]);
  head.ring('#6e4f3c', 0.196, 0.02, [0, 1.205, -0.02], { turn: [-0.12, 0, 0] });
  head.tube('#6f5f74', [[-0.14, 1.23, 0.09], [-0.2, 1.42, 0.06], [-0.13, 1.58, 0.02], [-0.03, 1.6, 0.02]], [0.024, 0.062, 0.05, 0.006], { flat: 0.5 });
  head.ball(shiny('#8a2f4c', 0.8), 0.032, [-0.14, 1.23, 0.125]);
  crown(head, 1.26, 0.142, 0.1, [shiny('#8a2f4c', 0.9), PEARL], -0.04);
  rig.look({
    at: [0, 1.115, 0.142], gap: 0.077, size: 0.053, iris: '#8a6a9c', lid: '#a58a9c', brow: '#4c424e', bushy: 0.012,
    mouth: { at: [0, 1.0, 0.17], width: 0.095, color: shiny('#7a1f3c', 0.7) }, rest: { brow: -0.35, lid: 0.46, smile: -0.35 },
  });
  rig.height = 1.58;
}

/** Ropajes del Año Viejo: el de siempre y los de cada noche de jefe. */
const ROBES = [
  { robe: '#6b5a7c', trim: '#c9a24a', beard: '#e6e2ea', skin: '#d9b496', eye: '#c23a1f' },
  { robe: '#8c3f34', trim: '#e0b04a', beard: '#d8d4dc', skin: '#e08a78', eye: '#e0202e' },
  { robe: '#2f6272', trim: '#9ff0ff', beard: '#bfe6ee', skin: '#a9c4cc', eye: '#1f9fc0' },
  { robe: '#38181c', trim: '#ff8a1f', beard: '#ffb347', skin: '#c9583c', eye: '#ff2a00' },
];

/** Año Viejo: barba hasta los pies, reloj parado y ninguna intención de marcharse. */
export function oldYear(rig: Rig, variant: number): void {
  const { body, head, jaw } = rig;
  const { robe, trim, beard, skin, eye } = ROBES[variant];
  const fiery = variant === 3;
  const wisp = (i: number) => (fiery ? shiny(['#ffc93a', '#ff8a1f', '#ff4a1a'][i % 3], 1) : i % 2 ? beard : '#c9c3d0');
  base(body, 0.39);
  for (const s of SIDES) body.ball(LEATHER_DARK, 0.09, [s * 0.14, 0.11, 0.2], [1, 0.65, 1.35]);
  body.lathe(robe, [[0.32, 0.08], [0.35, 0.14], [0.325, 0.34], [0.31, 0.52], [0.27, 0.7], [0.16, 0.84]]);
  rags(body, robe, 0.2, 0.32, 0.13, 16);
  body.ring(trim, 0.322, 0.026, [0, 0.42, 0]);
  for (const s of SIDES) body.puff(robe, 0.125, [s * 0.24, 0.72, 0], [1, 0.9, 1], 6);
  body.ring(trim, 0.2, 0.034, [0, 0.815, 0], { fluff: true });
  // Reloj de bolsillo parado, colgando de su cadena.
  for (let i = 0; i < 6; i++) body.ring(GOLD, 0.022, 0.007, [0.12 + i * 0.022, 0.42 - Math.sin((i / 5) * Math.PI) * 0.035, 0.32 - i * 0.012], { turn: [i % 2 ? Math.PI / 2 : 0.4, 0, 0] });
  body.ball(GOLD, 0.075, [0.2, 0.32, 0.31], [1, 1, 0.4], [0, 0.4, 0]).ball(shiny('#fff6dc', 0.6), 0.06, [0.205, 0.32, 0.325], [1, 1, 0.36], [0, 0.4, 0]);
  body.tube(DARK, [[0.19, 0.36, 0.35], [0.206, 0.32, 0.352], [0.24, 0.33, 0.34]], [0.006, 0.007, 0.006], { sides: 5 });
  // Las campanadas robadas, al hombro.
  body.puff('#7a6248', 0.2, [0, 0.62, -0.36], [1.15, 1.1, 0.8], 5).ring(WOOD, 0.11, 0.024, [0, 0.83, -0.36]);
  for (const [x, y, z, r] of [[-0.08, 0.9, -0.34, 0.07], [0.08, 0.89, -0.32, 0.065], [0, 0.96, -0.4, 0.07]]) body.lathe(GOLD, [[r, -r * 0.6], [r * 0.7, 0], [r * 0.5, r * 0.6], [0, r * 0.8]], { at: [x, y, z], sides: 14 });

  rig.shoulders = [[-0.25, 0.75, 0], [0.25, 0.75, 0]];
  for (const [i, s] of SIDES.entries()) {
    rig.arms[i].tube(robe, [[s * 0.25, 0.75, 0], [s * 0.35, 0.64, 0.04], [s * 0.36, 0.54, 0.1]], [0.09, 0.085, 0.105]);
    rig.arms[i].ring(trim, 0.1, 0.018, [s * 0.36, 0.53, 0.105], { turn: [0.5, 0, 0] });
    claw(rig.arms[i], s, [s * 0.355, 0.55, 0.1], [s * 0.38, 0.47, 0.17], skin, 0.045);
  }
  // Guadaña con un reloj de arena en el mango.
  rig.grip = [0.4, 0.47, 0.19];
  const scythe = rig.held;
  scythe.tube(WOOD, [[0.42, 0.08, 0.2], [0.43, 0.7, 0.21], [0.42, 1.36, 0.2]], [0.022, 0.024, 0.022], { sides: 7 });
  scythe.tube(fiery ? shiny('#ff8a1f', 1) : STEEL, [[0.42, 1.34, 0.2], [0.3, 1.42, 0.21], [0.12, 1.4, 0.22], [-0.03, 1.27, 0.23]], [0.03, 0.055, 0.045, 0.004], { sides: 8, flat: 0.35 });
  scythe.ring(GOLD, 0.03, 0.013, [0.42, 1.3, 0.2]);

  rig.neck = [0, 0.86, 0.03];
  head.ball(skin, 0.215, [0, 1.07, 0.02], [1.05, 1, 1]);
  for (const s of SIDES) {
    head.ball(skin, 0.075, [s * 0.225, 1.06, 0], [0.55, 1.25, 0.85]);
    // Melena a los lados.
    for (let k = 0; k < 5; k++) head.spike(wisp(k), [s * (0.17 + (k % 2) * 0.03), 1.16 - k * 0.055, -0.05], [s * (0.31 + (k % 3) * 0.035), 1.2 - k * 0.1, -0.1], 0.062, 6);
    head.ball('#8f6a78', 0.07, [s * 0.09, 1.09, 0.175], [1.1, 1, 0.42]);
    head.tube(wisp(1), [[0, 1.005, 0.245], [s * 0.09, 0.985, 0.25], [s * 0.19, 0.92, 0.2], [s * 0.25, 0.86, 0.2]], [0.032, 0.046, 0.036, 0.005]);
  }
  head.ball(beard, 0.2, [0, 1.11, -0.065], [1.05, 0.95, 0.9]);
  head.tube(skin, [[0, 1.08, 0.21], [0, 1.03, 0.295], [0, 0.995, 0.29]], [0.036, 0.055, 0.032]);
  for (let i = 0; i < 4; i++) head.spike(BONE, [(i - 1.5) * 0.045, 0.965, 0.21], [(i - 1.5) * 0.043, 0.915, 0.222], 0.021, 5);
  // La barba es la mandíbula: tiembla con cada grito.
  rig.hinge = [0, 0.95, 0.08];
  rig.bite = 0.5;
  jaw.ball(MOUTH, 0.1, [0, 0.918, 0.15], [1.2, 0.42, 0.8]).ball(TONGUE, 0.055, [0, 0.932, 0.18], [1.1, 0.4, 1]);
  jaw.puff(fiery ? wisp(1) : beard, 0.15, [0, 0.83, 0.17], [1.3, 0.85, 0.8], 7);
  jaw.tube(fiery ? wisp(1) : beard, [[0, 0.84, 0.18], [0.02, 0.66, 0.29], [-0.02, 0.46, 0.335], [0.03, 0.27, 0.36], [0.09, 0.2, 0.38]], [0.15, 0.135, 0.1, 0.055, 0.008], { sides: 14, steps: 22 });
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1;
    const y = 0.8 - i * 0.055;
    jaw.spike(wisp(i), [s * 0.08, y, 0.22 + i * 0.014], [s * (0.18 - i * 0.012), y - 0.15, 0.25 + i * 0.014], 0.05, 6);
  }
  // Telarañas de tanto quedarse quieto.
  if (variant === 0) for (const [x, y] of [[-0.24, 0.8], [0.22, 0.83]]) body.ball('#ffffff', 0.05, [x, y, 0.09], [1.3, 0.3, 1]);
  crown(head, 1.235, 0.17, 0.13, [shiny(eye, 1), GOLD], -0.02);
  if (variant === 1) {
    // Cascarrabias: le sale humo por las orejas.
    for (const s of SIDES) for (const [x, y, r] of [[0.3, 1.1, 0.04], [0.37, 1.16, 0.055], [0.43, 1.25, 0.065]]) head.puff('#f4eef0', r, [s * x, y, 0], [1, 1, 1], 5);
  } else if (variant === 2) {
    // Fuera del tiempo: relojes parados flotando alrededor.
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + (i - 2.5) * 0.62;
      const at: Vec = [Math.sin(a) * 0.4, 0.42 + (i % 3) * 0.2, Math.cos(a) * 0.36];
      body.ball(GOLD, 0.075, at, [1, 1, 0.4], [0, a, 0]).ball(shiny('#dff9ff', 1), 0.06, [at[0] * 1.03, at[1], at[2] * 1.03], [1, 1, 0.42], [0, a, 0]);
    }
  } else if (fiery) {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i - 4) * 0.32;
      body.spike(wisp(i), [Math.sin(a) * 0.27, 0.72, Math.cos(a) * 0.24], [Math.sin(a) * 0.4, 1.0 + (i % 2) * 0.09, Math.cos(a) * 0.34], 0.066, 5);
    }
  }
  rig.look({
    at: [0, 1.115, 0.188], gap: 0.09, size: 0.064, white: YELLOW, iris: eye, lid: skin, brow: fiery ? shiny('#ffc93a', 1) : beard, bushy: 0.038,
    rest: { brow: 1, lid: 0.22, pupil: 0.85 },
  });
  rig.height = 1.5;
}
