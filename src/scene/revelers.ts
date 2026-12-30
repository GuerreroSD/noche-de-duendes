import { type Figure, shiny, type Vec } from './figure';
import { cheeks, crown, GOLD, stand } from './heroes';
import { DARK, MOUTH, Rig, TONGUE, WHITE } from './rig';
import { glove, stripes } from './treaters';

const GOLD_LIGHT = shiny('#ffe08a', 0.8);
const SILVER = shiny('#dfe6f5', 0.9);
const PINK = shiny('#ff4f9a', 0.8);
const CYAN = shiny('#4bd8ff', 0.8);
const VIOLET = shiny('#a45cff', 0.8);
const RUBY = shiny('#e0203c', 0.8);
const NIGHT = '#27346e';
const LEAF = '#5fae3a';
const VINE = '#6b4a2a';
const SKIN = '#ffcda3';
const SHOE = shiny('#2a2140', 0.6);
const SIDES = [-1, 1];

const base = (f: Figure, r: number) => stand(f, r, '#2c3f8f', GOLD, shiny('#fff6e0', 0.8));

/** Gorro de fiesta de cucurucho, con su pompón. */
function partyHat(f: Figure, [x, y, z]: Vec, r: number, tall: number, a: string, b: string, lean = 0.1): void {
  f.tube((along) => (Math.floor(along * 7) % 2 ? a : b), [[x, y, z], [x + lean * tall, y + tall, z - tall * 0.12]], [r, r * 0.08], { sides: 16, steps: 14, cut: true });
  f.ring(GOLD, r * 0.98, r * 0.13, [x, y, z], { fluff: true, turn: [-0.1, 0, -lean] });
  f.puff(GOLD_LIGHT, r * 0.36, [x + lean * tall, y + tall, z - tall * 0.12], [1, 1, 1], 6);
}

/** Matasuegras a medio desenrollar. */
function blower(f: Figure, [x, y, z]: Vec, color: string): void {
  f.tube(GOLD, [[x, y, z], [x, y + 0.11, z + 0.02]], [0.016, 0.022], { sides: 7, steps: 1 });
  f.tube(stripes(9, color, WHITE), [[x, y + 0.11, z + 0.02], [x + 0.02, y + 0.25, z + 0.03], [x + 0.09, y + 0.3, z + 0.03], [x + 0.13, y + 0.24, z + 0.03], [x + 0.09, y + 0.2, z + 0.03], [x + 0.065, y + 0.235, z + 0.03]],
    [0.026, 0.027, 0.026, 0.024, 0.02, 0.012], { sides: 8, steps: 30 });
}

/** Uva de la suerte: verde, morada o tinta, cada una vestida para la fiesta. */
export function grape(rig: Rig, variant: number): void {
  const { body, head } = rig;
  const skin = [shiny('#a8d84a', 0.6), shiny('#9a5fd0', 0.6), shiny('#e0607e', 0.6)][variant];
  const dark = ['#7fae2c', '#6f3fa6', '#b03a5a'][variant];
  base(body, 0.31);
  for (const s of SIDES) {
    body.tube(SHOE, [[s * 0.078, 0.112, -0.035], [s * 0.09, 0.1, 0.07], [s * 0.095, 0.108, 0.14]], [0.054, 0.058, 0.044]);
    body.tube(dark, [[s * 0.07, 0.13, 0], [s * 0.06, 0.26, 0]], [0.036, 0.04]);
  }
  body.ball(skin, 0.165, [0, 0.33, 0], [1, 0.98, 0.95]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    body.tube(i % 2 ? LEAF : '#4a9430', [[Math.sin(a) * 0.05, 0.485, Math.cos(a) * 0.05], [Math.sin(a) * 0.14, 0.455, Math.cos(a) * 0.14], [Math.sin(a) * 0.21, 0.375, Math.cos(a) * 0.21]], [0.04, 0.052, 0.005], { sides: 7 });
  }
  if (variant === 2) {
    for (const s of SIDES) body.ball(NIGHT, 0.048, [s * 0.052, 0.43, 0.165], [1.25, 0.85, 0.55], [0, 0, s * 0.35]);
    body.ball(GOLD, 0.022, [0, 0.43, 0.185]);
  } else body.star(GOLD, 0.055, [0, 0.33, 0.165], [-0.1, 0, 0], 0.022);
  rig.shoulders = [[-0.12, 0.41, 0], [0.12, 0.41, 0]];
  SIDES.forEach((s, i) => glove(rig.arms[i], s, [s * 0.12, 0.41, 0], [s * 0.21, 0.31, 0.08], dark, GOLD, WHITE, 0.036));
  rig.grip = [0.235, 0.27, 0.11];
  if (variant === 1) {
    // Copa con burbujas.
    rig.held.tube(SILVER, [[0.25, 0.22, 0.13], [0.25, 0.36, 0.13]], [0.009, 0.009], { sides: 6, steps: 1 });
    rig.held.lathe(SILVER, [[0.045, 0.2], [0.042, 0.21], [0.008, 0.225]], { at: [0.25, 0, 0.13], sides: 12 });
    rig.held.lathe(shiny('#ffe9a0', 1), [[0.008, 0.35], [0.036, 0.4], [0.042, 0.48], [0.04, 0.53], [0, 0.531]], { at: [0.25, 0, 0.13], sides: 12 });
  } else blower(rig.held, [0.25, 0.24, 0.13], [PINK, PINK, CYAN][variant]);

  rig.neck = [0, 0.48, 0];
  head.ball(skin, 0.222, [0, 0.68, 0], [1.03, 0.98, 1]);
  head.ball(shiny('#ffffff', 0.9), 0.032, [-0.125, 0.8, 0.135], [1.3, 0.8, 0.5], [0, -0.6, 0.6]);
  cheeks(head, 0.148, 0.605, 0.155, 0.04);
  if (variant === 0) partyHat(head, [0.04, 0.862, -0.02], 0.115, 0.27, PINK, CYAN, 0.18);
  else if (variant === 1) {
    // Gafas de estrella, subidas a la frente.
    for (const s of SIDES) {
      head.star(GOLD, 0.088, [s * 0.088, 0.845, 0.165], [-0.55, s * 0.25, 0], 0.03);
      head.ball(DARK, 0.034, [s * 0.088, 0.86, 0.185], [1, 0.8, 0.4], [-0.55, 0, 0]);
    }
    head.tube(GOLD, [[-0.03, 0.845, 0.19], [0.03, 0.845, 0.19]], [0.01, 0.01], { sides: 5, steps: 1 });
    head.tube(VINE, [[0, 0.88, -0.04], [0.01, 0.97, -0.05], [0.07, 1.03, -0.04]], [0.03, 0.02, 0.024], { sides: 7 });
    head.tube(LEAF, [[0, 0.91, -0.04], [-0.08, 0.98, -0.01], [-0.18, 0.93, 0.02]], [0.012, 0.055, 0.004], { flat: 0.5 });
  } else {
    // Chistera ladeada.
    const turn: Vec = [-0.08, 0, -0.14];
    head.lathe(NIGHT, [[0.2, 0.868], [0.198, 0.886], [0.13, 0.892], [0.12, 0.98], [0.138, 1.1], [0, 1.102]], { at: [-0.1, 0, 0], turn, sharp: true });
    head.ring(RUBY, 0.13, 0.021, [0.025, 0.91, -0.07], { turn });
  }
  rig.look({
    at: [0, 0.685, 0.182], gap: 0.084, size: 0.06, iris: ['#2f8f5a', '#4b6fe0', '#8a3fc0'][variant], lid: dark, brow: ['#4a7018', '#43206e', '#701c38'][variant], bushy: 0.015,
    mouth: { at: [0, 0.57, 0.21], width: 0.14 }, rest: { smile: 0.95, brow: -0.25 },
  });
  rig.height = [1.13, 1.04, 1.1][variant];
}

/** Cohete con alma de caballito: crin de chispas, mecha encendida y muchas ganas de despegar. */
export function rocket(rig: Rig): void {
  const { body, head, jaw } = rig;
  const coat = shiny('#f04a5e', 0.5);
  const light = '#ffd9c2';
  base(body, 0.35);
  for (const s of SIDES) {
    for (const z of [-0.17, 0.13]) {
      body.tube(coat, [[s * 0.09, 0.4, z], [s * 0.105, 0.25, z + 0.01], [s * 0.105, 0.14, z]], [0.07, 0.05, 0.048]);
      body.lathe(GOLD, [[0.062, 0.07], [0.06, 0.13], [0.045, 0.15]], { at: [s * 0.105, 0, z], sides: 12 });
    }
    // Alerones.
    body.tube(GOLD, [[s * 0.1, 0.47, -0.17], [s * 0.24, 0.5, -0.3], [s * 0.27, 0.46, -0.4]], [0.06, 0.05, 0.008], { sides: 8 });
  }
  // El cuerpo es el cartucho, a rayas, con la llama saliendo por detrás.
  body.tube((along) => (Math.floor(along * 6) % 2 ? coat : shiny('#fff6e0', 0.5)), [[0, 0.45, -0.3], [0, 0.48, -0.06], [0, 0.48, 0.16]], [0.135, 0.15, 0.14], { sides: 18, steps: 24 });
  body.ring(GOLD, 0.132, 0.024, [0, 0.45, -0.31], { turn: [Math.PI / 2, 0, 0] });
  body.star(GOLD, 0.075, [0.152, 0.48, -0.06], [0, Math.PI / 2, 0], 0.025).star(GOLD, 0.075, [-0.152, 0.48, -0.06], [0, -Math.PI / 2, 0], 0.025);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const far = i % 2 ? 0.62 : 0.52;
    body.spike(shiny(['#ff5a1f', '#ffb02e', '#ffe45a'][i % 3], 1), [Math.sin(a) * 0.06, 0.45 + Math.cos(a) * 0.06, -0.32], [Math.sin(a) * 0.12, 0.47 + Math.cos(a) * 0.12, -far], 0.055, 5);
  }
  body.tube(coat, [[0, 0.5, 0.09], [0, 0.64, 0.12], [0, 0.78, 0.12]], [0.125, 0.105, 0.105]);
  body.ring(CYAN, 0.115, 0.026, [0, 0.62, 0.12], { turn: [0.25, 0, 0] });
  body.ball(GOLD, 0.042, [0, 0.565, 0.24]).ball(DARK, 0.012, [0, 0.55, 0.277]);

  rig.neck = [0, 0.74, 0.12];
  head.ball(coat, 0.175, [0, 0.91, 0.12], [1.02, 1, 1]);
  head.ball(light, 0.125, [0, 0.835, 0.27], [1.05, 0.8, 1]);
  for (const s of SIDES) {
    head.ball('#b5525a', 0.018, [s * 0.05, 0.86, 0.385], [1, 1.2, 0.6]);
    head.tube(coat, [[s * 0.1, 1.03, 0.08], [s * 0.15, 1.12, 0.07], [s * 0.165, 1.19, 0.07]], [0.052, 0.042, 0.006], { flat: 0.6 });
  }
  // Crin de chispas.
  for (let i = 0; i < 9; i++) {
    const y = 1.09 - i * 0.055;
    const z = 0.03 - Math.sin((i / 8) * Math.PI) * 0.075;
    head.spike([GOLD, PINK, CYAN][i % 3], [0, y, z], [(i % 2 ? 0.09 : -0.09), y + 0.05, z - 0.13], 0.05, 5);
    if (i % 2) head.ball(GOLD_LIGHT, 0.022, [0.1, y + 0.06, z - 0.14]);
  }
  partyHat(head, [0, 1.065, 0.13], 0.075, 0.25, GOLD, VIOLET, 0);
  rig.hinge = [0, 0.8, 0.2];
  rig.bite = 0.6;
  jaw.ball(light, 0.092, [0, 0.765, 0.265], [1, 0.5, 1.05]);
  jaw.ball(MOUTH, 0.08, [0, 0.785, 0.27], [1, 0.4, 1]);
  jaw.ball(TONGUE, 0.045, [0, 0.8, 0.29], [1, 0.4, 1.25]);
  rig.look({
    at: [0, 0.965, 0.232], gap: 0.08, size: 0.061, iris: '#2b8fd8', lid: coat, brow: '#8a1c34', bushy: 0.016,
    rest: { brow: 0.15, smile: 0.8 },
  });
  rig.height = 1.34;
}

/** Botella de champán: corcho por sombrero, etiqueta de gala y una copa siempre llena. */
export function bottle(rig: Rig): void {
  const { body, head } = rig;
  const glass = shiny('#2f8a5c', 0.9);
  const glassDark = '#1d6242';
  base(body, 0.32);
  for (const s of SIDES) body.tube(SHOE, [[s * 0.085, 0.105, 0.03], [s * 0.095, 0.1, 0.15]], [0.055, 0.05]);
  body.lathe(glass, [[0.16, 0.1], [0.205, 0.14], [0.21, 0.36], [0.205, 0.6], [0.17, 0.68]]);
  // Etiqueta con estrella y filete de oro.
  body.lathe(shiny('#fff3d4', 0.2), [[0.213, 0.24], [0.216, 0.3], [0.216, 0.42], [0.213, 0.48]], { arc: [-1.05, 1.05] });
  for (const y of [0.245, 0.475]) body.lathe(GOLD, [[0.214, y - 0.012], [0.22, y], [0.214, y + 0.012]], { arc: [-1.05, 1.05] });
  body.star(GOLD, 0.075, [0, 0.36, 0.215], [0, 0, 0], 0.022);
  for (const s of SIDES) body.ball(RUBY, 0.055, [s * 0.06, 0.6, 0.2], [1.25, 0.85, 0.55], [0, 0, s * 0.35]);
  body.ball(GOLD, 0.025, [0, 0.6, 0.225]);
  rig.shoulders = [[-0.185, 0.56, 0.02], [0.185, 0.56, 0.02]];
  glove(rig.arms[0], -1, [-0.185, 0.56, 0.02], [-0.27, 0.42, 0.1], glassDark, GOLD, WHITE, 0.04);
  glove(rig.arms[1], 1, [0.185, 0.56, 0.02], [0.285, 0.5, 0.14], glassDark, GOLD, WHITE, 0.04);
  rig.grip = [0.31, 0.47, 0.17];
  const at: Vec = [0.33, 0, 0.19];
  rig.held.lathe(SILVER, [[0.06, 0.34], [0.056, 0.352], [0.011, 0.37], [0.011, 0.52]], { at, sides: 14 });
  rig.held.lathe(shiny('#ffe28a', 1), [[0.012, 0.52], [0.048, 0.58], [0.058, 0.68], [0.052, 0.78], [0, 0.782]], { at, sides: 14 });
  for (const [x, y, r] of [[-0.02, 0.81, 0.02], [0.025, 0.84, 0.016], [0.0, 0.89, 0.013]]) rig.held.ball(SILVER, r, [at[0] + x, y, at[2]]);

  rig.neck = [0, 0.68, 0];
  head.lathe(glass, [[0.16, 0.665], [0.212, 0.74], [0.212, 0.88], [0.165, 1.0], [0.095, 1.09], [0.075, 1.16]]);
  // Cápsula dorada arrugada y corcho.
  head.lathe(GOLD, [[0.125, 1.045], [0.108, 1.08], [0.085, 1.15], [0.082, 1.27], [0.095, 1.285], [0.09, 1.31]]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    head.spike(GOLD, [Math.sin(a) * 0.105, 1.08, Math.cos(a) * 0.105], [Math.sin(a) * 0.158, 1.02 - (i % 2) * 0.03, Math.cos(a) * 0.158], 0.034, 4);
  }
  head.lathe('#d9a86c', [[0.055, 1.29], [0.058, 1.35], [0.088, 1.37], [0.092, 1.42], [0.06, 1.455], [0, 1.46]]);
  for (const s of SIDES) head.tube(SILVER, [[s * 0.095, 1.29, 0], [s * 0.1, 1.38, 0], [0, 1.468, 0]], [0.007, 0.007, 0.007], { sides: 5 });
  cheeks(head, 0.14, 0.785, 0.15, 0.036);
  // Bigote de espuma.
  for (const s of SIDES) head.tube(WHITE, [[0, 0.822, 0.222], [s * 0.065, 0.812, 0.22], [s * 0.13, 0.84, 0.175]], [0.022, 0.028, 0.006]);
  rig.look({
    at: [0, 0.905, 0.165], gap: 0.077, size: 0.057, iris: '#b07a1c', lid: glassDark, brow: '#113f2a', bushy: 0.018,
    mouth: { at: [0, 0.752, 0.208], width: 0.12 }, rest: { lid: 0.2, smile: 0.9, brow: -0.1 },
  });
  rig.height = 1.48;
}

/** Campanario: el reloj es la cara y las agujas, el bigote. */
export function clockTower(rig: Rig): void {
  const { body, head } = rig;
  const wall = '#f2dfc0';
  const brick = '#c8604a';
  const roof = '#39508f';
  base(body, 0.37);
  body.box(brick, [0.56, 0.1, 0.56], [0, 0.11, 0], { round: 0.02 }).box(wall, [0.46, 0.4, 0.46], [0, 0.34, 0], { round: 0.015 });
  for (const x of SIDES) for (const z of SIDES) for (let i = 0; i < 4; i++) body.box(brick, [i % 2 ? 0.1 : 0.075, 0.075, i % 2 ? 0.075 : 0.1], [x * 0.215, 0.205 + i * 0.09, z * 0.215], { round: 0.01 });
  body.box('#7a4326', [0.15, 0.2, 0.03], [0, 0.26, 0.232], { round: 0.01 }).ball('#7a4326', 0.075, [0, 0.36, 0.232], [1, 1, 0.22]).ball(GOLD, 0.014, [0.04, 0.27, 0.252]);
  for (const s of SIDES) body.box(shiny('#ffe07a', 1), [0.06, 0.11, 0.02], [s * 0.145, 0.38, 0.232], { round: 0.008 });
  // Balcón con guirnalda.
  body.box(brick, [0.58, 0.065, 0.58], [0, 0.57, 0], { round: 0.02 });
  for (const [x, z] of [[0, 0.24], [-0.24, 0], [0.24, 0], [0, -0.24], [-0.24, 0.24], [0.24, 0.24], [-0.24, -0.24], [0.24, -0.24]]) body.box(wall, [0.1, 0.085, 0.1], [x, 0.635, z], { round: 0.012 });
  for (let i = 0; i < 9; i++) {
    const k = (i - 4) / 4;
    body.ball([PINK, GOLD, CYAN][i % 3], 0.026, [k * 0.26, 0.5 + k * k * 0.05, 0.27]);
  }
  rig.shoulders = [[-0.2, 0.86, 0.02], [0.2, 0.86, 0.02]];
  SIDES.forEach((s, i) => glove(rig.arms[i], s, [s * 0.2, 0.86, 0.02], [s * 0.32, 0.75, 0.12], roof, GOLD, WHITE, 0.04));

  rig.neck = [0, 0.64, 0];
  rig.turn = { side: 0.8, up: 0.45, down: 0.2, rest: 0 };
  head.box(wall, [0.44, 0.45, 0.36], [0, 0.88, 0], { round: 0.03 });
  head.ring(GOLD, 0.198, 0.026, [0, 0.89, 0.185], { turn: [Math.PI / 2, 0, 0] });
  head.ball(shiny('#fffdf2', 0.4), 0.196, [0, 0.89, 0.178], [1, 1, 0.13]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    head.ball(i % 3 ? '#8c7a5c' : RUBY, i % 3 ? 0.009 : 0.015, [Math.sin(a) * 0.168, 0.89 + Math.cos(a) * 0.168, 0.197], [1, 1, 0.5]);
  }
  for (const s of SIDES) head.tube(DARK, [[0, 0.862, 0.216], [s * 0.06, 0.85, 0.218], [s * 0.125, 0.885, 0.21]], [0.014, 0.02, 0.003], { sides: 7 });
  head.ball(GOLD, 0.022, [0, 0.866, 0.225]);
  // Tejado, campana y la bola dorada que cae a medianoche.
  head.box(brick, [0.5, 0.05, 0.42], [0, 1.115, 0], { round: 0.015 });
  for (const s of SIDES) head.tube(wall, [[s * 0.13, 1.13, 0], [s * 0.13, 1.33, 0]], [0.03, 0.03], { sides: 8, steps: 1 });
  head.lathe(GOLD, [[0.088, 1.16], [0.07, 1.19], [0.055, 1.27], [0.02, 1.3]]).ball(DARK, 0.024, [0, 1.152, 0]);
  head.lathe(roof, [[0.215, 1.325], [0.195, 1.345], [0.09, 1.44], [0.012, 1.56]], { sides: 4 });
  head.ball(GOLD, 0.05, [0, 1.58, 0]);
  rig.look({
    at: [0, 0.94, 0.182], gap: 0.075, size: 0.052, iris: '#3a62c8', lid: '#dcc9a4', brow: '#5a4632', bushy: 0.017,
    mouth: { at: [0, 0.8, 0.21], width: 0.12 }, rest: { smile: 0.8, brow: -0.3 },
  });
  rig.height = 1.62;
}

/** Trébol de cuatro hojas. */
function clover(f: Figure, [x, y, z]: Vec, r: number, color: string): void {
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    for (const k of SIDES) f.ball(color, r * 0.29, [x + Math.sin(a + k * 0.27) * r * 0.68, y + Math.cos(a + k * 0.27) * r * 0.68, z], [1, 1, 0.4]);
    f.ball(color, r * 0.2, [x + Math.sin(a) * r * 0.36, y + Math.cos(a) * r * 0.36, z], [1, 1, 0.4]);
  }
  f.ball(GOLD, r * 0.18, [x, y, z + r * 0.12]);
}

/** Doña Fortuna: vestido de lentejuelas, moño altísimo y la suerte en la mano. */
export function fortune(rig: Rig): void {
  const { body, head } = rig;
  const gown = shiny('#c81e4a', 0.5);
  const hair = '#4a2438';
  base(body, 0.37);
  body.lathe(gown, [[0.3, 0.07], [0.32, 0.13], [0.24, 0.3], [0.15, 0.5], [0.108, 0.66], [0.145, 0.8], [0.11, 0.88]]);
  // Volantes con ribete de oro.
  for (const [y, r] of [[0.13, 0.318], [0.24, 0.272], [0.35, 0.222]]) {
    body.ring(gown, r, 0.034, [0, y, 0], { fluff: true });
    body.ring(GOLD, r + 0.022, 0.01, [0, y - 0.025, 0]);
  }
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4;
    const y = 0.42 + (i / 16) * 0.38;
    const r = y < 0.66 ? 0.185 - (y - 0.42) * 0.31 : 0.112 + (y - 0.66) * 0.25;
    body.ball(GOLD_LIGHT, 0.013, [Math.sin(a) * r, y, Math.cos(a) * r]);
  }
  body.ring(GOLD, 0.114, 0.018, [0, 0.66, 0]);
  body.ball(SKIN, 0.105, [0, 0.88, 0], [1.15, 0.6, 0.95]);
  body.ring(GOLD, 0.085, 0.014, [0, 0.925, 0.01], { turn: [0.25, 0, 0] }).ball(shiny('#3fd07f', 1), 0.026, [0, 0.89, 0.108]);
  rig.shoulders = [[-0.13, 0.85, 0.01], [0.13, 0.85, 0.01]];
  glove(rig.arms[0], -1, [-0.13, 0.85, 0.01], [-0.255, 0.7, 0.08], SKIN, GOLD, gown, 0.036);
  glove(rig.arms[1], 1, [0.13, 0.85, 0.01], [0.275, 0.76, 0.12], SKIN, GOLD, gown, 0.036);
  rig.grip = [0.3, 0.72, 0.14];
  rig.held.tube(GOLD, [[0.32, 0.3, 0.155], [0.32, 1.1, 0.155]], [0.014, 0.017], { sides: 7, steps: 1 });
  rig.held.ring(GOLD, 0.115, 0.016, [0.32, 1.22, 0.155], { turn: [Math.PI / 2, 0, 0] });
  clover(rig.held, [0.32, 1.22, 0.155], 0.1, shiny('#3fbf5f', 0.7));

  rig.neck = [0, 0.92, 0];
  head.ball(SKIN, 0.19, [0, 1.1, 0], [1.02, 0.98, 1]);
  head.ball(hair, 0.205, [0, 1.14, -0.045], [1.04, 1, 0.95]);
  head.puff(hair, 0.15, [0, 1.36, -0.05], [1.1, 0.95, 1], 6);
  head.puff(hair, 0.1, [0, 1.5, -0.05], [1.1, 0.85, 1], 6);
  for (const s of SIDES) {
    head.tube(hair, [[s * 0.01, 1.27, 0.115], [s * 0.1, 1.245, 0.14], [s * 0.18, 1.14, 0.09], [s * 0.19, 1.0, 0.07], [s * 0.165, 0.95, 0.1]], [0.036, 0.05, 0.045, 0.028, 0.006]);
    head.tube(DARK, [[s * 0.122, 1.125, 0.165], [s * 0.168, 1.155, 0.155]], [0.011, 0.002], { sides: 5, steps: 2 });
    head.ball(GOLD, 0.024, [s * 0.195, 1.035, 0.06]).ball(shiny('#3fd07f', 1), 0.018, [s * 0.195, 0.995, 0.06]);
  }
  head.ball('#ffb890', 0.026, [0, 1.065, 0.19]);
  head.ball(DARK, 0.007, [0.075, 1.02, 0.172]);
  cheeks(head, 0.128, 1.03, 0.135, 0.042);
  clover(head, [-0.13, 1.33, 0.085], 0.062, shiny('#3fbf5f', 0.7));
  crown(head, 1.285, 0.16, 0.1, [RUBY, shiny('#3fd07f', 1)], -0.03);
  rig.look({
    at: [0, 1.105, 0.14], gap: 0.079, size: 0.055, iris: '#2f9e5a', lid: '#d98a9c', brow: hair, bushy: 0.013,
    mouth: { at: [0, 0.998, 0.172], width: 0.12, color: shiny('#d0143c', 0.7) }, rest: { smile: 0.95, lid: 0.12, brow: -0.1 },
  });
  rig.height = 1.62;
}

/** Año Nuevo: un bebé con chistera, banda de gala y un sonajero, subido a su tambor. */
export function newYear(rig: Rig): void {
  const { body, head } = rig;
  base(body, 0.39);
  // Tambor de oro sobre el que manda.
  body.lathe(shiny('#3558c8', 0.5), [[0.29, 0.08], [0.3, 0.1], [0.3, 0.29], [0.29, 0.31]]);
  for (const y of [0.09, 0.305]) body.ring(GOLD, 0.298, 0.026, [0, y, 0]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const b = ((i + 0.5) / 12) * Math.PI * 2;
    const c = ((i + 1) / 12) * Math.PI * 2;
    body.tube(GOLD_LIGHT, [[Math.sin(a) * 0.306, 0.285, Math.cos(a) * 0.306], [Math.sin(b) * 0.308, 0.115, Math.cos(b) * 0.308], [Math.sin(c) * 0.306, 0.285, Math.cos(c) * 0.306]], [0.008, 0.008, 0.008], { sides: 4 });
  }
  body.lathe(WHITE, [[0.285, 0.31], [0, 0.318]], { sharp: true });
  for (const s of SIDES) {
    body.tube(SKIN, [[s * 0.09, 0.46, 0.02], [s * 0.15, 0.4, 0.13], [s * 0.155, 0.36, 0.2]], [0.085, 0.08, 0.06]);
    body.ball(SKIN, 0.062, [s * 0.16, 0.37, 0.235], [0.95, 1.2, 0.8]);
    for (const k of [-1, 0, 1]) body.ball('#ffb890', 0.018, [s * 0.16 + k * 0.03, 0.435 - Math.abs(k) * 0.008, 0.25]);
  }
  body.lathe(WHITE, [[0.12, 0.34], [0.205, 0.38], [0.215, 0.47], [0.19, 0.53]]);
  body.ball(GOLD, 0.035, [0, 0.49, 0.205], [1.2, 0.8, 0.5]);
  body.ball(SKIN, 0.195, [0, 0.62, 0], [1, 0.98, 0.95]);
  body.ball('#f0ac84', 0.014, [0, 0.555, 0.188]);
  // Banda de gala, del hombro a la cadera.
  body.ring(shiny('#3558c8', 0.5), 0.198, 0.032, [0, 0.62, 0], { turn: [0, 0, 0.72], scale: [1, 1, 0.97] });
  body.star(GOLD, 0.062, [0, 0.625, 0.215], [0, 0, 0], 0.024);

  rig.shoulders = [[-0.16, 0.72, 0], [0.16, 0.72, 0]];
  SIDES.forEach((s, i) => {
    const to: Vec = [s * 0.31, 0.64, 0.12];
    rig.arms[i].tube(SKIN, [[s * 0.16, 0.72, 0], [s * 0.25, 0.68, 0.04], to], [0.062, 0.066, 0.052]);
    rig.arms[i].ball(SKIN, 0.06, [to[0] + s * 0.02, to[1], to[2] + 0.02]);
  });
  rig.grip = [0.34, 0.64, 0.16];
  rig.held.tube(CYAN, [[0.35, 0.56, 0.17], [0.35, 0.84, 0.17]], [0.02, 0.018], { sides: 8, steps: 1 }).ring(CYAN, 0.036, 0.013, [0.35, 0.53, 0.17], { turn: [Math.PI / 2, 0, 0] });
  rig.held.ball((along) => (Math.floor(along * 5) % 2 ? GOLD : PINK), 0.095, [0.35, 0.92, 0.17]).star(GOLD, 0.06, [0.35, 1.05, 0.17], [0, 0, 0], 0.022);

  rig.neck = [0, 0.79, 0];
  head.ball(SKIN, 0.245, [0, 1.0, 0], [1.08, 0.94, 1]);
  for (const s of SIDES) head.ball(SKIN, 0.052, [s * 0.262, 0.985, 0], [0.6, 1, 0.9]).ball('#ffab8c', 0.028, [s * 0.278, 0.985, 0.015], [0.5, 1, 0.8]);
  head.ball('#ffb890', 0.03, [0, 0.965, 0.243], [1.1, 0.9, 0.8]);
  cheeks(head, 0.178, 0.925, 0.155, 0.054);
  head.tube('#ffcf5a', [[0, 1.215, 0.13], [0.05, 1.19, 0.2], [0.015, 1.14, 0.228], [-0.02, 1.165, 0.232]], [0.036, 0.03, 0.022, 0.006]);
  // Chistera con corona por cinta.
  const turn: Vec = [-0.1, 0, 0.06];
  head.lathe(NIGHT, [[0.275, 1.2], [0.272, 1.222], [0.17, 1.226], [0.155, 1.38], [0.18, 1.52], [0, 1.523]], { turn, at: [0.075, 0, 0.1], sharp: true });
  crown(head, 1.235, 0.172, 0.1, [RUBY, CYAN], -0.022);
  head.star(GOLD, 0.055, [0, 1.42, 0.13], [-0.05, 0, 0], 0.02);
  rig.look({
    at: [0, 1.015, 0.202], gap: 0.098, size: 0.07, iris: '#2f8fe0', lid: '#f0b48c', brow: '#d99a34', bushy: 0.014,
    mouth: { at: [0, 0.882, 0.222], width: 0.14 }, rest: { smile: 1, brow: -0.4, pupil: 1.1 },
  });
  rig.height = 1.56;
}
