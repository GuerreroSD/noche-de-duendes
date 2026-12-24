import * as THREE from 'three';
import { squareToWorld } from './coords';
import { type BoardPart, boardFinish, groundMaterial } from './themes';

const FRAME_WIDTH = 0.6;
const FRAME_HEIGHT = 0.35;
const BULBS = ['#ff4d5e', '#ffd23f', '#3fd07f', '#4bb8ff', '#ff8ae2'].map((color) => new THREE.Color(color));

function createLabel(text: string): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff3d6';
  ctx.font = '700 84px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 68);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.36),
    new THREE.MeshLambertMaterial({ map: texture, transparent: true }),
  );
  label.rotation.x = -Math.PI / 2;
  return label;
}

/** Tablero de nieve y hielo. Cada casilla guarda su número para reconocer los clics. */
export function createBoard(): THREE.Group {
  const board = new THREE.Group();
  const finish = boardFinish(true);
  // Varios recortes de la textura evitan que todas las casillas parezcan iguales.
  const geometries = Array.from({ length: 11 }, (_, i) => {
    const geometry = new THREE.BoxGeometry(1, 0.1, 1);
    const { uv } = geometry.attributes;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.45 + i * 0.37, uv.getY(k) * 0.45 + i * 0.61);
    return geometry;
  });
  for (let square = 0; square < 64; square++) {
    const [file, rank] = [square & 7, square >> 3];
    const part: BoardPart = (file + rank) % 2 === 0 ? 'ice' : 'snow';
    const tile = new THREE.Mesh(geometries[(file * 3 + rank * 5) % geometries.length], finish[part]);
    tile.userData.part = part;
    tile.position.copy(squareToWorld(square)).setY(-0.05);
    tile.receiveShadow = true;
    tile.userData.square = square;
    board.add(tile);
  }

  // Marco macizo: queda bajo las casillas y sobresale por los lados.
  const outer = 8 + FRAME_WIDTH * 2;
  const base = new THREE.Mesh(new THREE.BoxGeometry(outer, FRAME_HEIGHT, outer), finish.frame);
  base.userData.part = 'frame';
  base.position.y = -0.03 - FRAME_HEIGHT / 2;
  base.castShadow = base.receiveShadow = true;
  board.add(base);

  const edge = 4 + FRAME_WIDTH * 0.42;
  for (let i = 0; i < 8; i++) {
    const { x, z } = squareToWorld(i * 9);
    for (const [text, px, pz] of [['abcdefgh'[i], x, edge], [String(i + 1), -edge, z]] as const) {
      const label = createLabel(text);
      label.position.set(px, -0.025, pz);
      board.add(label);
    }
  }
  return board;
}

/** Cambia el acabado del tablero según la calidad. */
export function finishBoard(board: THREE.Group, shiny: boolean): void {
  const finish = boardFinish(shiny);
  for (const mesh of board.children as THREE.Mesh[]) {
    const { part } = mesh.userData as { part?: BoardPart };
    if (part) mesh.material = finish[part];
  }
}

/** Nieve de alrededor: clara junto al tablero y oscura a lo lejos, como bajo la luna. */
export function createGround(): THREE.Mesh {
  const size = 60;
  const sides = 40;
  const geometry = new THREE.RingGeometry(0, size, sides, 24);
  const { position } = geometry.attributes;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    // Más anillos cerca del centro, que es lo que se ve.
    const near = Math.hypot(position.getX(i), position.getY(i)) / size;
    position.setXY(i, position.getX(i) * near, position.getY(i) * near);
    const far = near * near;
    const shade = (0.03 + 0.97 * Math.exp(-((far * 4.4) ** 2))) * (0.92 + Math.random() * 0.12);
    // Cada anillo acaba donde empieza: con el mismo tono no se nota la costura.
    const light = i % (sides + 1) === sides ? colors[(i - sides) * 3] : shade;
    colors.fill(light, i * 3, i * 3 + 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(geometry, groundMaterial);
  ground.position.y = -0.38;
  ground.receiveShadow = true;
  return ground;
}

/** Guirnalda alrededor del tablero: cada captura la recorre con un destello. */
export class FairyLights {
  readonly mesh: THREE.InstancedMesh;
  private energy = 0;
  private phase = 0;
  private color = new THREE.Color();

  constructor() {
    const side = 4 + FRAME_WIDTH * 0.86;
    const spots: [number, number][] = [];
    for (let i = 0; i < 9; i++) {
      const k = -side + ((i + 0.5) / 9) * side * 2;
      spots.push([k, side], [side, -k], [-k, -side], [-side, k]);
    }
    // En orden alrededor, para que el destello corra.
    spots.sort(([ax, az], [bx, bz]) => Math.atan2(az, ax) - Math.atan2(bz, bx));
    this.mesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.085, 12, 9),
      new THREE.MeshBasicMaterial({ toneMapped: false }),
      spots.length,
    );
    const matrix = new THREE.Matrix4();
    spots.forEach(([x, z], i) => this.mesh.setMatrixAt(i, matrix.makeTranslation(x, 0.03, z)));
    this.paint();
  }

  /** `strength` de 0 a 1: cuánto brillan y cuánto tardan en apagarse. */
  flash(strength: number): void {
    this.energy = Math.max(this.energy, Math.min(1.6, 0.4 + strength * 1.2));
  }

  tick(dt: number): boolean {
    if (this.energy === 0) return false;
    this.energy = Math.max(0, this.energy - dt * 0.8);
    this.phase += dt * 11;
    this.paint();
    return true;
  }

  private paint(): void {
    for (let i = 0; i < this.mesh.count; i++) {
      const wave = Math.max(0, Math.sin(i * 0.7 - this.phase));
      const glow = 0.5 + Math.min(1, this.energy) * (wave * 1.1 - 0.15);
      this.mesh.setColorAt(i, this.color.copy(BULBS[i % BULBS.length]).multiplyScalar(glow).addScalar(Math.max(0, glow - 1) * 0.5));
    }
    this.mesh.instanceColor!.needsUpdate = true;
  }
}
