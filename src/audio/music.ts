import { pick } from '../editions';
import { Band, record } from './band';
import type { Mixer } from './mixer';
import { SONGS } from './score';

const { PARTY, BOSS } = pick(SONGS);

/** Música de fondo que sigue el pulso de la partida. */
export class Music {
  private band: Band | null = null;
  private loading = false;
  private boss = false;
  private heat = 0;

  constructor(private mixer: Mixer) {}

  /** `heat` va de 0 a 1 según el combo. */
  setMood(heat: number, boss: boolean): void {
    this.heat = heat;
    this.boss = boss;
  }

  /** Puede llamarse tantas veces como haga falta; empieza cuando el navegador lo permite. */
  start(): void {
    if (this.band || this.loading || !this.mixer.line('music')) return;
    this.loading = true;
    void record().then((samples) => {
      const line = this.mixer.line('music');
      this.loading = false;
      if (!line) return;
      this.band = new Band(line, samples, PARTY);
      window.setInterval(() => this.schedule(), 60);
    });
  }

  private schedule(): void {
    const line = this.mixer.line('music');
    if (!line || !this.band) return;
    const now = line.context.currentTime;
    // Tras una pausa se continúa desde ahora, sin amontonar lo pendiente.
    if (this.band.nextAt < now) this.band.nextAt = now + 0.06;
    this.band.heat = this.heat;
    this.band.change(this.boss ? BOSS : PARTY);
    this.band.fill(now + 0.22);
  }
}
