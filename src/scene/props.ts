import * as THREE from 'three';
import { Figure, shiny, type Vec } from './figure';
import { finishFor } from './finish';
import { GOLD, swirl } from './heroes';
import { DARK, WHITE } from './rig';

const SIDES = [-1, 1];
const RED = shiny('#e0202e', 0.8);
const CREAM = shiny('#fff6f0', 0.8);
const GREEN = '#1f8a55';
const GINGER = '#b56a35';
const cache = new Map<string, THREE.BufferGeometry>();

export function make(name: string, shiny: boolean, detail: number, draw: (f: Figure) => void): THREE.Mesh {
  const key = `${name}@${detail}`;
  let geometry = cache.get(key);
  if (!geometry) {
    const figure = new Figure(detail);
    draw(figure);
    cache.set(key, (geometry = figure.build()));
  }
  const mesh = new THREE.Mesh(geometry, finishFor(shiny));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** Muñeco de nieve que corta el paso. */
export const createSnowman = (shiny: boolean, detail: number): THREE.Mesh => make('snowman', shiny, detail, (f) => {
  f.puff('#ffffff', 0.3, [0, 0.25, 0], [1, 0.88, 1], 3).puff('#ffffff', 0.215, [0, 0.62, 0], [1, 0.95, 1], 3);
  f.ball('#ffffff', 0.17, [0, 0.92, 0]);
  f.ring('#3f7fd6', 0.145, 0.045, [0, 0.79, 0], { fluff: true });
  f.tube('#3f7fd6', [[0.1, 0.78, 0.12], [0.13, 0.66, 0.2], [0.12, 0.53, 0.225]], [0.036, 0.042, 0.036], { flat: 0.6 });
  f.tube('#ff8a1f', [[0, 0.915, 0.15], [0, 0.91, 0.25], [0, 0.895, 0.36]], [0.036, 0.026, 0.004]);
  for (const s of SIDES) {
    f.ball(DARK, 0.026, [s * 0.062, 0.965, 0.147]);
    f.tube('#6b4327', [[s * 0.19, 0.64, 0.02], [s * 0.33, 0.74, 0.05], [s * 0.45, 0.86, 0.06]], [0.02, 0.016, 0.01], { sides: 6 });
    f.spike('#6b4327', [s * 0.36, 0.765, 0.05], [s * 0.46, 0.75, 0.09], 0.011, 5);
  }
  for (let i = 0; i < 5; i++) f.ball(DARK, 0.012, [(i - 2) * 0.03, 0.855 + (i - 2) ** 2 * 0.006, 0.158]);
  for (const y of [0.68, 0.59, 0.5]) f.ball(DARK, 0.022, [0, y, 0.21 - Math.abs(y - 0.6) * 0.15]);
  f.lathe(DARK, [[0.215, 1.045], [0.215, 1.065], [0.13, 1.066], [0.125, 1.23], [0, 1.232]], { sharp: true, turn: [-0.08, 0, 0.08] });
  f.ring(RED, 0.131, 0.02, [-0.088, 1.09, 0.088], { turn: [-0.08, 0, 0.08] });
});

/** Regalo pequeño que se recoge al pasar. */
export const createPresent = (shiny: boolean, detail: number): THREE.Mesh => make('present', shiny, detail, (f) => {
  f.box('#9a55ea', [0.4, 0.28, 0.4], [0, 0.15, 0], { round: 0.03 }).box('#8443d4', [0.44, 0.075, 0.44], [0, 0.3, 0], { round: 0.02 });
  f.box(GOLD, [0.085, 0.29, 0.41], [0, 0.15, 0], { round: 0.004 }).box(GOLD, [0.41, 0.29, 0.085], [0, 0.15, 0], { round: 0.004 });
  f.box(GOLD, [0.09, 0.08, 0.45], [0, 0.302, 0], { round: 0.004 }).box(GOLD, [0.45, 0.08, 0.09], [0, 0.302, 0], { round: 0.004 });
  for (const s of SIDES) {
    f.ring(GOLD, 0.062, 0.026, [s * 0.075, 0.39, 0], { turn: [Math.PI / 2, 0, 0], scale: [1.2, 1.4, 0.9] });
    f.tube(GOLD, [[0, 0.355, 0.02], [s * 0.07, 0.36, 0.1], [s * 0.1, 0.345, 0.17]], [0.02, 0.024, 0.02], { sides: 6 });
  }
  f.ball(GOLD, 0.04, [0, 0.375, 0]);
});

/** Abeto nevado con bolas de colores. */
const createTree = (shiny: boolean, detail: number): THREE.Mesh => make('tree', shiny, detail, (f) => {
  f.tube('#5b3a22', [[0, 0, 0], [0, 0.6, 0]], [0.17, 0.14]);
  const balls = ['#ff4d4d', '#ffd34d', '#5cc8ff', '#ff8ae2'].map((color) => shinyBall(color));
  [[0.42, 1.05, 0.95], [1.0, 0.82, 0.85], [1.55, 0.6, 0.75], [2.05, 0.38, 0.65]].forEach(([y, r, h], level) => {
    // Faldón de ramas con picos.
    f.lathe(GREEN, [[r * 0.72, y + 0.03], [r, y - 0.06], [r * 0.62, y + h * 0.4], [0.03, y + h]], { sides: 20 });
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + level * 0.3;
      const [x, z] = [Math.cos(a), Math.sin(a)];
      f.spike(GREEN, [x * r * 0.8, y + 0.06, z * r * 0.8], [x * r * 1.13, y - 0.13, z * r * 1.13], 0.14, 5);
      if (i % 2) f.ball(balls[(i + level) % 4], 0.062, [x * r * 0.9, y + 0.05, z * r * 0.9]);
    }
    f.lathe(WHITE, [[r * 0.7, y + h * 0.33], [r * 0.6, y + h * 0.46], [0.02, y + h * 1.03]], { sides: 16 });
  });
  f.star(GOLD, 0.24, [0, 2.86, 0], [0, 0.4, 0], 0.07);
});
const shinyBall = (color: string) => shiny(color, 0.9);

/** Casita de jengibre con las ventanas encendidas. */
const createHouse = (shiny: boolean, detail: number): THREE.Mesh => make('house', shiny, detail, (f) => {
  f.box(GINGER, [1.7, 1.1, 1.3], [0, 0.55, 0], { round: 0.06 });
  for (const s of SIDES) {
    f.box('#fffaf4', [1.95, 0.16, 1.15], [0, 1.42, s * 0.42], { round: 0.07, turn: [s * 0.78, 0, 0] });
    f.box(GINGER, [0.1, 0.62, 0.62], [s * 0.78, 1.2, 0], { round: 0, turn: [Math.PI / 4, 0, 0] });
    f.tube(swirl(5, RED, CREAM), [[s * 0.84, 0, 0.66], [s * 0.84, 1.1, 0.66]], [0.06, 0.06], { sides: 9, steps: 26 });
    f.box(shinyBall('#ffe58a'), [0.34, 0.36, 0.05], [s * 0.5, 0.62, 0.65], { round: 0.02 });
    f.box(CREAM, [0.42, 0.06, 0.09], [s * 0.5, 0.41, 0.66], { round: 0.02 });
  }
  f.box('#7a3b1c', [0.36, 0.66, 0.06], [0, 0.34, 0.65], { round: 0.03 }).ball(GOLD, 0.035, [0.11, 0.34, 0.69]);
  for (let i = 0; i < 9; i++) f.ball([RED, shinyBall('#3fd07f'), shinyBall('#ffd34d')][i % 3], 0.075, [-0.8 + i * 0.2, 1.08, 0.79]);
  f.box('#9c3a2a', [0.26, 0.6, 0.26], [0.48, 1.85, -0.1], { round: 0.02 }).puff(WHITE, 0.19, [0.48, 2.16, -0.1], [1, 0.5, 1]);
});

/** Farol con lazo. */
const createLamp = (shiny: boolean, detail: number): THREE.Mesh => make('lamp', shiny, detail, (f) => {
  f.tube(swirl(9, RED, CREAM), [[0, 0, 0], [0, 1.7, 0]], [0.07, 0.07], { sides: 9, steps: 40 });
  f.ball(shinyBall('#fff0a8'), 0.2, [0, 1.95, 0]);
  f.lathe(DARK, [[0.21, 2.08], [0.12, 2.18], [0.02, 2.26]]).ring(GOLD, 0.13, 0.03, [0, 1.76, 0]);
  for (const s of SIDES) f.ball(GREEN, 0.11, [s * 0.11, 1.62, 0.08], [1.2, 0.7, 0.5], [0, 0, s * 0.4]);
});

/** Pueblo alrededor del tablero. */
export function createVillage(shiny: boolean, detail: number): THREE.Group {
  const village = new THREE.Group();
  const place = (mesh: THREE.Mesh, [x, z, scale]: Vec, turn = 0) => {
    mesh.position.set(x, -0.38, z);
    mesh.scale.setScalar(scale);
    mesh.rotation.y = turn;
    // El pueblo no se mueve: así no hay que recalcularlo en cada fotograma.
    mesh.updateMatrix();
    mesh.matrixAutoUpdate = false;
    village.add(mesh);
  };
  for (const spot of [
    [-6.9, -0.6, 0.72], [-9.2, 0.8, 0.95], [-6.9, 3.9, 0.7], [6.8, -0.9, 0.66], [9.2, 0.4, 1.15],
    [6.9, 4.1, 0.72], [-2.2, -7.6, 0.8], [2, -8, 0.95], [-10.5, -4, 1.3], [10.8, -4.4, 1.35],
  ] as Vec[]) place(createTree(shiny, detail), spot, spot[0]);
  place(createHouse(shiny, detail), [-5.6, -7.4, 1.25], 0.45);
  place(createHouse(shiny, detail), [5.9, -7.2, 1.15], -0.5);
  place(createHouse(shiny, detail), [-7.1, -3.7, 0.95], 0.75);
  place(createHouse(shiny, detail), [7.1, -3.9, 1], -0.75);
  place(createLamp(shiny, detail), [-5.7, -4.9, 1]);
  place(createLamp(shiny, detail), [5.7, -4.9, 1]);
  return village;
}
