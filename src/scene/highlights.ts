import * as THREE from 'three';
import { squareToWorld } from './coords';

export interface Marks {
  selected?: number | null;
  quiet?: number[];
  /** Destinos donde la pieza podría ser capturada. */
  risky?: number[];
  captures?: number[];
  lastMove?: number[];
  check?: number | null;
}

const flat = (geometry: THREE.BufferGeometry) => geometry.rotateX(-Math.PI / 2);
const SQUARE = flat(new THREE.PlaneGeometry(1, 1));
const DOT = flat(new THREE.CircleGeometry(0.16, 32));
const RING = flat(new THREE.RingGeometry(0.4, 0.485, 48));

const material = (color: string, opacity: number, depthTest = true) =>
  new THREE.MeshBasicMaterial({ color, opacity, depthTest, transparent: true, depthWrite: false, toneMapped: false });

const MATERIALS = {
  last: material('#ffd23f', 0.42),
  selected: material('#4fd06a', 0.65),
  move: material('#17a34a', 0.9),
  /** Deja ver la marca a través de una pieza que la tape. */
  ghost: material('#17a34a', 0.45, false),
  risky: material('#ff8a00', 0.95),
  riskyGhost: material('#ff8a00', 0.45, false),
  capture: material('#ff2e2e', 0.95),
  check: material('#ff2d1a', 0.65),
};

/** Marcas sobre las casillas: selección, destinos, última jugada y peligro. */
export class Highlights {
  readonly group = new THREE.Group();

  set({ selected = null, quiet = [], risky = [], captures = [], lastMove = [], check = null }: Marks): void {
    this.group.clear();
    let layer = 1;
    const add = (squares: (number | null)[], geometry: THREE.BufferGeometry, mat: THREE.Material) => {
      for (const square of squares) {
        if (square === null) continue;
        const mark = new THREE.Mesh(geometry, mat);
        mark.position.copy(squareToWorld(square));
        mark.position.y += 0.003 * layer;
        mark.renderOrder = layer;
        this.group.add(mark);
      }
      layer++;
    };
    add(lastMove, SQUARE, MATERIALS.last);
    add([check], SQUARE, MATERIALS.check);
    add([selected], SQUARE, MATERIALS.selected);
    add(quiet, DOT, MATERIALS.move);
    add(risky, DOT, MATERIALS.risky);
    add(captures, RING, MATERIALS.capture);
    add(quiet, DOT, MATERIALS.ghost);
    add(risky, DOT, MATERIALS.riskyGhost);
  }
}
