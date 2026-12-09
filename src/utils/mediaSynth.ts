class AmbientMediaEngine {
  private ctx: AudioContext | null = null;
  private intervalId: number | null = null;
  private chordIndex = 0;
  private activeNodes: AudioNode[] = [];
  private isPlaying = false;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playChord(freqs: number[], durationSec: number, monoAudio: boolean) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, now);

    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.055, now + 0.35);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      if (!monoAudio && typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(((idx % 2 === 0 ? -1 : 1) * 0.25), now);
        osc.connect(panner);
        panner.connect(filter);
        this.activeNodes.push(panner);
      } else {
        osc.connect(filter);
      }

      osc.start(now);
      osc.stop(now + durationSec + 0.05);
      this.activeNodes.push(osc);
    });

    this.activeNodes.push(filter, masterGain);
  }

  start(chords: number[][], tempoMs: number, monoAudio: boolean) {
    this.stop();
    if (!chords.length) return;
    this.isPlaying = true;
    this.chordIndex = 0;

    const trigger = () => {
      if (!this.isPlaying) return;
      const chord = chords[this.chordIndex % chords.length];
      this.playChord(chord, tempoMs / 1000, monoAudio);
      this.chordIndex += 1;
    };

    trigger();
    this.intervalId = window.setInterval(trigger, tempoMs);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  stop() {
    this.isPlaying = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.activeNodes.forEach((n) => {
      try {
        n.disconnect();
      } catch {
        // Already disconnected
      }
    });
    this.activeNodes = [];
  }
}

export const mediaSynth = new AmbientMediaEngine();
