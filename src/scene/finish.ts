import * as THREE from 'three';
import type { Color } from '../game/rules';
import { palette } from './palette';

/** Contorno de luz fría, como de nieve: separa a los personajes del tablero. */
const RIM = /* glsl */ `
  float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
  outgoingLight += rim * (0.06 + 0.7 * diffuseColor.rgb) * vec3(${palette.rim});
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

/** Convertido en cubito de hielo, o en gelatina. */
const icy = new THREE.MeshStandardMaterial({ color: palette.frozen.shiny, roughness: 0.12 });
const icyMatte = new THREE.MeshLambertMaterial({ color: palette.frozen.matte });
icy.onBeforeCompile = icyMatte.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', RIM);
};

/** Lo que tapa a un personaje está al menos a esta distancia; lo que está más cerca es él mismo. */
const GAP = 0.9;

/** Holograma que solo se pinta donde otro lo tapa, y una vez por píxel aunque se solapen las partes. */
function ghostly(color: string, opacity: number, layer: number, striped: boolean): THREE.Material {
  const material = new THREE.MeshBasicMaterial({
    color, opacity, transparent: true, toneMapped: false, fog: false,
    depthFunc: THREE.GreaterDepth, depthWrite: false,
    stencilWrite: true, stencilRef: layer, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
  });
  // Se compara como si estuviera algo más cerca: así no se dibuja sobre su propio cuerpo.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = `varying float vLevel;\n${shader.vertexShader}`.replace('#include <project_vertex>', /* glsl */ `
      #include <project_vertex>
      vLevel = mvPosition.y;
      vec4 nearer = projectionMatrix * vec4(mvPosition.xyz * (1.0 - ${GAP} / length(mvPosition.xyz)), 1.0);
      gl_Position.z = nearer.z / nearer.w * gl_Position.w;`);
    if (!striped) return;
    // Las líneas dejan ver también a quien está delante.
    shader.fragmentShader = `varying float vLevel;\n${shader.fragmentShader}`.replace(
      '#include <opaque_fragment>',
      'diffuseColor.a *= mix(0.22, 1.0, step(0.5, fract(vLevel * 13.0)));\n#include <opaque_fragment>',
    );
  };
  material.customProgramCacheKey = () => `ghost${striped}`;
  return material;
}

export const GHOSTS: Record<Color, { body: THREE.Material; eyes: THREE.Material }> = {
  w: { body: ghostly('#58d3ff', 0.8, 1, true), eyes: ghostly('#ffffff', 1, 2, false) },
  b: { body: ghostly('#a23dff', 0.85, 1, true), eyes: ghostly('#fff04d', 1, 2, false) },
};

export const finishFor = (shiny: boolean): THREE.Material => (shiny ? glossy : matte);
export const iceFor = (shiny: boolean): THREE.Material => (shiny ? icy : icyMatte);
