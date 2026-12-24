import * as THREE from 'three';

/** Contorno de luz fría, como de nieve: separa a los personajes del tablero. */
const RIM = /* glsl */ `
  float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
  outgoingLight += rim * (0.06 + 0.7 * diffuseColor.rgb) * vec3(0.7, 0.86, 1.0);
  #include <opaque_fragment>`;

/** El canal alfa del color de cada vértice guarda el brillo: así basta un material para todo. */
const glossy = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
glossy.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.14, vColor.a);')
    .replace('#include <opaque_fragment>', RIM);
};

/** Sin brillos: para equipos que dibujan con el procesador. */
const matte = new THREE.MeshLambertMaterial({ vertexColors: true });
matte.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', RIM);
};

/** Convertido en cubito de hielo. */
const icy = new THREE.MeshStandardMaterial({ color: '#7fd0ff', roughness: 0.12 });
const icyMatte = new THREE.MeshLambertMaterial({ color: '#8fd4ff' });
icy.onBeforeCompile = icyMatte.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', RIM);
};

export const finishFor = (shiny: boolean): THREE.Material => (shiny ? glossy : matte);
export const iceFor = (shiny: boolean): THREE.Material => (shiny ? icy : icyMatte);
