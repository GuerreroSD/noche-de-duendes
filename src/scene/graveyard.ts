import * as THREE from 'three';
import { type Figure, shiny, type Vec } from './figure';
import { make } from './props';
import { LEAF, ORANGE, pumpkin, RIB, stem, VINE } from './treaters';

const SIDES = [-1, 1];
const STONE = '#a7a3bd';
const STONE_DARK = '#7d7896';
const CARVED = '#4b465f';
const MOSS = '#7fae4a';
const BARK = '#5a4468';
const IRON = shiny('#3a3550', 0.6);
const LIT = shiny('#ffd95a', 1);
const WAX = '#fff1d0';
const BLACK = '#2a2140';

/** Vela derretida y encendida. */
function candle(f: Figure, [x, y, z]: Vec, tall: number): void {
  f.tube(WAX, [[x, y, z], [x, y + tall, z]], [0.036, 0.03], { sides: 8, steps: 1 });
  f.ball(WAX, 0.045, [x, y + 0.01, z], [1.2, 0.5, 1.2]);
  f.spike(shiny('#ffb02e', 1), [x, y + tall + 0.02, z], [x, y + tall + 0.11, z], 0.024, 6);
}

/** Cara tallada y encendida de una calabaza. */
function carve(f: Figure, [x, y, z]: Vec, r: number, color: string): void {
  for (const s of SIDES) f.spike(color, [x + s * r * 0.36, y + r * 0.14, z + r * 0.93], [x + s * r * 0.36, y + r * 0.46, z + r * 0.85], r * 0.17, 3);
  f.tube(color, [[x - r * 0.52, y - r * 0.1, z + r * 0.9], [x - r * 0.22, y - r * 0.34, z + r * 0.98], [x + r * 0.22, y - r * 0.34, z + r * 0.98], [x + r * 0.52, y - r * 0.1, z + r * 0.9]],
    [r * 0.03, r * 0.11, r * 0.11, r * 0.03], { sides: 6 });
  for (const s of SIDES) f.box(ORANGE, [r * 0.12, r * 0.12, r * 0.14], [x + s * r * 0.14, y - r * 0.25, z + r * 1.02], { round: 0 });
}

/** Lápida que corta el paso: lleva una calavera, y alguien intenta salir. */
export const createTombstone = (shine: boolean, detail: number): THREE.Mesh => make('tombstone', shine, detail, (f) => {
  f.puff('#6b5238', 0.34, [0, 0.03, 0.05], [1.1, 0.3, 0.98], 6);
  for (const [x, z] of [[-0.3, 0.2], [0.32, 0.1], [0.12, 0.34], [-0.12, -0.24]]) for (const k of [-1, 0, 1]) f.spike(MOSS, [x + k * 0.02, 0.03, z], [x + k * 0.05, 0.15 - Math.abs(k) * 0.03, z], 0.018, 4);
  const turn: Vec = [-0.07, 0, 0.06];
  f.box(STONE_DARK, [0.64, 0.12, 0.3], [0, 0.12, -0.05], { round: 0.03, turn });
  f.box(STONE, [0.5, 0.62, 0.17], [-0.02, 0.45, -0.06], { round: 0.03, turn });
  f.tube(STONE, [[-0.045, 0.76, -0.17], [-0.045, 0.762, 0.0]], [0.252, 0.252], { sides: 26, steps: 1, cut: true });
  for (const z of [0.002, -0.172]) f.ball(STONE, 0.252, [-0.045, 0.761, z], [1, 1, 0.045]);
  // Calavera y tibias.
  const front = 0.024;
  f.ball(CARVED, 0.115, [-0.045, 0.79, front - 0.012], [1, 0.92, 0.2]).box(CARVED, [0.11, 0.09, 0.03], [-0.04, 0.695, front - 0.004], { round: 0.012 });
  for (const s of SIDES) {
    f.ball(STONE, 0.035, [-0.045 + s * 0.046, 0.785, front + 0.008], [1, 1.1, 0.4]);
    f.tube(CARVED, [[-0.035 - s * 0.13, 0.47, 0.04], [-0.035 + s * 0.13, 0.6, 0.03]], [0.018, 0.018], { sides: 6, steps: 1, flat: 0.6 });
    for (const k of SIDES) f.ball(CARVED, 0.026, [-0.035 + k * s * 0.135, 0.535 + k * 0.068, 0.036], [1, 1, 0.6]);
  }
  for (const x of [-0.018, 0.018]) f.box(STONE, [0.01, 0.05, 0.02], [-0.041 + x, 0.685, front + 0.008], { round: 0 });
  // Musgo, grieta y una vela.
  f.puff(MOSS, 0.1, [-0.1, 1.0, -0.13], [1.15, 0.36, 1.05], 5).puff(MOSS, 0.07, [0.19, 0.2, 0.05], [1.3, 0.6, 0.9], 5);
  f.tube(CARVED, [[0.15, 0.87, 0.006], [0.12, 0.78, 0.014], [0.15, 0.7, 0.02], [0.1, 0.63, 0.026]], [0.012, 0.009, 0.008, 0.002], { sides: 5 });
  candle(f, [-0.25, 0.1, 0.2], 0.13);
  // Mano que asoma de la tierra.
  f.tube('#9ccb7c', [[0.17, 0.02, 0.24], [0.17, 0.17, 0.25], [0.165, 0.25, 0.26]], [0.042, 0.036, 0.046]);
  for (const k of [-1.5, -0.5, 0.5, 1.5]) f.tube('#9ccb7c', [[0.165 + k * 0.022, 0.27, 0.265], [0.165 + k * 0.03, 0.33, 0.275], [0.165 + k * 0.034, 0.365 - Math.abs(k) * 0.01, 0.31]], [0.014, 0.013, 0.009], { sides: 6 });
});

/** Cubo de calabaza rebosante de caramelos que se recoge al pasar. */
export const createBucket = (shine: boolean, detail: number): THREE.Mesh => make('bucket', shine, detail, (f) => {
  pumpkin(f, [0, 0.2, 0], 0.225, 0.86);
  carve(f, [0, 0.2, 0], 0.225, LIT);
  f.ring(RIB, 0.15, 0.03, [0, 0.365, 0]);
  const sweets: [string, Vec, number][] = [
    ['#ff4f9a', [-0.075, 0.4, 0.07], 0.062], ['#8df03a', [0.075, 0.4, 0.06], 0.058], ['#a45cff', [0.0, 0.43, -0.03], 0.066],
    ['#4bb8ff', [-0.085, 0.4, -0.07], 0.055], ['#ffd23f', [0.09, 0.4, -0.06], 0.055],
  ];
  for (const [color, at, r] of sweets) f.ball(shiny(color, 0.9), r, at);
  // Un caramelo envuelto y una piruleta.
  for (const s of SIDES) f.spike(shiny('#fff3df', 0.8), [s * 0.105, 0.475, 0.07], [s * 0.03, 0.465, 0.065], 0.045, 6);
  f.ball(shiny('#ff5a3a', 0.9), 0.052, [0, 0.465, 0.065], [1.1, 0.9, 0.9]);
  f.tube(WAX, [[0.06, 0.38, -0.04], [0.13, 0.58, -0.07]], [0.011, 0.011], { sides: 6, steps: 1 });
  f.ball(shiny('#ff4f9a', 0.9), 0.066, [0.14, 0.6, -0.074], [1, 1, 0.5]).ring(shiny('#fff3df', 0.8), 0.036, 0.011, [0.14, 0.6, -0.045], { turn: [Math.PI / 2, 0, 0] });
  f.tube(IRON, [[-0.17, 0.35, 0], [-0.19, 0.5, -0.02], [0, 0.66, -0.04], [0.19, 0.5, -0.02], [0.17, 0.35, 0]], [0.013, 0.013, 0.013, 0.013, 0.013], { sides: 6 });
});

/** Árbol muerto con cara de pocos amigos. */
const createTree = (shine: boolean, detail: number): THREE.Mesh => make('dead-tree', shine, detail, (f) => {
  f.tube(BARK, [[0, 0, 0], [0.05, 0.7, 0.03], [-0.08, 1.35, 0], [0.05, 1.95, -0.04]], [0.3, 0.21, 0.18, 0.13], { sides: 12 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    f.tube(BARK, [[Math.sin(a) * 0.1, 0.3, Math.cos(a) * 0.1], [Math.sin(a) * 0.32, 0.08, Math.cos(a) * 0.32], [Math.sin(a) * 0.55, -0.02, Math.cos(a) * 0.55]], [0.13, 0.09, 0.02], { sides: 7 });
  }
  // Ramas retorcidas, cada una con sus ramitas.
  const branches: Vec[][] = [
    [[0.0, 1.35, 0], [0.42, 1.68, 0.1], [0.72, 1.62, 0.18], [0.98, 1.95, 0.2]],
    [[-0.05, 1.25, 0], [-0.45, 1.55, 0.12], [-0.68, 1.95, 0.05], [-1.0, 2.0, 0.12]],
    [[0.04, 1.85, -0.03], [0.3, 2.2, -0.1], [0.28, 2.55, -0.05], [0.5, 2.85, -0.12]],
    [[0.03, 1.85, -0.03], [-0.25, 2.25, 0.02], [-0.22, 2.6, 0.1], [-0.45, 2.95, 0.05]],
    [[0.0, 1.55, -0.05], [0.08, 1.8, -0.45], [-0.1, 2.05, -0.75]],
    [[0.0, 1.6, 0.05], [0.12, 1.9, 0.4], [0.02, 2.2, 0.65]],
  ];
  for (const points of branches) {
    f.tube(BARK, points, points.map((_, i) => 0.105 * (1 - i / points.length) + 0.012), { sides: 7 });
    points.slice(1, -1).forEach(([x, y, z], i) => {
      const way = x < 0 ? -1 : 1;
      f.tube(BARK, [[x, y, z], [x + way * 0.18, y + 0.02 + i * 0.1, z + 0.1], [x + way * 0.27, y + 0.24, z + 0.06]], [0.045, 0.03, 0.005], { sides: 6 });
    });
    // Las últimas hojas del otoño.
    const [x, y, z] = points.at(-1)!;
    for (const [dx, dy, color] of [[0, 0.02, '#ff8a1f'], [-0.12, -0.12, '#e0521a'], [0.1, -0.1, '#ffb52e']] as const) f.ball(color, 0.075, [x + dx, y + dy, z], [1.1, 0.7, 0.5], [0, 0, dx * 4]);
  }
  for (const s of SIDES) f.ball(LIT, 0.06, [0.0 + s * 0.1, 1.02, 0.17], [1.1, 0.8, 0.5], [0, 0, s * 0.5]);
  f.tube(BLACK, [[-0.13, 0.78, 0.2], [-0.05, 0.72, 0.23], [0.04, 0.78, 0.225], [0.14, 0.73, 0.21]], [0.012, 0.035, 0.035, 0.012], { sides: 7 });
  // Farolillo de calabaza colgado de una rama.
  f.tube(IRON, [[0.72, 1.62, 0.18], [0.72, 1.36, 0.18]], [0.01, 0.01], { sides: 5, steps: 1 });
  pumpkin(f, [0.72, 1.22, 0.18], 0.15, 0.86, 8);
  carve(f, [0.72, 1.22, 0.18], 0.15, LIT);
});

/** Mansión torcida con las luces encendidas. */
const createMansion = (shine: boolean, detail: number): THREE.Mesh => make('mansion', shine, detail, (f) => {
  const wall = '#7a62ac';
  const trim = '#4b3a78';
  const roof = '#3b2c62';
  const tile = '#d9601a';
  const window = (x: number, y: number, z: number, tilt = 0) => {
    f.box(trim, [0.36, 0.46, 0.05], [x, y, z], { round: 0.02, turn: [0, 0, tilt] });
    f.box(LIT, [0.27, 0.37, 0.05], [x, y, z + 0.015], { round: 0.01, turn: [0, 0, tilt] });
    f.box(trim, [0.03, 0.37, 0.05], [x, y, z + 0.025], { round: 0, turn: [0, 0, tilt] }).box(trim, [0.27, 0.03, 0.05], [x, y, z + 0.025], { round: 0, turn: [0, 0, tilt] });
  };
  f.box(wall, [1.75, 1.15, 1.25], [0, 0.57, 0], { round: 0.03 }).box(trim, [1.9, 0.12, 1.4], [0, 0.06, 0], { round: 0.03 });
  for (const s of SIDES) {
    f.box(roof, [2.0, 0.13, 1.12], [0, 1.5, s * 0.4], { round: 0.04, turn: [s * 0.86, 0, 0] });
    f.box(wall, [0.08, 0.68, 0.68], [s * 0.82, 1.2, 0], { round: 0, turn: [Math.PI / 4, 0, 0] });
    window(s * 0.55, 0.68, 0.625, s * 0.07);
  }
  f.box('#6b3216', [0.4, 0.7, 0.06], [0, 0.4, 0.635], { round: 0.03 }).ball('#6b3216', 0.2, [0, 0.74, 0.635], [1, 0.9, 0.15]);
  f.ball(shiny('#ffc02e', 0.85), 0.035, [0.13, 0.4, 0.68]).box(trim, [0.62, 0.1, 0.34], [0, 0.05, 0.8], { round: 0.02 });
  // Torre lateral, más alta y algo inclinada.
  const turn: Vec = [0, 0, -0.05];
  f.box(wall, [0.62, 2.1, 0.62], [0.72, 1.05, 0.12], { round: 0.03, turn }).box(trim, [0.74, 0.1, 0.74], [0.77, 2.08, 0.12], { round: 0.02, turn });
  f.lathe(tile, [[0.56, 2.1], [0.5, 2.16], [0.24, 2.65], [0.02, 3.3]], { at: [0.77, 0, 0.12], sides: 8 });
  f.spike(IRON, [0.78, 3.25, 0.12], [0.78, 3.6, 0.12], 0.02, 5);
  window(0.735, 1.68, 0.43, -0.05);
  f.ball(LIT, 0.09, [0.76, 2.36, 0.52], [1, 1, 0.4]);
  // Buhardilla y chimenea.
  f.box(wall, [0.46, 0.5, 0.5], [-0.35, 1.55, 0.42], { round: 0.02 }).ball(LIT, 0.13, [-0.35, 1.58, 0.665], [1, 1, 0.2]);
  for (const s of SIDES) f.box(tile, [0.42, 0.07, 0.62], [-0.35 + s * 0.14, 1.88, 0.44], { round: 0.02, turn: [0, 0, -s * 0.8] });
  f.box('#8a4a52', [0.25, 0.75, 0.25], [-0.6, 1.95, -0.25], { round: 0.02, turn: [0, 0, 0.08] });
  // Tablones y calabazas en la entrada.
  f.box('#8a6a4a', [0.5, 0.07, 0.04], [-0.55, 0.62, 0.69], { round: 0.01, turn: [0, 0, 0.35] });
  for (const [x, r] of [[-0.42, 0.17], [0.42, 0.14]]) {
    pumpkin(f, [x, r * 0.85, 0.95], r, 0.86, 8);
    carve(f, [x, r * 0.85, 0.95], r, LIT);
    stem(f, [x, r * 1.65, 0.95], r * 0.35);
  }
});

/** Farola de hierro con una calabaza por bombilla. */
const createLamp = (shine: boolean, detail: number): THREE.Mesh => make('pumpkin-lamp', shine, detail, (f) => {
  f.tube(IRON, [[0, 0, 0], [0, 1.65, 0]], [0.065, 0.045], { sides: 9, steps: 1 }).ring(IRON, 0.09, 0.04, [0, 0.06, 0]).ring(IRON, 0.06, 0.025, [0, 1.1, 0]);
  f.tube(IRON, [[0, 1.55, 0], [0.02, 1.9, 0], [0.24, 2.05, 0], [0.42, 1.92, 0]], [0.045, 0.036, 0.032, 0.02], { sides: 8 });
  pumpkin(f, [0.42, 1.68, 0], 0.23, 0.86);
  carve(f, [0.42, 1.68, 0], 0.23, LIT);
  stem(f, [0.42, 1.87, 0], 0.07);
  f.tube(VINE, [[0.07, 0.1, 0], [-0.03, 0.4, 0.07], [0.02, 0.7, -0.06], [0.03, 1.0, 0.07], [-0.02, 1.3, 0.02]], [0.02, 0.02, 0.018, 0.015, 0.006], { sides: 5, steps: 24 });
  for (const [x, y, z] of [[-0.06, 0.42, 0.09], [0.06, 0.72, -0.08], [0.07, 1.0, 0.09]]) f.ball(LEAF, 0.06, [x, y, z], [1.1, 0.7, 0.5]);
});

/** Montón de calabazas: la grande, encendida. */
const createPatch = (shine: boolean, detail: number): THREE.Mesh => make('patch', shine, detail, (f) => {
  for (const [x, z, r] of [[0, 0, 0.42], [0.6, 0.12, 0.27], [-0.5, 0.2, 0.22], [0.28, 0.48, 0.18]]) {
    pumpkin(f, [x, r * 0.82, z], r, 0.84);
    stem(f, [x, r * 1.6, z], r * 0.3);
  }
  carve(f, [0, 0.344, 0], 0.42, LIT);
  f.tube(VINE, [[-0.7, 0.04, 0.35], [-0.2, 0.05, 0.5], [0.1, 0.04, 0.75], [0.6, 0.05, 0.55], [0.95, 0.04, 0.3]], [0.02, 0.024, 0.024, 0.02, 0.006], { sides: 5 });
});

/** Tumbas viejas del fondo: una lápida y una cruz. */
const createGraves = (shine: boolean, detail: number): THREE.Mesh => make('graves', shine, detail, (f) => {
  f.box(STONE, [0.62, 0.8, 0.17], [-0.5, 0.36, 0], { round: 0.06, turn: [-0.05, 0.1, 0.12] });
  f.box(CARVED, [0.34, 0.045, 0.03], [-0.51, 0.52, 0.085], { round: 0, turn: [-0.05, 0.1, 0.12] }).box(CARVED, [0.24, 0.045, 0.03], [-0.5, 0.42, 0.09], { round: 0, turn: [-0.05, 0.1, 0.12] });
  f.box(STONE_DARK, [0.18, 1.1, 0.16], [0.42, 0.5, -0.1], { round: 0.03, turn: [0, 0, -0.1] }).box(STONE_DARK, [0.62, 0.18, 0.16], [0.44, 0.72, -0.1], { round: 0.03, turn: [0, 0, -0.1] });
  f.puff(MOSS, 0.13, [-0.72, 0.72, 0], [1, 0.45, 1], 4).puff('#6b5238', 0.42, [-0.5, 0, 0.35], [0.85, 0.28, 1], 5);
  candle(f, [0.42, 0, 0.2], 0.16);
  candle(f, [0.56, 0, 0.16], 0.1);
});

/** Verja de hierro con puntas. */
const createFence = (shine: boolean, detail: number): THREE.Mesh => make('fence', shine, detail, (f) => {
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.27;
    f.tube(IRON, [[x, 0, 0], [x + Math.sin(i * 2.3) * 0.03, 0.74, 0]], [0.024, 0.022], { sides: 6, steps: 1 });
    f.spike(IRON, [x + Math.sin(i * 2.3) * 0.03, 0.74, 0], [x + Math.sin(i * 2.3) * 0.03, 0.94, 0], 0.045, 5);
  }
  for (const y of [0.2, 0.62]) f.tube(IRON, [[-0.9, y, 0], [0.9, y + 0.02, 0]], [0.022, 0.022], { sides: 6, steps: 1 });
});

/** La luna llena del fondo, sin niebla que la tape. */
function createMoon(): THREE.Mesh {
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 40, 28), new THREE.MeshBasicMaterial({ color: '#ffe9b0', fog: false, toneMapped: false }));
  moon.position.set(-17, 15, -52);
  return moon;
}

/** Cementerio alrededor del tablero. */
export function createCemetery(shine: boolean, detail: number): THREE.Group {
  const cemetery = new THREE.Group();
  const place = (mesh: THREE.Mesh, [x, z, scale]: Vec, turn = 0) => {
    mesh.position.set(x, -0.38, z);
    mesh.scale.setScalar(scale);
    mesh.rotation.y = turn;
    // Nada se mueve: así no hay que recalcularlo en cada fotograma.
    mesh.updateMatrix();
    mesh.matrixAutoUpdate = false;
    cemetery.add(mesh);
  };
  for (const [x, z, scale, turn] of [
    [-7.4, -0.9, 0.8, 0.5], [-9.6, 1.2, 1.05, 0.9], [7.4, -1.1, 0.75, -0.9], [9.5, 0.6, 1.15, -0.6],
    [-2.4, -8, 0.9, 0.2], [2.3, -8.4, 1.05, -0.3], [-10.8, -4.4, 1.35, 0.7], [11, -4.6, 1.4, -0.7],
  ]) place(createTree(shine, detail), [x, z, scale], turn);
  place(createMansion(shine, detail), [-5.7, -7.6, 1.25], 0.42);
  place(createMansion(shine, detail), [5.9, -7.4, 1.15], -0.48);
  place(createMansion(shine, detail), [-7.4, -3.9, 0.9], 0.78);
  place(createMansion(shine, detail), [7.4, -4.1, 0.95], -0.75);
  place(createLamp(shine, detail), [-5.8, -4.9, 1], -0.2);
  place(createLamp(shine, detail), [5.8, -4.9, 1], Math.PI + 0.2);
  for (const [x, z, scale, turn] of [[-6.3, 1.4, 0.95, 0.5], [6.4, 1.9, 0.9, -0.5], [-0.2, -6.7, 0.85, 0], [7.4, 5.2, 0.8, -0.8]]) place(createPatch(shine, detail), [x, z, scale], turn);
  for (const [x, z, scale, turn] of [[-6.7, 3.9, 0.9, 0.6], [6.7, 4.0, 0.85, -0.5], [-3.6, -6.4, 0.85, 0.2], [3.5, -6.4, 0.9, -0.2], [-6.2, -1.9, 0.75, 0.7], [6.3, -2.2, 0.75, -0.6]]) place(createGraves(shine, detail), [x, z, scale], turn);
  for (const [x, z, turn] of [[-1.9, -5.8, 0], [1.9, -5.8, 0], [-5.9, 0.0, 1.5], [5.9, 0.2, -1.5]]) place(createFence(shine, detail), [x, z, 0.9], turn);
  cemetery.add(createMoon());
  return cemetery;
}
