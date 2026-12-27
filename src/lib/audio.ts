/**
 * Synthesized Web Audio API sound engine for EVOLUTION.
 * Zero external audio files required.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sharedCtx;
}

export function unlockAudio(): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx.state === 'running';
}

export function isAudioUnlocked(): boolean {
  const ctx = getAudioContext();
  return Boolean(ctx && ctx.state === 'running');
}

function playTone(
  ctx: AudioContext,
  options: {
    type?: OscillatorType;
    startFreq: number;
    endFreq?: number;
    startTime: number;
    duration: number;
    volume: number;
  }
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = options.type ?? 'sine';
  osc.frequency.setValueAtTime(options.startFreq, options.startTime);
  if (options.endFreq && options.endFreq !== options.startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      options.endFreq,
      options.startTime + options.duration
    );
  }

  gain.gain.setValueAtTime(0.0001, options.startTime);
  gain.gain.linearRampToValueAtTime(
    options.volume,
    options.startTime + Math.min(0.025, options.duration * 0.25)
  );
  gain.gain.exponentialRampToValueAtTime(0.0001, options.startTime + options.duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(options.startTime);
  osc.stop(options.startTime + options.duration + 0.03);
}

/**
 * Splash Screen startup sound (~0.55s): digital low-to-high system sweep.
 */
export function playStartupSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sawtooth',
    startFreq: 75,
    endFreq: 260,
    startTime: now,
    duration: 0.42,
    volume: 0.035,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 180,
    endFreq: 720,
    startTime: now + 0.04,
    duration: 0.44,
    volume: 0.075,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 880,
    endFreq: 1046.5,
    startTime: now + 0.34,
    duration: 0.22,
    volume: 0.055,
  });
}

/**
 * Som 01 — Registro de repetição (+1).
 */
export function playRepSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'triangle',
    startFreq: 520,
    endFreq: 690,
    startTime: now,
    duration: 0.085,
    volume: 0.08,
  });
}

/**
 * Som 02 — Conquista de XP (+5 ou bônus).
 */
export function playXpSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: 587.33, // D5
    startTime: now,
    duration: 0.11,
    volume: 0.08,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 880, // A5
    startTime: now + 0.07,
    duration: 0.16,
    volume: 0.07,
  });
}

/**
 * Som 03 — Conclusão da missão (sequência ascendente).
 */
export function playMissionCompleteSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone(ctx, {
      type: i === notes.length - 1 ? 'triangle' : 'sine',
      startFreq: freq,
      startTime: now + i * 0.095,
      duration: i === notes.length - 1 ? 0.52 : 0.24,
      volume: 0.085,
    });
  });
}

/**
 * Som 04 — Evolução de nível (efeito marcante).
 */
export function playLevelUpSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'triangle',
    startFreq: 130.81,
    endFreq: 261.63,
    startTime: now,
    duration: 0.65,
    volume: 0.09,
  });

  const chord = [392.0, 523.25, 659.25, 783.99, 1046.5];
  chord.forEach((freq, i) => {
    playTone(ctx, {
      type: i >= 3 ? 'triangle' : 'sine',
      startFreq: freq,
      startTime: now + 0.1 + i * 0.075,
      duration: 0.65 - i * 0.04,
      volume: 0.065,
    });
  });
}

/**
 * Som suave ao iniciar sessão de meditação (sinos harmônicos lentos).
 */
export function playMeditationStartSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: 261.63, // C4
    startTime: now,
    duration: 0.9,
    volume: 0.07,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 392.0, // G4
    startTime: now + 0.14,
    duration: 0.85,
    volume: 0.05,
  });
}

/**
 * Som suave e ressonante ao concluir sessão de meditação.
 */
export function playMeditationCompleteSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  const notes = [261.63, 329.63, 392.0, 523.25];
  notes.forEach((freq, i) => {
    playTone(ctx, {
      type: 'sine',
      startFreq: freq,
      startTime: now + i * 0.22,
      duration: 1.15 - i * 0.1,
      volume: 0.065,
    });
  });
}

/**
 * Som fluido de confirmação ao registrar água.
 */
export function playWaterSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: 380,
    endFreq: 760,
    startTime: now,
    duration: 0.11,
    volume: 0.075,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 640,
    endFreq: 980,
    startTime: now + 0.06,
    duration: 0.14,
    volume: 0.05,
  });
}
