import * as THREE from 'three';

const SIZE = 256;

/** Ruido suave que se repite sin costuras cada `period` celdas. */
function createNoise(seed: number): (u: number, v: number, period: number, octaves: number) => number {
  const hash = (x: number, y: number) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const noise = (u: number, v: number, period: number) => {
    const [x, y] = [u * period, v * period];
    const [x0, y0] = [Math.floor(x), Math.floor(y)];
    const [fx, fy] = [THREE.MathUtils.smoothstep(x - x0, 0, 1), THREE.MathUtils.smoothstep(y - y0, 0, 1)];
    const at = (i: number, j: number) => hash((x0 + i) % period, (y0 + j) % period);
    const { lerp } = THREE.MathUtils;
    return lerp(lerp(at(0, 0), at(1, 0), fx), lerp(at(0, 1), at(1, 1), fx), fy);
  };
  return (u, v, period, octaves) => {
    let sum = 0;
    let total = 0;
    for (let o = 0; o < octaves; o++) {
      sum += noise(u, v, period << o) / (1 << o);
      total += 1 / (1 << o);
    }
    return sum / total;
  };
}

/** Textura en grises: el color lo pone el material. */
function createTexture(brightness: (u: number, v: number) => number): THREE.Texture {
  const data = new Uint8Array(SIZE * SIZE * 4);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const value = Math.min(1, brightness((i % SIZE) / SIZE, Math.floor(i / SIZE) / SIZE)) * 255;
    data.set([value, value, value, 255], i * 4);
  }
  const texture = new THREE.DataTexture(data, SIZE, SIZE);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/** Nieve pisada: ondas suaves y grano fino. */
export function snowTexture(): THREE.Texture {
  const noise = createNoise(11);
  return createTexture((u, v) => 0.86 + 0.1 * noise(u, v, 4, 3) + 0.06 * noise(u, v, 64, 1));
}

/** Hielo: nubes de escarcha y grietas claras. */
export function iceTexture(): THREE.Texture {
  const noise = createNoise(29);
  return createTexture((u, v) => {
    const crack = 1 - Math.abs(2 * noise(u, v, 3, 4) - 1);
    return 0.74 + 0.16 * noise(u, v, 4, 3) + 0.4 * crack ** 24;
  });
}

/** La misma textura, leída de la forma más barata. */
export function cheap(texture: THREE.Texture): THREE.Texture {
  const copy = texture.clone();
  copy.anisotropy = 1;
  copy.minFilter = THREE.LinearMipmapNearestFilter;
  copy.needsUpdate = true;
  return copy;
}
