import * as THREE from 'three';
import { palette } from './palette';
import { cheap, iceTexture, snowTexture } from './textures';

const snow = snowTexture();
const ice = iceTexture();

/** Materiales del tablero: con reflejos, o mates para equipos que dibujan con el procesador. */
const SHINY = {
  snow: new THREE.MeshStandardMaterial({ color: palette.snow, roughness: 0.9, map: snow }),
  ice: new THREE.MeshStandardMaterial({ roughness: 0.28, map: ice }),
  frame: new THREE.MeshStandardMaterial({ roughness: 0.35 }),
};
const MATTE = {
  snow: new THREE.MeshLambertMaterial({ color: palette.snow, map: cheap(snow) }),
  ice: new THREE.MeshLambertMaterial({ map: cheap(ice) }),
  frame: new THREE.MeshLambertMaterial(),
};
export type BoardPart = keyof typeof SHINY;
export const boardFinish = (shiny: boolean): Record<BoardPart, THREE.Material> => (shiny ? SHINY : MATTE);

export const groundMaterial = new THREE.MeshLambertMaterial({ vertexColors: true });

export function applyAct(night: number, scene: THREE.Scene): void {
  const act = palette.acts[Math.floor((night - 1) / 3) % palette.acts.length];
  for (const finish of [SHINY, MATTE]) {
    finish.ice.color.set(act.ice);
    finish.frame.color.set(act.frame);
  }
  groundMaterial.color.set(act.ground);
  (scene.background as THREE.Color).set(act.sky);
  scene.fog!.color.set(act.sky);
}
