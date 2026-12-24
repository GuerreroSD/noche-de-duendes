import * as THREE from 'three';
import { cheap, iceTexture, snowTexture } from './textures';

const snow = snowTexture();
const ice = iceTexture();

/** Materiales del tablero: con reflejos, o mates para equipos que dibujan con el procesador. */
const SHINY = {
  snow: new THREE.MeshStandardMaterial({ color: '#f8fcff', roughness: 0.9, map: snow }),
  ice: new THREE.MeshStandardMaterial({ roughness: 0.28, map: ice }),
  frame: new THREE.MeshStandardMaterial({ roughness: 0.35 }),
};
const MATTE = {
  snow: new THREE.MeshLambertMaterial({ color: '#f8fcff', map: cheap(snow) }),
  ice: new THREE.MeshLambertMaterial({ map: cheap(ice) }),
  frame: new THREE.MeshLambertMaterial(),
};
export type BoardPart = keyof typeof SHINY;
export const boardFinish = (shiny: boolean): Record<BoardPart, THREE.Material> => (shiny ? SHINY : MATTE);

export const groundMaterial = new THREE.MeshLambertMaterial({ vertexColors: true });

/** Cada tres noches cambian los colores del tablero y del cielo. */
const ACTS = [
  { sky: '#101f42', ice: '#6cc3f7', frame: '#b3202f', ground: '#8fb2ec' },
  { sky: '#08262a', ice: '#4fd3a6', frame: '#7a2f8a', ground: '#6fc3bd' },
  { sky: '#230f33', ice: '#b98cf5', frame: '#1c7a4c', ground: '#a98ae0' },
];

export function applyAct(night: number, scene: THREE.Scene): void {
  const act = ACTS[Math.floor((night - 1) / 3) % ACTS.length];
  for (const finish of [SHINY, MATTE]) {
    finish.ice.color.set(act.ice);
    finish.frame.color.set(act.frame);
  }
  groundMaterial.color.set(act.ground);
  (scene.background as THREE.Color).set(act.sky);
  scene.fog!.color.set(act.sky);
}
