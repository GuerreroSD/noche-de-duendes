import { type Figure, type Paint, shiny, type Vec } from './figure';
import { crown, GOLD, stand } from './heroes';
import { DARK, MOUTH, Rig, TONGUE } from './rig';
import { claw, rags } from './villains';

const LIME = '#b6e03a';
const GOO = shiny('#9cf02c', 1);
const BONE = shiny('#f3ead0', 0.4);
const IRON = shiny('#474a63', 0.7);
const IRON_LIGHT = shiny('#6a6e8c', 0.7);
const METAL = shiny('#9fa9ba', 0.9);
const YELLOW = shiny('#ffe04a', 0.8);
const TEAR = shiny('#7fd8ff', 1);
const WOOD = '#6e4a2c';
const STRAW = '#e6b84e';
const BRAIN = shiny('#ff8fb0', 0.4);
const ORANGE = '#f5811f';
const SIDES = [-1, 1];

const base = (f: Figure, r: number) => stand(f, r, '#22302b', shiny('#2f4a3a', 0.6), shiny('#a4d62f', 0.6));

/** Costurón: una línea con puntadas. */
function stitches(f: Figure, from: Vec, to: Vec, count: number, size = 0.018): void {
  f.tube(DARK, [from, to], [0.005, 0.005], { sides: 4, steps: 1 });
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const [x, y] = [(-(to[1] - from[1]) / length) * size, ((to[0] - from[0]) / length) * size];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const at = from.map((value, k) => value + (to[k] - value) * t);
    f.tube(DARK, [[at[0] - x, at[1] - y, at[2]], [at[0] + x, at[1] + y, at[2]]], [0.005, 0.005], { sides: 4, steps: 1 });
  }
}

/** Zombi: con los sesos al aire, con bombín o con coletas. Todos caminan con los brazos por delante. */
export function zombie(rig: Rig, variant: number): void {
  const { body, head } = rig;
  const skin = ['#9ccb7c', '#8dbfa6', '#b6cc74'][variant];
  const dark = ['#6f9e55', '#5f927c', '#87a04c'][variant];
  const cloth = ['#4f6396', '#7a4a3c', '#b0407e'][variant];
  const trousers = ['#5b4636', '#3c3a52', '#5a2a5c'][variant];
  base(body, 0.31);
  for (const s of SIDES) {
    body.ball(s < 0 ? '#3a2c26' : skin, 0.066, [s * 0.09, 0.104, 0.05], [0.95, 0.62, 1.5]);
    body.tube(trousers, [[s * 0.085, 0.15, 0], [s * 0.07, 0.28, 0]], [0.054, 0.058]);
    if (s > 0) for (const k of [-1, 0, 1]) body.ball(skin, 0.023, [s * 0.09 + k * 0.033, 0.09, 0.145]);
  }
  body.lathe(cloth, [[0.14, 0.23], [0.172, 0.28], [0.16, 0.37], [0.11, 0.45], [0.06, 0.5]]);
  rags(body, cloth, 0.25, 0.16, 0.08);
  if (variant === 0) {
    // Corbata deshilachada y costillas a la vista.
    body.tube('#c83a3a', [[0, 0.45, 0.115], [0.01, 0.37, 0.17], [-0.015, 0.27, 0.185]], [0.018, 0.028, 0.03], { flat: 0.5 });
    for (const y of [0.3, 0.335, 0.37]) body.tube(BONE, [[0.055, y, 0.163], [0.1, y + 0.008, 0.138], [0.135, y, 0.095]], [0.009, 0.012, 0.009], { sides: 6 });
  } else if (variant === 1) {
    body.lathe('#e6dcc0', [[0.178, 0.27], [0.168, 0.37], [0.12, 0.45]], { arc: [-0.45, 0.45] });
    for (const y of [0.3, 0.36]) body.ball(GOLD, 0.015, [0, y, 0.178 - (y - 0.3) * 0.12]);
    for (const s of SIDES) body.ball('#2f6b4a', 0.036, [s * 0.04, 0.44, 0.128], [1.2, 0.8, 0.6], [0, 0, s * 0.35]);
  } else {
    for (const [a, y] of [[-0.5, 0.33], [0.3, 0.29], [0.65, 0.38], [-0.1, 0.38]]) {
      const r = 0.178 - Math.max(0, y - 0.3) * 0.35;
      body.ball('#ffd0e8', 0.022, [Math.sin(a) * r, y, Math.cos(a) * r], [1, 1, 0.5]);
    }
    body.ring('#ffd0e8', 0.09, 0.03, [0, 0.465, 0], { fluff: true });
  }

  rig.shoulders = [[-0.115, 0.42, 0.01], [0.115, 0.42, 0.01]];
  SIDES.forEach((s, i) => {
    const wrist: Vec = [s * 0.165, i === variant % 2 ? 0.455 : 0.375, 0.25];
    rig.arms[i].tube(cloth, [[s * 0.115, 0.42, 0.01], [s * 0.15, (0.42 + wrist[1]) / 2, 0.12]], [0.047, 0.054]);
    claw(rig.arms[i], s * 0.3, [s * 0.145, (0.42 + wrist[1]) / 2, 0.1], wrist, skin, 0.034);
  });

  rig.neck = [0, 0.48, 0.02];
  head.ball(skin, 0.212, [0, 0.67, 0.02], [1.04, 1.0, 0.98]);
  head.ball(skin, 0.13, [0, 0.555, 0.07], [1.15, 0.72, 1.05]);
  for (const s of SIDES) {
    head.ball(skin, 0.05, [s * 0.222, 0.655, 0.01], [0.6, 1.1, 0.9]);
    head.ball(dark, 0.026, [s * 0.238, 0.655, 0.025], [0.5, 1.1, 0.8]);
    // Ojeras.
    head.ball(dark, 0.074, [s * 0.088, 0.678, 0.172], [1, 1.05, 0.6], [0, s * 0.3, 0]);
  }
  head.ball(dark, 0.026, [0, 0.625, 0.234], [1.1, 0.8, 0.8]);
  for (const [x, up] of [[-0.05, 1], [0.035, 1], [0.062, 0.7]]) head.box(BONE, [0.024, 0.032 * up, 0.014], [x, 0.578 - 0.016 * up, 0.222], { round: 0.004 });
  if (variant === 0) {
    head.ring(dark, 0.128, 0.02, [0.03, 0.835, 0.02], { turn: [0.08, 0, -0.16] });
    head.puff(BRAIN, 0.122, [0.03, 0.855, 0.02], [1, 0.72, 1], 7);
    head.tube(shiny('#e0608a', 0.4), [[0.03, 0.935, -0.09], [0.022, 0.958, 0.01], [0.03, 0.915, 0.115]], [0.009, 0.011, 0.009], { sides: 5 });
    for (const [x, y, z] of [[-0.17, 0.8, 0.06], [-0.19, 0.77, -0.02], [-0.15, 0.83, -0.05]]) head.spike('#4a3a2a', [x, y, z], [x * 1.45, y + 0.075, z], 0.028, 5);
    stitches(head, [-0.15, 0.6, 0.18], [-0.075, 0.585, 0.218], 3);
  } else if (variant === 1) {
    const turn: Vec = [-0.1, 0, 0.16];
    head.lathe('#372c4c', [[0.265, 0.79], [0.272, 0.805], [0.2, 0.812], [0.192, 0.86], [0.165, 0.95], [0.09, 0.995], [0, 1.0]], { at: [0.105, 0.025, 0.1], turn });
    head.ring('#c83a3a', 0.197, 0.018, [-0.028, 0.852, 0.018], { turn });
    for (const s of SIDES) head.tube('#5a3c28', [[0, 0.602, 0.235], [s * 0.05, 0.6, 0.232], [s * 0.1, 0.625, 0.205]], [0.012, 0.02, 0.004]);
    stitches(head, [0.1, 0.77, 0.175], [0.165, 0.715, 0.145], 3);
  } else {
    const hair = '#6b3f9e';
    head.ball(hair, 0.22, [0, 0.72, -0.025], [1.05, 0.95, 0.95]);
    for (const s of SIDES) {
      head.tube(hair, [[0, 0.87, 0.12], [s * 0.09, 0.85, 0.14], [s * 0.18, 0.76, 0.1]], [0.035, 0.045, 0.02]);
      head.ball('#ff6fb5', 0.036, [s * 0.225, 0.79, -0.02], [0.8, 1, 1]);
      head.tube(hair, [[s * 0.23, 0.79, -0.02], [s * 0.33, 0.83, -0.02], [s * 0.385, 0.72, 0], [s * 0.35, 0.6, 0.02]], [0.045, 0.062, 0.055, 0.006]);
    }
    head.tube(BONE, [[-0.1, 0.925, 0.05], [0.1, 0.94, 0.05]], [0.02, 0.02], { sides: 7, steps: 1 });
    for (const s of SIDES) for (const k of SIDES) head.ball(BONE, 0.027, [s * 0.112, 0.932 + s * 0.008 + k * 0.02, 0.05]);
    stitches(head, [0.085, 0.585, 0.215], [0.155, 0.61, 0.175], 3);
  }
  rig.look({
    at: [0, 0.69, 0.178], gap: 0.088, size: 0.06, white: shiny('#fbf6c8', 0.7), iris: ['#d23a2a', '#c86a1a', '#a02fc0'][variant], lid: dark, brow: '#33422a', bushy: 0.015,
    mouth: { at: [0, 0.548, 0.212], width: 0.15 }, rest: { brow: -0.35, smile: -0.35, lid: 0.3, pupil: 0.8 },
  });
  rig.height = [0.99, 1.02, 0.98][variant];
}

/** Araña saltarina: ocho patas a rayas, seis ojos y colmillos. */
export function spider(rig: Rig): void {
  const { body, head, jaw } = rig;
  const fur = '#5a3f86';
  const light = '#8a6cbc';
  base(body, 0.36);
  const striped: Paint = (along) => (Math.floor(along * 9) % 2 ? LIME : '#3d2a60');
  const feet = [[0.2, 0.285], [0.335, 0.12], [0.335, -0.1], [0.215, -0.28]];
  for (const s of SIDES) {
    feet.forEach(([x, z], i) => {
      const knee: Vec = [s * (x * 0.98 + 0.07), 0.74 - Math.abs(i - 1.5) * 0.045, z * 1.15];
      body.tube(striped, [[s * 0.09, 0.5, 0.08 - i * 0.055], [s * x * 0.72, 0.66, z * 0.72], knee, [s * (x + 0.045), 0.38, z * 1.08], [s * x, 0.075, z]],
        [0.04, 0.036, 0.036, 0.027, 0.012], { sides: 8, steps: 26 });
    });
  }
  body.puff(fur, 0.225, [0, 0.665, -0.17], [1.02, 0.95, 1.08], 8);
  body.ball(fur, 0.14, [0, 0.52, 0.04], [1.05, 0.85, 1.1]);
  // Calavera en el lomo.
  body.ball(GOO, 0.088, [0, 0.838, -0.215], [1, 0.42, 1.05], [-0.25, 0, 0]);
  body.ball(GOO, 0.05, [0, 0.852, -0.13], [1, 0.42, 0.9], [0.2, 0, 0]);
  for (const s of SIDES) body.ball(DARK, 0.026, [s * 0.036, 0.873, -0.2], [1, 0.5, 1.2]);
  for (const s of SIDES) body.ball(GOO, 0.034, [s * 0.165, 0.755, -0.2], [0.6, 1, 1]);

  rig.neck = [0, 0.55, 0.1];
  head.puff(fur, 0.186, [0, 0.655, 0.155], [1.1, 0.95, 0.92], 7);
  head.ball(light, 0.1, [0, 0.592, 0.268], [1.25, 0.72, 0.8]);
  for (const s of SIDES) {
    head.ball(shiny('#ff3b4e', 1), 0.03, [s * 0.052, 0.79, 0.262]);
    head.ball(shiny('#ff3b4e', 1), 0.022, [s * 0.122, 0.783, 0.235]);
    head.tube(fur, [[s * 0.06, 0.82, 0.13], [s * 0.1, 0.92, 0.12], [s * 0.17, 0.95, 0.15]], [0.026, 0.017, 0.012], { sides: 7 });
    head.ball(LIME, 0.026, [s * 0.178, 0.95, 0.155]);
    head.spike(BONE, [s * 0.05, 0.578, 0.318], [s * 0.042, 0.478, 0.345], 0.026, 7);
  }
  for (const x of [-0.05, 0, 0.05]) head.spike(light, [x, 0.82, 0.12], [x * 1.9, 0.92 - Math.abs(x) * 0.5, 0.1], 0.03, 5);
  rig.hinge = [0, 0.575, 0.19];
  rig.bite = 0.75;
  jaw.ball(light, 0.076, [0, 0.54, 0.262], [1.15, 0.5, 0.9]);
  jaw.ball(MOUTH, 0.066, [0, 0.555, 0.265], [1.12, 0.42, 0.9]);
  jaw.ball(TONGUE, 0.038, [0, 0.568, 0.28], [1, 0.42, 1.1]);
  rig.look({
    at: [0, 0.688, 0.272], gap: 0.084, size: 0.066, white: YELLOW, iris: '#d9480f', pupil: 'cat', lid: fur, brow: '#22163c', bushy: 0.021,
    rest: { brow: 0.85, lid: 0.18, smile: 0.4 },
  });
  rig.height = 1.0;
}

/** Espantapájaros: cosido de remiendos, con horca y un cuervo que ya no le tiene miedo. */
export function scarecrow(rig: Rig): void {
  const { body, head } = rig;
  const sack = '#d8b272';
  const coat = '#4d6a3c';
  const hat = '#5b3a6e';
  base(body, 0.32);
  body.tube(WOOD, [[0, 0.06, 0], [0, 0.32, 0]], [0.036, 0.036], { sides: 8, steps: 1 });
  body.lathe(coat, [[0.185, 0.23], [0.2, 0.28], [0.16, 0.42], [0.128, 0.56], [0.075, 0.67]]);
  rags(body, coat, 0.27, 0.185, 0.1, 11);
  const straw = (f: Figure, at: Vec, way: Vec, count: number, spread: number, size: number) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const [u, v] = [Math.cos(a) * spread, Math.sin(a) * spread];
      // Se abre alrededor de la dirección principal.
      const tip: Vec = Math.abs(way[1]) > Math.abs(way[0])
        ? [at[0] + u, at[1] + way[1] * (1 - (i % 3) * 0.14), at[2] + v]
        : [at[0] + way[0] * (1 - (i % 3) * 0.14), at[1] + u, at[2] + v];
      f.spike(i % 2 ? STRAW : '#c9922f', at, tip, size, 5);
    }
  };
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    body.spike(i % 2 ? STRAW : '#c9922f', [Math.sin(a) * 0.12, 0.25, Math.cos(a) * 0.12], [Math.sin(a) * 0.2, 0.1 + (i % 3) * 0.02, Math.cos(a) * 0.2], 0.03, 5);
  }
  body.ring('#b08a4a', 0.165, 0.016, [0, 0.4, 0]);
  body.box(ORANGE, [0.085, 0.085, 0.016], [-0.075, 0.315, 0.175], { turn: [-0.2, -0.35, 0.2], round: 0.004 });
  body.box(LIME, [0.07, 0.07, 0.016], [0.07, 0.5, 0.128], { turn: [-0.25, 0.4, -0.25], round: 0.004 });
  body.ring('#b03050', 0.1, 0.036, [0, 0.645, 0.005]);
  body.tube('#b03050', [[0.03, 0.62, 0.115], [0.06, 0.54, 0.16], [0.055, 0.46, 0.17]], [0.03, 0.036, 0.034], { flat: 0.5 });

  rig.shoulders = [[-0.125, 0.59, 0.01], [0.125, 0.59, 0.01]];
  SIDES.forEach((s, i) => {
    const wrist: Vec = i ? [0.275, 0.52, 0.11] : [-0.3, 0.6, 0.05];
    rig.arms[i].tube(coat, [[s * 0.125, 0.59, 0.01], [s * 0.21, i ? 0.55 : 0.6, 0.04], wrist], [0.05, 0.053, 0.062]);
    straw(rig.arms[i], wrist, [s * 0.11, 0, 0], 9, 0.05, 0.022);
  });
  // El cuervo va posado en el brazo libre.
  const crow = rig.arms[0];
  crow.ball('#2b2740', 0.058, [-0.235, 0.71, 0.05], [0.9, 1.05, 1.2]);
  crow.ball('#2b2740', 0.044, [-0.235, 0.775, 0.09]);
  crow.spike(shiny('#ffa52e', 0.5), [-0.235, 0.77, 0.12], [-0.235, 0.755, 0.19], 0.018, 5);
  crow.tube('#2b2740', [[-0.235, 0.7, 0.0], [-0.235, 0.67, -0.08]], [0.034, 0.012], { flat: 0.8 });
  for (const s of SIDES) {
    crow.ball(YELLOW, 0.013, [-0.235 + s * 0.026, 0.788, 0.12]);
    crow.tube(shiny('#ffa52e', 0.5), [[-0.235 + s * 0.02, 0.67, 0.05], [-0.235 + s * 0.02, 0.645, 0.06]], [0.007, 0.007], { sides: 4, steps: 1 });
  }
  rig.grip = [0.315, 0.51, 0.13];
  const fork = rig.held;
  fork.tube(WOOD, [[0.33, 0.07, 0.15], [0.335, 1.0, 0.15]], [0.019, 0.021], { sides: 7, steps: 1 });
  fork.tube(METAL, [[0.255, 1.17, 0.15], [0.255, 1.06, 0.15], [0.335, 1.0, 0.15], [0.415, 1.06, 0.15], [0.415, 1.17, 0.15]], [0.013, 0.015, 0.017, 0.015, 0.013], { sides: 7 });
  for (const x of [0.255, 0.335, 0.415]) fork.spike(METAL, [x, x === 0.335 ? 1.0 : 1.15, 0.15], [x, 1.27, 0.15], 0.015, 6);

  rig.neck = [0, 0.66, 0.01];
  head.ball(sack, 0.19, [0, 0.83, 0.02], [1.06, 1.0, 0.98]);
  head.lathe(sack, [[0.13, 0.655], [0.095, 0.68], [0.14, 0.74]], { at: [0, 0, 0.01] });
  straw(head, [0, 0.69, 0.01], [0, -0.07, 0], 12, 0.15, 0.026);
  for (const s of SIDES) {
    for (const [y, z, long] of [[0.9, 0.04, 0.1], [0.87, -0.02, 0.12], [0.84, 0.05, 0.075]]) {
      head.spike(STRAW, [s * 0.165, y, z], [s * (0.18 + long), y - 0.07, z + 0.01], 0.024, 5);
    }
  }
  head.spike(ORANGE, [0, 0.825, 0.19], [0.01, 0.8, 0.34], 0.036, 7);
  stitches(head, [-0.17, 0.79, 0.125], [-0.115, 0.725, 0.165], 3);
  head.box('#9a6cc0', [0.075, 0.07, 0.014], [0.135, 0.755, 0.152], { turn: [0.15, 0.72, 0.2], round: 0.004 });
  // Sombrero de ala ancha, abollado.
  const turn: Vec = [-0.08, 0, -0.06];
  head.lathe(hat, [[0.325, 0.955], [0.32, 0.972], [0.2, 1.0], [0.165, 1.03]], { turn });
  head.lathe('#33204a', [[0.12, 0.965], [0.32, 0.948]], { turn, sharp: true });
  head.tube(hat, [[0.055, 0.94, -0.07], [0.06, 1.1, -0.1], [0.0, 1.24, -0.13], [0.06, 1.34, -0.13], [0.15, 1.35, -0.1]], [0.176, 0.125, 0.075, 0.045, 0.008]);
  head.ring(LIME, 0.166, 0.021, [0.057, 1.025, -0.08], { turn: [-0.14, 0, -0.04] });
  head.box(ORANGE, [0.07, 0.07, 0.014], [0.0, 1.1, 0.012], { turn: [-0.45, -0.1, 0.25], round: 0.004 });
  rig.look({
    at: [0, 0.865, 0.158], gap: 0.082, size: 0.058, white: YELLOW, iris: '#d9480f', pupil: 'cat', lid: '#b98f52', brow: '#5a3a1c', bushy: 0.02,
    mouth: { at: [0, 0.728, 0.19], width: 0.17 }, rest: { brow: 0.8, lid: 0.2, smile: 0.9 },
  });
  rig.height = 1.36;
}

/** Caldero tragón: la tapa es la mandíbula y la sopa, los que se acercan. */
export function cauldron(rig: Rig): void {
  const { body, head } = rig;
  base(body, 0.37);
  // Fuego debajo.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 0.21 + (i % 2) * 0.045;
    body.spike(shiny(i % 2 ? '#ff7a1f' : '#ffc93a', 1), [Math.sin(a) * r, 0.055, Math.cos(a) * r], [Math.sin(a) * r * 1.08, 0.19 + (i % 3) * 0.025, Math.cos(a) * r * 1.08], 0.042, 5);
  }
  for (const a of [0.7, -0.7, Math.PI]) body.tube(IRON, [[Math.sin(a) * 0.22, 0.2, Math.cos(a) * 0.22], [Math.sin(a) * 0.29, 0.09, Math.cos(a) * 0.29]], [0.05, 0.042]);
  body.lathe(IRON, [[0.02, 0.13], [0.2, 0.15], [0.315, 0.235], [0.335, 0.33], [0.3, 0.42], [0.275, 0.455]]);
  body.ring(IRON_LIGHT, 0.285, 0.034, [0, 0.462, 0]);
  body.lathe(GOO, [[0.268, 0.44], [0.2, 0.448], [0, 0.45]], { sharp: true });
  for (const s of SIDES) {
    body.ring(IRON_LIGHT, 0.055, 0.015, [s * 0.36, 0.34, 0], { turn: [Math.PI / 2, 0, 0] });
    body.ball(IRON_LIGHT, 0.034, [s * 0.335, 0.385, 0]);
  }
  // Chorretones de sopa.
  for (const [a, long] of [[-0.75, 0.16], [-0.35, 0.09], [0.55, 0.12], [1.15, 0.18], [2.3, 0.13], [-2.1, 0.17], [-1.5, 0.08]]) {
    const at = (r: number, y: number): Vec => [Math.sin(a) * r, y, Math.cos(a) * r];
    body.tube(GOO, [at(0.27, 0.485), at(0.325, 0.47), at(0.337, 0.41), at(0.35, 0.44 - long)], [0.028, 0.036, 0.024, 0.032]);
  }
  for (const [x, z, r] of [[-0.13, -0.05, 0.045], [0.12, -0.12, 0.055], [0.15, 0.08, 0.032], [-0.05, -0.17, 0.035]]) body.ball(GOO, r, [x, 0.46, z]);
  const teeth = (f: Figure, y: number, tall: number, r: number) => {
    for (let i = 0; i < 13; i++) {
      const a = (i - 6) * 0.3;
      f.spike(BONE, [Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(a) * r, y + tall * (i % 2 ? 0.75 : 1), Math.cos(a) * r], 0.036, 6);
    }
  };
  teeth(body, 0.47, 0.095, 0.272);
  body.tube(TONGUE, [[0.02, 0.45, -0.1], [0.02, 0.5, 0.1], [0.04, 0.5, 0.28], [0.07, 0.4, 0.365], [0.09, 0.26, 0.372], [0.12, 0.2, 0.42]], [0.07, 0.075, 0.068, 0.064, 0.054, 0.028], { sides: 12, steps: 26 });

  // La tapa es la cabeza: gira en la bisagra de atrás.
  rig.neck = [0, 0.47, -0.27];
  head.lathe(IRON, [[0.318, 0.505], [0.325, 0.53], [0.29, 0.575], [0.2, 0.635], [0.09, 0.665], [0, 0.668]]);
  head.lathe(MOUTH, [[0, 0.512], [0.316, 0.505]], { sharp: true });
  head.ring(IRON_LIGHT, 0.318, 0.022, [0, 0.52, 0]);
  teeth(head, 0.51, -0.09, 0.288);
  head.tube(IRON_LIGHT, [[-0.07, 0.655, -0.06], [-0.06, 0.74, -0.06], [0.06, 0.74, -0.06], [0.07, 0.655, -0.06]], [0.02, 0.022, 0.022, 0.02], { sides: 8 });
  // Un huesecillo asoma entre la sopa.
  head.tube(BONE, [[0.2, 0.61, -0.12], [0.29, 0.72, -0.15]], [0.02, 0.018], { sides: 7, steps: 1 });
  for (const k of SIDES) head.ball(BONE, 0.026, [0.295 + k * 0.02, 0.735 - k * 0.014, -0.15]);
  for (const s of SIDES) head.ball(IRON, 0.1, [s * 0.135, 0.605, 0.155], [1, 0.95, 1]);
  for (const [a, long] of [[-1.25, 0.09], [1.0, 0.07]]) {
    const at = (r: number, y: number): Vec => [Math.sin(a) * r, y, Math.cos(a) * r];
    head.tube(GOO, [at(0.18, 0.65), at(0.3, 0.58), at(0.335, 0.53), at(0.342, 0.53 - long)], [0.034, 0.036, 0.024, 0.026]);
  }
  rig.bite = 0.42;
  rig.turn = { side: 0.12, up: 0.3, down: 0, rest: 0.36 };
  rig.look({
    at: [0, 0.655, 0.19], gap: 0.135, size: 0.08, white: YELLOW, iris: '#e0202e', pupil: 'cat', lid: IRON, brow: '#22233a', bushy: 0.026,
    rest: { brow: 0.8, lid: 0.12 },
  });
  rig.height = 0.98;
}

/** La Llorona: velo, rosas marchitas, un farolillo y lágrimas que no se acaban. */
export function weeper(rig: Rig): void {
  const { body, head } = rig;
  const skin = '#cfe3ee';
  const hair = '#2c2444';
  const gown = '#dfe8f7';
  const veil = '#8fa3d4';
  base(body, 0.37);
  body.lathe(gown, [[0.27, 0.1], [0.305, 0.17], [0.235, 0.34], [0.15, 0.54], [0.098, 0.68], [0.132, 0.82], [0.1, 0.92], [0.05, 0.97]]);
  rags(body, gown, 0.17, 0.29, 0.1, 15);
  rags(body, veil, 0.27, 0.262, 0.1, 13);
  body.ring(veil, 0.106, 0.02, [0, 0.68, 0]);
  body.tube(veil, [[0.02, 0.67, 0.11], [0.05, 0.55, 0.165], [0.04, 0.42, 0.215]], [0.022, 0.03, 0.022], { flat: 0.5 });
  body.ball(shiny('#5a6fe0', 1), 0.03, [0, 0.8, 0.14]);
  for (const s of SIDES) body.puff(gown, 0.068, [s * 0.145, 0.865, 0], [1, 0.85, 1], 5);
  body.ring(gown, 0.095, 0.03, [0, 0.91, 0], { fluff: true });
  // Charco de lágrimas.
  for (const [x, z, r] of [[0.15, 0.3, 0.05], [-0.2, 0.27, 0.036], [0.03, 0.335, 0.03]]) body.ball(TEAR, r, [x, 0.072, z], [1.3, 0.25, 1]);

  rig.shoulders = [[-0.13, 0.86, 0.01], [0.13, 0.86, 0.01]];
  for (const [i, s] of SIDES.entries()) {
    rig.arms[i].tube(gown, [[s * 0.13, 0.86, 0.01], [s * 0.21, 0.78, 0.05], [s * 0.255, 0.74, 0.1]], [0.044, 0.045, 0.066]);
    for (const k of [-1, 0, 1]) rig.arms[i].spike(gown, [s * 0.245 + k * 0.025, 0.73, 0.09], [s * 0.245 + k * 0.035, 0.6 + Math.abs(k) * 0.03, 0.08], 0.03, 5);
    claw(rig.arms[i], s, [s * 0.24, 0.75, 0.09], [s * 0.285, 0.73, 0.17], skin, 0.026);
  }
  rig.grip = [0.29, 0.71, 0.19];
  const lantern = rig.held;
  lantern.ring(METAL, 0.036, 0.008, [0.295, 0.69, 0.2], { turn: [Math.PI / 2, 0, 0] });
  lantern.lathe(IRON, [[0.07, 0.6], [0.05, 0.63], [0.012, 0.66]], { at: [0.295, 0, 0.2], sides: 10 });
  lantern.ball(GOO, 0.052, [0.295, 0.54, 0.2], [0.95, 1.2, 0.95]);
  lantern.lathe(IRON, [[0.05, 0.465], [0.068, 0.475], [0.064, 0.492]], { at: [0.295, 0, 0.2], sides: 10 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const [x, z] = [0.295 + Math.sin(a) * 0.058, 0.2 + Math.cos(a) * 0.058];
    lantern.tube(IRON, [[x, 0.48, z], [x, 0.605, z]], [0.007, 0.007], { sides: 4, steps: 1 });
  }

  rig.neck = [0, 0.93, 0];
  head.ball(skin, 0.186, [0, 1.11, 0], [1, 1.02, 1]);
  head.ball(hair, 0.2, [0, 1.14, -0.045], [1.05, 1, 0.95]);
  head.tube(hair, [[0, 1.16, -0.1], [0.02, 0.96, -0.19], [-0.02, 0.74, -0.22], [0.02, 0.52, -0.25]], [0.17, 0.18, 0.15, 0.03], { sides: 12 });
  // Velo por la espalda.
  const drape: [number, number][] = [[0.34, 0.3], [0.31, 0.6], [0.27, 0.9], [0.236, 1.15], [0.15, 1.31], [0.02, 1.36]];
  head.lathe(veil, drape, { arc: [1.75, Math.PI * 2 - 1.75], at: [0, 0, -0.05], scale: [1, 1, 0.95] });
  head.lathe('#6d80b8', drape.map(([r, y]) => [Math.max(0, r - 0.008), y] as [number, number]).reverse(), { arc: [1.75, Math.PI * 2 - 1.75], at: [0, 0, -0.05], scale: [1, 1, 0.95] });
  for (const s of SIDES) {
    head.tube(hair, [[s * 0.012, 1.29, 0.1], [s * 0.115, 1.245, 0.13], [s * 0.185, 1.1, 0.09], [s * 0.18, 0.92, 0.1], [s * 0.205, 0.74, 0.13]], [0.04, 0.05, 0.046, 0.04, 0.005]);
    head.ball('#8f8fc4', 0.068, [s * 0.078, 1.108, 0.142], [1, 1.12, 0.6], [0, s * 0.3, 0]);
    // Ríos de lágrimas.
    head.tube(TEAR, [[s * 0.088, 1.065, 0.185], [s * 0.1, 1.015, 0.172], [s * 0.098, 0.965, 0.148]], [0.013, 0.017, 0.023], { sides: 7 });
    head.ball(TEAR, 0.024, [s * 0.108, 0.915, 0.158], [0.85, 1.3, 0.85]);
  }
  head.ball('#e2f0f6', 0.025, [0, 1.075, 0.186], [0.9, 1, 1.2]);
  // Corona de rosas marchitas entre puntas de plata.
  head.ring(METAL, 0.16, 0.016, [0, 1.26, -0.02], { turn: [-0.12, 0, 0] });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const [x, z] = [Math.sin(a), Math.cos(a)];
    head.puff(['#a02f5c', '#7a2f8a', '#c0486e'][i % 3], 0.044, [x * 0.166, 1.272 + z * 0.02, z * 0.166 - 0.02], [1, 0.9, 1], 4);
    head.spike(METAL, [x * 0.15, 1.27 + z * 0.02, z * 0.15 - 0.02], [x * 0.2, 1.42 + 0.06 * Math.max(0, z), z * 0.19 - 0.03], 0.026, 5);
  }
  rig.look({
    at: [0, 1.115, 0.142], gap: 0.078, size: 0.054, iris: '#5a7fe0', lid: '#8f8fc4', brow: hair, bushy: 0.013,
    mouth: { at: [0, 0.998, 0.17], width: 0.1, color: shiny('#5a3a8a', 0.6) }, rest: { brow: -0.75, lid: 0.34, smile: -0.75 },
  });
  rig.height = 1.5;
}

/** Pelajes del Coco: el de siempre y los de cada noche de jefe. */
const COATS = [
  { fur: '#5b4a9c', light: '#9c8ad6', cloak: '#26304a', trim: LIME, horn: ['#f0e2b8', '#b89c62'], eye: '#e0202e' },
  { fur: '#c23f86', light: '#ff9cc8', cloak: '#5a2470', trim: '#ffd23f', horn: ['#fff3df', '#ff8a1f'], eye: '#8a2be2' },
  { fur: '#6f94a6', light: '#d5ebf0', cloak: '#2a4f5e', trim: '#dff6ff', horn: ['#e8f6fa', '#8fb8c8'], eye: '#1f8fb0' },
  { fur: '#3a1c26', light: '#a8402a', cloak: '#1f1018', trim: '#ff8a1f', horn: ['#ffb347', '#e0401a'], eye: '#ff2a00' },
];

/** El Coco: todo boca, orejas de murciélago y un saco lleno de caramelos ajenos. */
export function bogeyman(rig: Rig, variant: number): void {
  const { body, head, jaw } = rig;
  const { fur, light, cloak, trim, horn, eye } = COATS[variant];
  base(body, 0.39);
  for (const s of SIDES) {
    body.ball(fur, 0.1, [s * 0.145, 0.115, 0.07], [1.05, 0.62, 1.45]);
    for (const k of [-1, 0, 1]) body.spike(BONE, [s * 0.145 + k * 0.045, 0.1, 0.18], [s * 0.145 + k * 0.055, 0.075, 0.262], 0.023, 5);
  }
  body.puff(fur, 0.3, [0, 0.42, 0], [1.12, 1.02, 1], 9);
  body.puff(fur, 0.225, [0, 0.68, 0], [1.18, 0.85, 1], 8);
  body.ball(light, 0.235, [0, 0.41, 0.17], [1.02, 1.08, 0.8]);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    body.spike(fur, [Math.sin(a) * 0.27, 0.32, Math.cos(a) * 0.25], [Math.sin(a) * 0.35, 0.17, Math.cos(a) * 0.32], 0.066, 5);
  }
  // Capa raída con cadena.
  const drape: [number, number][] = [[0.38, 0.14], [0.385, 0.34], [0.35, 0.58], [0.285, 0.77], [0.2, 0.86]];
  const arc: [number, number] = [1.35, Math.PI * 2 - 1.35];
  body.lathe(cloak, drape, { arc, sides: 40 });
  body.lathe(cloak, drape.map(([r, y]) => [r - 0.01, y] as [number, number]).reverse(), { arc, sides: 40 });
  body.ring(trim, 0.22, 0.05, [0, 0.82, 0], { fluff: true });
  for (let i = 0; i < 7; i++) {
    const x = -0.15 + i * 0.05;
    body.ring(GOLD, 0.026, 0.009, [x, 0.73 - (1 - (x / 0.15) ** 2) * 0.05, 0.262 - x * x * 2], { turn: [i % 2 ? Math.PI / 2 : 0.4, 0, 0] });
  }
  body.ball(shiny(eye, 1), 0.036, [0, 0.655, 0.275]);
  // El saco, con lo que ha ido robando.
  body.puff('#8f6b3f', 0.2, [0, 0.55, -0.35], [1.12, 1.15, 0.8], 5);
  body.ring('#6e4a2c', 0.11, 0.024, [0, 0.77, -0.35]);
  const loot: [string, Vec, number][] = [['#ff4f9a', [-0.08, 0.83, -0.33], 0.062], ['#8df03a', [0.075, 0.82, -0.31], 0.056], ['#ffb02e', [0.0, 0.88, -0.38], 0.06], ['#4bb8ff', [0.09, 0.83, -0.41], 0.05]];
  for (const [color, at, r] of loot) body.ball(shiny(color, 0.8), r, at);

  rig.shoulders = [[-0.25, 0.73, 0], [0.25, 0.73, 0]];
  for (const [i, s] of SIDES.entries()) {
    rig.arms[i].puff(fur, 0.115, [s * 0.27, 0.71, 0], [1, 1, 0.95], 6);
    rig.arms[i].tube(fur, [[s * 0.26, 0.72, 0], [s * 0.36, 0.6, 0.03], [s * 0.365, 0.48, 0.09]], [0.09, 0.075, 0.078]);
    for (const k of [0, 1, 2]) rig.arms[i].spike(fur, [s * 0.375, 0.62 - k * 0.055, 0.01 + k * 0.015], [s * 0.465, 0.54 - k * 0.055, -0.03], 0.042, 5);
    claw(rig.arms[i], s, [s * 0.36, 0.5, 0.09], [s * 0.37, 0.4, 0.16], light, 0.058);
  }

  rig.neck = [0, 0.86, 0.02];
  head.puff(fur, 0.245, [0, 1.08, 0], [1.16, 0.95, 0.98], 9);
  head.ball(light, 0.13, [0, 0.995, 0.165], [1.5, 0.62, 0.82]);
  head.ball(DARK, 0.036, [0, 1.045, 0.262], [1.6, 0.8, 0.8]);
  for (const s of SIDES) {
    // Orejas de murciélago.
    head.tube(fur, [[s * 0.21, 1.11, -0.02], [s * 0.34, 1.22, -0.05], [s * 0.45, 1.37, -0.09]], [0.075, 0.09, 0.006], { flat: 0.45 });
    head.tube(light, [[s * 0.24, 1.135, 0.012], [s * 0.34, 1.225, -0.018], [s * 0.42, 1.325, -0.06]], [0.04, 0.054, 0.004], { flat: 0.35 });
    head.tube((along) => horn[Math.floor(along * 9) % 2], [[s * 0.1, 1.26, 0.02], [s * 0.16, 1.37, 0.03], [s * 0.145, 1.49, 0.09]], [0.055, 0.042, 0.005], { sides: 9, steps: 18 });
    for (const [y, out] of [[1.0, 0.1], [0.93, 0.09]]) head.spike(fur, [s * 0.24, y, 0.03], [s * (0.26 + out), y - 0.075, 0.02], 0.056, 5);
  }
  // Greña entre los cuernos.
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.05;
    head.spike(variant === 3 ? shiny(i % 2 ? '#ffc93a' : '#ff6a1f', 1) : i % 2 ? light : fur, [x, 1.27, -0.06], [x * 2, 1.45 - Math.abs(x) * 0.7, -0.14], 0.055, 5);
  }
  // Una hilera de dientes arriba y otra abajo.
  for (let i = 0; i < 8; i++) {
    const a = (i - 3.5) * 0.235;
    head.spike(BONE, [Math.sin(a) * 0.182, 0.965, 0.105 + Math.cos(a) * 0.145], [Math.sin(a) * 0.186, i % 7 === 1 || i % 7 === 6 ? 0.885 : 0.915, 0.112 + Math.cos(a) * 0.15], 0.024, 5);
  }
  rig.hinge = [0, 0.95, 0.06];
  rig.bite = 0.7;
  jaw.ball(light, 0.135, [0, 0.885, 0.135], [1.42, 0.5, 0.95]);
  jaw.ball(MOUTH, 0.125, [0, 0.912, 0.137], [1.4, 0.4, 0.93]);
  jaw.tube(TONGUE, [[0, 0.93, 0.12], [-0.03, 0.935, 0.24], [-0.06, 0.86, 0.305], [-0.065, 0.76, 0.3]], [0.05, 0.056, 0.05, 0.022], { sides: 9 });
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.26;
    if (i === 2) continue; // Por ese hueco sale la lengua.
    jaw.spike(BONE, [Math.sin(a) * 0.178, 0.905, 0.118 + Math.cos(a) * 0.13], [Math.sin(a) * 0.186, i % 5 === 0 ? 0.99 : 0.96, 0.126 + Math.cos(a) * 0.135], 0.025, 5);
  }
  for (const s of SIDES) jaw.spike(fur, [s * 0.05, 0.84, 0.18], [s * 0.07, 0.73, 0.22], 0.05, 5);
  crown(head, 1.285, 0.1, 0.1, [shiny('#ff3b5c', 1), GOO], -0.045);

  if (variant === 1) {
    // Robacaramelos: se le quedan pegados al pelo.
    for (const [x, y, z, color] of [[-0.26, 0.6, 0.17, '#4bb8ff'], [0.24, 0.5, 0.2, '#ffd23f'], [-0.2, 0.34, 0.27, '#8df03a'], [0.2, 0.3, 0.28, '#ff8a1f']] as const) {
      body.ball(shiny(color, 0.9), 0.042, [x, y, z]);
      for (const s of SIDES) body.spike(shiny('#fff3df', 0.8), [x + s * 0.085, y + s * 0.02, z], [x + s * 0.02, y, z], 0.034, 5);
    }
  } else if (variant === 2) {
    // De las Nieblas: arrastra jirones de bruma.
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      body.puff('#eaf6fa', 0.09 + (i % 3) * 0.018, [Math.sin(a) * 0.33, 0.1 + (i % 2) * 0.03, Math.cos(a) * 0.33], [1.3, 0.6, 1.1], 4);
    }
  } else if (variant === 3) {
    // En llamas.
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i - 4) * 0.3;
      const r = 0.3;
      body.spike(shiny(['#ffc93a', '#ff8a1f', '#ff4a1a'][i % 3], 1), [Math.sin(a) * r, 0.72, Math.cos(a) * r * 0.9], [Math.sin(a) * r * 1.35, 0.96 + (i % 2) * 0.08, Math.cos(a) * r * 1.2], 0.064, 5);
    }
  }
  rig.look({
    at: [0, 1.12, 0.198], gap: 0.1, size: 0.071, white: YELLOW, iris: eye, pupil: 'cat', lid: fur, brow: '#1b1428', bushy: 0.031,
    rest: { brow: 1, lid: 0.18 },
  });
  rig.height = 1.5;
}
