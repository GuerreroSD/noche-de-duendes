import { type Figure, shiny, type Vec } from './figure';
import { crown, GOLD, stand } from './heroes';
import { DARK, MOUTH, Rig, TONGUE } from './rig';

const CLOTH = '#6a35a6';
const NIGHT = '#33215c';
const LIME = '#bdf23a';
const SKIN = '#7fd05c';
const MOSS = '#5aa83f';
const BONE = shiny('#f6ecce', 0.4);
const METAL = shiny('#9fa9ba', 0.9);
const YELLOW = shiny('#ffe04a', 0.8);
const ICE = shiny('#8fe8ff', 0.95);
const GLOW = shiny('#d8ff5a', 1);
const WOOD = '#6e4a2c';
const FUR = '#4a3b60';
const FUR_LIGHT = '#8a7a9e';
const SIDES = [-1, 1];

const base = (f: Figure, r: number) => stand(f, r, '#2a2140', shiny('#5b2d96', 0.6), shiny('#a9e02f', 0.6));

export function claw(arm: Figure, side: number, from: Vec, to: Vec, color: string, r = 0.035): void {
  const middle: Vec = [(from[0] + to[0]) / 2 + side * 0.04, (from[1] + to[1]) / 2 + 0.01, (from[2] + to[2]) / 2 - 0.02];
  arm.tube(color, [from, middle, to], [r, r * 0.85, r]);
  arm.ball(color, r * 1.35, to, [1, 0.9, 1.05]);
  for (const k of [-1, 0, 1]) {
    arm.spike(BONE, [to[0] + k * r * 0.7, to[1] - r * 0.4, to[2] + r], [to[0] + k * r, to[1] - r * 1.3, to[2] + r * 2.3], r * 0.45, 5);
  }
}

function bigEars(f: Figure, y: number, x: number, reach: number, z = 0): void {
  for (const s of SIDES) {
    f.tube(SKIN, [[s * x, y, z], [s * (x + reach * 0.45), y + reach * 0.3, z - 0.03], [s * (x + reach), y + reach * 0.2, z - 0.07]],
      [0.055, 0.075, 0.006], { flat: 0.45 });
    f.tube('#e88aa0', [[s * (x + 0.045), y + 0.02, z + 0.026], [s * (x + reach * 0.62), y + reach * 0.26, z + 0.008]], [0.028, 0.024], { flat: 0.4 });
  }
}

/** Colmillos que asoman desde la boca hacia arriba. */
const tusks = (f: Figure, x: number, y: number, z: number, tall: number) =>
  SIDES.forEach((s) => f.spike(BONE, [s * x, y - tall * 0.4, z], [s * x * 1.06, y + tall * 0.6, z + 0.012], tall * 0.34));

/** Bajo de la ropa hecho jirones. */
export function rags(f: Figure, color: string, y: number, r: number, drop: number, count = 11): void {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const long = drop * (i % 2 ? 1 : 0.7);
    f.spike(color, [Math.sin(a) * r * 0.9, y, Math.cos(a) * r * 0.9], [Math.sin(a) * r * 1.12, y - long, Math.cos(a) * r * 1.12], 0.056, 5);
  }
}

/** Trasgo: con cresta, con una olla de casco o encapuchado. */
export function goblin(rig: Rig, variant: number): void {
  const { body, head } = rig;
  const cloth = [CLOTH, '#8a4b2a', NIGHT][variant];
  base(body, 0.31);
  for (const s of SIDES) {
    body.ball(SKIN, 0.075, [s * 0.095, 0.105, 0.07], [0.95, 0.55, 1.45]);
    for (const k of [-1, 0, 1]) body.ball(SKIN, 0.026, [s * 0.095 + k * 0.034, 0.09, 0.175 - Math.abs(k) * 0.012]);
    body.tube(SKIN, [[s * 0.09, 0.12, 0.01], [s * 0.075, 0.26, 0]], [0.036, 0.045]);
  }
  body.lathe(cloth, [[0.14, 0.2], [0.195, 0.26], [0.18, 0.35], [0.11, 0.45], [0.06, 0.5]]);
  rags(body, cloth, 0.23, 0.17, 0.09);
  body.ring('#d9b06a', 0.186, 0.017, [0, 0.33, 0]);
  body.box(LIME, [0.075, 0.075, 0.02], [0.07, 0.265, 0.178], { turn: [-0.25, 0.35, 0.3], round: 0.006 });
  for (const x of [-0.05, 0, 0.05]) body.spike(BONE, [x, 0.462, 0.1], [x * 1.25, 0.405, 0.13], 0.017, 5);

  rig.shoulders = [[-0.11, 0.42, 0.01], [0.11, 0.42, 0.01]];
  SIDES.forEach((s, i) => claw(rig.arms[i], s, [s * 0.11, 0.42, 0.01], [s * 0.225, 0.27, 0.09], SKIN));
  if (variant === 0) {
    rig.held.tube(WOOD, [[0.235, 0.2, 0.13], [0.26, 0.45, 0.13], [0.275, 0.6, 0.13]], [0.02, 0.034, 0.05]);
    for (const [x, y, z] of [[0.33, 0.58, 0.14], [0.27, 0.6, 0.2], [0.215, 0.54, 0.14]]) rig.held.spike(METAL, [0.27, y, 0.13], [x, y + 0.01, z], 0.014, 5);
  } else if (variant === 1) {
    rig.held.tube(METAL, [[0.235, 0.22, 0.125], [0.27, 0.56, 0.125]], [0.013, 0.013], { sides: 6 });
    rig.held.ball(METAL, 0.052, [0.28, 0.61, 0.13], [1, 1, 0.55]);
  }

  rig.neck = [0, 0.47, 0.02];
  head.ball(SKIN, 0.21, [0, 0.655, 0.02], [1.14, 0.9, 1]);
  bigEars(head, 0.67, 0.2, 0.25, 0.01);
  if (variant !== 1) head.ring(GOLD, 0.024, 0.007, [-0.4, 0.67, -0.045], { turn: [Math.PI / 2, 0, 0] });
  head.tube('#98e070', [[0, 0.665, 0.205], [0, 0.655, 0.3], [0, 0.605, 0.365]], [0.042, 0.047, 0.024]);
  head.ball(MOSS, 0.016, [0.032, 0.685, 0.285]);
  tusks(head, 0.068, 0.575, 0.212, 0.062);
  if (variant === 0) {
    // Cresta despeinada: tres filas de mechones en abanico.
    for (let i = 0; i < 9; i++) {
      const back = 0.6 - Math.floor(i / 3) * 0.6;
      const side = ((i % 3) - 1) * 0.42;
      const tip = (r: number): Vec => [Math.sin(side) * r, 0.655 + Math.cos(back) * Math.cos(side) * r * 0.92, 0.02 + Math.sin(back) * r];
      head.spike(i % 2 ? '#ff4fa0' : '#ff86c8', tip(0.17), tip(0.4 - Math.abs(side) * 0.14), 0.05);
    }
  } else if (variant === 1) {
    head.lathe(METAL, [[0.222, 0.765], [0.225, 0.785], [0.215, 0.9], [0.18, 0.955], [0, 0.965]], { sharp: true, turn: [-0.12, 0, 0.09] });
    head.ring(METAL, 0.225, 0.017, [-0.07, 0.768, 0.09], { turn: [-0.12, 0, 0.09] });
    head.tube(DARK, [[-0.27, 0.9, -0.02], [-0.37, 0.93, -0.02], [-0.44, 0.94, -0.02]], [0.02, 0.025, 0.022]);
  } else {
    head.tube(CLOTH, [[0, 0.69, -0.05], [0, 0.85, -0.1], [0.02, 0.98, -0.19], [0.05, 1.0, -0.3]], [0.222, 0.165, 0.07, 0.012]);
    head.ring(LIME, 0.205, 0.022, [0, 0.72, 0.035], { turn: [1.18, 0, 0], scale: [1.06, 1, 0.98] });
  }
  rig.look({
    at: [0, 0.7, 0.178], gap: 0.092, size: 0.064, white: YELLOW, iris: '#d9480f', pupil: 'cat', lid: SKIN, brow: '#2f5a22', bushy: 0.019,
    mouth: { at: [0, 0.572, 0.202], width: 0.19 }, rest: { brow: 0.75, smile: 0.9, lid: 0.22 },
  });
  rig.height = 1.0;
}

/** Cabra montesa: cuernos enroscados, collar de pinchos y muy malas pulgas. */
export function goat(rig: Rig): void {
  const { body, head, jaw } = rig;
  base(body, 0.34);
  for (const s of SIDES) {
    for (const z of [-0.21, 0.09]) {
      body.tube(FUR, [[s * 0.1, 0.36, z], [s * 0.115, 0.22, z], [s * 0.115, 0.13, z]], [0.088, 0.066, 0.04]);
      body.ball(BONE, 0.055, [s * 0.115, 0.1, z + 0.012], [1, 0.78, 1.15]);
      for (const k of [-1, 0, 1]) body.spike(FUR, [s * 0.115 + k * 0.035, 0.24, z + 0.02], [s * 0.115 + k * 0.05, 0.13, z + 0.035], 0.03, 5);
    }
  }
  body.puff(FUR, 0.205, [0, 0.42, -0.07], [0.98, 0.92, 1.3], 8);
  body.tube(CLOTH, [[0, 0.44, -0.21], [0, 0.44, 0.0]], [0.208, 0.212], { sides: 20, cut: true });
  for (const z of [-0.23, 0.02]) body.ring(LIME, 0.212, 0.014, [0, 0.44, z], { turn: [Math.PI / 2, 0, 0] });
  body.tube(FUR_LIGHT, [[0, 0.52, -0.32], [0, 0.62, -0.39], [0, 0.66, -0.36]], [0.05, 0.045, 0.006]);
  body.puff(FUR_LIGHT, 0.12, [0, 0.47, 0.14], [1, 1.15, 0.8], 7);
  body.tube(FUR, [[0, 0.46, 0.05], [0, 0.6, 0.1], [0, 0.72, 0.12]], [0.14, 0.118, 0.105]);
  body.ring(DARK, 0.122, 0.03, [0, 0.62, 0.105], { turn: [0.32, 0, 0] });
  for (let i = 0; i < 9; i++) {
    const a = -1.9 + i * 0.475;
    const at = (r: number): Vec => [Math.sin(a) * r, 0.62 - Math.cos(a) * r * 0.32, 0.105 + Math.cos(a) * r * 0.95];
    body.spike(METAL, at(0.14), at(0.205), 0.022, 6);
  }

  rig.neck = [0, 0.67, 0.11];
  head.puff(FUR, 0.18, [0, 0.85, 0.11], [1, 0.98, 0.95], 7);
  head.ball(FUR_LIGHT, 0.112, [0, 0.775, 0.25], [1.02, 0.82, 1.1]);
  head.ball(DARK, 0.04, [0, 0.828, 0.352], [1.5, 0.8, 0.7]);
  head.ring(GOLD, 0.034, 0.009, [0, 0.79, 0.378], { turn: [Math.PI / 2 - 0.3, 0, 0] });
  head.tube(LIME, [[-0.03, 1.01, 0.15], [0, 1.05, 0.2], [0.03, 1.01, 0.26]], [0.045, 0.038, 0.006]);
  for (const s of SIDES) {
    head.tube(FUR, [[s * 0.15, 0.88, 0.07], [s * 0.26, 0.85, 0.06], [s * 0.34, 0.77, 0.06]], [0.036, 0.056, 0.008], { flat: 0.55 });
    const curl = Array.from({ length: 11 }, (_, i): Vec => {
      const a = 1.2 - i * 0.5;
      const r = 0.15 - i * 0.0085;
      return [s * (0.1 + i * 0.024), 1.0 + Math.sin(a) * r, -0.03 + Math.cos(a) * r * 0.95];
    });
    head.tube((along) => (Math.floor(along * 14) % 2 ? BONE : '#c9b27c'), curl, curl.map((_, i) => 0.064 * (1 - i / 11) + 0.006), { sides: 9, steps: 28 });
  }
  rig.hinge = [0, 0.755, 0.17];
  rig.bite = 0.85;
  jaw.ball(FUR_LIGHT, 0.085, [0, 0.72, 0.255], [0.95, 0.52, 1]);
  jaw.ball(MOUTH, 0.073, [0, 0.737, 0.258], [0.95, 0.45, 1]);
  jaw.ball(TONGUE, 0.042, [0, 0.754, 0.275], [1, 0.45, 1.3]);
  jaw.tube('#e8e0f2', [[0, 0.7, 0.28], [0, 0.61, 0.31], [0.01, 0.53, 0.3]], [0.05, 0.036, 0.004]);
  rig.look({
    at: [0, 0.91, 0.225], gap: 0.084, size: 0.062, white: YELLOW, iris: '#ffb01f', pupil: 'goat', lid: FUR, brow: '#1f1730', bushy: 0.024,
    rest: { brow: 0.9, lid: 0.3, smile: -0.2 },
  });
  rig.height = 1.2;
}

/** Brujo: sombrero torcido, barba y un cayado que brilla. */
export function warlock(rig: Rig): void {
  const { body, head } = rig;
  base(body, 0.32);
  body.lathe(NIGHT, [[0.215, 0.09], [0.225, 0.15], [0.18, 0.36], [0.135, 0.55], [0.08, 0.68]]);
  rags(body, NIGHT, 0.14, 0.205, 0.075, 12);
  for (const [a, y, r] of [[-0.55, 0.22, 0.036], [0.35, 0.27, 0.03], [-0.1, 0.42, 0.028], [0.75, 0.42, 0.026], [-0.9, 0.42, 0.026]]) {
    const out = 0.232 - (y - 0.15) * 0.22;
    body.star(GLOW, r, [Math.sin(a) * out, y, Math.cos(a) * out], [0, a, 0], 0.012);
  }
  body.ring(CLOTH, 0.125, 0.045, [0, 0.62, 0]);

  rig.shoulders = [[-0.125, 0.58, 0.02], [0.125, 0.58, 0.02]];
  for (const [i, s] of SIDES.entries()) {
    rig.arms[i].tube(NIGHT, [[s * 0.125, 0.58, 0.02], [s * 0.18, 0.51, 0.05], [s * 0.215, 0.47, 0.09]], [0.05, 0.06, 0.075]);
    claw(rig.arms[i], s, [s * 0.2, 0.49, 0.08], [s * 0.255, 0.45, 0.14], SKIN, 0.03);
  }
  rig.grip = [0.275, 0.45, 0.16];
  const staff = rig.held;
  staff.tube(WOOD, [[0.27, 0.07, 0.15], [0.292, 0.4, 0.17], [0.265, 0.75, 0.16], [0.29, 1.0, 0.16]], [0.021, 0.024, 0.022, 0.032]);
  for (const a of [0.3, 2.4, 4.5]) {
    const at = (r: number, y: number): Vec => [0.29 + Math.cos(a) * r, y, 0.16 + Math.sin(a) * r];
    staff.tube(WOOD, [at(0.015, 1.0), at(0.085, 1.08), at(0.075, 1.18), at(0.03, 1.22)], [0.022, 0.018, 0.013, 0.004], { sides: 6 });
  }
  staff.ball(GLOW, 0.064, [0.29, 1.125, 0.16]);

  rig.neck = [0, 0.65, 0.01];
  head.ball(SKIN, 0.18, [0, 0.82, 0.02], [1.12, 0.95, 1]);
  bigEars(head, 0.82, 0.175, 0.21, 0.01);
  head.tube('#98e070', [[0, 0.83, 0.18], [0, 0.83, 0.27], [0.005, 0.8, 0.325]], [0.036, 0.042, 0.02]);
  head.tube('#d9d0ec', [[0, 0.69, 0.13], [0, 0.58, 0.19], [0.02, 0.45, 0.205], [-0.01, 0.34, 0.175]], [0.09, 0.076, 0.045, 0.005]);
  for (const s of SIDES) head.tube('#d9d0ec', [[0, 0.775, 0.198], [s * 0.08, 0.768, 0.19], [s * 0.16, 0.7, 0.15]], [0.018, 0.024, 0.004]);
  head.lathe(CLOTH, [[0.31, 0.915], [0.3, 0.925], [0.19, 0.945], [0.13, 0.96]], { at: [0, 0, -0.03], turn: [-0.1, 0, 0.04] });
  head.lathe(NIGHT, [[0.13, 0.935], [0.3, 0.912]], { at: [0, -0.008, -0.03], turn: [-0.1, 0, 0.04], sharp: true });
  head.tube(CLOTH, [[0, 0.93, -0.05], [-0.01, 1.08, -0.1], [0.05, 1.23, -0.14], [-0.02, 1.35, -0.12], [0.07, 1.45, -0.08]], [0.19, 0.125, 0.082, 0.05, 0.008]);
  head.ring(LIME, 0.172, 0.022, [0, 0.99, -0.065], { turn: [-0.22, 0, 0.04] });
  head.box(GOLD, [0.075, 0.062, 0.024], [0, 1.0, 0.115], { turn: [-0.35, 0, 0], round: 0.006 });
  rig.look({
    at: [0, 0.855, 0.148], gap: 0.081, size: 0.056, white: YELLOW, iris: '#8a2be2', pupil: 'cat', lid: SKIN, brow: '#d9d0ec', bushy: 0.024,
    mouth: { at: [0, 0.732, 0.21], width: 0.13 }, rest: { brow: 0.6, lid: 0.32, smile: 0.7 },
  });
  rig.height = 1.45;
}

/** Caja tragona: parece un regalo hasta que abre la tapa. */
export function mimic(rig: Rig): void {
  const { body, head } = rig;
  base(body, 0.37);
  for (const x of [-0.2, 0.2]) {
    for (const z of [-0.18, 0.2]) {
      body.ball(FUR_LIGHT, 0.07, [x, 0.095, z], [1, 0.62, 1.2]);
      for (const k of [-1, 0, 1]) body.spike(BONE, [x + k * 0.032, 0.09, z + 0.06], [x + k * 0.04, 0.075, z + 0.115], 0.016, 5);
    }
  }
  body.box(CLOTH, [0.56, 0.31, 0.56], [0, 0.275, 0], { round: 0.035 });
  body.box(LIME, [0.115, 0.315, 0.575], [0, 0.275, 0], { round: 0.008 }).box(LIME, [0.575, 0.315, 0.115], [0, 0.275, 0], { round: 0.008 });
  body.box('#6d0f33', [0.47, 0.02, 0.47], [0, 0.426, 0], { round: 0 });
  const teeth = (f: Figure, y: number, tall: number, edge: number) => {
    for (let i = 0; i < 7; i++) {
      const x = -0.225 + i * 0.075;
      f.spike(BONE, [x, y, edge], [x, y + tall * (i % 2 ? 0.8 : 1), edge + 0.004], 0.036);
    }
    for (const s of SIDES) {
      for (let i = 0; i < 5; i++) {
        const z = -0.13 + i * 0.075;
        f.spike(BONE, [s * edge, y, z], [s * edge, y + tall * (i % 2 ? 0.75 : 0.95), z], 0.034);
      }
    }
  };
  teeth(body, 0.42, 0.095, 0.245);
  body.tube(TONGUE, [[0.02, 0.44, -0.1], [0.03, 0.47, 0.12], [0.05, 0.46, 0.27], [0.08, 0.36, 0.35], [0.1, 0.22, 0.345], [0.13, 0.17, 0.4]], [0.075, 0.078, 0.07, 0.066, 0.056, 0.03], { sides: 12, steps: 26 });

  // La tapa es la cabeza: gira en la bisagra de atrás.
  rig.neck = [0, 0.44, -0.27];
  head.box(CLOTH, [0.63, 0.15, 0.63], [0, 0.52, 0], { round: 0.04 });
  head.box(LIME, [0.118, 0.155, 0.642], [0, 0.52, 0], { round: 0.008 }).box(LIME, [0.642, 0.155, 0.118], [0, 0.52, 0], { round: 0.008 });
  head.box('#6d0f33', [0.5, 0.02, 0.5], [0, 0.441, 0], { round: 0 });
  teeth(head, 0.448, -0.09, 0.262);
  for (const s of SIDES) {
    head.ball(LIME, 0.085, [s * 0.1, 0.665, -0.1], [1.2, 0.75, 0.62], [0, 0, s * 0.42]);
    head.tube(LIME, [[0, 0.63, -0.08], [s * 0.1, 0.61, 0.0], [s * 0.17, 0.605, 0.06]], [0.022, 0.03, 0.026], { sides: 7 });
    head.ball(CLOTH, 0.1, [s * 0.135, 0.6, 0.17], [1, 0.9, 1]);
  }
  head.ball(LIME, 0.045, [0, 0.655, -0.09]);
  rig.bite = 0.42;
  rig.turn = { side: 0.12, up: 0.3, down: 0, rest: 0.36 };
  rig.look({
    at: [0, 0.655, 0.205], gap: 0.135, size: 0.08, white: YELLOW, iris: '#e0202e', pupil: 'cat', lid: CLOTH, brow: '#2a1845', bushy: 0.026,
    rest: { brow: 0.8, lid: 0.12 },
  });
  rig.height = 0.95;
}

/** Reina de la Escarcha: carámbanos, cuello alto y mirada glacial. */
export function iceQueen(rig: Rig): void {
  const { body, head } = rig;
  const skin = '#bfe9e4';
  const hair = '#f1f7ff';
  const gown = '#4527a0';
  base(body, 0.37);
  body.lathe(gown, [[0.29, 0.08], [0.32, 0.15], [0.25, 0.34], [0.155, 0.54], [0.098, 0.68], [0.135, 0.82], [0.1, 0.92], [0.05, 0.97]]);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const [x, z] = [Math.sin(a), Math.cos(a)];
    const tall = i % 2 ? 0.2 : 0.13;
    body.spike(ICE, [x * 0.315, 0.1, z * 0.315], [x * (0.33 - tall * 0.42), 0.12 + tall, z * (0.33 - tall * 0.42)], 0.042, 5);
  }
  body.ring(ICE, 0.106, 0.02, [0, 0.69, 0]);
  body.star(ICE, 0.055, [0, 0.8, 0.142], [-0.1, 0, 0], 0.02);
  for (const s of SIDES) body.ball(ICE, 0.055, [s * 0.14, 0.88, 0], [1, 0.8, 1]);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i - 4) * 0.36;
    const [x, z] = [Math.sin(a), Math.cos(a)];
    const tall = 0.3 - Math.abs(i - 4) * 0.035;
    body.spike(i % 2 ? LIME : CLOTH, [x * 0.12, 0.86, z * 0.1], [x * 0.34, 0.92 + tall, z * 0.25 - 0.02], 0.062, 6);
  }

  rig.shoulders = [[-0.13, 0.86, 0.01], [0.13, 0.86, 0.01]];
  for (const [i, s] of SIDES.entries()) {
    rig.arms[i].tube(gown, [[s * 0.13, 0.86, 0.01], [s * 0.215, 0.79, 0.04], [s * 0.25, 0.72, 0.09]], [0.045, 0.04, 0.058]);
    claw(rig.arms[i], s, [s * 0.24, 0.74, 0.08], [s * 0.275, 0.7, 0.14], skin, 0.026);
  }
  rig.grip = [0.285, 0.72, 0.15];
  const scepter = rig.held;
  scepter.tube(METAL, [[0.29, 0.3, 0.16], [0.29, 1.08, 0.16]], [0.014, 0.014], { sides: 7, steps: 2 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    scepter.spike(ICE, [0.29, 1.17, 0.16], [0.29 + Math.sin(a) * 0.115, 1.17 + Math.cos(a) * 0.115, 0.16], 0.034, 5);
  }
  scepter.ball(ICE, 0.04, [0.29, 1.17, 0.16]);

  rig.neck = [0, 0.93, 0];
  head.ball(skin, 0.185, [0, 1.11, 0], [1, 1, 1]);
  head.ball(hair, 0.2, [0, 1.15, -0.045], [1.04, 1, 0.95]);
  head.tube(hair, [[0, 1.18, -0.12], [0.02, 0.98, -0.21], [-0.02, 0.76, -0.24], [0.03, 0.55, -0.27], [0.0, 0.42, -0.32]], [0.16, 0.16, 0.13, 0.085, 0.01], { sides: 12 });
  for (const s of SIDES) {
    head.tube(hair, [[s * 0.02, 1.29, 0.1], [s * 0.13, 1.24, 0.12], [s * 0.19, 1.1, 0.08], [s * 0.17, 0.95, 0.1], [s * 0.2, 0.84, 0.12]], [0.036, 0.046, 0.042, 0.032, 0.005]);
    head.tube(skin, [[s * 0.17, 1.11, 0.01], [s * 0.27, 1.16, -0.02], [s * 0.35, 1.25, -0.05]], [0.04, 0.036, 0.005], { flat: 0.55 });
    head.ball(ICE, 0.024, [s * 0.215, 1.05, 0.045], [0.8, 1.6, 0.8]);
    head.tube(DARK, [[s * 0.118, 1.128, 0.165], [s * 0.165, 1.165, 0.15]], [0.011, 0.002], { sides: 5, steps: 2 });
  }
  head.ball('#d6f5ef', 0.026, [0, 1.085, 0.185], [0.9, 1, 1.2]);
  head.ring(ICE, 0.145, 0.022, [0, 1.275, -0.035], { turn: [-0.12, 0, 0] });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const [x, z] = [Math.sin(a), Math.cos(a)];
    const tall = 0.13 + 0.11 * Math.max(0, z);
    head.spike(ICE, [x * 0.142, 1.27 + z * 0.015, z * 0.142 - 0.035], [x * 0.2, 1.29 + tall, z * 0.18 - 0.05], 0.044, 5);
  }
  rig.look({
    at: [0, 1.115, 0.142], gap: 0.076, size: 0.053, iris: '#38b6ff', pupil: 'cat', lid: '#8a6fd1', brow: '#6f7fb8', bushy: 0.015,
    mouth: { at: [0, 1.012, 0.168], width: 0.1, color: shiny('#6a1fa0', 0.6) }, rest: { brow: 0.7, lid: 0.42, smile: 0.45 },
  });
  rig.height = 1.55;
}

/** Pelajes de Krampus: el de siempre y los de cada noche de jefe. */
const COATS = [
  { fur: FUR, light: FUR_LIGHT, cloth: CLOTH, trim: LIME, horn: ['#e6d3a0', '#a98f5a'], eye: '#e0202e' },
  { fur: '#7a3b22', light: '#c98a5a', cloth: '#3f6b2f', trim: '#ffd23f', horn: ['#f0e0b8', '#b08a50'], eye: '#d9480f' },
  { fur: '#5b86b8', light: '#cfe6ff', cloth: '#2b3f8a', trim: '#dff6ff', horn: ['#c8f4ff', '#6fc6ee'], eye: '#2f7fff' },
  { fur: '#2a1a22', light: '#8a2a2a', cloth: '#5a0f1c', trim: '#ff8a1f', horn: ['#ffb347', '#e0401a'], eye: '#ff2a00' },
];

/** Krampus: cuernos enormes, lengua fuera y un cesto de regalos robados. */
export function krampus(rig: Rig, variant: number): void {
  const { body, head, jaw } = rig;
  const { fur, light, cloth, trim, horn, eye } = COATS[variant];
  base(body, 0.39);
  body.tube(DARK, [[-0.13, 0.13, 0.02], [-0.14, 0.11, 0.14]], [0.075, 0.07]);
  body.ball(fur, 0.09, [0.135, 0.11, 0.09], [1, 0.62, 1.4]);
  for (const k of [-1, 0, 1]) body.spike(BONE, [0.135 + k * 0.04, 0.1, 0.19], [0.135 + k * 0.05, 0.08, 0.265], 0.021, 5);
  body.lathe(cloth, [[0.24, 0.14], [0.315, 0.23], [0.335, 0.4], [0.31, 0.6], [0.235, 0.78], [0.12, 0.89]]);
  // Abrigo abierto: asoma la barriga peluda.
  body.lathe(light, [[0.342, 0.26], [0.352, 0.42], [0.328, 0.6], [0.256, 0.77]], { arc: [-0.55, 0.55] });
  for (const s of SIDES) {
    body.tube(trim, [[s * 0.182, 0.24, 0.3], [s * 0.19, 0.42, 0.312], [s * 0.176, 0.6, 0.288], [s * 0.125, 0.77, 0.22]], [0.034, 0.032, 0.03, 0.028], { sides: 8 });
    for (let i = 0; i < 4; i++) body.spike(light, [s * 0.05, 0.7 - i * 0.1, 0.29 + Math.min(i, 2) * 0.03], [s * 0.075, 0.6 - i * 0.1, 0.35 + Math.min(i, 2) * 0.025], 0.05, 5);
  }
  body.ring(trim, 0.3, 0.048, [0, 0.2, 0], { fluff: true });
  body.ring(trim, 0.17, 0.06, [0, 0.82, 0.0], { fluff: true });
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    body.ring(METAL, 0.036, 0.012, [Math.sin(a) * 0.345, 0.42, Math.cos(a) * 0.345], { turn: [i % 2 ? Math.PI / 2 : 0.2, a, 0] });
  }
  body.ball(GOLD, 0.055, [0, 0.4, 0.385]).ball(DARK, 0.014, [0, 0.378, 0.434]);
  // Cesto con los regalos que ha robado.
  body.lathe(WOOD, [[0.13, 0.4], [0.185, 0.62], [0.2, 0.8]], { at: [0, 0, -0.33], sharp: true, sides: 14 });
  body.ring('#a9793f', 0.2, 0.022, [0, 0.8, -0.33]);
  body.box('#ff4d5e', [0.15, 0.14, 0.15], [-0.07, 0.86, -0.32], { turn: [0.2, 0.5, 0.1] });
  body.box('#4bb8ff', [0.13, 0.13, 0.13], [0.09, 0.86, -0.35], { turn: [0.1, 0.2, -0.3] });

  rig.shoulders = [[-0.25, 0.74, 0], [0.25, 0.74, 0]];
  for (const [i, s] of SIDES.entries()) {
    rig.arms[i].tube(cloth, [[s * 0.25, 0.74, 0], [s * 0.335, 0.63, 0.02], [s * 0.35, 0.53, 0.08]], [0.085, 0.08, 0.075]);
    rig.arms[i].ring(trim, 0.062, 0.03, [s * 0.352, 0.51, 0.09], { fluff: true });
    claw(rig.arms[i], s, [s * 0.35, 0.51, 0.09], [s * 0.36, 0.41, 0.15], fur, 0.052);
  }

  rig.neck = [0, 0.85, 0.02];
  head.puff(fur, 0.215, [0, 1.05, 0.02], [1.06, 0.97, 0.98], 8);
  head.ball(light, 0.125, [0, 0.965, 0.175], [1.28, 0.78, 0.9]);
  head.ball(DARK, 0.046, [0, 1.02, 0.283], [1.35, 0.85, 0.8]);
  for (const s of SIDES) {
    head.tube(fur, [[s * 0.19, 1.07, 0], [s * 0.3, 1.1, -0.02], [s * 0.4, 1.06, -0.05]], [0.045, 0.06, 0.006], { flat: 0.5 });
    head.tube((along) => horn[Math.floor(along * 16) % 2], [[s * 0.12, 1.19, 0], [s * 0.25, 1.29, -0.05], [s * 0.33, 1.44, -0.08], [s * 0.27, 1.6, -0.05], [s * 0.18, 1.67, 0]],
      [0.074, 0.066, 0.052, 0.032, 0.006], { sides: 10, steps: 32 });
    head.tube(fur, [[s * 0.12, 0.92, 0.17], [s * 0.15, 0.82, 0.19], [s * 0.12, 0.72, 0.21]], [0.06, 0.045, 0.005]);
    head.spike(BONE, [s * 0.075, 0.955, 0.262], [s * 0.08, 0.875, 0.282], 0.022);
  }
  // La lengua y la perilla cuelgan de la mandíbula, que se abre al rugir.
  rig.hinge = [0, 0.94, 0.1];
  rig.bite = 0.75;
  jaw.ball(light, 0.112, [0, 0.9, 0.165], [1.2, 0.5, 0.92]);
  jaw.ball(MOUTH, 0.1, [0, 0.92, 0.168], [1.18, 0.42, 0.9]);
  jaw.tube(fur, [[0, 0.87, 0.17], [0, 0.75, 0.21], [0.01, 0.62, 0.21]], [0.07, 0.05, 0.005]);
  jaw.tube(TONGUE, [[0.0, 0.94, 0.16], [0.02, 0.925, 0.28], [0.04, 0.8, 0.325], [0.05, 0.67, 0.305]], [0.045, 0.05, 0.045, 0.02], { sides: 9 });
  for (const s of SIDES) jaw.spike(BONE, [s * 0.098, 0.915, 0.235], [s * 0.105, 0.985, 0.25], 0.02);
  crown(head, 1.21, 0.105, 0.1, [shiny('#ff3b5c', 1), GLOW], -0.02);
  rig.look({
    at: [0, 1.085, 0.178], gap: 0.09, size: 0.062, white: YELLOW, iris: eye, pupil: 'cat', lid: fur, brow: '#1c1118', bushy: 0.031,
    rest: { brow: 1, lid: 0.2 },
  });
  rig.height = 1.72;
}
