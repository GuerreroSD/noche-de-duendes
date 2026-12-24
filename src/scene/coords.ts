import { Vector3 } from 'three';

/** Centro de una casilla. Miden 1 unidad: a1 (la 0) queda abajo a la izquierda, con y = 0. */
export function squareToWorld(square: number): Vector3 {
  return new Vector3((square & 7) - 3.5, 0, 3.5 - (square >> 3));
}
