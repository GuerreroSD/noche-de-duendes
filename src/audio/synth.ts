const noises = new WeakMap<BaseAudioContext, AudioBuffer>();

function noiseOf(context: BaseAudioContext): AudioBuffer {
  let buffer = noises.get(context);
  if (!buffer) {
    buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noises.set(context, buffer);
  }
  return buffer;
}

export function gain(context: BaseAudioContext, value = 0): GainNode {
  const node = context.createGain();
  node.gain.value = value;
  return node;
}

/** Filtro cuya frecuencia se recalcula por bloques, no por muestra: cuesta mucho menos. */
export function filter(context: BaseAudioContext, type: BiquadFilterType, frequency: number, q = 1): BiquadFilterNode {
  const node = context.createBiquadFilter();
  node.type = type;
  node.frequency.automationRate = 'k-rate';
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
}

export function noise(context: BaseAudioContext, at: number, length: number): AudioBufferSourceNode {
  const source = context.createBufferSource();
  source.buffer = noiseOf(context);
  source.loop = true;
  source.start(at, Math.random() * 0.9);
  source.stop(at + length);
  return source;
}

/** Sube de golpe y se apaga poco a poco. */
function pluck(out: AudioNode, at: number, volume: number, length: number, attack = 0.004): GainNode {
  const node = gain(out.context);
  node.gain.setValueAtTime(0, at);
  node.gain.linearRampToValueAtTime(volume, at + attack);
  node.gain.exponentialRampToValueAtTime(0.0006, at + length);
  node.connect(out);
  return node;
}

interface Tone {
  type?: OscillatorType;
  volume: number;
  length: number;
  attack?: number;
  /** Frecuencia final si la nota resbala. */
  slide?: number;
  detune?: number;
  /** Corte inicial de un filtro que se va cerrando. */
  bright?: number;
}

export function tone(out: AudioNode, at: number, frequency: number, { type = 'triangle', volume, length, attack, slide, detune = 0, bright }: Tone): OscillatorNode {
  const { context } = out;
  const oscillator = context.createOscillator();
  oscillator.type = type;
  oscillator.detune.value = detune;
  oscillator.frequency.setValueAtTime(frequency, at);
  if (slide) oscillator.frequency.exponentialRampToValueAtTime(slide, at + length);
  const envelope = pluck(out, at, volume, length, attack);
  if (bright) {
    const lowpass = filter(context, 'lowpass', bright, 4);
    lowpass.frequency.setValueAtTime(bright, at);
    lowpass.frequency.exponentialRampToValueAtTime(bright * 0.25, at + length);
    oscillator.connect(lowpass).connect(envelope);
  } else oscillator.connect(envelope);
  oscillator.start(at);
  oscillator.stop(at + length + 0.02);
  return oscillator;
}

export function hiss(out: AudioNode, at: number, type: BiquadFilterType, frequency: number, volume: number, length: number, slide = frequency): void {
  const shape = filter(out.context, type, frequency, 0.9);
  shape.frequency.setValueAtTime(frequency, at);
  if (slide !== frequency) shape.frequency.exponentialRampToValueAtTime(slide, at + length);
  noise(out.context, at, length + 0.02).connect(shape).connect(pluck(out, at, volume, length));
}
