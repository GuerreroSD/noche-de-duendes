import * as THREE from 'three';
import { squareToWorld } from './coords';
import { palette } from './palette';

interface Effect {
  age: number;
  delay: number;
  life: number;
  object: THREE.Mesh;
  update(t: number, dt: number): void;
}

const CONFETTI = {
  geometry: new THREE.PlaneGeometry(0.09, 0.06),
  material: new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }),
  colors: palette.confetti,
};
const SNOW = {
  geometry: new THREE.IcosahedronGeometry(0.05, 0),
  material: new THREE.MeshLambertMaterial(),
  colors: palette.dust,
};
const FIRE = {
  geometry: new THREE.IcosahedronGeometry(0.1, 0),
  material: new THREE.MeshBasicMaterial({ toneMapped: false }),
  colors: ['#ffef9a', '#ffb02e', '#ff6a1f', '#ff3b2e'],
};
const SPARK = { ...FIRE, geometry: new THREE.IcosahedronGeometry(0.07, 0), colors: palette.confetti };
const RING = new THREE.RingGeometry(0.42, 0.52, 64).rotateX(-Math.PI / 2);

interface Burst {
  count: number;
  delay: number;
  life: number;
  /** Velocidad hacia los lados y hacia arriba. */
  spread: number;
  rise: number;
  gravity: number;
  height: number;
}

/** Efectos breves: confeti, nieve levantada, fuego y ondas. */
export class Effects {
  readonly group = new THREE.Group();
  private effects: Effect[] = [];
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /** Confeti; cuanto mayor es el combo, más cae. */
  confetti(square: number, amount: number, delay = 0.25): void {
    this.burst(square, CONFETTI, { count: Math.min(110, amount), delay, life: 1.25, spread: 2.2, rise: 4.6, gravity: 8, height: 0.4 });
  }

  /** Fuego artificial en el cielo: estalla y cae despacio. */
  firework(at: THREE.Vector3, big = false): void {
    this.burst(at, SPARK, { count: big ? 90 : 55, delay: 0, life: 1.6, spread: big ? 3.2 : 2.2, rise: 2.6, gravity: 2.2, height: 0 });
  }

  /** Nieve que salta al aterrizar. */
  puff(square: number, delay: number, amount = 12): void {
    this.burst(square, SNOW, { count: amount, delay, life: 0.55, spread: 2.1, rise: 1.5, gravity: 7, height: 0.05 });
  }

  explode(square: number, delay: number): void {
    this.burst(square, FIRE, { count: 46, delay, life: 0.6, spread: 3.6, rise: 4.2, gravity: 4, height: 0.35 });
    this.wave(square, '#ffb02e', delay, 3.4);
  }

  /** Aro que se expande sobre el tablero. */
  wave(square: number, color: string, delay = 0.25, reach = 1.8): void {
    if (this.reduced.matches) return;
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false });
    const ring = new THREE.Mesh(RING, material);
    ring.position.copy(squareToWorld(square)).setY(0.04);
    ring.renderOrder = 10;
    this.add(ring, 0.7, delay, (t) => {
      ring.scale.setScalar(1 + (1 - (1 - t) ** 2) * reach);
      material.opacity = 1 - t;
    });
  }

  private burst(from: number | THREE.Vector3, look: typeof SNOW | typeof CONFETTI | typeof FIRE, { count, delay, life, spread, rise, gravity, height }: Burst): void {
    if (this.reduced.matches) return;
    const bits = new THREE.InstancedMesh(look.geometry, look.material, count);
    bits.frustumCulled = false;
    const origin = typeof from === 'number' ? squareToWorld(from).setY(height) : from;
    const color = new THREE.Color();
    const parts = Array.from({ length: count }, (_, i) => {
      bits.setColorAt(i, color.set(look.colors[i % look.colors.length]));
      const angle = Math.random() * Math.PI * 2;
      const speed = spread * (0.25 + Math.random() * 0.75);
      return {
        position: origin.clone(),
        velocity: new THREE.Vector3(Math.cos(angle) * speed, rise * (0.5 + Math.random() * 0.6), Math.sin(angle) * speed),
        spin: Math.random() * 6,
        size: 0.6 + Math.random() * 0.8,
      };
    });
    const dummy = new THREE.Object3D();
    this.add(bits, life, delay, (t, dt) => {
      parts.forEach((part, i) => {
        part.velocity.y -= gravity * dt;
        part.position.addScaledVector(part.velocity, dt);
        if (part.position.y < 0.02) {
          part.position.y = 0.02;
          part.velocity.set(0, 0, 0);
        }
        dummy.position.copy(part.position);
        dummy.rotation.set(part.spin + t * 14, part.spin * 2 + t * 9, 0);
        dummy.scale.setScalar(part.size * (1 - t ** 4));
        dummy.updateMatrix();
        bits.setMatrixAt(i, dummy.matrix);
      });
      bits.instanceMatrix.needsUpdate = true;
    });
  }

  tick(dt: number): boolean {
    if (this.effects.length === 0) return false;
    let visible = false;
    this.effects = this.effects.filter((effect) => {
      effect.age += dt;
      const t = (effect.age - effect.delay) / effect.life;
      if (t >= 1) {
        this.remove(effect.object);
        visible = true;
        return false;
      }
      effect.object.visible = t > 0;
      if (t > 0) {
        visible = true;
        effect.update(t, Math.min(dt, 0.05));
      }
      return true;
    });
    return visible;
  }

  clear(): void {
    for (const { object } of this.effects) this.remove(object);
    this.effects = [];
  }

  private add(object: THREE.Mesh, life: number, delay: number, update: Effect['update']): void {
    object.visible = false;
    this.group.add(object);
    this.effects.push({ age: 0, delay, life, object, update });
  }

  private remove(object: THREE.Mesh): void {
    this.group.remove(object);
    if (object instanceof THREE.InstancedMesh) object.dispose();
    else (object.material as THREE.Material).dispose();
  }
}
