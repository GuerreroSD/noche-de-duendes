import { pick } from '../editions';

interface Palette {
  /** Colores del tablero y del cielo: cambian cada tres noches. `ice` es la casilla oscura. */
  acts: { sky: string; ice: string; frame: string; ground: string }[];
  /** Casilla clara. */
  snow: string;
  label: string;
  bulbs: string[];
  confetti: string[];
  /** Lo que levantan al aterrizar. */
  dust: string[];
  /** Contorno de luz de los personajes, en rojo, verde y azul. */
  rim: string;
  sun: string;
  /** Color del enemigo mientras pierde el turno. */
  frozen: { shiny: string; matte: string };
  /** Fondo de los retratos. */
  portraits: { w: string; b: string };
}

export const palette = pick<Palette>({
  christmas: {
    acts: [
      { sky: '#101f42', ice: '#6cc3f7', frame: '#b3202f', ground: '#8fb2ec' },
      { sky: '#08262a', ice: '#4fd3a6', frame: '#7a2f8a', ground: '#6fc3bd' },
      { sky: '#230f33', ice: '#b98cf5', frame: '#1c7a4c', ground: '#a98ae0' },
    ],
    snow: '#f8fcff',
    label: '#fff3d6',
    bulbs: ['#ff4d5e', '#ffd23f', '#3fd07f', '#4bb8ff', '#ff8ae2'],
    confetti: ['#ff3b4e', '#ffd23f', '#3fd07f', '#4bb8ff', '#ffffff', '#ff8ae2'],
    dust: ['#ffffff', '#e4f2ff'],
    rim: '0.7, 0.86, 1.0',
    sun: '#fff0d8',
    frozen: { shiny: '#7fd0ff', matte: '#8fd4ff' },
    portraits: { w: '#2f6bc0', b: '#6a2a78' },
  },
  halloween: {
    acts: [
      { sky: '#1a0f33', ice: '#8a5cd6', frame: '#d9601a', ground: '#54438a' },
      { sky: '#0a2420', ice: '#3f9e8c', frame: '#5b2a86', ground: '#3b6a5c' },
      { sky: '#2e0d12', ice: '#d9632f', frame: '#3a2352', ground: '#7a423e' },
    ],
    snow: '#f3e4c8',
    label: '#fff0cf',
    bulbs: ['#ff8a1f', '#a45cff', '#8df03a', '#ffd23f', '#ff4f8b'],
    confetti: ['#ff8a1f', '#a45cff', '#8df03a', '#ffd23f', '#ffffff', '#2a1b3d'],
    dust: ['#cdb7ea', '#a48fc8'],
    rim: '0.88, 0.76, 1.0',
    sun: '#ffe2c2',
    frozen: { shiny: '#7be83a', matte: '#8fe85a' },
    portraits: { w: '#4a3796', b: '#6e2338' },
  },
  newyear: {
    acts: [
      { sky: '#0a1030', ice: '#4c6be0', frame: '#d8a02a', ground: '#3d4c8c' },
      { sky: '#260a30', ice: '#cf4f9f', frame: '#27408f', ground: '#70407f' },
      { sky: '#06222e', ice: '#22a5b8', frame: '#8a2f9c', ground: '#2f6a80' },
    ],
    snow: '#fbf4e2',
    label: '#fff6dc',
    bulbs: ['#ffd23f', '#ff4f9a', '#4bd8ff', '#ffffff', '#a45cff'],
    confetti: ['#ffd23f', '#ffb02e', '#ff4f9a', '#4bd8ff', '#ffffff', '#a45cff'],
    dust: ['#ffe9a8', '#cfd8ff'],
    rim: '0.86, 0.86, 1.0',
    sun: '#ffeccc',
    frozen: { shiny: '#b4c3e2', matte: '#c0cde8' },
    portraits: { w: '#2c49a8', b: '#5d4a52' },
  },
});
