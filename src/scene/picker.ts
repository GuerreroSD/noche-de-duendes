import * as THREE from 'three';
import { squareToWorld } from './coords';

const CLICK_TOLERANCE = 8;
const CENTER_RADIUS = 0.2;

export interface Picked {
  /** Casillas de las piezas que atraviesa el clic, de la más cercana a la más lejana. */
  pieces: number[];
  board: number | null;
  /** El clic cae sobre la marca del centro de la casilla, aunque la tape una pieza. */
  centered: boolean;
}

/** Casilla de un objeto o del personaje del que forma parte. */
function squareOf(object: THREE.Object3D | null): number | null {
  for (let o = object; o; o = o.parent) if (typeof o.userData.square === 'number') return o.userData.square;
  return null;
}

/**
 * Traduce clics a casillas: las de las piezas que atraviesa y la del tablero que hay detrás,
 * porque una pieza alta puede tapar a otra.
 */
export function createPicker(
  canvas: HTMLCanvasElement,
  camera: THREE.Camera,
  targets: { pieces: THREE.Object3D; board: THREE.Object3D },
  handlers: { click(picked: Picked, event: PointerEvent): void; hover(picked: Picked): void },
): void {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function pick(event: PointerEvent): Picked {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2,
    );
    raycaster.setFromCamera(pointer, camera);
    const squares = raycaster.intersectObject(targets.pieces).map((hit) => squareOf(hit.object));
    const ground = raycaster.intersectObject(targets.board).find((hit) => squareOf(hit.object) !== null);
    const board = squareOf(ground?.object ?? null);
    const offset = board === null ? Infinity : squareToWorld(board).sub(ground!.point).setY(0).length();
    const pieces = [...new Set(squares)].filter((square) => square !== null);
    return { pieces, board, centered: offset < CENTER_RADIUS };
  }

  let down: { id: number; x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (event) => {
    // Un segundo dedo es un gesto de cámara, no un clic.
    down = event.isPrimary && event.button === 0 ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
  });
  canvas.addEventListener('pointercancel', () => (down = null));
  canvas.addEventListener('pointerup', (event) => {
    if (!down || down.id !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - down.x, event.clientY - down.y);
    down = null;
    if (distance <= CLICK_TOLERANCE) handlers.click(pick(event), event);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse' && event.buttons === 0) handlers.hover(pick(event));
  });
}
