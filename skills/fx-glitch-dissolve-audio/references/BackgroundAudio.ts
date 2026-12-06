export type AudioPlaybackState = 'idle' | 'playing' | 'paused';

type PlaybackListener = (state: AudioPlaybackState) => void;

export class BackgroundAudio {
  private readonly audio = new Audio();
  private context: AudioContext | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private reverbGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private lowpass: BiquadFilterNode | null = null;
  private lowpassDeep: BiquadFilterNode | null = null;
  private bassBoost: BiquadFilterNode | null = null;
  private underwater = false;
  private state: AudioPlaybackState = 'idle';
  private listeners = new Set<PlaybackListener>();
  private gestureCleanup: (() => void) | null = null;

  constructor(sourceUrl: string) {
    this.audio.src = sourceUrl;
    this.audio.loop = true;
    this.audio.preload = 'metadata';
    this.audio.crossOrigin = 'anonymous';
    this.audio.setAttribute('playsinline', '');
    this.audio.className = 'site-background-audio';
    this.audio.hidden = true;
    document.body.append(this.audio);

    this.audio.addEventListener('playing', () => this.emit('playing'));
    this.audio.addEventListener('pause', () => {
      if (this.state !== 'idle') this.emit('paused');
    });
    this.armFirstGesture();
  }

  onStateChange(listener: PlaybackListener) {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  async toggle() {
    if (this.audio.paused) await this.play();
    else this.audio.pause();
  }

  async play() {
    this.ensureGraph();
    if (this.context?.state === 'suspended') await this.context.resume();
    try {
      await this.audio.play();
      this.disarmFirstGesture();
    } catch {
      // Autoplay can still be refused by embedded browsers. The visible button
      // remains available and the next user gesture retries playback.
      this.emit('paused');
    }
  }

  setUnderwater(enabled: boolean) {
    this.underwater = enabled;
    document.body.classList.toggle('audio-underwater', enabled);
    if (!this.context) return;

    const now = this.context.currentTime;
    const duration = .72;
    this.ramp(this.dryGain?.gain, enabled ? 0 : 1, now, duration);
    this.ramp(this.wetGain?.gain, enabled ? 1 : 0, now, duration);
    this.ramp(this.reverbGain?.gain, enabled ? .26 : 0, now, duration);
    // Compensate for the energy removed by the steep filters so ABOUT feels
    // submerged rather than merely quieter.
    this.ramp(this.masterGain?.gain, enabled ? .68 : .42, now, duration);
    this.ramp(this.lowpass?.frequency, enabled ? 480 : 16000, now, duration);
    this.ramp(this.lowpass?.Q, enabled ? 2.1 : .1, now, duration);
    this.ramp(this.lowpassDeep?.frequency, enabled ? 820 : 18000, now, duration);
    this.ramp(this.lowpassDeep?.Q, enabled ? .85 : .1, now, duration);
    this.ramp(this.bassBoost?.gain, enabled ? 7 : 0, now, duration);
  }

  private ensureGraph() {
    if (this.context) return;
    this.context = new AudioContext();
    const source = this.context.createMediaElementSource(this.audio);
    this.dryGain = this.context.createGain();
    this.wetGain = this.context.createGain();
    this.reverbGain = this.context.createGain();
    this.masterGain = this.context.createGain();
    this.lowpass = this.context.createBiquadFilter();
    this.lowpassDeep = this.context.createBiquadFilter();
    this.bassBoost = this.context.createBiquadFilter();
    const reverb = this.context.createConvolver();

    this.lowpass.type = 'lowpass';
    this.lowpassDeep.type = 'lowpass';
    this.bassBoost.type = 'lowshelf';
    this.bassBoost.frequency.value = 170;
    reverb.buffer = this.createUnderwaterImpulse(this.context);
    source.connect(this.dryGain).connect(this.masterGain);
    source.connect(this.lowpass).connect(this.lowpassDeep).connect(this.bassBoost);
    this.bassBoost.connect(this.wetGain).connect(this.masterGain);
    this.bassBoost.connect(reverb).connect(this.reverbGain).connect(this.masterGain);
    this.masterGain.connect(this.context.destination);

    this.dryGain.gain.value = this.underwater ? 0 : 1;
    this.wetGain.gain.value = this.underwater ? 1 : 0;
    this.reverbGain.gain.value = this.underwater ? .26 : 0;
    this.masterGain.gain.value = this.underwater ? .68 : .42;
    this.lowpass.frequency.value = this.underwater ? 480 : 16000;
    this.lowpass.Q.value = this.underwater ? 2.1 : .1;
    this.lowpassDeep.frequency.value = this.underwater ? 820 : 18000;
    this.lowpassDeep.Q.value = this.underwater ? .85 : .1;
    this.bassBoost.gain.value = this.underwater ? 7 : 0;
  }

  private createUnderwaterImpulse(context: AudioContext) {
    const duration = .68;
    const buffer = context.createBuffer(2, Math.floor(context.sampleRate * duration), context.sampleRate);
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const data = buffer.getChannelData(channel);
      for (let index = 0; index < data.length; index++) {
        const decay = Math.pow(1 - index / data.length, 3.2);
        data[index] = (Math.random() * 2 - 1) * decay * .42;
      }
    }
    return buffer;
  }

  private ramp(param: AudioParam | undefined, value: number, now: number, duration: number) {
    if (!param) return;
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(value, now + duration);
  }

  private armFirstGesture() {
    const begin = () => { void this.play(); };
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'touchstart', 'keydown'];
    events.forEach(type => addEventListener(type, begin, { capture: true, once: true, passive: true }));
    this.gestureCleanup = () => events.forEach(type => removeEventListener(type, begin, true));
  }

  private disarmFirstGesture() {
    this.gestureCleanup?.();
    this.gestureCleanup = null;
  }

  private emit(state: AudioPlaybackState) {
    this.state = state;
    this.listeners.forEach(listener => listener(state));
  }
}
