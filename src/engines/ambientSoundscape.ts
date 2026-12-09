/**
 * Pure Offline Procedural Museum Soundscape Engine (Web Audio API)
 * Generates subtle, warm, non-intrusive acoustic ambiences tailored to each of the 4 Museum Wings.
 * Strictly user-gesture initiated (OFF by default until toggled on).
 */

export type SoundZone = 'atrium' | 'A' | 'B' | 'C' | 'D' | 'vault';

const ZONE_CHORDS: Record<SoundZone, { freqs: number[]; filterHz: number; type: OscillatorType }> = {
  atrium: { freqs: [130.81, 196.0, 261.63, 329.63], filterHz: 420, type: 'sine' },      // Warm C major pad
  A: { freqs: [146.83, 220.0, 293.66, 369.99], filterHz: 480, type: 'sine' },           // Wing A: D ethereal shimmer
  B: { freqs: [123.47, 185.0, 246.94, 311.13], filterHz: 360, type: 'triangle' },       // Wing B: Optical darkroom
  C: { freqs: [110.0, 164.81, 220.0, 277.18], filterHz: 400, type: 'sine' },            // Wing C: Precision brass A
  D: { freqs: [98.0, 146.83, 196.0, 233.08], filterHz: 320, type: 'triangle' },         // Wing D: Deep security tension
  vault: { freqs: [82.41, 123.47, 164.81, 246.94], filterHz: 300, type: 'sine' },       // Underground Research Vault
};

class MuseumSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private oscs: OscillatorNode[] = [];
  private enabled = false;
  private ducked = false;
  private zone: SoundZone = 'atrium';

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setDucking(ducked: boolean): void {
    this.ducked = ducked;
    if (!this.enabled || !this.ctx || !this.master) return;
    try {
      const now = this.ctx.currentTime;
      const target = ducked ? 0.014 : 0.055;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.exponentialRampToValueAtTime(target, now + 0.35);
    } catch {
      // ignore
    }
  }

  public toggle(zone: SoundZone): boolean {
    if (this.enabled) {
      this.stop();
      return false;
    }
    this.start(zone);
    return true;
  }

  public setZone(zone: SoundZone): void {
    if (this.zone === zone) return;
    this.zone = zone;
    if (!this.enabled || !this.ctx || !this.filter) return;

    const cfg = ZONE_CHORDS[zone];
    const now = this.ctx.currentTime;
    this.filter.frequency.cancelScheduledValues(now);
    this.filter.frequency.exponentialRampToValueAtTime(cfg.filterHz, now + 1.4);

    this.oscs.forEach((osc, i) => {
      const target = cfg.freqs[i % cfg.freqs.length];
      osc.frequency.cancelScheduledValues(now);
      osc.frequency.exponentialRampToValueAtTime(target, now + 1.6);
    });
  }

  private start(zone: SoundZone): void {
    this.zone = zone;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;

      if (!this.ctx) {
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const now = this.ctx.currentTime;
      const cfg = ZONE_CHORDS[zone];

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(this.ducked ? 0.014 : 0.055, now + 1.4);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cfg.filterHz, now);
      filter.Q.setValueAtTime(1.2, now);

      filter.connect(master);
      master.connect(this.ctx.destination);

      const oscs: OscillatorNode[] = cfg.freqs.map((hz, i) => {
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = cfg.type;
        osc.frequency.setValueAtTime(hz, now);
        // Subtle detune creates warm acoustic museum resonance
        osc.detune.setValueAtTime((i - 1.5) * 4.5, now);
        g.gain.setValueAtTime(0.28 / (i * 0.4 + 1), now);
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        return osc;
      });

      this.master = master;
      this.filter = filter;
      this.oscs = oscs;
      this.enabled = true;
    } catch {
      this.enabled = false;
    }
  }

  public stop(): void {
    this.enabled = false;
    if (!this.ctx || !this.master) return;
    try {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      const oldOscs = this.oscs;
      this.oscs = [];
      window.setTimeout(() => {
        oldOscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // ignore
          }
        });
      }, 650);
    } catch {
      // ignore
    }
  }
}

export const museumSoundscape = new MuseumSoundscapeEngine();
