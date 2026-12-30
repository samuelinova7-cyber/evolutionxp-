/**
 * Gamified Web Audio API synthesizer for EVOLUTION.
 * Minigame-inspired sounds with zero external audio files required.
 */

let sharedCtx: AudioContext | null = null;
let lastHoverPlayedAt = 0;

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
      Math.max(20, options.endFreq),
      options.startTime + options.duration
    );
  }

  gain.gain.setValueAtTime(0.0001, options.startTime);
  gain.gain.linearRampToValueAtTime(
    options.volume,
    options.startTime + Math.min(0.02, options.duration * 0.25)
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
 * Hover sutil em botões e cards interativos (micro-tick gamer, throttled).
 */
export function playHoverSound(enabled: boolean): void {
  if (!enabled) return;
  const nowMs = performance.now();
  if (nowMs - lastHoverPlayedAt < 95) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  lastHoverPlayedAt = nowMs;

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: 740,
    endFreq: 980,
    startTime: now,
    duration: 0.038,
    volume: 0.018,
  });
}

/**
 * Clique / confirmação (pop/blip energizado estilo minigame).
 */
export function playClickSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'triangle',
    startFreq: 420,
    endFreq: 720,
    startTime: now,
    duration: 0.065,
    volume: 0.065,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 840,
    endFreq: 1120,
    startTime: now + 0.025,
    duration: 0.06,
    volume: 0.04,
  });
}

/**
 * Som de erro ou ação bloqueada (tom grave curto e discreto).
 */
export function playErrorSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sawtooth',
    startFreq: 175,
    endFreq: 120,
    startTime: now,
    duration: 0.14,
    volume: 0.05,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 138,
    endFreq: 98,
    startTime: now + 0.09,
    duration: 0.15,
    volume: 0.045,
  });
}

/**
 * Registro de repetição (+1) — pop energizado curto.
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
    endFreq: 740,
    startTime: now,
    duration: 0.08,
    volume: 0.08,
  });
}

/**
 * Conquista de XP / pequeno arpeggio ascendente (+5 ou bônus).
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
    duration: 0.1,
    volume: 0.075,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 783.99, // G5
    startTime: now + 0.055,
    duration: 0.12,
    volume: 0.068,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 1046.5, // C6
    startTime: now + 0.11,
    duration: 0.17,
    volume: 0.06,
  });
}

/**
 * Conclusão de ação/bloco (arpeggio curto ascendente).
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
      startTime: now + i * 0.085,
      duration: i === notes.length - 1 ? 0.48 : 0.22,
      volume: 0.085,
    });
  });
}

/**
 * Fanfarra curta de minigame ao subir de nível (level up).
 */
export function playLevelUpSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  // Crisp punchy bass lift
  playTone(ctx, {
    type: 'triangle',
    startFreq: 130.81, // C3
    endFreq: 261.63, // C4
    startTime: now,
    duration: 0.36,
    volume: 0.095,
  });

  // Minigame triumphant ascending fanfare: C5 - E5 - G5 - C6 (shimmer)
  const fanfare = [
    { freq: 523.25, time: 0.0, dur: 0.12, type: 'triangle' as OscillatorType, vol: 0.08 },
    { freq: 659.25, time: 0.09, dur: 0.12, type: 'triangle' as OscillatorType, vol: 0.08 },
    { freq: 783.99, time: 0.18, dur: 0.14, type: 'triangle' as OscillatorType, vol: 0.085 },
    { freq: 1046.5, time: 0.28, dur: 0.62, type: 'sine' as OscillatorType, vol: 0.095 },
    { freq: 1318.5, time: 0.28, dur: 0.56, type: 'sine' as OscillatorType, vol: 0.045 },
    { freq: 1567.98, time: 0.32, dur: 0.5, type: 'triangle' as OscillatorType, vol: 0.04 },
  ];

  for (const n of fanfare) {
    playTone(ctx, {
      type: n.type,
      startFreq: n.freq,
      startTime: now + n.time,
      duration: n.dur,
      volume: n.vol,
    });
  }
}

/**
 * Som suave ao iniciar sessão de meditação.
 */
export function playMeditationStartSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: 261.63,
    startTime: now,
    duration: 0.9,
    volume: 0.07,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 392.0,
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

/**
 * Pop/blip brilhante ao marcar qualquer meta diária (vídeo, hidratação, etc.).
 */
export function playGoalPopSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'triangle',
    startFreq: 620,
    endFreq: 1120,
    startTime: now,
    duration: 0.09,
    volume: 0.08,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 1180,
    endFreq: 1480,
    startTime: now + 0.045,
    duration: 0.11,
    volume: 0.055,
  });
}

/**
 * Som duplo energizado ao concluir os 3/3 vídeos do dia.
 */
export function playTripleVideoCompleteSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  // Double energized burst
  playTone(ctx, { type: 'triangle', startFreq: 523.25, endFreq: 783.99, startTime: now, duration: 0.14, volume: 0.085 });
  playTone(ctx, { type: 'sine', startFreq: 659.25, endFreq: 1046.5, startTime: now + 0.11, duration: 0.16, volume: 0.085 });
  // Celebratory sparkle tail
  const tail = [783.99, 1046.5, 1318.5, 1567.98];
  tail.forEach((freq, i) => {
    playTone(ctx, {
      type: i === tail.length - 1 ? 'sine' : 'triangle',
      startFreq: freq,
      startTime: now + 0.24 + i * 0.075,
      duration: 0.42 - i * 0.04,
      volume: 0.07,
    });
  });
}

/**
 * Pop/blip rítmico e curto para +5 / +10 agachamentos.
 * O tom sobe suavemente conforme a série se aproxima de 50/50.
 */
export function playSquatStepSound(enabled: boolean, progressRatio = 0): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const clamped = Math.max(0, Math.min(1, progressRatio));
  const baseFreq = 440 + clamped * 380; // 440Hz -> 820Hz
  const now = ctx.currentTime;

  playTone(ctx, {
    type: 'triangle',
    startFreq: baseFreq,
    endFreq: baseFreq * 1.28,
    startTime: now,
    duration: 0.075,
    volume: 0.08,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: baseFreq * 1.4,
    endFreq: baseFreq * 1.65,
    startTime: now + 0.025,
    duration: 0.06,
    volume: 0.04,
  });
}

/**
 * Arpeggio curto ascendente ao completar 50/50 de um bloco de agachamentos.
 */
export function playSquatBlockCompleteSound(enabled: boolean): void {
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
      startTime: now + i * 0.065,
      duration: i === notes.length - 1 ? 0.34 : 0.16,
      volume: 0.08,
    });
  });
}

/**
 * Som duplo energizado de bônus ao bater 150/150 agachamentos do dia.
 */
export function playSquatDailyCompleteSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  playTone(ctx, { type: 'triangle', startFreq: 493.88, endFreq: 783.99, startTime: now, duration: 0.14, volume: 0.085 });
  playTone(ctx, { type: 'sine', startFreq: 659.25, endFreq: 1046.5, startTime: now + 0.12, duration: 0.18, volume: 0.09 });
  [783.99, 987.77, 1318.5, 1567.98].forEach((freq, i) => {
    playTone(ctx, {
      type: i === 3 ? 'sine' : 'triangle',
      startFreq: freq,
      startTime: now + 0.26 + i * 0.075,
      duration: 0.44 - i * 0.04,
      volume: 0.072,
    });
  });
}
