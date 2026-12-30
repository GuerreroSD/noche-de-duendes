import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { palette } from './palette';

export type Quality = 'low' | 'medium' | 'high';

const QUALITY: Record<Quality, { pixelRatio: number; shadow: number; reflections: boolean }> = {
  low: { pixelRatio: 1, shadow: 0, reflections: false },
  medium: { pixelRatio: 1.5, shadow: 1024, reflections: true },
  high: { pixelRatio: 2, shadow: 2048, reflections: true },
};

/**
 * Si el equipo no llega, se baja un poco la resolución. En calidad media y alta el cambio es
 * permanente y nunca por debajo de un píxel real por píxel de página: alternar entre nítido y
 * borroso molesta más que perder algo de detalle. En baja solo se nota al girar la cámara.
 */
const STEP = 0.8;
const FOV = 32;
const SUN = 2.7;
const AMBIENT = 1.7;
const MAX_LEVEL = 3;
const SLOW_FRAME = 1 / 26;
/** Fotogramas en movimiento que se miden antes de decidir. */
const SAMPLE = 24;
/** Segundos de cámara quieta antes de recuperar la nitidez. */
const SETTLE = 0.15;

/** true si el navegador dibuja con el procesador, sin tarjeta gráfica. */
export function isSoftwareRendering(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return false;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /basic render|swiftshader|llvmpipe|software/i.test(gpu);
}

/** Quien prefiere menos movimiento no ve acercamientos, confeti ni cámara lenta. */
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = (): boolean => calm.matches;

/** Puntos que deben verse siempre: las esquinas del tablero y las cabezas de la última fila. */
const FIT_POINTS = [-4.6, 4.6].flatMap((x) => [
  new THREE.Vector3(x, 0, 4.6),
  new THREE.Vector3(x * 0.85, 1.6, -3.5),
  new THREE.Vector3(x, 0, -4.6),
]);

/** Plano de cine. */
export interface Shot {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  /** Luz de la escena: 1 es la normal. */
  light: number;
}

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  setQuality(quality: Quality): void;
  /** Pone la cámara donde diga la cinemática; con null, la devuelve al juego. */
  shoot(shot: Shot | null): void;
  /** Pide un nuevo fotograma con las sombras al día: solo se dibuja cuando algo cambia. */
  invalidate(): void;
  /** Pequeño acercamiento de golpe, para dar fuerza a un momento. */
  punch(amount: number): void;
  /** Retrato cuadrado de una figura, como imagen. */
  portrait(figure: THREE.Object3D, height: number, background: string): string;
  /** `tick` recibe los segundos transcurridos y devuelve true mientras haya animación. */
  start(tick: (dt: number) => boolean): void;
}

export function createStage(canvas: HTMLCanvasElement, antialias: boolean): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias, stencil: true });
  renderer.shadowMap.enabled = true;
  // Ni la cámara ni los gestos cambian las sombras: solo se recalculan si alguien se mueve.
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  const fog = new THREE.Fog('#000');
  scene.fog = fog;

  scene.environmentIntensity = 0.5;
  let reflections: THREE.Texture | null = null;
  /** Prepararlos lleva un rato: solo si la calidad los usa. */
  function getReflections(): THREE.Texture {
    if (!reflections) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      reflections = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    }
    return reflections;
  }
  // Sustituye a los reflejos en calidad baja: cuesta mucho menos por píxel.
  const ambient = new THREE.HemisphereLight('#eaf3ff', '#5f6f9c', AMBIENT);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(palette.sun, SUN);
  sun.position.set(-5, 10, 6.5);
  sun.castShadow = true;
  sun.shadow.camera.left = sun.shadow.camera.bottom = -9;
  sun.shadow.camera.right = sun.shadow.camera.top = 9;
  sun.shadow.camera.far = 30;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 120);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 6;
  controls.maxPolarAngle = Math.PI * 0.46; // No bajar del suelo.

  let dirty = true;
  let started = false;
  /** La persona ha movido la cámara: ya no se recoloca sola. */
  let framedByUser = false;
  let dragging = false;
  let filming = false;
  let punched = 0;
  let low = false;
  let maxPixelRatio = 1;
  let level = 0;
  let reducedNow = false;
  let stillFor = Infinity;
  let samples: number[] = [];

  function render(): void {
    dirty = false;
    renderer.render(scene, camera);
  }

  /** Cambiar la resolución vacía el lienzo: hay que dibujar antes de que se muestre. */
  function applyPixelRatio(): void {
    const full = Math.min(window.devicePixelRatio, maxPixelRatio);
    const reduced = full * STEP ** level;
    const ratio = low ? (reducedNow ? reduced : full) : Math.max(reduced, Math.min(1, full));
    if (Math.abs(ratio - renderer.getPixelRatio()) < 0.001) return;
    renderer.setPixelRatio(ratio);
    dirty = true;
  }

  function adapt(dt: number): void {
    if (dt > 0.3) return; // Pestaña oculta o pausa del sistema, no lentitud.
    samples.push(dt);
    if (samples.length < SAMPLE) return;
    // La mediana ignora los tirones sueltos.
    const median = samples.sort((a, b) => a - b)[SAMPLE >> 1];
    samples = [];
    if (median > SLOW_FRAME && level < MAX_LEVEL) {
      level++;
      applyPixelRatio();
    }
  }

  /** Acerca la cámara todo lo posible sin que se salga nada. */
  function frame(): void {
    // En vertical se mira más desde arriba: las casillas quedan más grandes.
    const polar = Math.PI * (camera.aspect < 1 ? 0.15 : 0.195);
    const theta = controls.getAzimuthalAngle();
    const probe = camera.clone();
    const point = new THREE.Vector3();
    const fits = (distance: number) => {
      probe.position.setFromSphericalCoords(distance, polar, 0);
      probe.lookAt(0, 0, 0);
      probe.updateMatrixWorld();
      return FIT_POINTS.every((p) => {
        point.copy(p).project(probe);
        // Arriba se deja sitio para el texto de estado.
        return Math.abs(point.x) < 0.98 && point.y < 0.88 && point.y > -0.97;
      });
    };
    let near = 6;
    let far = 80;
    for (let i = 0; i < 20; i++) {
      const middle = (near + far) / 2;
      if (fits(middle)) far = middle;
      else near = middle;
    }
    controls.maxDistance = far * 1.3;
    fog.near = far + 4.5;
    fog.far = far + 30;
    camera.position.setFromSphericalCoords(far, polar, theta);
    controls.update();
  }

  function resize(): void {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width === 0 || height === 0) return;
    applyPixelRatio();
    renderer.setSize(width, height, false);
    const aspect = width / height;
    // Al girar el móvil el encuadre anterior ya no sirve.
    if (aspect < 1 !== camera.aspect < 1) framedByUser = false;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    if (!framedByUser && !filming) frame();
    if (started) render();
    else dirty = true;
  }

  resize();
  new ResizeObserver(() => resize()).observe(canvas);

  controls.addEventListener('start', () => (dragging = true));
  controls.addEventListener('end', () => (dragging = false));
  controls.addEventListener('change', () => {
    if (dragging) framedByUser = true;
  });

  // Estudio de fotos: su propia luz, sin sombras.
  const studio = new THREE.Scene();
  const lamp = new THREE.DirectionalLight('#fff0d8', 2.7);
  lamp.position.set(-3, 5, 6);
  const fill = new THREE.HemisphereLight('#eaf3ff', '#5f6f9c', 1.7);
  studio.add(lamp, fill);
  studio.background = new THREE.Color();
  studio.environmentIntensity = 0.6;

  return {
    scene,
    camera,
    renderer,
    setQuality(quality) {
      const { pixelRatio, shadow, reflections: reflect } = QUALITY[quality];
      maxPixelRatio = pixelRatio;
      low = quality === 'low';
      level = low ? 1 : 0;
      reducedNow = false;
      samples = [];
      scene.environment = studio.environment = reflect ? getReflections() : null;
      ambient.visible = fill.visible = !reflect;
      renderer.shadowMap.needsUpdate = true;
      sun.castShadow = shadow > 0;
      if (shadow > 0) sun.shadow.mapSize.set(shadow, shadow);
      // Obliga a recrear el mapa de sombras con el tamaño nuevo.
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      resize();
    },
    shoot(shot) {
      if (!shot) {
        if (!filming) return;
        filming = false;
        controls.enabled = true;
        framedByUser = false;
        camera.fov = FOV;
        sun.intensity = SUN;
        scene.environmentIntensity = 0.5;
        ambient.intensity = AMBIENT;
        controls.target.set(0, 0, 0);
        camera.position.set(0, 10, 10);
        resize();
        return;
      }
      filming = true;
      controls.enabled = false;
      fog.near = 14;
      fog.far = 46;
      camera.position.copy(shot.position);
      // En pantallas estrechas se abre el plano para que quepan los mismos.
      const wide = Math.min(2.1, Math.max(1, 1.35 / camera.aspect));
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(shot.fov / 2)) * wide));
      camera.lookAt(shot.target);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      sun.intensity = SUN * shot.light;
      scene.environmentIntensity = 0.5 * shot.light;
      ambient.intensity = AMBIENT * shot.light;
    },
    invalidate() {
      dirty = true;
      renderer.shadowMap.needsUpdate = true;
    },
    punch(amount) {
      if (!reducedMotion()) punched = Math.min(0.09, Math.max(punched, amount));
    },
    portrait(figure, height, background) {
      const size = 144;
      const eye = new THREE.PerspectiveCamera(24, 1, 0.1, 20);
      // De cintura para arriba.
      const middle = new THREE.Vector3(0, height * 0.62, 0);
      eye.position.set(0, height * 0.18, height * 2.15).add(middle);
      eye.lookAt(middle);
      (studio.background as THREE.Color).set(background);
      studio.add(figure);
      // Se dibuja en una esquina del lienzo y se copia antes de que llegue a verse.
      renderer.setViewport(0, 0, size, size);
      renderer.setScissor(0, 0, size, size);
      renderer.setScissorTest(true);
      renderer.render(studio, eye);
      const photo = document.createElement('canvas');
      photo.width = photo.height = size;
      const side = size * renderer.getPixelRatio();
      photo.getContext('2d')!.drawImage(canvas, 0, canvas.height - side, side, side, 0, 0, size, size);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, canvas.clientWidth, canvas.clientHeight);
      studio.remove(figure);
      render();
      return photo.toDataURL();
    },
    start(tick) {
      let last = performance.now();
      let wasMoving = false;
      started = true;
      renderer.setAnimationLoop(() => {
        const now = performance.now();
        const dt = (now - last) / 1000;
        last = now;
        const animating = tick(dt) || punched > 0;
        if (punched > 0) {
          punched = punched < 0.001 ? 0 : punched * 0.0008 ** Math.min(dt, 0.1);
          camera.zoom = 1 + punched;
          camera.updateProjectionMatrix();
        }
        // La misma inercia con pocos o muchos fotogramas por segundo.
        controls.dampingFactor = 1 - 0.95 ** (dt * 60);
        const cameraMoving = filming || controls.update();
        const moving = animating || cameraMoving;
        stillFor = cameraMoving ? 0 : stillFor + dt;
        if (low && reducedNow !== stillFor < SETTLE) {
          reducedNow = !reducedNow;
          applyPixelRatio();
        }
        if (!moving && !dirty) {
          wasMoving = false;
          return;
        }
        // El primer fotograma tras una pausa no mide nada útil.
        if (moving && wasMoving) adapt(dt);
        wasMoving = moving;
        render();
      });
    },
  };
}
