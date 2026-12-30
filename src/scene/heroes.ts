import { type Figure, type Paint, shiny, type Vec } from './figure';
import { DARK, MOUTH, Rig, TONGUE, WHITE } from './rig';

const RED = '#d8232f';
const GREEN = '#2e9e57';
const BLUE = '#2b7fd1';
export const GOLD = shiny('#ffc02e', 0.85);
const SKIN = '#ffcda3';
const ROSE = '#ff9c8a';
const LEATHER = shiny('#4a2618', 0.35);
const DEER = '#a8683a';
const CREAM = '#f4dab2';
const NOSE = shiny('#ff2424', 0.9);
const SNOW = '#ffffff';
const CANDY_RED = shiny('#e0202e', 0.8);
const CANDY_WHITE = shiny('#fff6f0', 0.8);
const SIDES = [-1, 1];

/** Rayas en espiral de bastón de caramelo. */
export const swirl = (turns: number, a: string, b: string): Paint => (along, around) =>
  ((along * turns + around) % 1) < 0.5 ? a : b;
const candy = (turns: number) => swirl(turns, CANDY_RED, CANDY_WHITE);

/** Peana con el borde a rayas, distinta para cada bando. */
export function stand(f: Figure, r: number, top: string, a: string, b: string): void {
  f.lathe(top, [[r * 0.86, 0], [r * 0.93, 0.035], [r * 0.9, 0.06], [0, 0.068]], { sharp: true });
  f.ring((along) => (Math.floor(along * 16) % 2 ? a : b), r * 0.93, 0.034, [0, 0.032, 0]);
}
const base = (f: Figure, r: number) => stand(f, r, SNOW, CANDY_RED, CANDY_WHITE);

const buckle = (f: Figure, y: number, z: number, size: number) =>
  f.box(GOLD, [size, size * 0.85, size * 0.3], [0, y, z]).box(DARK, [size * 0.5, size * 0.36, size * 0.34], [0, y, z + 0.002], { round: 0 });

function mitten(arm: Figure, side: number, from: Vec, to: Vec, sleeve: string, glove: string, r = 0.043): void {
  const middle: Vec = [(from[0] + to[0]) / 2 + side * 0.025, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2 - 0.01];
  arm.tube(sleeve, [from, middle, to], [r, r * 1.05, r * 1.15]);
  arm.ball(WHITE, r * 1.4, to, [1, 0.8, 1]);
  arm.ball(glove, r * 1.3, [to[0] + side * 0.025, to[1] - 0.045, to[2] + 0.02], [0.95, 1.1, 0.95]);
  arm.ball(glove, r * 0.6, [to[0] - side * 0.02, to[1] - 0.03, to[2] + 0.055]);
}

function pointyEars(f: Figure, y: number, x: number, reach: number, z = 0): void {
  for (const s of SIDES) {
    f.tube(SKIN, [[s * x, y, z], [s * (x + reach * 0.5), y + reach * 0.24, z - 0.03], [s * (x + reach), y + reach * 0.62, z - 0.07]],
      [0.06, 0.058, 0.007], { flat: 0.55 });
    f.tube(ROSE, [[s * (x + 0.03), y + 0.005, z + 0.022], [s * (x + reach * 0.55), y + reach * 0.27, z + 0.012]], [0.028, 0.018], { flat: 0.5 });
  }
}

export const cheeks = (f: Figure, x: number, y: number, z: number, r = 0.045) =>
  SIDES.forEach((s) => f.ball('#ff8f80', r, [s * x, y, z], [1, 0.72, 0.42], [0, s * 0.5, 0]));

/** Duende. Los hay pelirrojos, con trenzas y abuelos con gafas. */
export function elf(rig: Rig, variant: number): void {
  const { body, head } = rig;
  const tunic = [RED, GREEN, BLUE][variant];
  const trim = [GREEN, RED, RED][variant];
  base(body, 0.31);
  for (const s of SIDES) {
    body.tube(trim, [[s * 0.075, 0.115, -0.04], [s * 0.088, 0.1, 0.07], [s * 0.095, 0.115, 0.165], [s * 0.095, 0.18, 0.18]],
      [0.056, 0.058, 0.034, 0.012]);
    body.ball(GOLD, 0.024, [s * 0.095, 0.2, 0.172]);
    body.tube((along) => (Math.floor(along * 5) % 2 ? RED : WHITE), [[s * 0.07, 0.13, 0], [s * 0.06, 0.26, 0]], [0.043, 0.045], { steps: 5 });
  }
  body.lathe(tunic, [[0.14, 0.2], [0.182, 0.23], [0.155, 0.34], [0.105, 0.44], [0.06, 0.5]]);
  body.ring(WHITE, 0.172, 0.028, [0, 0.215, 0], { fluff: true });
  body.ring(LEATHER, 0.158, 0.019, [0, 0.32, 0]);
  buckle(body, 0.32, 0.172, 0.062);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.17;
    body.spike(trim, [Math.sin(a) * 0.06, 0.475, Math.cos(a) * 0.06], [Math.sin(a) * 0.165, 0.405, Math.cos(a) * 0.165], 0.045, 5);
  }
  rig.shoulders = [[-0.1, 0.42, 0], [0.1, 0.42, 0]];
  SIDES.forEach((s, i) => mitten(rig.arms[i], s, [s * 0.1, 0.42, 0], [s * 0.2, 0.31, 0.07], tunic, trim));

  rig.neck = [0, 0.48, 0];
  head.ball(SKIN, 0.215, [0, 0.67, 0], [1.05, 0.95, 1]);
  pointyEars(head, 0.66, 0.19, 0.22);
  head.ball('#ffb08c', 0.044, [0, 0.645, 0.222], [1.05, 0.95, 1]);
  cheeks(head, 0.142, 0.6, 0.142);
  const hair = ['#f07a24', '#ffd45c', '#f2f2f5'][variant];
  if (variant === 0) {
    for (const [x, tilt] of [[-0.07, -0.05], [0, 0.03], [0.07, 0.07]]) {
      head.tube(hair, [[x, 0.835, 0.13], [x + tilt * 0.6, 0.805, 0.195], [x + tilt, 0.765, 0.205]], [0.04, 0.032, 0.006]);
    }
    for (const [x, y] of [[-0.1, 0.63], [-0.13, 0.605], [0.1, 0.63], [0.13, 0.605]]) {
      head.ball('#d9854f', 0.009, [x, y, 0.19 - Math.abs(x) * 0.22]);
    }
  } else if (variant === 1) {
    for (const s of SIDES) {
      [[0.185, 0.6, 0.05], [0.215, 0.53, 0.085], [0.228, 0.46, 0.1], [0.232, 0.4, 0.1]].forEach(([x, y, z], i) =>
        head.ball(hair, 0.046 - i * 0.005, [s * x, y, z], [1, 0.95, 1]));
      head.ball(RED, 0.03, [s * 0.234, 0.362, 0.1], [1.5, 0.7, 0.8]);
      head.tube(hair, [[s * 0.02, 0.84, 0.15], [s * 0.1, 0.8, 0.17], [s * 0.18, 0.7, 0.09]], [0.035, 0.038, 0.02]);
      head.tube(DARK, [[s * 0.135, 0.69, 0.175], [s * 0.172, 0.715, 0.165]], [0.009, 0.002], { sides: 5, steps: 2 });
    }
  } else {
    head.puff(hair, 0.105, [0, 0.52, 0.13], [1.35, 1.1, 0.75]);
    head.puff(hair, 0.055, [0, 0.43, 0.15], [1, 1.2, 0.8]);
    for (const s of SIDES) {
      head.tube(hair, [[0, 0.602, 0.225], [s * 0.065, 0.59, 0.215], [s * 0.115, 0.612, 0.175]], [0.026, 0.03, 0.006]);
      head.ring(GOLD, 0.066, 0.008, [s * 0.083, 0.672, 0.232], { turn: [Math.PI / 2, 0, s * 0.3] });
    }
    head.tube(GOLD, [[-0.025, 0.685, 0.245], [0.025, 0.685, 0.245]], [0.008, 0.008], { sides: 5, steps: 1 });
  }
  const lean = [1, -1, 1][variant];
  head.tube(tunic, [[0, 0.78, -0.02], [0, 0.93, -0.06], [lean * 0.07, 1.05, -0.09], [lean * 0.18, 1.075, -0.06], [lean * 0.265, 0.99, -0.01]],
    [0.185, 0.145, 0.088, 0.054, 0.03]);
  head.ring(WHITE, 0.185, 0.042, [0, 0.805, -0.012], { fluff: true, turn: [-0.14, 0, 0] });
  head.puff(WHITE, 0.055, [lean * 0.285, 0.955, 0.005]);
  rig.look({
    at: [0, 0.672, 0.172], gap: 0.082, size: 0.06, iris: ['#2f9e4f', '#3f8fe0', '#8a5a2b'][variant], lid: SKIN,
    brow: variant === 2 ? hair : ['#c95f14', '#d9a52e'][variant], bushy: variant === 2 ? 0.02 : 0.014,
    mouth: { at: [0, 0.568, variant === 2 ? 0.222 : 0.192], width: 0.13 },
    rest: { smile: 0.8, brow: -0.25 },
  });
  rig.height = 1.08;
}

/** Reno: nariz encendida, bufanda, cascabeles y luces en los cuernos. */
export function reindeer(rig: Rig): void {
  const { body, head, jaw } = rig;
  base(body, 0.34);
  for (const s of SIDES) {
    for (const z of [-0.21, 0.09]) {
      body.tube(DEER, [[s * 0.1, 0.34, z], [s * 0.112, 0.2, z + 0.01], [s * 0.112, 0.12, z]], [0.07, 0.046, 0.046]);
      body.ball(LEATHER, 0.058, [s * 0.112, 0.1, z + 0.01], [1, 0.78, 1.15]);
    }
  }
  body.ball(DEER, 0.2, [0, 0.41, -0.07], [0.95, 0.9, 1.3]);
  body.ball(CREAM, 0.17, [0, 0.355, -0.05], [0.92, 0.82, 1.25]);
  body.tube(RED, [[0, 0.425, -0.19], [0, 0.425, 0.01]], [0.196, 0.202], { sides: 20, cut: true });
  for (const z of [-0.2, 0.02]) body.ring(GOLD, 0.2, 0.013, [0, 0.425, z], { turn: [Math.PI / 2, 0, 0], scale: [1, 1, 0.98] });
  body.puff(WHITE, 0.062, [0, 0.5, -0.33]);
  body.puff(CREAM, 0.125, [0, 0.46, 0.13], [1, 1.1, 0.8]);
  body.tube(DEER, [[0, 0.45, 0.05], [0, 0.6, 0.1], [0, 0.72, 0.12]], [0.13, 0.108, 0.1]);
  body.ring(RED, 0.112, 0.038, [0, 0.605, 0.1], { turn: [0.32, 0, 0] });
  body.tube(RED, [[0.09, 0.6, 0.18], [0.12, 0.5, 0.23], [0.125, 0.4, 0.235]], [0.036, 0.04, 0.036], { flat: 0.6 });
  for (const [x, y] of [[-0.075, 0.565], [0, 0.548], [0.075, 0.565]]) body.ball(GOLD, 0.027, [x, y, 0.232 - Math.abs(x) * 0.4]);

  rig.neck = [0, 0.66, 0.11];
  head.ball(DEER, 0.185, [0, 0.84, 0.12], [1, 0.98, 0.95]);
  head.ball(CREAM, 0.118, [0, 0.775, 0.255], [1.12, 0.78, 0.95]);
  head.ball(NOSE, 0.062, [0, 0.832, 0.357], [1.05, 0.95, 0.95]);
  cheeks(head, 0.14, 0.785, 0.215, 0.036);
  head.tube('#8a5128', [[0, 1.0, 0.16], [0.02, 1.02, 0.23], [0.05, 0.98, 0.265]], [0.045, 0.036, 0.006]);
  const horn = '#e9cb96';
  const bulbs = ['#ffd23f', '#4bb8ff', '#3fd07f', '#ff5a5a'].map((color) => shiny(color, 1));
  for (const s of SIDES) {
    head.tube(DEER, [[s * 0.15, 0.9, 0.08], [s * 0.25, 0.925, 0.06], [s * 0.345, 0.895, 0.05]], [0.036, 0.06, 0.007], { flat: 0.55 });
    head.tube(CREAM, [[s * 0.19, 0.91, 0.1], [s * 0.29, 0.91, 0.085]], [0.022, 0.022], { flat: 0.4 });
    head.tube(horn, [[s * 0.075, 0.98, 0.07], [s * 0.145, 1.09, 0.03], [s * 0.175, 1.22, 0.02], [s * 0.145, 1.34, 0.03]], [0.03, 0.028, 0.024, 0.01]);
    head.tube(horn, [[s * 0.15, 1.11, 0.03], [s * 0.235, 1.155, 0.05], [s * 0.27, 1.225, 0.055]], [0.022, 0.02, 0.008]);
    head.tube(horn, [[s * 0.17, 1.22, 0.02], [s * 0.235, 1.285, 0.015]], [0.019, 0.008]);
    head.ball(bulbs[0], 0.03, [s * 0.27, 1.245, 0.055]);
    head.ball(bulbs[s > 0 ? 1 : 2], 0.03, [s * 0.145, 1.36, 0.03]);
    head.ball(bulbs[s > 0 ? 2 : 3], 0.026, [s * 0.24, 1.3, 0.015]);
  }
  rig.hinge = [0, 0.75, 0.17];
  rig.bite = 0.85;
  jaw.ball(CREAM, 0.088, [0, 0.722, 0.252], [1.02, 0.52, 0.95]);
  jaw.ball(MOUTH, 0.076, [0, 0.738, 0.254], [1, 0.45, 0.95]);
  jaw.ball(TONGUE, 0.045, [0, 0.755, 0.27], [1, 0.45, 1.2]);
  rig.look({
    at: [0, 0.905, 0.232], gap: 0.082, size: 0.062, iris: '#6b3a1a', lid: DEER, brow: '#6b3a1a', bushy: 0.015,
    rest: { brow: -0.3, smile: 0.6 },
  });
  rig.height = 1.38;
}

/** Bastonero: elegante, con mitra, monóculo, bigote y un báculo de caramelo. */
export function caneBearer(rig: Rig): void {
  const { body, head } = rig;
  base(body, 0.32);
  body.lathe(RED, [[0.21, 0.07], [0.23, 0.12], [0.185, 0.34], [0.135, 0.54], [0.08, 0.66]]);
  body.ring(WHITE, 0.222, 0.034, [0, 0.11, 0], { fluff: true });
  for (const s of SIDES) {
    body.tube(GOLD, [[s * 0.045, 0.6, 0.095], [s * 0.055, 0.4, 0.17], [s * 0.065, 0.17, 0.218]], [0.014, 0.014, 0.014], { sides: 6 });
  }
  for (let i = 0; i < 4; i++) body.ball(GOLD, 0.017, [0, 0.52 - i * 0.095, 0.14 + i * 0.026]);
  body.lathe(WHITE, [[0.185, 0.48], [0.178, 0.51], [0.125, 0.6], [0.07, 0.68]]);
  body.ring(GOLD, 0.186, 0.013, [0, 0.486, 0]);

  rig.shoulders = [[-0.13, 0.58, 0.02], [0.13, 0.58, 0.02]];
  mitten(rig.arms[0], -1, [-0.13, 0.58, 0.02], [-0.215, 0.44, 0.09], RED, WHITE);
  mitten(rig.arms[1], 1, [0.13, 0.58, 0.02], [0.245, 0.53, 0.12], RED, WHITE);
  rig.grip = [0.27, 0.49, 0.14];
  rig.held.tube(candy(7), [[0.29, 0.07, 0.15], [0.29, 0.6, 0.15], [0.29, 1.04, 0.15], [0.262, 1.165, 0.15], [0.185, 1.2, 0.15], [0.115, 1.145, 0.15], [0.105, 1.06, 0.15]],
    [0.031, 0.031, 0.031, 0.031, 0.031, 0.031, 0.031], { sides: 8, steps: 42 });

  rig.neck = [0, 0.65, 0];
  head.ball(SKIN, 0.185, [0, 0.83, 0], [0.98, 1.04, 1]);
  pointyEars(head, 0.82, 0.16, 0.2);
  head.tube('#ffb08c', [[0, 0.845, 0.17], [0, 0.82, 0.235]], [0.03, 0.04]);
  cheeks(head, 0.12, 0.77, 0.13, 0.036);
  const hair = '#7a3d1c';
  for (const s of SIDES) {
    head.tube(hair, [[0, 0.768, 0.2], [s * 0.065, 0.752, 0.2], [s * 0.135, 0.765, 0.165], [s * 0.165, 0.815, 0.15], [s * 0.135, 0.835, 0.16]],
      [0.02, 0.028, 0.019, 0.011, 0.005]);
    head.tube(hair, [[s * 0.165, 0.95, 0.03], [s * 0.185, 0.88, 0.04], [s * 0.18, 0.8, 0.06]], [0.03, 0.032, 0.008]);
  }
  head.tube(hair, [[0, 0.68, 0.17], [0, 0.625, 0.2], [0, 0.57, 0.2]], [0.036, 0.028, 0.004]);
  // Mitra: aplastada de delante a atrás y con la punta hendida.
  head.lathe(RED, [[0.165, 0.94], [0.195, 1.05], [0.185, 1.18], [0.11, 1.32], [0.012, 1.41]], { at: [0, 0, -0.03], scale: [1, 1, 0.72] });
  head.ring(GOLD, 0.176, 0.026, [0, 0.955, -0.03], { scale: [1, 1, 0.8] });
  head.tube(GOLD, [[0, 0.97, 0.108], [0, 1.08, 0.112], [0, 1.2, 0.098], [0, 1.34, 0.035]], [0.018, 0.018, 0.016, 0.01], { sides: 6 });
  head.star(GOLD, 0.075, [0, 1.12, 0.118], [-0.1, 0, 0], 0.035);
  head.ball(GOLD, 0.036, [0, 1.425, -0.03]);
  head.ring(GOLD, 0.066, 0.009, [0.077, 0.862, 0.182], { turn: [Math.PI / 2, 0, 0.28] });
  head.tube(GOLD, [[0.138, 0.85, 0.155], [0.17, 0.76, 0.13], [0.15, 0.68, 0.1]], [0.006, 0.006, 0.006], { sides: 5, steps: 6 });
  rig.look({
    at: [0, 0.862, 0.135], gap: 0.077, size: 0.055, iris: '#8a4a1d', lid: SKIN, brow: hair, bushy: 0.017,
    mouth: { at: [0, 0.722, 0.188], width: 0.1 }, rest: { lid: 0.3, brow: -0.4, smile: 0.4 },
  });
  rig.height = 1.46;
}

/** Caja sorpresa: un castillo de regalo con un duende de muelle dentro. */
export function jackInTheBox(rig: Rig): void {
  const { body, head } = rig;
  base(body, 0.37);
  body.box(RED, [0.54, 0.4, 0.54], [0, 0.265, 0], { round: 0.035 });
  body.box(GOLD, [0.115, 0.405, 0.555], [0, 0.265, 0], { round: 0.008 }).box(GOLD, [0.555, 0.405, 0.115], [0, 0.265, 0], { round: 0.008 });
  for (const s of SIDES) {
    body.ball(GOLD, 0.068, [s * 0.075, 0.325, 0.29], [1.15, 0.72, 0.5], [0, 0, s * 0.45]);
    body.tube(GOLD, [[0, 0.31, 0.29], [s * 0.07, 0.24, 0.3], [s * 0.1, 0.17, 0.29]], [0.02, 0.026, 0.022], { flat: 0.5, sides: 7 });
  }
  body.ball(GOLD, 0.036, [0, 0.318, 0.305]);
  for (const [x, z] of [[-0.18, 0.12], [0.18, 0.2], [-0.19, 0.24], [0.2, 0.08]]) {
    body.ball(WHITE, 0.024, [x, z + 0.13, 0.268], [1, 1, 0.3]);
  }
  // Almenas de nieve: se sigue leyendo como una torre.
  body.box(WHITE, [0.62, 0.075, 0.62], [0, 0.49, 0], { round: 0.03 });
  for (const x of [-0.235, 0, 0.235]) {
    for (const z of [-0.235, 0, 0.235]) {
      if (x || z) body.box(WHITE, [0.14, 0.12, 0.14], [x, 0.565, z], { round: 0.03 });
    }
  }
  body.box('#3a0f16', [0.36, 0.02, 0.36], [0, 0.525, 0], { round: 0 });
  const spring = Array.from({ length: 22 }, (_, i): Vec => {
    const a = i * 0.86;
    return [Math.cos(a) * 0.082, 0.53 + i * 0.0085, Math.sin(a) * 0.082];
  });
  body.tube(GOLD, spring, spring.map(() => 0.014), { sides: 6, steps: 60 });

  rig.neck = [0, 0.68, 0];
  head.ring(GREEN, 0.09, 0.034, [0, 0.715, 0], { fluff: true });
  head.ball(SKIN, 0.2, [0, 0.87, 0], [1.05, 0.96, 1]);
  pointyEars(head, 0.86, 0.18, 0.19);
  head.ball(NOSE, 0.05, [0, 0.848, 0.213]);
  cheeks(head, 0.135, 0.8, 0.135, 0.046);
  // Gorro de bufón de tres puntas.
  head.tube(RED, [[-0.02, 0.98, -0.02], [-0.12, 1.12, -0.05], [-0.25, 1.15, -0.04], [-0.335, 1.05, 0]], [0.165, 0.105, 0.06, 0.028]);
  head.tube(GREEN, [[0.02, 0.98, -0.02], [0.12, 1.12, -0.05], [0.25, 1.15, -0.04], [0.335, 1.05, 0]], [0.165, 0.105, 0.06, 0.028]);
  head.tube(GOLD, [[0, 1.0, -0.05], [0, 1.18, -0.1], [0, 1.3, -0.07], [0, 1.33, 0.03]], [0.13, 0.08, 0.05, 0.026]);
  head.ring(WHITE, 0.178, 0.036, [0, 0.99, -0.01], { fluff: true, turn: [-0.12, 0, 0] });
  for (const at of [[-0.352, 1.012, 0.008], [0.352, 1.012, 0.008], [0, 1.315, 0.062]] as Vec[]) head.ball(GOLD, 0.038, at);

  rig.shoulders = [[-0.1, 0.7, 0.02], [0.1, 0.7, 0.02]];
  SIDES.forEach((s, i) => mitten(rig.arms[i], s, [s * 0.1, 0.7, 0.02], [s * 0.21, 0.71, 0.15], GREEN, WHITE, 0.038));
  rig.look({
    at: [0, 0.875, 0.158], gap: 0.08, size: 0.06, iris: '#3f8fe0', lid: SKIN, brow: '#7a3d1c', bushy: 0.014,
    mouth: { at: [0, 0.77, 0.183], width: 0.15 }, rest: { smile: 1, brow: -0.6 },
  });
  rig.height = 1.36;
}

/** Mamá Noel: corona, moño, gafas y un rodillo con el que más vale no bromear. */
export function mother(rig: Rig): void {
  const { body, head } = rig;
  const silver = '#eef0f6';
  base(body, 0.37);
  body.lathe(RED, [[0.29, 0.07], [0.325, 0.13], [0.275, 0.3], [0.175, 0.5], [0.108, 0.66], [0.145, 0.8], [0.105, 0.9], [0.05, 0.95]]);
  body.ring(WHITE, 0.312, 0.045, [0, 0.125, 0], { fluff: true });
  body.lathe(WHITE, [[0.31, 0.19], [0.288, 0.29], [0.192, 0.49], [0.122, 0.65]], { arc: [-0.75, 0.75] });
  body.ring(GREEN, 0.118, 0.024, [0, 0.66, 0]);
  for (const s of SIDES) {
    body.ball(GREEN, 0.05, [s * 0.055, 0.665, 0.13], [1.1, 0.7, 0.5]);
    body.ball(CANDY_RED, 0.028, [s * 0.021, 0.355, 0.268], [1, 1, 0.5]);
  }
  body.spike(CANDY_RED, [0, 0.348, 0.262], [0, 0.295, 0.29], 0.036, 8);
  body.lathe(WHITE, [[0.165, 0.74], [0.18, 0.79], [0.13, 0.89], [0.07, 0.94]]);
  body.ring(WHITE, 0.168, 0.03, [0, 0.76, 0], { fluff: true });
  body.ball(GOLD, 0.03, [0, 0.83, 0.162]);

  rig.shoulders = [[-0.13, 0.84, 0.01], [0.13, 0.84, 0.01]];
  mitten(rig.arms[0], -1, [-0.13, 0.84, 0.01], [-0.25, 0.68, 0.07], RED, WHITE, 0.045);
  mitten(rig.arms[1], 1, [0.13, 0.84, 0.01], [0.265, 0.74, 0.1], RED, WHITE, 0.045);
  const wood = '#d9a066';
  rig.grip = [0.29, 0.7, 0.12];
  rig.held.tube(wood, [[0.3, 0.8, 0.13], [0.33, 1.08, 0.16]], [0.05, 0.05], { sides: 12, steps: 1 });
  rig.held.tube(CANDY_RED, [[0.292, 0.72, 0.122], [0.298, 0.78, 0.128]], [0.02, 0.024]);
  rig.held.tube(CANDY_RED, [[0.332, 1.11, 0.163], [0.338, 1.17, 0.17]], [0.024, 0.02]);

  rig.neck = [0, 0.91, 0];
  head.ball(SKIN, 0.195, [0, 1.09, 0], [1.03, 0.97, 1]);
  head.puff(silver, 0.205, [0, 1.13, -0.05], [1.08, 1, 0.95], 7);
  head.puff(silver, 0.11, [0, 1.33, -0.12], [1, 0.92, 1], 6);
  for (const s of SIDES) {
    head.tube(silver, [[s * 0.01, 1.25, 0.13], [s * 0.1, 1.225, 0.15], [s * 0.185, 1.12, 0.09], [s * 0.2, 1.02, 0.05]], [0.04, 0.05, 0.045, 0.02]);
    head.ball(shiny('#3fd07f', 1), 0.026, [s * 0.2, 0.975, 0.055]);
    head.ring(GOLD, 0.067, 0.008, [s * 0.081, 1.09, 0.206], { turn: [Math.PI / 2, 0, s * 0.3] });
    head.tube(DARK, [[s * 0.128, 1.115, 0.168], [s * 0.162, 1.138, 0.158]], [0.008, 0.002], { sides: 5, steps: 2 });
  }
  head.tube(GOLD, [[-0.02, 1.105, 0.222], [0.02, 1.105, 0.222]], [0.008, 0.008], { sides: 5, steps: 1 });
  head.ball('#ffb08c', 0.036, [0, 1.06, 0.202]);
  cheeks(head, 0.13, 1.015, 0.135, 0.046);
  crown(head, 1.29, 0.125, 0.12, [shiny('#ff3b5c', 1), shiny('#3fd07f', 1)], -0.02);
  rig.look({
    at: [0, 1.09, 0.143], gap: 0.081, size: 0.056, iris: '#3f8fe0', lid: SKIN, brow: '#cfd3df', bushy: 0.014,
    mouth: { at: [0, 0.988, 0.176], width: 0.11, color: shiny('#c8142e', 0.6) }, rest: { smile: 0.8, brow: -0.35, lid: 0.12 },
  });
  rig.height = 1.5;
}

/** Corona de puntas con joyas. */
export function crown(f: Figure, y: number, r: number, tall: number, jewels: string[], z = 0, metal = GOLD): void {
  f.ring(metal, r, 0.024, [0, y, z]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const [x, d] = [Math.sin(a), Math.cos(a)];
    f.spike(metal, [x * r, y, z + d * r], [x * r * 1.28, y + tall, z + d * r * 1.28], 0.044, 5);
    f.ball(jewels[i % jewels.length], 0.022, [x * r * 1.3, y + tall + 0.012, z + d * r * 1.3]);
  }
}

/** Papá Noel, con corona y el saco a la espalda. */
export function santa(rig: Rig): void {
  const { body, head } = rig;
  const beard = SNOW;
  base(body, 0.39);
  for (const s of SIDES) body.tube(LEATHER, [[s * 0.12, 0.13, -0.04], [s * 0.135, 0.125, 0.11], [s * 0.14, 0.115, 0.22]], [0.08, 0.085, 0.066]);
  body.lathe(RED, [[0.24, 0.14], [0.315, 0.22], [0.335, 0.38], [0.295, 0.58], [0.2, 0.76], [0.1, 0.86]]);
  body.ring(WHITE, 0.3, 0.05, [0, 0.2, 0], { fluff: true });
  body.tube(WHITE, [[0, 0.24, 0.312], [0, 0.4, 0.338], [0, 0.56, 0.305], [0, 0.7, 0.23]], [0.038, 0.036, 0.034, 0.03], { sides: 8 });
  body.ring(LEATHER, 0.33, 0.038, [0, 0.43, 0]);
  buckle(body, 0.43, 0.372, 0.13);
  body.puff('#8f5e35', 0.2, [0.04, 0.6, -0.3], [1, 1.2, 0.72], 4);
  body.ring(GOLD, 0.075, 0.018, [0.04, 0.83, -0.3]);
  body.box('#4bb8ff', [0.1, 0.1, 0.1], [0, 0.89, -0.3], { turn: [0.3, 0.4, 0.2] });
  body.tube(candy(3), [[0.09, 0.84, -0.3], [0.11, 0.97, -0.3], [0.17, 0.98, -0.3], [0.18, 0.93, -0.3]], [0.017, 0.017, 0.017, 0.017], { sides: 7, steps: 14 });

  rig.shoulders = [[-0.22, 0.72, 0], [0.22, 0.72, 0]];
  SIDES.forEach((s, i) => mitten(rig.arms[i], s, [s * 0.22, 0.72, 0], [s * 0.345, 0.53, 0.12], RED, GREEN, 0.065));

  rig.neck = [0, 0.82, 0];
  head.ball(SKIN, 0.215, [0, 1.03, 0], [1.03, 0.98, 1]);
  head.puff(beard, 0.16, [0, 0.87, 0.115], [1.15, 1, 0.85], 6);
  head.puff(beard, 0.105, [0, 0.74, 0.16], [1.1, 1.05, 0.85], 5);
  head.tube(beard, [[0, 0.72, 0.17], [0.01, 0.63, 0.2], [0.03, 0.58, 0.235]], [0.07, 0.042, 0.008]);
  for (const s of SIDES) {
    head.puff(beard, 0.1, [s * 0.16, 0.95, 0.075], [0.9, 1.25, 0.9], 5);
    head.tube(beard, [[0, 0.955, 0.228], [s * 0.075, 0.94, 0.235], [s * 0.145, 0.955, 0.2], [s * 0.19, 1.0, 0.17]], [0.032, 0.046, 0.032, 0.007]);
    head.ring(GOLD, 0.05, 0.007, [s * 0.066, 1.01, 0.24], { turn: [Math.PI / 2 - 0.2, 0, s * 0.25], scale: [1.15, 1, 0.8] });
  }
  head.ball('#ff9478', 0.056, [0, 0.995, 0.238], [1.1, 0.95, 1]);
  cheeks(head, 0.15, 0.985, 0.142, 0.048);
  head.tube(RED, [[0, 1.16, -0.03], [0, 1.32, -0.08], [-0.08, 1.46, -0.11], [-0.21, 1.48, -0.08], [-0.3, 1.37, -0.02]], [0.19, 0.155, 0.095, 0.058, 0.032]);
  head.ring(WHITE, 0.195, 0.052, [0, 1.165, -0.012], { fluff: true, turn: [-0.14, 0, 0] });
  head.puff(WHITE, 0.066, [-0.325, 1.33, 0]);
  crown(head, 1.235, 0.168, 0.12, [shiny('#ff3b5c', 1), shiny('#4bb8ff', 1)], -0.035);
  rig.look({
    at: [0, 1.055, 0.168], gap: 0.082, size: 0.055, iris: '#3f8fe0', lid: SKIN, brow: beard, bushy: 0.027,
    mouth: { at: [0, 0.905, 0.248], width: 0.12, color: '#b3172c' }, rest: { smile: 0.9, brow: -0.45 },
  });
  rig.height = 1.55;
}
