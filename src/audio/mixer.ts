import { gain } from './synth';

export type Family = 'effects' | 'voices' | 'music';
const LEVELS: Record<Family, number> = { effects: 1.1, voices: 0.5, music: 0.85 };

/** Un solo contexto de audio, con un volumen para cada familia de sonidos. */
export class Mixer {
  private context: AudioContext | null = null;
  private lines = {} as Record<Family, GainNode>;
  /** Volumen de la música aparte del interruptor: baja mientras alguien habla. */
  private dip: GainNode | null = null;

  constructor(private on: Record<Family, boolean>) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.context?.suspend();
      else void this.context?.resume();
    });
  }

  /** Los navegadores solo dejan sonar algo después de una acción de la persona. */
  unlock(): void {
    if (this.context) {
      if (this.context.state === 'suspended' && !document.hidden) void this.context.resume();
      return;
    }
    const context = new AudioContext();
    this.context = context;
    const master = context.createDynamicsCompressor();
    master.threshold.value = -13;
    master.ratio.value = 7;
    master.connect(context.destination);
    this.dip = gain(context, 1);
    this.dip.connect(master);
    for (const family of ['effects', 'voices', 'music'] as const) {
      this.lines[family] = gain(context, this.on[family] ? LEVELS[family] : 0);
      this.lines[family].connect(family === 'music' ? this.dip : master);
    }
  }

  /** true si ya se puede oír algo. */
  get awake(): boolean {
    return this.context?.state === 'running';
  }

  set(on: Record<Family, boolean>): void {
    this.on = { ...on };
    if (!this.context) return;
    for (const family of Object.keys(LEVELS) as Family[]) {
      this.lines[family].gain.setTargetAtTime(on[family] ? LEVELS[family] : 0, this.context.currentTime, 0.03);
    }
  }

  /** Salida de una familia, o null si está apagada o el audio aún no puede sonar. */
  line(family: Family): GainNode | null {
    return this.on[family] && this.context?.state === 'running' ? this.lines[family] : null;
  }

  /** Baja la música un momento para que se oiga una voz. */
  duck(seconds: number): void {
    if (!this.dip || !this.context) return;
    const { currentTime } = this.context;
    this.dip.gain.cancelScheduledValues(currentTime);
    this.dip.gain.setTargetAtTime(0.55, currentTime, 0.03);
    this.dip.gain.setTargetAtTime(1, currentTime + seconds, 0.18);
  }
}
