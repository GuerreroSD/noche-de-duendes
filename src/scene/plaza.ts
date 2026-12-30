import * as THREE from 'three';
import { type Figure, shiny, type Vec } from './figure';
import { GOLD } from './heroes';
import { make } from './props';
import { stripes } from './treaters';

const SIDES = [-1, 1];
const LIT = shiny('#ffe07a', 1);
const IRON = shiny('#2c3560', 0.6);
const WOOD = shiny('#9c5a34', 0.4);
const GLASS = shiny('#d3ecff', 1);
const SAND = '#ffc94a';
const PINK = shiny('#ff4f9a', 0.9);
const CYAN = shiny('#4bd8ff', 0.9);
const VIOLET = shiny('#a45cff', 0.9);
const LIME = shiny('#9fe04a', 0.9);
const CREAM = shiny('#fff6e0', 0.6);
const PARTY = [PINK, GOLD, CYAN, VIOLET, LIME];

/** Reloj de arena gigante que corta el paso. */
export const createHourglass = (shine: boolean, detail: number): THREE.Mesh => make('hourglass', shine, detail, (f) => {
  for (const y of [0.06, 1.0]) f.lathe(WOOD, [[0.3, y - 0.05], [0.32, y - 0.02], [0.32, y + 0.02], [0.3, y + 0.05], [0, y + 0.052]], { sharp: true });
  f.lathe(WOOD, [[0, 0.945], [0.3, 0.95]], { sharp: true });
  for (const y of [0.115, 0.945]) f.ring(GOLD, 0.255, 0.024, [0, y, 0]);
  f.lathe(GLASS, [[0.2, 0.11], [0.225, 0.2], [0.18, 0.38], [0.045, 0.53], [0.18, 0.68], [0.225, 0.86], [0.2, 0.95]]);
  // La arena se ve a través del cristal: va por fuera, pegada.
  f.lathe(SAND, [[0.206, 0.11], [0.231, 0.2], [0.21, 0.31]], { sides: 26 }).lathe(SAND, [[0.21, 0.31], [0.1, 0.36], [0, 0.38]]);
  f.lathe(SAND, [[0.05, 0.535], [0.12, 0.6], [0.186, 0.68], [0.21, 0.74]]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const [x, z] = [Math.sin(a) * 0.27, Math.cos(a) * 0.27];
    f.tube(WOOD, [[x, 0.1, z], [x, 0.3, z], [x, 0.53, z], [x, 0.76, z], [x, 0.96, z]], [0.026, 0.036, 0.024, 0.036, 0.026], { sides: 8 });
  }
  // Remate y serpentinas.
  f.ball(GOLD, 0.055, [0, 1.09, 0]);
  f.tube(PINK, [[0.27, 0.95, 0.16], [0.34, 0.78, 0.2], [0.25, 0.62, 0.27], [0.33, 0.46, 0.2]], [0.016, 0.022, 0.02, 0.006], { sides: 6 });
  f.tube(CYAN, [[-0.24, 1.05, 0.18], [-0.32, 0.9, 0.22], [-0.24, 0.76, 0.28]], [0.016, 0.022, 0.006], { sides: 6 });
});

/** Bolsa de cotillón que se recoge al pasar. */
export const createPartyBag = (shine: boolean, detail: number): THREE.Mesh => make('party-bag', shine, detail, (f) => {
  f.lathe((_, around) => (Math.floor(around * 12) % 2 ? PINK : CREAM), [[0.13, 0.01], [0.18, 0.03], [0.205, 0.32], [0.215, 0.36]], { sides: 24 });
  f.ring(GOLD, 0.208, 0.022, [0, 0.35, 0]).lathe('#7a1f52', [[0.2, 0.34], [0, 0.345]], { sharp: true });
  f.star(GOLD, 0.095, [0, 0.19, 0.205], [-0.08, 0, 0], 0.035);
  // Lo que asoma: gorro, matasuegras, bolas y serpentinas.
  f.tube(stripes(6, CYAN, CREAM), [[-0.07, 0.33, 0], [-0.13, 0.63, -0.02]], [0.095, 0.008], { sides: 14, steps: 12 }).puff(GOLD, 0.036, [-0.133, 0.64, -0.02]);
  f.tube(VIOLET, [[0.06, 0.34, -0.02], [0.13, 0.54, -0.03], [0.2, 0.58, -0.02], [0.22, 0.5, 0], [0.17, 0.49, 0]], [0.022, 0.026, 0.026, 0.022, 0.012], { sides: 8 });
  for (const [x, z, r, i] of [[0.09, 0.09, 0.062, 3], [-0.02, 0.12, 0.055, 1], [-0.12, 0.09, 0.05, 4], [0.03, -0.1, 0.06, 0]]) f.ball(PARTY[i], r, [x, 0.39, z]);
  for (const s of SIDES) f.tube(s < 0 ? LIME : PINK, [[s * 0.16, 0.37, 0.09], [s * 0.24, 0.36, 0.14], [s * 0.22, 0.24, 0.18], [s * 0.28, 0.13, 0.17]], [0.013, 0.018, 0.016, 0.005], { sides: 6 });
});

/** Ventana encendida con su balcón. */
function balcony(f: Figure, x: number, y: number, z: number, trim: string): void {
  f.box(trim, [0.36, 0.54, 0.05], [x, y, z], { round: 0.02 }).box(LIT, [0.27, 0.45, 0.05], [x, y, z + 0.015], { round: 0.01 });
  f.box(trim, [0.03, 0.45, 0.05], [x, y, z + 0.025], { round: 0 }).box(IRON, [0.46, 0.04, 0.16], [x, y - 0.26, z + 0.08], { round: 0.01 });
  for (let i = 0; i < 6; i++) f.box(IRON, [0.018, 0.17, 0.018], [x - 0.2 + i * 0.08, y - 0.17, z + 0.15], { round: 0 });
  f.box(IRON, [0.46, 0.025, 0.03], [x, y - 0.08, z + 0.15], { round: 0 });
}

/** Casa de la plaza, con balcones y guirnaldas de bombillas. */
const createBuilding = (shine: boolean, detail: number, look: number): THREE.Mesh => make(`building${look}`, shine, detail, (f) => {
  const wall = ['#e0a070', '#d97f86', '#8fa6dc'][look];
  const trim = '#fff1d8';
  f.box(wall, [2.0, 2.3, 1.2], [0, 1.15, 0], { round: 0.03 }).box(trim, [2.12, 0.12, 1.32], [0, 0.06, 0], { round: 0.02 }).box(trim, [2.1, 0.09, 1.3], [0, 1.02, 0], { round: 0.02 });
  for (const s of SIDES) {
    f.box('#a8483c', [2.2, 0.1, 0.9], [0, 2.52, s * 0.34], { round: 0.03, turn: [s * 0.62, 0, 0] });
    f.box(wall, [0.08, 0.5, 0.5], [s * 0.95, 2.28, 0], { round: 0, turn: [Math.PI / 4, 0, 0] });
  }
  for (const x of [-0.62, 0, 0.62]) balcony(f, x, 1.62, 0.6, trim);
  for (const s of SIDES) {
    f.box(LIT, [0.44, 0.5, 0.05], [s * 0.6, 0.5, 0.6], { round: 0.01 });
    // Toldo a rayas.
    for (let i = 0; i < 6; i++) f.box(i % 2 ? CREAM : PARTY[(look + 1) % 3], [0.095, 0.03, 0.34], [s * 0.6 - 0.24 + i * 0.095, 0.82, 0.74], { round: 0, turn: [0.45, 0, 0] });
  }
  f.box('#6b3a24', [0.36, 0.74, 0.06], [0, 0.42, 0.6], { round: 0.03 }).ball(GOLD, 0.032, [0.11, 0.42, 0.65]);
  for (let i = 0; i < 13; i++) {
    const k = (i - 6) / 6;
    f.ball(PARTY[i % 5], 0.055, [k * 0.98, 2.12 - Math.abs(Math.sin(k * Math.PI * 1.5)) * 0.13, 0.66]);
  }
  f.box('#9c5a48', [0.24, 0.6, 0.24], [0.6, 2.85, -0.15], { round: 0.02 });
});

/** La torre del reloj, a punto de dar las doce, con la bola dorada en lo alto. */
const createClock = (shine: boolean, detail: number): THREE.Mesh => make('great-clock', shine, detail, (f) => {
  const wall = '#efd9b4';
  const brick = '#c0604c';
  f.box(wall, [3.4, 1.7, 1.2], [0, 0.85, 0], { round: 0.03 }).box(brick, [3.6, 0.14, 1.35], [0, 1.75, 0], { round: 0.03 });
  for (const x of [-1.25, -0.62, 0.62, 1.25]) balcony(f, x, 1.12, 0.6, '#fff6e4');
  f.box('#6b3a24', [0.5, 0.95, 0.06], [0, 0.5, 0.61], { round: 0.04 }).ball('#6b3a24', 0.25, [0, 0.98, 0.61], [1, 1, 0.12]);
  f.box(wall, [1.1, 1.6, 1.0], [0, 2.55, 0], { round: 0.03 }).box(brick, [1.28, 0.12, 1.18], [0, 3.35, 0], { round: 0.03 });
  f.ball(shiny('#fffbe8', 0.8), 0.43, [0, 2.68, 0.5], [1, 1, 0.1]).ring(GOLD, 0.43, 0.05, [0, 2.68, 0.51], { turn: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    f.box(i % 3 ? '#4a3c5c' : '#c8203c', [0.03, i % 3 ? 0.06 : 0.1, 0.02], [Math.sin(a) * 0.34, 2.68 + Math.cos(a) * 0.34, 0.55], { round: 0, turn: [0, 0, -a] });
  }
  f.tube('#2a2140', [[0, 2.68, 0.56], [-0.035, 2.98, 0.56]], [0.022, 0.012], { sides: 6, steps: 1 }).tube('#2a2140', [[0, 2.68, 0.565], [-0.02, 2.88, 0.565]], [0.032, 0.02], { sides: 6, steps: 1 }).ball(GOLD, 0.045, [0, 2.68, 0.57]);
  for (const x of SIDES) for (const z of SIDES) f.tube(wall, [[x * 0.4, 3.38, z * 0.36], [x * 0.4, 3.95, z * 0.36]], [0.06, 0.06], { sides: 8, steps: 1 });
  f.lathe(GOLD, [[0.27, 3.5], [0.21, 3.6], [0.17, 3.8], [0.05, 3.9]]);
  f.lathe('#39508f', [[0.72, 3.94], [0.62, 4.02], [0.28, 4.35], [0.04, 4.75]], { sides: 8 });
  f.tube(IRON, [[0, 4.7, 0], [0, 5.5, 0]], [0.03, 0.02], { sides: 6, steps: 1 }).ball(GOLD, 0.24, [0, 5.05, 0]);
});

/** Farola con globos atados. */
const createLamp = (shine: boolean, detail: number): THREE.Mesh => make('balloon-lamp', shine, detail, (f) => {
  f.tube(IRON, [[0, 0, 0], [0, 1.75, 0]], [0.06, 0.042], { sides: 9, steps: 1 }).ring(IRON, 0.09, 0.04, [0, 0.06, 0]);
  f.tube(IRON, [[-0.32, 1.72, 0], [0, 1.6, 0], [0.32, 1.72, 0]], [0.026, 0.03, 0.026], { sides: 7 });
  for (const x of [-0.32, 0.32]) f.ball(LIT, 0.14, [x, 1.86, 0]);
  f.ball(LIT, 0.17, [0, 1.98, 0]);
  for (const [x, y, z, i] of [[-0.24, 2.6, 0.12, 0], [0.08, 2.85, 0.05, 1], [0.32, 2.55, 0.12, 2]]) {
    f.tube('#fff6e0', [[0, 1.2, 0.05], [x * 0.5, 1.9, z], [x, y - 0.24, z]], [0.006, 0.006, 0.006], { sides: 4 });
    f.ball(PARTY[i], 0.21, [x, y, z], [1, 1.18, 1]).spike(PARTY[i], [x, y - 0.22, z], [x, y - 0.3, z], 0.035, 6);
  }
});

/** Mesa con la torre de copas. */
const createToast = (shine: boolean, detail: number): THREE.Mesh => make('toast', shine, detail, (f) => {
  f.lathe('#fff3dc', [[0.62, 0.02], [0.58, 0.2], [0.55, 0.62], [0, 0.64]], { sides: 30 }).ring(GOLD, 0.56, 0.03, [0, 0.62, 0]);
  const glass = (x: number, y: number, z: number) => f.lathe(shiny('#ffe28a', 1), [[0.055, y], [0.012, y + 0.03], [0.012, y + 0.12], [0.075, y + 0.19], [0.08, y + 0.26], [0, y + 0.262]], { at: [x, 0, z], sides: 9 });
  [[6, 0.27], [4, 0.17], [1, 0]].forEach(([count, r], level) => {
    for (let i = 0; i < count; i++) glass(Math.sin((i / count) * Math.PI * 2) * r, 0.64 + level * 0.262, Math.cos((i / count) * Math.PI * 2) * r);
  });
  f.lathe(shiny('#2f8a5c', 0.9), [[0.085, 0.64], [0.09, 0.9], [0.035, 1.05], [0.035, 1.17], [0, 1.18]], { at: [0.43, 0, 0.12], sides: 12 });
});

/** Barriles de fuegos artificiales listos para la traca. */
const createCrate = (shine: boolean, detail: number): THREE.Mesh => make('fireworks', shine, detail, (f) => {
  f.box('#a8703f', [0.8, 0.4, 0.55], [0, 0.2, 0], { round: 0.02 });
  for (const y of [0.1, 0.3]) f.box('#7c4d28', [0.84, 0.05, 0.59], [0, y, 0], { round: 0.01 });
  for (let i = 0; i < 5; i++) {
    const [x, z, tall] = [(i - 2) * 0.155, i % 2 ? 0.1 : -0.08, 0.86 + (i % 3) * 0.14];
    f.tube(stripes(5, PARTY[i], CREAM), [[x, 0.35, z], [x + (i - 2) * 0.03, tall, z]], [0.065, 0.065], { sides: 10, steps: 10, cut: true });
    f.spike(PARTY[(i + 2) % 5], [x + (i - 2) * 0.03, tall, z], [x + (i - 2) * 0.036, tall + 0.2, z], 0.092, 10);
  }
});

/** Plaza en fiesta alrededor del tablero. */
export function createPlaza(shine: boolean, detail: number): THREE.Group {
  const plaza = new THREE.Group();
  const place = (mesh: THREE.Mesh, [x, z, scale]: Vec, turn = 0) => {
    mesh.position.set(x, -0.38, z);
    mesh.scale.setScalar(scale);
    mesh.rotation.y = turn;
    // Nada se mueve: así no hay que recalcularlo en cada fotograma.
    mesh.updateMatrix();
    mesh.matrixAutoUpdate = false;
    plaza.add(mesh);
  };
  place(createClock(shine, detail), [0, -9.2, 1.15]);
  for (const [x, z, scale, turn, look] of [
    [-5.4, -8, 1.2, 0.35, 0], [5.6, -8, 1.2, -0.38, 1], [-8.0, -4.4, 1.1, 0.85, 2], [8.0, -4.5, 1.1, -0.85, 0], [-10, 0.4, 1.1, 1.3, 1], [10, 0.3, 1.1, -1.3, 2],
  ]) place(createBuilding(shine, detail, look), [x, z, scale], turn);
  for (const [x, z, turn] of [[-5.7, -4.6, 0.3], [5.7, -4.6, -0.3], [-6.5, 1.3, 0.8], [6.6, 1.1, -0.8]]) place(createLamp(shine, detail), [x, z, 0.95], turn);
  place(createToast(shine, detail), [-6.3, -1.4, 1], 0.6);
  place(createToast(shine, detail), [6.5, 3.9, 0.95], -0.6);
  for (const [x, z, turn] of [[-2.2, -6.3, 0.2], [2.3, -6.3, -0.2], [6.2, -1.6, -0.9], [-6.6, 4.0, 0.7]]) place(createCrate(shine, detail), [x, z, 0.95], turn);
  return plaza;
}
