class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private musicAllowed = false;
  private musicPlaying = false;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicGain: GainNode | null = null;
  private lastLaserTime = 0;
  private lastExplosionTime = 0;
  private lastMissileTime = 0;

  private ensureContext(): AudioContext | null {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureSfxContext(): AudioContext | null {
    if (!this.sfxEnabled) return null;
    return this.ensureContext();
  }

  private ensureMusicGain(ctx: AudioContext): GainNode {
    if (!this.musicGain) {
      this.musicGain = ctx.createGain();
      // Deliberately kept light & quieter than sound effects
      this.musicGain.gain.setValueAtTime(0.032, ctx.currentTime);
      this.musicGain.connect(ctx.destination);
    }
    return this.musicGain;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else if (this.musicAllowed) {
      this.startMusic();
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setMusicAllowed(allowed: boolean) {
    this.musicAllowed = allowed;
    if (!allowed) {
      this.stopMusic();
    } else if (this.musicEnabled) {
      this.startMusic();
    }
  }

  public startMusic() {
    if (!this.musicAllowed || !this.musicEnabled || this.musicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.ensureMusicGain(ctx);
    this.musicPlaying = true;
    this.musicStep = 0;

    // Heroic space-opera motif in D minor / F major (original theme with fifths, triplets & brassy pads)
    const melodyPattern: (number | null)[] = [
      // Phrase A: heroic rising fifth + triplet cadence
      293.66, // D4
      null,
      440.0, // A4
      null,
      392.0, // G4
      349.23, // F4
      329.63, // E4
      587.33, // D5
      null,
      440.0, // A4
      null,
      392.0, // G4
      349.23, // F4
      329.63, // E4
      587.33, // D5
      440.0, // A4
      // Phrase B: triumphant lift & resolution
      392.0, // G4
      349.23, // F4
      392.0, // G4
      329.63, // E4
      null,
      293.66, // D4
      null,
      261.63, // C4
      349.23, // F4
      null,
      440.0, // A4
      null,
      466.16, // Bb4
      440.0, // A4
      392.0, // G4
      329.63, // E4
    ];

    const bassPattern: (number | null)[] = [
      146.83, // D3
      null,
      null,
      null,
      116.54, // Bb2
      null,
      null,
      null,
      146.83, // D3
      null,
      null,
      null,
      130.81, // C3
      null,
      null,
      null,
      98.0, // G2
      null,
      null,
      null,
      116.54, // Bb2
      null,
      null,
      null,
      87.31, // F2
      null,
      null,
      null,
      110.0, // A2
      null,
      null,
      null,
    ];

    const playStep = () => {
      if (!this.musicPlaying || !this.musicAllowed || !this.musicEnabled) return;
      const c = this.ctx;
      if (!c || c.state === 'suspended') return;
      const master = this.ensureMusicGain(c);
      const t = c.currentTime + 0.03;
      const stepIdx = this.musicStep % melodyPattern.length;
      const melFreq = melodyPattern[stepIdx];
      const bassFreq = bassPattern[stepIdx];

      if (melFreq) {
        this.playOrchestralVoice(c, master, melFreq, t, 0.56, 'brass');
      }
      if (bassFreq) {
        this.playOrchestralVoice(c, master, bassFreq, t, 1.55, 'pad');
        this.playOrchestralVoice(c, master, bassFreq * 1.5, t, 1.35, 'pad');
      }

      this.musicStep++;
    };

    playStep();
    if (typeof window !== 'undefined') {
      this.musicTimer = window.setInterval(playStep, 430);
    }
  }

  public stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playOrchestralVoice(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    voice: 'brass' | 'pad'
  ) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = voice === 'brass' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(voice === 'brass' ? 920 : 420, startTime);

    const peak = voice === 'brass' ? 0.52 : 0.4;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + 0.06);
    env.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  public playLaser(heavy = false) {
    const nowMs = performance.now();
    if (nowMs - this.lastLaserTime < 65) return;
    this.lastLaserTime = nowMs;

    const ctx = this.ensureSfxContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = heavy ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(heavy ? 320 : 660, t);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 95 : 210, t + 0.08);

    gain.gain.setValueAtTime(heavy ? 0.055 : 0.035, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.095);
  }

  public playExplosion(isDestroyer = false) {
    const nowMs = performance.now();
    if (!isDestroyer && nowMs - this.lastExplosionTime < 75) return;
    this.lastExplosionTime = nowMs;

    const ctx = this.ensureSfxContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const duration = isDestroyer ? 0.36 : 0.14;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isDestroyer ? 130 : 190, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + duration);

    gain.gain.setValueAtTime(isDestroyer ? 0.14 : 0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }

  public playDeploy() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.16);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  public playBuild() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [440, 587.33];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.06);
      gain.gain.setValueAtTime(0.075, t + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + idx * 0.06);
      osc.stop(t + idx * 0.06 + 0.13);
    });
  }

  public playCapture(byPlayer: boolean) {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = byPlayer ? [392, 493.88, 587.33, 783.99] : [311.13, 277.18, 220];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = byPlayer ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, t + idx * 0.08);
      gain.gain.setValueAtTime(0.095, t + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + idx * 0.08);
      osc.stop(t + idx * 0.08 + 0.24);
    });
  }

  public playOrder() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(780, t + 0.07);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  public playSell() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [587.33, 698.46];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.05);
      gain.gain.setValueAtTime(0.065, t + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.05 + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + idx * 0.05);
      osc.stop(t + idx * 0.05 + 0.12);
    });
  }

  public playCrash() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.3);
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.33);
  }

  public playDeathStarShot() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(240, t);
    osc1.frequency.exponentialRampToValueAtTime(42, t + 0.75);
    osc2.frequency.setValueAtTime(480, t);
    osc2.frequency.exponentialRampToValueAtTime(64, t + 0.75);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.78);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.8);
    osc2.stop(t + 0.8);
  }

  public playDeathStarExplosion() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const freqs = [160, 95, 520];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 2 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(f, t + idx * 0.06);
      osc.frequency.exponentialRampToValueAtTime(22, t + 0.85);
      gain.gain.setValueAtTime(idx === 2 ? 0.1 : 0.16, t + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.88);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + idx * 0.06);
      osc.stop(t + 0.9);
    });
  }

  public playMissileLaunch() {
    const nowMs = performance.now();
    if (nowMs - this.lastMissileTime < 45) return;
    this.lastMissileTime = nowMs;

    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.11);
    gain.gain.setValueAtTime(0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.13);
  }

  public playNuclearExplosion(isHydrogen: boolean) {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    // Hydrogen bomb is deeper and 2x longer than nuclear missile
    const duration = isHydrogen ? 1.5 : 0.75;
    const freqs = isHydrogen ? [68, 42, 118] : [128, 76, 210];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 2 ? 'triangle' : 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isHydrogen ? 240 : 480, t);
      filter.frequency.exponentialRampToValueAtTime(60, t + duration);

      osc.frequency.setValueAtTime(f, t + idx * 0.04);
      osc.frequency.exponentialRampToValueAtTime(
        isHydrogen ? 16 : 24,
        t + duration
      );
      gain.gain.setValueAtTime(isHydrogen ? 0.14 : 0.11, t + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + idx * 0.04);
      osc.stop(t + duration + 0.04);
    });
  }
}

export const audioFX = new SoundEngine();
