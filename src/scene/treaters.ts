import { type Figure, type Paint, shiny, type Vec } from './figure';
import { cheeks, crown, GOLD, stand } from './heroes';
import { DARK, MOUTH, Rig, TONGUE } from './rig';

export const ORANGE = '#f5811f';
export const RIB = '#e36a10';
export const LEAF = '#5fae3a';
export const VINE = '#3f7d2c';
const SHEET = '#fbf8ff';
const PURPLE = '#6b3fc0';
const NIGHT = '#33245e';
const PLUM = '#8d3fb8';
const SKIN = '#ffcda3';
const BLACK = '#2a2140';
const FUR = '#40355f';
const FUR_LIGHT = '#6b5d94';
const LEATHER = shiny('#3a2430', 0.35);
const CANDY_ORANGE = shiny('#ff8a1f', 0.8);
const CANDY_CREAM = shiny('#fff3df', 0.8);
const CANDY_PINK = shiny('#ff4f9a', 0.8);
const FANG = shiny('#fffdf4', 0.6);
const WINDOW = shiny('#ffd95a', 1);
const SIDES = [-1, 1];

const base = (f: Figure, r: number) => stand(f, r, '#4a3575', CANDY_ORANGE, CANDY_CREAM);
export const stripes = (count: number, a: string, b: string): Paint => (along) => (Math.floor(along * count) % 2 ? a : b);

/** Calabaza de gajos, con el del centro mirando al frente. */
export function pumpkin(f: Figure, at: Vec, r: number, tall = 0.87, ribs = 10): void {
  const lobe = r * 0.56;
  for (let i = 0; i < ribs; i++) {
    const a = (i / ribs) * Math.PI * 2;
    f.ball(i % 2 ? RIB : ORANGE, lobe, [at[0] + Math.sin(a) * r * 0.5, at[1], at[2] + Math.cos(a) * r * 0.5], [1, (tall * r) / lobe, 1]);
  }
}

/** Rabito con una hoja y un zarcillo. */
export function stem(f: Figure, [x, y, z]: Vec, size: number): void {
  f.tube(VINE, [[x, y - size * 0.4, z], [x, y + size * 0.6, z - size * 0.1], [x + size * 0.5, y + size * 1.25, z]], [size * 0.42, size * 0.27, size * 0.3], { sides: 7 });
  f.tube(LEAF, [[x, y + size * 0.1, z], [x - size * 0.8, y + size * 0.45, z + size * 0.35], [x - size * 1.7, y - size * 0.05, z + size * 0.6]], [size * 0.12, size * 0.5, size * 0.03], { flat: 0.45 });
}

/** Brazo con guante; el puño es del color de `cuff`. */
export function glove(arm: Figure, side: number, from: Vec, to: Vec, sleeve: Paint, cuff: string, hand: string, r = 0.043): void {
  const middle: Vec = [(from[0] + to[0]) / 2 + side * 0.025, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2 - 0.01];
  arm.tube(sleeve, [from, middle, to], [r, r * 1.05, r * 1.15]);
  arm.ball(cuff, r * 1.36, to, [1, 0.62, 1]);
  arm.ball(hand, r * 1.28, [to[0] + side * 0.025, to[1] - 0.042, to[2] + 0.02], [0.95, 1.08, 0.95]);
  arm.ball(hand, r * 0.6, [to[0] - side * 0.02, to[1] - 0.028, to[2] + 0.055]);
}

/** Sombrero de bruja con la punta caída. */
function witchHat(f: Figure, [x, y, z]: Vec, r: number, tall: number, cloth: string, band: string, lean = 1): void {
  f.lathe(cloth, [[r * 1.75, y - 0.012], [r * 1.68, y + 0.006], [r * 1.15, y + 0.02], [r * 0.9, y + 0.04]], { at: [x, 0, z] });
  f.lathe(NIGHT, [[r * 0.8, y + 0.012], [r * 1.72, y - 0.014]], { at: [x, 0, z], sharp: true });
  f.tube(cloth, [
    [x, y + 0.01, z], [x + lean * tall * 0.02, y + tall * 0.38, z - tall * 0.06], [x + lean * tall * 0.13, y + tall * 0.72, z - tall * 0.1],
    [x + lean * tall * 0.36, y + tall * 0.92, z - tall * 0.05], [x + lean * tall * 0.55, y + tall * 0.8, z],
  ], [r, r * 0.68, r * 0.4, r * 0.24, r * 0.05]);
  f.ring(band, r * 0.93, r * 0.13, [x, y + tall * 0.1, z - tall * 0.01], { turn: [-0.05, 0, 0] });
}

/** Cubo de calabaza para los caramelos, colgado de su asa. */
function pail(f: Figure, [x, y, z]: Vec, r: number): void {
  pumpkin(f, [x, y, z], r, 0.8, 8);
  f.ring(BLACK, r * 0.72, r * 0.12, [x, y + r * 0.68, z]);
  f.tube(BLACK, [[x - r * 0.75, y + r * 0.7, z], [x, y + r * 1.75, z], [x + r * 0.75, y + r * 0.7, z]], [r * 0.09, r * 0.09, r * 0.09], { sides: 6 });
  f.ball(CANDY_PINK, r * 0.4, [x - r * 0.25, y + r * 0.85, z + r * 0.1]);
  f.ball(shiny('#8df03a', 0.8), r * 0.36, [x + r * 0.32, y + r * 0.85, z + r * 0.12]);
  for (const s of SIDES) f.ball(BLACK, r * 0.17, [x + s * r * 0.34, y + r * 0.18, z + r * 0.98], [1, 1.2, 0.5]);
  f.tube(BLACK, [[x - r * 0.45, y - r * 0.12, z + r * 0.93], [x, y - r * 0.34, z + r * 0.98], [x + r * 0.45, y - r * 0.12, z + r * 0.93]], [r * 0.05, r * 0.12, r * 0.05], { sides: 6 });
}

/** Monstruito de los que piden caramelos: de calabaza, de fantasma o de momia. */
export function kid(rig: Rig, variant: number): void {
  const { body, head } = rig;
  base(body, 0.31);
  const legs = [stripes(5, ORANGE, BLACK), SKIN, '#e2d2a8'][variant];
  const shoes = [BLACK, CANDY_ORANGE, '#cdb98a'][variant];
  for (const s of SIDES) {
    body.tube(shoes, [[s * 0.078, 0.112, -0.035], [s * 0.09, 0.1, 0.07], [s * 0.095, 0.108, 0.14]], [0.056, 0.06, 0.046]);
    body.tube(legs, [[s * 0.07, 0.13, 0], [s * 0.06, 0.26, 0]], [0.043, 0.045], { steps: 5 });
  }
  rig.shoulders = [[-0.1, 0.42, 0], [0.1, 0.42, 0]];
  rig.neck = [0, 0.48, 0];
  if (variant === 0) {
    body.lathe(PURPLE, [[0.14, 0.2], [0.188, 0.23], [0.155, 0.34], [0.105, 0.44], [0.06, 0.5]]);
    body.ring(ORANGE, 0.176, 0.02, [0, 0.215, 0]);
    body.star(GOLD, 0.062, [0, 0.325, 0.168], [-0.3, 0, 0], 0.024);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.17;
      body.spike(i % 2 ? LEAF : VINE, [Math.sin(a) * 0.06, 0.48, Math.cos(a) * 0.06], [Math.sin(a) * 0.18, 0.408, Math.cos(a) * 0.18], 0.05, 5);
    }
    SIDES.forEach((s, i) => glove(rig.arms[i], s, [s * 0.1, 0.42, 0], [s * 0.205, 0.31, 0.07], PURPLE, ORANGE, SHEET));
    // Piruleta en espiral.
    rig.grip = [0.23, 0.27, 0.1];
    lollipop(rig.held, [0.25, 0.5, 0.12], 0.075, 0.24);

    pumpkin(head, [0, 0.67, 0], 0.218, 0.92);
    stem(head, [0, 0.865, -0.01], 0.075);
    cheeks(head, 0.148, 0.6, 0.158, 0.038);
  } else if (variant === 1) {
    // La sábana llega casi hasta el suelo, con el bajo ondulado.
    body.lathe(SHEET, [[0.2, 0.17], [0.212, 0.23], [0.165, 0.36], [0.12, 0.45], [0.08, 0.51]]);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      body.ball(SHEET, 0.058, [Math.sin(a) * 0.168, 0.172, Math.cos(a) * 0.168], [1, 0.85, 1]);
    }
    for (const s of SIDES) {
      body.ball(CANDY_ORANGE, 0.052, [s * 0.058, 0.452, 0.135], [1.25, 0.8, 0.55], [0, 0, s * 0.35]);
      glove(rig.arms[s < 0 ? 0 : 1], s, [s * 0.1, 0.42, 0.01], [s * 0.205, 0.32, 0.08], SHEET, SHEET, SHEET, 0.05);
    }
    body.ball(GOLD, 0.026, [0, 0.452, 0.152]);
    rig.grip = [0.235, 0.27, 0.12];
    pail(rig.held, [0.245, 0.17, 0.16], 0.072);

    head.ball(SHEET, 0.222, [0, 0.67, 0], [1.02, 0.98, 1]);
    for (const s of SIDES) head.ball('#4b3a78', 0.078, [s * 0.084, 0.672, 0.158], [1, 1.2, 0.72], [0, s * 0.3, 0]);
    cheeks(head, 0.148, 0.59, 0.158, 0.042);
    witchHat(head, [0.035, 0.845, -0.02], 0.118, 0.3, PURPLE, ORANGE);
  } else {
    const [linen, shade] = ['#f3e6c6', '#dcc797'];
    body.lathe('#b89e6c', [[0.12, 0.17], [0.155, 0.26], [0.13, 0.38], [0.075, 0.5]]);
    for (let i = 0; i < 8; i++) {
      const y = 0.195 + i * 0.038;
      const r = 0.15 - Math.max(0, i - 2) * 0.0145;
      body.ring(i % 2 ? shade : linen, r, 0.026, [0, y, 0], { turn: [Math.sin(i * 2.1) * 0.16, 0, Math.cos(i * 1.7) * 0.16] });
    }
    body.tube(linen, [[0.11, 0.24, 0.13], [0.17, 0.17, 0.17], [0.165, 0.1, 0.24]], [0.024, 0.026, 0.02], { flat: 0.5 });
    SIDES.forEach((s, i) => {
      const to: Vec = [s * 0.215, i ? 0.4 : 0.33, 0.12];
      rig.arms[i].tube(stripes(7, linen, shade), [[s * 0.1, 0.42, 0], [s * 0.18, 0.385, 0.04], to], [0.043, 0.046, 0.05], { steps: 14 });
      rig.arms[i].ball(linen, 0.058, [to[0] + s * 0.02, to[1] - 0.02, to[2] + 0.03]);
    });
    head.ball('#4a3626', 0.205, [0, 0.67, 0], [1.02, 0.95, 1]);
    for (let i = 0; i < 9; i++) {
      const y = 0.495 + i * 0.043 + (i > 4 ? 0.026 : 0);
      // Queda una rendija para los ojos.
      if (i === 4) continue;
      const r = Math.sqrt(Math.max(0.002, 0.043 - (y - 0.67) ** 2));
      head.ring(i % 2 ? shade : linen, r, 0.029, [0, y, 0], { turn: [Math.sin(i * 1.9) * 0.1, 0, Math.cos(i * 2.6) * 0.14] });
    }
    head.ball(linen, 0.075, [0, 0.862, 0], [1.2, 0.5, 1.2]);
    head.tube(linen, [[0.17, 0.79, -0.07], [0.27, 0.8, -0.1], [0.32, 0.7, -0.08], [0.39, 0.66, -0.1]], [0.03, 0.028, 0.026, 0.016], { flat: 0.4 });
    for (const s of SIDES) head.ball(CANDY_ORANGE, 0.046, [s * 0.05 - 0.1, 0.862, 0.12], [1.2, 0.8, 0.6], [0, 0, s * 0.4]);
    head.ball(GOLD, 0.022, [-0.1, 0.862, 0.14]);
  }
  rig.look({
    at: [0, 0.672, [0.186, 0.182, 0.176][variant]], gap: 0.084, size: 0.06, iris: ['#4f9e2f', '#8a4fe0', '#2f8fc0'][variant],
    lid: [ORANGE, SHEET, '#dcc797'][variant], brow: ['#8a3a08', '#6d5a9c', '#7a5c34'][variant], bushy: [0.017, 0.013, 0.015][variant],
    mouth: { at: [0, 0.562, [0.218, 0.204, 0.212][variant]], width: 0.14 },
    rest: { smile: 0.9, brow: -0.25 },
  });
  rig.height = [1.02, 1.12, 0.98][variant];
}

/** Piruleta: una espiral de dos colores sobre un palito que baja `stick`. */
function lollipop(f: Figure, [x, y, z]: Vec, r: number, stick: number, a = CANDY_ORANGE, b = CANDY_CREAM): void {
  f.tube(CANDY_CREAM, [[x, y - r - stick, z], [x, y - r * 0.6, z]], [r * 0.13, r * 0.13], { sides: 6, steps: 1 });
  const spiral = Array.from({ length: 30 }, (_, i): Vec => {
    const angle = i * 0.56;
    const reach = r * (0.05 + (i / 29) * 0.8);
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach, z];
  });
  f.tube((along) => (Math.floor(along * 15) % 2 ? a : b), spiral, spiral.map(() => r * 0.19), { sides: 7, steps: 60 });
  f.ball(a, r * 0.86, [x, y, z], [1, 1, 0.16]);
}

/** Gato negro: lomo arqueado, cola en interrogante y sombrero de bruja. */
export function cat(rig: Rig): void {
  const { body, head, jaw } = rig;
  base(body, 0.34);
  for (const s of SIDES) {
    for (const z of [-0.2, 0.1]) {
      body.tube(FUR, [[s * 0.085, 0.4, z], [s * 0.1, 0.24, z + 0.01], [s * 0.1, 0.13, z]], [0.074, 0.05, 0.046]);
      body.ball(SHEET, 0.058, [s * 0.1, 0.105, z + 0.022], [1, 0.72, 1.25]);
    }
  }
  body.tube(FUR, [[0, 0.4, -0.23], [0, 0.52, -0.13], [0, 0.52, 0.0], [0, 0.45, 0.12]], [0.13, 0.15, 0.148, 0.135], { sides: 16 });
  // Pelo erizado en el lomo.
  for (let i = 0; i < 6; i++) body.spike(FUR, [0, 0.6 - Math.abs(i - 2.4) * 0.018, -0.24 + i * 0.06], [0, 0.735 - Math.abs(i - 2.4) * 0.028, -0.29 + i * 0.06], 0.045, 5);
  body.tube(FUR, [[0, 0.46, -0.26], [0.03, 0.62, -0.37], [0.0, 0.82, -0.36], [-0.06, 0.98, -0.32], [-0.02, 1.08, -0.27], [0.06, 1.04, -0.25]], [0.05, 0.05, 0.052, 0.056, 0.055, 0.035]);
  body.puff(FUR_LIGHT, 0.105, [0, 0.47, 0.17], [1, 1.15, 0.75], 6);
  body.tube(FUR, [[0, 0.5, 0.07], [0, 0.6, 0.1], [0, 0.7, 0.12]], [0.125, 0.105, 0.1]);
  body.ring(CANDY_ORANGE, 0.112, 0.026, [0, 0.605, 0.1], { turn: [0.3, 0, 0] });
  body.ball(GOLD, 0.043, [0, 0.555, 0.225]).ball(DARK, 0.012, [0, 0.54, 0.262]);

  rig.neck = [0, 0.66, 0.11];
  head.ball(FUR, 0.198, [0, 0.83, 0.12], [1.12, 0.94, 0.95]);
  for (const s of SIDES) {
    head.tube(FUR, [[s * 0.125, 0.94, 0.1], [s * 0.175, 1.04, 0.08], [s * 0.205, 1.13, 0.06]], [0.082, 0.052, 0.006], { flat: 0.6 });
    head.tube('#ff9ab0', [[s * 0.135, 0.96, 0.135], [s * 0.176, 1.04, 0.112], [s * 0.198, 1.095, 0.088]], [0.044, 0.028, 0.004], { flat: 0.4 });
    head.ball(FUR_LIGHT, 0.066, [s * 0.044, 0.758, 0.282], [1.05, 0.8, 0.85]);
    head.tube(FUR, [[s * 0.19, 0.8, 0.14], [s * 0.245, 0.77, 0.13]], [0.06, 0.006]);
    for (const k of [-1, 0, 1]) {
      head.tube(SHEET, [[s * 0.085, 0.765 + k * 0.014, 0.31], [s * 0.19, 0.772 + k * 0.032, 0.3], [s * 0.285, 0.76 + k * 0.055, 0.26]], [0.006, 0.005, 0.002], { sides: 4, steps: 5 });
    }
  }
  head.ball(shiny('#ff7d9c', 0.7), 0.031, [0, 0.798, 0.334], [1.25, 0.85, 0.8]);
  witchHat(head, [0.02, 0.985, 0.08], 0.098, 0.3, PURPLE, ORANGE, -1);
  rig.hinge = [0, 0.745, 0.17];
  rig.bite = 0.8;
  jaw.ball(FUR_LIGHT, 0.068, [0, 0.713, 0.262], [1.05, 0.55, 0.95]);
  jaw.ball(MOUTH, 0.06, [0, 0.727, 0.264], [1, 0.45, 0.95]);
  jaw.ball(TONGUE, 0.036, [0, 0.74, 0.278], [1, 0.45, 1.2]);
  rig.look({
    at: [0, 0.872, 0.245], gap: 0.09, size: 0.066, white: shiny('#f4ffb8', 0.7), iris: '#46b52e', pupil: 'cat', lid: FUR, brow: '#1d1630', bushy: 0.014,
    rest: { brow: 0.15, smile: 0.6, lid: 0.06 },
  });
  rig.height = 1.28;
}

/** Vampiro: capa de cuello alto, pajarita, monóculo y un bastón con un murciélago. */
export function vampire(rig: Rig): void {
  const { body, head } = rig;
  const suit = '#3b2f63';
  const blood = '#d0203c';
  const skin = '#ecdff2';
  const hair = '#1f1830';
  base(body, 0.32);
  for (const s of SIDES) {
    body.tube(LEATHER, [[s * 0.072, 0.105, -0.02], [s * 0.082, 0.1, 0.11]], [0.056, 0.05]);
    body.tube(suit, [[s * 0.066, 0.13, 0], [s * 0.06, 0.32, 0]], [0.055, 0.066]);
  }
  body.lathe(suit, [[0.12, 0.28], [0.142, 0.36], [0.138, 0.48], [0.118, 0.58], [0.07, 0.67]]);
  body.lathe(CANDY_CREAM, [[0.135, 0.37], [0.15, 0.42], [0.145, 0.5], [0.122, 0.6], [0.08, 0.67]], { arc: [-0.52, 0.52] });
  for (const y of [0.42, 0.49]) body.ball(GOLD, 0.014, [0, y, 0.15]);
  for (const s of SIDES) body.ball(shiny(blood, 0.5), 0.046, [s * 0.05, 0.6, 0.142], [1.25, 0.85, 0.55], [0, 0, s * 0.35]);
  body.ball(GOLD, 0.021, [0, 0.6, 0.16]);
  // Capa abierta por delante: negra por fuera y roja por dentro.
  const cape: [number, number][] = [[0.285, 0.085], [0.262, 0.2], [0.2, 0.42], [0.15, 0.6], [0.105, 0.69]];
  const arc: [number, number] = [0.95, Math.PI * 2 - 0.95];
  body.lathe(NIGHT, cape, { arc, sides: 44 });
  body.lathe(blood, cape.map(([r, y]) => [r - 0.008, y] as [number, number]).reverse(), { arc, sides: 44 });
  const collar: [number, number][] = [[0.108, 0.64], [0.165, 0.74], [0.235, 0.9]];
  const open: [number, number] = [1.05, Math.PI * 2 - 1.05];
  body.lathe(NIGHT, collar, { arc: open, sides: 40 });
  body.lathe(blood, collar.map(([r, y]) => [r - 0.008, y] as [number, number]).reverse(), { arc: open, sides: 40 });
  body.ball(shiny('#ff3b5c', 1), 0.03, [0, 0.655, 0.118]);

  rig.shoulders = [[-0.13, 0.58, 0.02], [0.13, 0.58, 0.02]];
  glove(rig.arms[0], -1, [-0.13, 0.58, 0.02], [-0.225, 0.43, 0.1], suit, CANDY_CREAM, SHEET);
  glove(rig.arms[1], 1, [0.13, 0.58, 0.02], [0.25, 0.52, 0.13], suit, CANDY_CREAM, SHEET);
  rig.grip = [0.275, 0.48, 0.15];
  const cane = rig.held;
  cane.tube(LEATHER, [[0.295, 0.07, 0.16], [0.295, 0.8, 0.16]], [0.017, 0.02], { sides: 7, steps: 1 });
  cane.ring(GOLD, 0.021, 0.01, [0.295, 0.78, 0.16]);
  cane.ball(GOLD, 0.045, [0.295, 0.85, 0.16]);
  for (const s of SIDES) {
    cane.spike(GOLD, [0.295 + s * 0.022, 0.88, 0.16], [0.295 + s * 0.036, 0.94, 0.16], 0.016, 5);
    cane.tube(GOLD, [[0.295 + s * 0.03, 0.85, 0.16], [0.295 + s * 0.095, 0.905, 0.155], [0.295 + s * 0.15, 0.84, 0.15]], [0.02, 0.034, 0.003], { flat: 0.35 });
    cane.ball(shiny('#ff3b5c', 1), 0.01, [0.295 + s * 0.017, 0.86, 0.2]);
  }

  rig.neck = [0, 0.66, 0];
  head.ball(skin, 0.188, [0, 0.85, 0], [0.98, 1.05, 1]);
  for (const s of SIDES) {
    head.tube(skin, [[s * 0.16, 0.86, 0], [s * 0.225, 0.91, -0.02], [s * 0.265, 1.0, -0.05]], [0.05, 0.042, 0.005], { flat: 0.55 });
    head.tube('#e2a9c6', [[s * 0.185, 0.868, 0.024], [s * 0.225, 0.92, 0.006]], [0.022, 0.014], { flat: 0.45 });
    // Pelo engominado con pico de viuda.
    head.tube(hair, [[0, 0.965, 0.165], [s * 0.075, 1.03, 0.13], [s * 0.15, 0.985, 0.06], [s * 0.172, 0.86, 0.045]], [0.018, 0.052, 0.05, 0.012]);
    head.spike(FANG, [s * 0.04, 0.752, 0.183], [s * 0.04, 0.7, 0.193], 0.014, 6);
  }
  head.ball(hair, 0.198, [0, 0.895, -0.045], [0.99, 1.0, 0.93]);
  head.spike(hair, [0, 1.01, 0.125], [0, 0.93, 0.192], 0.05, 6);
  head.tube('#f7ecfb', [[0, 0.868, 0.172], [0, 0.835, 0.235]], [0.025, 0.032]);
  cheeks(head, 0.122, 0.79, 0.132, 0.03);
  head.ring(GOLD, 0.066, 0.008, [0.076, 0.882, 0.186], { turn: [Math.PI / 2, 0, 0.28] });
  head.tube(GOLD, [[0.137, 0.87, 0.16], [0.17, 0.78, 0.13], [0.15, 0.69, 0.1]], [0.006, 0.006, 0.006], { sides: 5, steps: 6 });
  rig.look({
    at: [0, 0.882, 0.14], gap: 0.076, size: 0.055, iris: '#d8263f', lid: '#c9b3dc', brow: hair, bushy: 0.017,
    mouth: { at: [0, 0.75, 0.182], width: 0.115 }, rest: { lid: 0.32, brow: 0.15, smile: 0.7 },
  });
  rig.height = 1.22;
}

/** Casa encantada: ventanas encendidas, torretas y un fantasma que asoma por el tejado. */
export function hauntedHouse(rig: Rig): void {
  const { body, head } = rig;
  const wall = '#8a6cc4';
  const stone = '#5d4596';
  const tile = '#f07a1c';
  base(body, 0.37);
  body.box(wall, [0.48, 0.42, 0.48], [0, 0.275, 0], { round: 0.02 });
  body.box(stone, [0.54, 0.07, 0.54], [0, 0.1, 0], { round: 0.02 });
  // Puerta con arco y ventanas con luz.
  body.box(stone, [0.17, 0.2, 0.03], [0, 0.22, 0.24], { round: 0.01 }).ball(stone, 0.085, [0, 0.32, 0.24], [1, 1, 0.18]);
  body.box('#7a3b1c', [0.125, 0.19, 0.03], [0, 0.215, 0.25], { round: 0.008 }).ball('#7a3b1c', 0.0625, [0, 0.31, 0.25], [1, 1, 0.24]);
  body.ball(GOLD, 0.014, [0.035, 0.215, 0.27]);
  for (const s of SIDES) {
    body.box(WINDOW, [0.085, 0.11, 0.02], [s * 0.155, 0.33, 0.24], { round: 0.006, turn: [0, 0, s * 0.07] });
    body.box(stone, [0.105, 0.018, 0.034], [s * 0.155, 0.27, 0.245], { round: 0.004 });
    body.box(stone, [0.012, 0.11, 0.03], [s * 0.155, 0.33, 0.24], { round: 0, turn: [0, 0, s * 0.07] });
    body.box(stone, [0.085, 0.012, 0.03], [s * 0.155, 0.33, 0.24], { round: 0, turn: [0, 0, s * 0.07] });
    for (const z of [-0.1, 0.1]) body.box(WINDOW, [0.02, 0.12, 0.09], [s * 0.24, 0.3, z], { round: 0.006 });
  }
  body.box(WINDOW, [0.16, 0.12, 0.02], [0, 0.3, -0.24], { round: 0.006 });
  // Almenas, para que se siga leyendo como una torre.
  body.box(stone, [0.57, 0.065, 0.57], [0, 0.5, 0], { round: 0.02 });
  for (const [x, z] of [[0, 0.225], [-0.225, 0], [0.225, 0], [0, -0.225]]) body.box(stone, [0.13, 0.1, 0.13], [x, 0.565, z], { round: 0.015 });
  for (const x of SIDES) {
    for (const z of SIDES) {
      const at: Vec = [x * 0.235, 0, z * 0.235];
      body.tube(wall, [[at[0], 0.4, at[2]], [at[0], 0.62, at[2]]], [0.066, 0.07], { sides: 10, steps: 1, cut: true });
      body.lathe(tile, [[0.1, 0.605], [0.092, 0.625], [0.045, 0.7], [0.003, 0.8]], { at, sides: 12 });
      body.lathe(NIGHT, [[0, 0.61], [0.098, 0.604]], { at, sides: 12, sharp: true });
      if (z > 0) body.ball(WINDOW, 0.02, [at[0], 0.545, at[2] + 0.062], [1, 1.5, 0.5]);
    }
  }
  body.box('#2a1b4a', [0.36, 0.02, 0.36], [0, 0.535, 0], { round: 0 });

  rig.neck = [0, 0.64, 0];
  body.lathe(SHEET, [[0.05, 0.53], [0.11, 0.57], [0.12, 0.66], [0.135, 0.74]]);
  head.ball(SHEET, 0.205, [0, 0.88, 0], [1.04, 1.02, 1]);
  head.lathe(SHEET, [[0.125, 0.67], [0.165, 0.74], [0.195, 0.84]]);
  head.tube(SHEET, [[0, 1.04, -0.02], [0.03, 1.14, -0.03], [0.1, 1.17, -0.02], [0.13, 1.12, 0]], [0.1, 0.055, 0.032, 0.008]);
  cheeks(head, 0.142, 0.8, 0.142, 0.045);
  // Pajarita de telaraña.
  for (const s of SIDES) head.ball(PLUM, 0.055, [s * 0.062, 0.7, 0.158], [1.25, 0.85, 0.5], [0, 0, s * 0.35]);
  head.ball(GOLD, 0.027, [0, 0.7, 0.178]);

  rig.shoulders = [[-0.12, 0.74, 0.03], [0.12, 0.74, 0.03]];
  SIDES.forEach((s, i) => {
    rig.arms[i].tube(SHEET, [[s * 0.12, 0.74, 0.03], [s * 0.2, 0.75, 0.09], [s * 0.255, 0.8, 0.14]], [0.05, 0.05, 0.052]);
    for (const k of [-1, 0, 1]) rig.arms[i].ball(SHEET, 0.024, [s * 0.275 + k * 0.026, 0.84 - Math.abs(k) * 0.012, 0.16]);
  });
  rig.look({
    at: [0, 0.89, 0.162], gap: 0.08, size: 0.062, iris: '#6d3fd0', lid: '#ded5f2', brow: '#6d5a9c', bushy: 0.014,
    mouth: { at: [0, 0.778, 0.188], width: 0.15 }, rest: { smile: 1, brow: -0.6 },
  });
  rig.height = 1.3;
}

/** Bruja: melena pelirroja, sombrero con corona y una escoba siempre a punto. */
export function witch(rig: Rig): void {
  const { body, head } = rig;
  const hair = '#ff6f2a';
  const straw = '#e2b04c';
  base(body, 0.37);
  body.lathe(PURPLE, [[0.29, 0.07], [0.325, 0.13], [0.265, 0.3], [0.165, 0.5], [0.104, 0.66], [0.14, 0.8], [0.1, 0.9], [0.05, 0.95]]);
  body.ring(ORANGE, 0.314, 0.03, [0, 0.12, 0]);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    body.spike(NIGHT, [Math.sin(a) * 0.298, 0.155, Math.cos(a) * 0.298], [Math.sin(a) * 0.268, 0.29, Math.cos(a) * 0.268], 0.055, 4);
  }
  for (const [a, y, r] of [[-0.45, 0.36, 0.034], [0.4, 0.42, 0.03], [0.02, 0.33, 0.03]]) {
    const out = 0.334 - (y - 0.15) * 0.52;
    body.star(GOLD, r, [Math.sin(a) * out, y, Math.cos(a) * out], [-0.42, a, 0], 0.014);
  }
  // Corpiño con cordones.
  body.lathe(NIGHT, [[0.128, 0.6], [0.112, 0.66], [0.135, 0.75], [0.147, 0.8]]);
  for (const [y, z] of [[0.64, 0.115], [0.69, 0.12], [0.74, 0.134]]) {
    for (const s of SIDES) body.tube(ORANGE, [[-s * 0.035, y - 0.02, z], [s * 0.035, y + 0.02, z + 0.004]], [0.008, 0.008], { sides: 5, steps: 1 });
  }
  body.ring(ORANGE, 0.115, 0.018, [0, 0.6, 0]);
  body.box(GOLD, [0.06, 0.05, 0.02], [0, 0.6, 0.128], { round: 0.006 });
  body.ring(PLUM, 0.1, 0.034, [0, 0.89, 0], { fluff: true });
  body.ball(shiny('#8df03a', 1), 0.03, [0, 0.855, 0.135]);

  rig.shoulders = [[-0.13, 0.84, 0.01], [0.13, 0.84, 0.01]];
  const striped = stripes(6, ORANGE, NIGHT);
  glove(rig.arms[0], -1, [-0.13, 0.84, 0.01], [-0.25, 0.68, 0.08], striped, PLUM, SKIN, 0.042);
  glove(rig.arms[1], 1, [0.13, 0.84, 0.01], [0.275, 0.74, 0.12], striped, PLUM, SKIN, 0.042);
  rig.grip = [0.305, 0.7, 0.14];
  const broom = rig.held;
  broom.tube('#8a5a34', [[0.32, 0.18, 0.15], [0.327, 0.6, 0.155], [0.318, 1.02, 0.15]], [0.019, 0.021, 0.021], { sides: 7 });
  broom.lathe(straw, [[0.024, 0.98], [0.055, 1.05], [0.082, 1.16], [0.066, 1.25], [0.01, 1.28]], { at: [0.318, 0, 0.15], sides: 12 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    broom.spike(i % 2 ? straw : '#c78f34', [0.318 + Math.sin(a) * 0.05, 1.13, 0.15 + Math.cos(a) * 0.05], [0.318 + Math.sin(a) * 0.092, 1.32 + (i % 3) * 0.018, 0.15 + Math.cos(a) * 0.092], 0.026, 5);
  }
  broom.ring(PLUM, 0.05, 0.016, [0.318, 1.045, 0.15]);

  rig.neck = [0, 0.91, 0];
  head.ball(SKIN, 0.195, [0, 1.09, 0], [1.03, 0.97, 1]);
  head.puff(hair, 0.215, [0, 1.09, -0.065], [1.12, 1.05, 0.9], 7);
  head.puff(hair, 0.16, [0, 0.93, -0.12], [1.25, 1.1, 0.8], 6);
  for (const s of SIDES) {
    head.tube(hair, [[s * 0.01, 1.235, 0.14], [s * 0.1, 1.21, 0.155], [s * 0.185, 1.1, 0.1], [s * 0.205, 0.95, 0.09], [s * 0.23, 0.83, 0.12], [s * 0.19, 0.78, 0.15]], [0.035, 0.05, 0.05, 0.046, 0.034, 0.006]);
    head.tube(DARK, [[s * 0.126, 1.115, 0.168], [s * 0.17, 1.145, 0.158]], [0.011, 0.002], { sides: 5, steps: 2 });
    head.ball(shiny('#8df03a', 1), 0.022, [s * 0.205, 1.02, 0.09]);
  }
  for (const [x, y] of [[-0.11, 1.045], [-0.135, 1.025], [0.11, 1.045], [0.135, 1.025]]) head.ball('#e08a54', 0.008, [x, y, 0.192 - Math.abs(x) * 0.26]);
  head.tube('#ffb890', [[0, 1.085, 0.18], [0, 1.062, 0.245], [0, 1.03, 0.262]], [0.027, 0.03, 0.016]);
  head.ball('#8a5a34', 0.012, [0.02, 1.066, 0.27]);
  cheeks(head, 0.13, 1.015, 0.135, 0.044);
  witchHat(head, [0, 1.262, -0.02], 0.178, 0.5, PURPLE, ORANGE);
  head.box(GOLD, [0.085, 0.07, 0.024], [0, 1.315, 0.158], { turn: [-0.2, 0, 0], round: 0.008 });
  crown(head, 1.366, 0.146, 0.085, [shiny('#ff4f8b', 1), shiny('#8df03a', 1)], -0.03);
  rig.look({
    at: [0, 1.09, 0.143], gap: 0.081, size: 0.057, iris: '#37a34a', lid: '#b98ae0', brow: '#c24a12', bushy: 0.015,
    mouth: { at: [0, 0.985, 0.176], width: 0.12, color: shiny('#a01f7a', 0.6) }, rest: { smile: 0.9, brow: 0.12, lid: 0.12 },
  });
  rig.height = 1.68;
}

/** Rey Calabaza: enorme, con capa de armiño, bigote de zarcillos y cetro de caramelo. */
export function pumpkinKing(rig: Rig): void {
  const { body, head } = rig;
  base(body, 0.39);
  for (const s of SIDES) {
    body.tube(LEATHER, [[s * 0.12, 0.125, -0.02], [s * 0.135, 0.12, 0.12], [s * 0.14, 0.115, 0.21]], [0.074, 0.08, 0.062]);
    body.ball(GOLD, 0.03, [s * 0.14, 0.165, 0.2]);
    body.tube(stripes(4, NIGHT, ORANGE), [[s * 0.115, 0.16, 0], [s * 0.11, 0.28, 0]], [0.066, 0.07], { steps: 4 });
  }
  pumpkin(body, [0, 0.46, 0], 0.33, 0.83, 12);
  // Sonrisa tallada y encendida en la barriga.
  const glow = shiny('#ffd43a', 1);
  body.tube(glow, [[-0.13, 0.49, 0.325], [-0.06, 0.435, 0.352], [0.06, 0.435, 0.352], [0.13, 0.49, 0.325]], [0.008, 0.026, 0.026, 0.008], { flat: 0.6 });
  for (const s of SIDES) {
    body.spike(glow, [s * 0.075, 0.54, 0.335], [s * 0.075, 0.6, 0.31], 0.034, 3);
    body.box(ORANGE, [0.03, 0.026, 0.03], [s * 0.035, 0.452, 0.356], { round: 0.004 });
  }
  // Capa y cuello de armiño.
  const cape: [number, number][] = [[0.385, 0.09], [0.4, 0.3], [0.37, 0.52], [0.27, 0.72], [0.15, 0.81]];
  const arc: [number, number] = [1.35, Math.PI * 2 - 1.35];
  body.lathe(PURPLE, cape, { arc, sides: 40 });
  body.lathe(PLUM, cape.map(([r, y]) => [r - 0.01, y] as [number, number]).reverse(), { arc, sides: 40 });
  body.ring(SHEET, 0.205, 0.062, [0, 0.765, 0], { fluff: true });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    body.ball(BLACK, 0.017, [Math.sin(a) * 0.262, 0.775, Math.cos(a) * 0.262], [0.8, 1.5, 0.8]);
  }
  body.ball(GOLD, 0.045, [0, 0.725, 0.262]).ball(shiny('#8df03a', 1), 0.024, [0, 0.725, 0.3]);

  rig.shoulders = [[-0.24, 0.7, 0], [0.24, 0.7, 0]];
  glove(rig.arms[0], -1, [-0.24, 0.7, 0], [-0.365, 0.53, 0.12], PURPLE, SHEET, SHEET, 0.06);
  glove(rig.arms[1], 1, [0.24, 0.7, 0], [0.365, 0.57, 0.14], PURPLE, SHEET, SHEET, 0.06);
  rig.grip = [0.395, 0.52, 0.17];
  rig.held.tube(GOLD, [[0.405, 0.12, 0.18], [0.405, 0.9, 0.18]], [0.018, 0.02], { sides: 7, steps: 1 });
  rig.held.ball(GOLD, 0.034, [0.405, 0.9, 0.18]);
  lollipop(rig.held, [0.405, 1.03, 0.18], 0.115, 0.02, CANDY_PINK, CANDY_CREAM);

  rig.neck = [0, 0.82, 0];
  pumpkin(head, [0, 1.02, 0], 0.228, 0.86);
  cheeks(head, 0.16, 0.962, 0.16, 0.042);
  for (const s of SIDES) {
    head.tube(VINE, [[0, 0.97, 0.235], [s * 0.075, 0.945, 0.25], [s * 0.155, 0.96, 0.225], [s * 0.2, 1.015, 0.2], [s * 0.165, 1.05, 0.21], [s * 0.145, 1.02, 0.222]],
      [0.026, 0.032, 0.022, 0.015, 0.011, 0.005]);
  }
  head.tube(LEAF, [[0, 0.86, 0.19], [0, 0.79, 0.24], [0.01, 0.72, 0.23]], [0.045, 0.042, 0.004], { flat: 0.6 });
  head.ball(RIB, 0.044, [0, 1.005, 0.243], [1.1, 0.9, 0.9]);
  crown(head, 1.19, 0.158, 0.12, [shiny('#ff4f8b', 1), shiny('#8df03a', 1)], -0.01);
  stem(head, [0, 1.22, -0.01], 0.09);
  rig.look({
    at: [0, 1.055, 0.188], gap: 0.085, size: 0.058, iris: '#7a3fd8', lid: ORANGE, brow: VINE, bushy: 0.026,
    mouth: { at: [0, 0.9, 0.222], width: 0.13 }, rest: { smile: 0.9, brow: -0.35 },
  });
  rig.height = 1.45;
}
