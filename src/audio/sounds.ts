import { edition } from '../editions';
import type { Mixer } from './mixer';
import { hiss, tone } from './synth';

/** Efectos de dibujos animados, sintetizados: no hacen falta archivos. */
export class Sounds {
  constructor(private mixer: Mixer) {}

  private play(delay: number, draw: (out: AudioNode, at: number) => void): void {
    const line = this.mixer.line('effects');
    if (line) draw(line, line.context.currentTime + delay);
  }

  /** Saltito: silbido corto hacia arriba. */
  jump(power = 0.5): void {
    this.play(0, (out, at) => {
      tone(out, at, 240 + power * 90, { type: 'sine', volume: 0.16, length: 0.2, slide: 560 + power * 420 });
    });
  }

  /** Aterrizaje en la nieve. */
  land(delay: number, weight = 0.5): void {
    this.play(delay, (out, at) => {
      tone(out, at, 150 - weight * 50, { type: 'sine', volume: 0.32 + weight * 0.25, length: 0.16, slide: 52 });
      hiss(out, at, 'bandpass', 1500, 0.2, 0.09);
      hiss(out, at + 0.03, 'highpass', 4200, 0.06, 0.12);
    });
  }

  /** Porrazo de tebeo. */
  bonk(delay: number, power = 0.5): void {
    this.play(delay, (out, at) => {
      tone(out, at, 420 + Math.random() * 120, { type: 'square', volume: 0.1, length: 0.11, slide: 90, bright: 2600 });
      tone(out, at, 200, { type: 'sine', volume: 0.5 + power * 0.2, length: 0.22, slide: 44 });
      hiss(out, at, 'bandpass', 1900, 0.45, 0.08);
    });
  }

  /** Silbato de émbolo: alguien sale volando. */
  fly(delay: number): void {
    this.play(delay, (out, at) => {
      const top = 1500 + Math.random() * 400;
      tone(out, at, top * 0.6, { type: 'sine', volume: 0.09, length: 0.22, slide: top });
      tone(out, at + 0.2, top, { type: 'sine', volume: 0.11, length: 0.75, slide: 260 });
    });
  }

  /** Muelle. */
  boing(delay = 0): void {
    this.play(delay, (out, at) => {
      const spring = tone(out, at, 190, { type: 'triangle', volume: 0.3, length: 0.6 });
      for (let i = 0; i < 9; i++) {
        const swing = (i % 2 ? -1 : 1) * (1 - i / 9) * 90;
        spring.frequency.linearRampToValueAtTime(210 + swing, at + (i + 1) * 0.055);
      }
    });
  }

  /** Cascabeles; en Halloween, huesos que entrechocan. */
  jingle(delay = 0): void {
    this.play(delay, (out, at) => {
      if (edition === 'halloween') {
        for (let i = 0; i < 7; i++) {
          const when = at + i * 0.06 + Math.random() * 0.02;
          tone(out, when, 900 + Math.random() * 900, { type: 'triangle', volume: 0.16, length: 0.07 });
          hiss(out, when, 'bandpass', 2600, 0.12, 0.03);
        }
        return;
      }
      for (let i = 0; i < 6; i++) {
        tone(out, at + i * 0.055 + Math.random() * 0.02, 4200 + Math.random() * 2600, { type: 'triangle', volume: 0.05, length: 0.16 });
      }
    });
  }

  boom(delay: number): void {
    this.play(delay, (out, at) => {
      tone(out, at, 130, { type: 'sine', volume: 0.95, length: 0.55, slide: 28 });
      hiss(out, at, 'lowpass', 2600, 0.8, 0.5, 120);
      hiss(out, at + 0.05, 'highpass', 3000, 0.14, 0.4);
    });
  }

  alarm(delay = 0): void {
    this.play(delay, (out, at) => {
      for (const i of [0, 1, 2]) tone(out, at + i * 0.13, i % 2 ? 740 : 988, { type: 'square', volume: 0.06, length: 0.13, bright: 3200 });
    });
  }

  /** Notas que suben con el combo. */
  combo(level: number, delay = 0): void {
    const scale = [0, 2, 4, 7, 9];
    const note = Math.min(level, 15);
    const frequency = 523 * 2 ** ((scale[note % 5] + 12 * Math.floor(note / 5)) / 12);
    this.play(delay, (out, at) => {
      this.bell(out, at, frequency, 0.17);
      this.bell(out, at + 0.07, frequency * 1.5, 0.11);
      if (level >= 5) this.bell(out, at + 0.14, frequency * 2, 0.09);
    });
  }

  /** Melodía de campanillas: pares de semitonos (desde do) y segundos. */
  chime(notes: [number, number][], delay = 0): void {
    this.play(delay, (out, at) => {
      for (const [note, seconds] of notes) {
        this.bell(out, at, 523 * 2 ** (note / 12), 0.15);
        at += seconds;
      }
    });
  }

  /** Subidón: el frenesí se desata. */
  power(): void {
    this.play(0, (out, at) => {
      tone(out, at, 110, { type: 'sawtooth', volume: 0.2, length: 0.75, slide: 1760, bright: 5000 });
      hiss(out, at, 'bandpass', 400, 0.3, 0.7, 7000);
    });
    this.chime([[0, 0.06], [4, 0.06], [7, 0.06], [12, 0.06], [16, 0.06], [19, 0.06], [24, 0.2]]);
  }

  /** Magia que llega al marcador. */
  coin(level: number): void {
    this.play(0, (out, at) => {
      const frequency = 1568 * 2 ** (Math.min(level, 12) / 12);
      tone(out, at, frequency, { type: 'square', volume: 0.035, length: 0.07, bright: 6000 });
      tone(out, at + 0.06, frequency * 1.335, { type: 'square', volume: 0.04, length: 0.22, bright: 6000 });
    });
  }

  /** Cada paso de la ruleta. */
  tick(turn: number): void {
    this.play(0, (out, at) => tone(out, at, 620 + turn * 45, { type: 'square', volume: 0.07, length: 0.045, bright: 3500 }));
  }

  /** Todo se hiela: cristales que caen. En Halloween, burbujas de gelatina. */
  freeze(): void {
    this.play(0, (out, at) => {
      if (edition === 'newyear') {
        // El reloj se va parando.
        for (let i = 0; i < 7; i++) tone(out, at + i * 0.1 + i * i * 0.014, i % 2 ? 1500 : 2100, { type: 'square', volume: 0.12, length: 0.04, bright: 5000 });
        return;
      }
      if (edition === 'halloween') {
        for (let i = 0; i < 9; i++) {
          const low = 160 + Math.random() * 200;
          tone(out, at + i * 0.075, low, { type: 'sine', volume: 0.24, length: 0.12, slide: low * 2.6 });
        }
        return;
      }
      hiss(out, at, 'highpass', 9000, 0.16, 0.7, 3000);
      for (let i = 0; i < 9; i++) this.bell(out, at + i * 0.045, 2600 - i * 170 + Math.random() * 200, 0.06);
    });
  }

  /** Juguete de goma. */
  squeak(): void {
    this.play(0, (out, at) => {
      tone(out, at, 700, { type: 'triangle', volume: 0.13, length: 0.09, slide: 1350 });
      tone(out, at + 0.08, 1300, { type: 'triangle', volume: 0.1, length: 0.1, slide: 760 });
    });
  }

  private bell(out: AudioNode, at: number, frequency: number, volume: number): void {
    tone(out, at, frequency, { volume, length: 0.5 });
    tone(out, at, frequency * 2.76, { volume: volume * 0.3, length: 0.22 });
  }
}
