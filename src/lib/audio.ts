/**
 * Gamified Web Audio API synthesizer for EVOLUTION.
 * 100% procedural synthesis — zero external MP3/WAV files required.
 */

export type MeditationAudioMode = 'tictac' | 'ambient' | 'alerts';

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

function ensureRunning(enabled: boolean): AudioContext | null {
  if (!enabled) return null;
  const ctx = getAudioContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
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
    attack?: number;
    destination?: AudioNode;
  }
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = options.type ?? 'sine';
  osc.frequency.setValueAtTime(Math.max(20, options.startFreq), options.startTime);
  if (options.endFreq && options.endFreq !== options.startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, options.endFreq),
      options.startTime + options.duration
    );
  }

  const attack = options.attack ?? Math.min(0.02, options.duration * 0.25);
  gain.gain.setValueAtTime(0.0001, options.startTime);
  gain.gain.linearRampToValueAtTime(options.volume, options.startTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, options.startTime + options.duration);

  osc.connect(gain);
  gain.connect(options.destination ?? ctx.destination);

  osc.start(options.startTime);
  osc.stop(options.startTime + options.duration + 0.04);
}

/**
 * Generates a short filtered noise burst (for swipe/whoosh and soft wooden tick).
 */
function playNoiseBurst(
  ctx: AudioContext,
  options: {
    startTime: number;
    duration: number;
    filterType: BiquadFilterType;
    startFreq: number;
    endFreq?: number;
    q?: number;
    volume: number;
    destination?: AudioNode;
  }
) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * options.duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = options.filterType;
  filter.Q.setValueAtTime(options.q ?? 2.2, options.startTime);
  filter.frequency.setValueAtTime(Math.max(40, options.startFreq), options.startTime);
  if (options.endFreq && options.endFreq !== options.startFreq) {
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(40, options.endFreq),
      options.startTime + options.duration
    );
  }

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, options.startTime);
  gain.gain.linearRampToValueAtTime(
    options.volume,
    options.startTime + Math.min(0.015, options.duration * 0.25)
  );
  gain.gain.exponentialRampToValueAtTime(0.0001, options.startTime + options.duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(options.destination ?? ctx.destination);

  source.start(options.startTime);
  source.stop(options.startTime + options.duration + 0.02);
}

/**
 * Splash Screen startup sound (~0.55s): digital low-to-high system sweep.
 */
export function playStartupSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sawtooth',
    startFreq: 75,
    endFreq: 260,
    startTime: now,
    duration: 0.42,
    volume: 0.032,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 180,
    endFreq: 720,
    startTime: now + 0.04,
    duration: 0.44,
    volume: 0.07,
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
 * Navigation tab switch: crisp holographic whoosh with subtle harmonic chime.
 */
export function playTabWhooshSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  playNoiseBurst(ctx, {
    startTime: now,
    duration: 0.145,
    filterType: 'bandpass',
    startFreq: 560,
    endFreq: 3100,
    q: 3.1,
    volume: 0.04,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 340,
    endFreq: 690,
    startTime: now,
    duration: 0.11,
    volume: 0.036,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 1020,
    endFreq: 1360,
    startTime: now + 0.03,
    duration: 0.075,
    volume: 0.018,
  });
}

/**
 * Subtle pleasing micro-click on hover over interactive buttons and cards (throttled).
 */
export function playHoverSound(enabled: boolean): void {
  if (!enabled) return;
  const nowMs = performance.now();
  if (nowMs - lastHoverPlayedAt < 75) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  lastHoverPlayedAt = nowMs;

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: 820,
    endFreq: 1180,
    startTime: now,
    duration: 0.036,
    volume: 0.018,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 1640,
    endFreq: 2040,
    startTime: now + 0.008,
    duration: 0.025,
    volume: 0.008,
  });
}

/**
 * Clique / confirmação geral refinada (tactile crystal pop + harmonic shimmer).
 */
export function playClickSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  playNoiseBurst(ctx, {
    startTime: now,
    duration: 0.022,
    filterType: 'highpass',
    startFreq: 1900,
    volume: 0.018,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 440,
    endFreq: 780,
    startTime: now,
    duration: 0.068,
    volume: 0.068,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 880,
    endFreq: 1320,
    startTime: now + 0.02,
    duration: 0.075,
    volume: 0.042,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 1760,
    startTime: now + 0.03,
    duration: 0.08,
    volume: 0.016,
  });
}

/**
 * Som tátil para ligar/desligar opções e alternar checkboxes.
 */
export function playToggleOnSound(enabled: boolean, isOn: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;
  const now = ctx.currentTime;
  if (isOn) {
    playTone(ctx, { type: 'sine', startFreq: 523.25, endFreq: 659.25, startTime: now, duration: 0.07, volume: 0.06 });
    playTone(ctx, { type: 'triangle', startFreq: 783.99, endFreq: 1046.5, startTime: now + 0.045, duration: 0.11, volume: 0.048 });
  } else {
    playTone(ctx, { type: 'sine', startFreq: 620, endFreq: 410, startTime: now, duration: 0.085, volume: 0.05 });
    playTone(ctx, { type: 'triangle', startFreq: 390, endFreq: 280, startTime: now + 0.035, duration: 0.08, volume: 0.032 });
  }
}

/**
 * Nota musical pentatônica suave ao explorar fatias do gráfico pizza ou barras de evolução.
 */
export function playChartSelectSound(enabled: boolean, index = 0): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;
  const scale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0];
  const freq = scale[Math.abs(index) % scale.length];
  const now = ctx.currentTime;
  playTone(ctx, { type: 'sine', startFreq: freq, startTime: now, duration: 0.16, volume: 0.048, attack: 0.008 });
  playTone(ctx, { type: 'triangle', startFreq: freq * 2, startTime: now + 0.01, duration: 0.11, volume: 0.016, attack: 0.008 });
}

/**
 * Dynamic pitch-escalating pop/blip for actions & increments (+1, +5, +10,
 * marcar contato, marcar vídeo, hidratação).
 */
export function playDynamicPopSound(enabled: boolean, progressRatio = 0): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const clamped = Math.max(0, Math.min(1, progressRatio));
  const baseFreq = 392 + clamped * 440; // G4 -> ~A5
  const now = ctx.currentTime;

  playTone(ctx, {
    type: 'triangle',
    startFreq: baseFreq,
    endFreq: baseFreq * 1.32,
    startTime: now,
    duration: 0.085,
    volume: 0.075,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: baseFreq * 1.5,
    endFreq: baseFreq * 1.8,
    startTime: now + 0.028,
    duration: 0.075,
    volume: 0.045,
  });
}

/**
 * Double archive/save confirmation chime when resetting contacts with history.
 */
export function playSaveResetSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  // First gentle downward sweep ("clearing/archiving")
  playTone(ctx, {
    type: 'triangle',
    startFreq: 660,
    endFreq: 440,
    startTime: now,
    duration: 0.14,
    volume: 0.065,
  });
  // Double bright confirmation chime ("saved safely in history")
  playTone(ctx, {
    type: 'sine',
    startFreq: 587.33, // D5
    startTime: now + 0.13,
    duration: 0.16,
    volume: 0.075,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 880.0, // A5
    startTime: now + 0.22,
    duration: 0.28,
    volume: 0.08,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 1174.66, // D6 shimmer
    startTime: now + 0.24,
    duration: 0.24,
    volume: 0.04,
  });
}

/**
 * Quick sparkling chime synced with the floating yellow "+XX XP" popup.
 */
export function playXpGainSparkleSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  const freqs = [1174.66, 1567.98, 2093.0]; // D6 - G6 - C7
  freqs.forEach((f, i) => {
    playTone(ctx, {
      type: 'sine',
      startFreq: f,
      endFreq: f * 1.03,
      startTime: now + i * 0.042,
      duration: 0.16,
      volume: 0.036 - i * 0.005,
    });
  });
}

/**
 * Som de erro ou ação bloqueada (tom grave curto e discreto).
 */
export function playErrorSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sawtooth',
    startFreq: 175,
    endFreq: 120,
    startTime: now,
    duration: 0.14,
    volume: 0.045,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 138,
    endFreq: 98,
    startTime: now + 0.09,
    duration: 0.15,
    volume: 0.04,
  });
}

/**
 * Registro de repetição (+1) — pop dinâmico curto.
 */
export function playRepSound(enabled: boolean, progressRatio = 0): void {
  playDynamicPopSound(enabled, progressRatio);
}

/**
 * Conquista de XP / pequeno arpeggio ascendente (+5 ou bônus).
 */
export function playXpSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: 587.33, // D5
    startTime: now,
    duration: 0.1,
    volume: 0.072,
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
    duration: 0.19,
    volume: 0.062,
  });
}

/**
 * Conclusão de meta parcial (50/50 bloco de agachamento, 1/3 vídeo, garrafa).
 */
export function playPartialGoalSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone(ctx, {
      type: i === notes.length - 1 ? 'triangle' : 'sine',
      startFreq: freq,
      startTime: now + i * 0.065,
      duration: i === notes.length - 1 ? 0.36 : 0.16,
      volume: 0.078,
    });
  });
}

/**
 * Conclusão de meta completa da aba (fanfarra curta energizada com brilho agudo).
 */
export function playMissionCompleteSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, i) => {
    playTone(ctx, {
      type: i >= notes.length - 2 ? 'triangle' : 'sine',
      startFreq: freq,
      startTime: now + i * 0.078,
      duration: i === notes.length - 1 ? 0.56 : 0.24,
      volume: i === notes.length - 1 ? 0.075 : 0.082,
    });
  });
  // High bright shimmer finish
  playTone(ctx, {
    type: 'sine',
    startFreq: 1567.98,
    endFreq: 2093.0,
    startTime: now + 0.34,
    duration: 0.42,
    volume: 0.04,
  });
}

/**
 * Fanfarra épica de minigame ao subir de nível (1 a 33).
 */
export function playLevelUpSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  // Punchy bass lift
  playTone(ctx, {
    type: 'triangle',
    startFreq: 130.81, // C3
    endFreq: 261.63, // C4
    startTime: now,
    duration: 0.44,
    volume: 0.1,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 196.0, // G3 warmth
    endFreq: 392.0,
    startTime: now + 0.06,
    duration: 0.42,
    volume: 0.05,
  });

  // Epic ascending chord fanfare with luminous sparkle
  const fanfare = [
    { freq: 523.25, time: 0.0, dur: 0.14, type: 'triangle' as OscillatorType, vol: 0.08 },
    { freq: 659.25, time: 0.085, dur: 0.14, type: 'triangle' as OscillatorType, vol: 0.08 },
    { freq: 783.99, time: 0.17, dur: 0.16, type: 'triangle' as OscillatorType, vol: 0.085 },
    { freq: 1046.5, time: 0.26, dur: 0.78, type: 'sine' as OscillatorType, vol: 0.095 },
    { freq: 1318.5, time: 0.27, dur: 0.72, type: 'sine' as OscillatorType, vol: 0.05 },
    { freq: 1567.98, time: 0.3, dur: 0.66, type: 'triangle' as OscillatorType, vol: 0.044 },
    { freq: 2093.0, time: 0.36, dur: 0.56, type: 'sine' as OscillatorType, vol: 0.032 },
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
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: 261.63,
    startTime: now,
    duration: 0.9,
    volume: 0.068,
    attack: 0.04,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 392.0,
    startTime: now + 0.14,
    duration: 0.85,
    volume: 0.048,
    attack: 0.04,
  });
}

/**
 * Marco de 10 minutos: sino/gongo suave e cristalino.
 */
export function playMeditationMilestone10Sound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  // Crystal singing bowl fundamental + overtones
  playTone(ctx, { type: 'sine', startFreq: 432.0, startTime: now, duration: 2.2, volume: 0.085, attack: 0.015 });
  playTone(ctx, { type: 'sine', startFreq: 864.0, startTime: now, duration: 1.65, volume: 0.04, attack: 0.012 });
  playTone(ctx, { type: 'sine', startFreq: 1296.0, startTime: now + 0.01, duration: 1.25, volume: 0.022, attack: 0.01 });
  playTone(ctx, { type: 'triangle', startFreq: 216.0, startTime: now, duration: 2.4, volume: 0.032, attack: 0.03 });
}

/**
 * Marco de 20 minutos: sino duplo harmonioso.
 */
export function playMeditationMilestone20Sound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  // First bell
  playTone(ctx, { type: 'sine', startFreq: 523.25, startTime: now, duration: 1.9, volume: 0.082, attack: 0.015 });
  playTone(ctx, { type: 'sine', startFreq: 1046.5, startTime: now, duration: 1.35, volume: 0.038, attack: 0.01 });
  playTone(ctx, { type: 'sine', startFreq: 1567.98, startTime: now, duration: 1.0, volume: 0.02, attack: 0.01 });
  // Second harmonious bell (major third / fifth glow)
  playTone(ctx, { type: 'sine', startFreq: 659.25, startTime: now + 0.42, duration: 2.1, volume: 0.085, attack: 0.015 });
  playTone(ctx, { type: 'sine', startFreq: 1318.5, startTime: now + 0.42, duration: 1.5, volume: 0.04, attack: 0.01 });
  playTone(ctx, { type: 'triangle', startFreq: 329.63, startTime: now + 0.42, duration: 2.2, volume: 0.032, attack: 0.03 });
}

/**
 * Conclusão de 30 minutos: fanfarra zen triunfal (acorde harmonioso longo e brilhante).
 */
export function playMeditationCompleteSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  const chord = [
    { freq: 196.0, delay: 0.0, dur: 3.1, vol: 0.045, type: 'triangle' as OscillatorType },
    { freq: 261.63, delay: 0.08, dur: 3.0, vol: 0.068, type: 'sine' as OscillatorType },
    { freq: 329.63, delay: 0.24, dur: 2.8, vol: 0.065, type: 'sine' as OscillatorType },
    { freq: 392.0, delay: 0.4, dur: 2.6, vol: 0.062, type: 'sine' as OscillatorType },
    { freq: 523.25, delay: 0.58, dur: 2.5, vol: 0.078, type: 'sine' as OscillatorType },
    { freq: 783.99, delay: 0.72, dur: 2.2, vol: 0.045, type: 'sine' as OscillatorType },
    { freq: 1046.5, delay: 0.84, dur: 1.9, vol: 0.032, type: 'sine' as OscillatorType },
  ];

  chord.forEach((n) => {
    playTone(ctx, {
      type: n.type,
      startFreq: n.freq,
      startTime: now + n.delay,
      duration: n.dur,
      volume: n.vol,
      attack: 0.05,
    });
  });
}

/**
 * Som fluido de confirmação ao registrar água (pitch sobe com progresso da meta).
 */
export function playWaterSound(enabled: boolean, progressRatio = 0): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const clamped = Math.max(0, Math.min(1, progressRatio));
  const lift = 1 + clamped * 0.45;
  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: 360 * lift,
    endFreq: 720 * lift,
    startTime: now,
    duration: 0.11,
    volume: 0.075,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 620 * lift,
    endFreq: 960 * lift,
    startTime: now + 0.06,
    duration: 0.14,
    volume: 0.05,
  });
}

/**
 * Pop/blip brilhante ao marcar qualquer meta parcial (vídeo, garrafa, etc.).
 */
export function playGoalPopSound(enabled: boolean, progressRatio = 0.5): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const lift = 1 + Math.max(0, Math.min(1, progressRatio)) * 0.25;
  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'triangle',
    startFreq: 560 * lift,
    endFreq: 980 * lift,
    startTime: now,
    duration: 0.09,
    volume: 0.078,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 1080 * lift,
    endFreq: 1360 * lift,
    startTime: now + 0.045,
    duration: 0.11,
    volume: 0.052,
  });
}

/**
 * Som duplo energizado ao concluir os 3/3 vídeos do dia.
 */
export function playTripleVideoCompleteSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  playTone(ctx, { type: 'triangle', startFreq: 523.25, endFreq: 783.99, startTime: now, duration: 0.14, volume: 0.085 });
  playTone(ctx, { type: 'sine', startFreq: 659.25, endFreq: 1046.5, startTime: now + 0.11, duration: 0.16, volume: 0.085 });
  const tail = [783.99, 1046.5, 1318.5, 1567.98];
  tail.forEach((freq, i) => {
    playTone(ctx, {
      type: i === tail.length - 1 ? 'sine' : 'triangle',
      startFreq: freq,
      startTime: now + 0.24 + i * 0.075,
      duration: 0.44 - i * 0.04,
      volume: 0.07,
    });
  });
}

/**
 * Pop/blip rítmico e curto para +5 / +10 agachamentos.
 * O tom sobe suavemente conforme a série se aproxima de 50/50.
 */
export function playSquatStepSound(enabled: boolean, progressRatio = 0): void {
  playDynamicPopSound(enabled, progressRatio);
}

/**
 * Arpeggio curto ascendente ao completar 50/50 de um bloco de agachamentos.
 */
export function playSquatBlockCompleteSound(enabled: boolean): void {
  playPartialGoalSound(enabled);
}

/**
 * Som duplo energizado de bônus ao bater 150/150 agachamentos do dia.
 */
export function playSquatDailyCompleteSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  playTone(ctx, { type: 'triangle', startFreq: 493.88, endFreq: 783.99, startTime: now, duration: 0.14, volume: 0.085 });
  playTone(ctx, { type: 'sine', startFreq: 659.25, endFreq: 1046.5, startTime: now + 0.12, duration: 0.18, volume: 0.09 });
  [783.99, 987.77, 1318.5, 1567.98].forEach((freq, i) => {
    playTone(ctx, {
      type: i === 3 ? 'sine' : 'triangle',
      startFreq: freq,
      startTime: now + 0.26 + i * 0.075,
      duration: 0.46 - i * 0.04,
      volume: 0.072,
    });
  });
}

/* =====================================================================
   MEDITATION AMBIENT & TIC-TAC AUDIO ENGINE (Web Audio API)
   Smooth fade-in/out pad + optional soft rhythmic tick-tock loop.
   ===================================================================== */

interface AmbientNodes {
  masterGain: GainNode;
  oscillators: OscillatorNode[];
  lfo: OscillatorNode;
  tickInterval: number | null;
  stopTimeout: number | null;
  mode: MeditationAudioMode;
  volume: number;
  globalEnabled: boolean;
  tickParity: number;
}

let activeAmbient: AmbientNodes | null = null;

function computeEffectiveGain(volume: number, globalEnabled: boolean, mode: MeditationAudioMode): number {
  if (!globalEnabled || mode === 'alerts') return 0.0001;
  const clamped = Math.max(0, Math.min(1, volume));
  return Math.max(0.0001, clamped * 0.11);
}

function playSoftZenTick(ctx: AudioContext, destination: AudioNode, parity: number): void {
  const now = ctx.currentTime;
  const isAccent = parity % 2 === 0;
  playNoiseBurst(ctx, {
    startTime: now,
    duration: 0.042,
    filterType: 'bandpass',
    startFreq: isAccent ? 1150 : 900,
    endFreq: isAccent ? 760 : 620,
    q: 5.5,
    volume: isAccent ? 0.28 : 0.2,
    destination,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: isAccent ? 280 : 220,
    endFreq: isAccent ? 150 : 120,
    startTime: now,
    duration: 0.065,
    volume: isAccent ? 0.16 : 0.11,
    attack: 0.004,
    destination,
  });
}

function clearAmbientNodesImmediate(nodes: AmbientNodes): void {
  if (nodes.tickInterval !== null) {
    window.clearInterval(nodes.tickInterval);
    nodes.tickInterval = null;
  }
  if (nodes.stopTimeout !== null) {
    window.clearTimeout(nodes.stopTimeout);
    nodes.stopTimeout = null;
  }
  nodes.oscillators.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // Ignore already stopped oscillators
    }
  });
  try {
    nodes.lfo.stop();
    nodes.lfo.disconnect();
    nodes.masterGain.disconnect();
  } catch {
    // Ignore disconnect errors
  }
}

export function startMeditationAmbient(
  mode: MeditationAudioMode,
  volume: number,
  globalEnabled: boolean
): void {
  if (mode === 'alerts' || !globalEnabled) {
    stopMeditationAmbient(true);
    return;
  }

  const ctx = ensureRunning(true);
  if (!ctx) return;

  // Stop any previous instance immediately if mode changed, or update smoothly
  if (activeAmbient) {
    if (activeAmbient.stopTimeout !== null) {
      window.clearTimeout(activeAmbient.stopTimeout);
      activeAmbient.stopTimeout = null;
    }
    if (activeAmbient.mode === mode) {
      activeAmbient.volume = volume;
      activeAmbient.globalEnabled = globalEnabled;
      const now = ctx.currentTime;
      const target = computeEffectiveGain(volume, globalEnabled, mode);
      activeAmbient.masterGain.gain.cancelScheduledValues(now);
      activeAmbient.masterGain.gain.setValueAtTime(
        Math.max(0.0001, activeAmbient.masterGain.gain.value),
        now
      );
      activeAmbient.masterGain.gain.linearRampToValueAtTime(target, now + 0.9);
      return;
    }
    clearAmbientNodesImmediate(activeAmbient);
    activeAmbient = null;
  }

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(mode === 'ambient' ? 380 : 320, now);
  filter.Q.setValueAtTime(1.2, now);
  filter.connect(masterGain);

  // Subtle slow breathing LFO modulating filter cutoff
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.11, now); // ~9s calm breathing wave
  lfoGain.gain.setValueAtTime(95, now);
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start(now);

  // Warm ambient chord frequencies (low drone + soothing fifth)
  const padFreqs =
    mode === 'ambient'
      ? [
          { freq: 110.0, type: 'sine' as OscillatorType, gain: 0.42 },
          { freq: 164.81, type: 'sine' as OscillatorType, gain: 0.28 },
          { freq: 220.0, type: 'triangle' as OscillatorType, gain: 0.16 },
          { freq: 277.18, type: 'sine' as OscillatorType, gain: 0.1 },
        ]
      : [
          { freq: 130.81, type: 'sine' as OscillatorType, gain: 0.28 },
          { freq: 196.0, type: 'sine' as OscillatorType, gain: 0.18 },
        ];

  const oscillators: OscillatorNode[] = padFreqs.map((p) => {
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = p.type;
    osc.frequency.setValueAtTime(p.freq, now);
    oscGain.gain.setValueAtTime(p.gain, now);
    osc.connect(oscGain);
    oscGain.connect(filter);
    osc.start(now);
    return osc;
  });

  const nodes: AmbientNodes = {
    masterGain,
    oscillators,
    lfo,
    tickInterval: null,
    stopTimeout: null,
    mode,
    volume,
    globalEnabled,
    tickParity: 0,
  };

  if (mode === 'tictac') {
    // Immediate soft first tick + rhythmic 1s loop
    playSoftZenTick(ctx, masterGain, nodes.tickParity++);
    nodes.tickInterval = window.setInterval(() => {
      if (!activeAmbient || activeAmbient !== nodes) return;
      if (!activeAmbient.globalEnabled || ctx.state !== 'running') return;
      playSoftZenTick(ctx, masterGain, nodes.tickParity++);
    }, 1000);
  }

  activeAmbient = nodes;

  const targetGain = computeEffectiveGain(volume, globalEnabled, mode);
  masterGain.gain.linearRampToValueAtTime(targetGain, now + 1.1);
}

export function updateMeditationAmbient(
  mode: MeditationAudioMode,
  volume: number,
  globalEnabled: boolean,
  isRunning: boolean
): void {
  if (!isRunning || !globalEnabled || mode === 'alerts') {
    stopMeditationAmbient(false);
    return;
  }

  if (!activeAmbient || activeAmbient.mode !== mode) {
    startMeditationAmbient(mode, volume, globalEnabled);
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;
  activeAmbient.volume = volume;
  activeAmbient.globalEnabled = globalEnabled;
  const now = ctx.currentTime;
  const target = computeEffectiveGain(volume, globalEnabled, mode);
  activeAmbient.masterGain.gain.cancelScheduledValues(now);
  activeAmbient.masterGain.gain.setValueAtTime(
    Math.max(0.0001, activeAmbient.masterGain.gain.value),
    now
  );
  activeAmbient.masterGain.gain.linearRampToValueAtTime(target, now + 0.18);
}

export function stopMeditationAmbient(immediate = false): void {
  if (!activeAmbient) return;
  const nodes = activeAmbient;
  activeAmbient = null;

  if (nodes.tickInterval !== null) {
    window.clearInterval(nodes.tickInterval);
    nodes.tickInterval = null;
  }
  if (nodes.stopTimeout !== null) {
    window.clearTimeout(nodes.stopTimeout);
    nodes.stopTimeout = null;
  }

  const ctx = getAudioContext();
  if (immediate || !ctx) {
    clearAmbientNodesImmediate(nodes);
    return;
  }

  // Smooth fade-out so pausing/stopping never produces an abrupt cut
  const now = ctx.currentTime;
  const fadeDuration = 0.65;
  nodes.masterGain.gain.cancelScheduledValues(now);
  nodes.masterGain.gain.setValueAtTime(Math.max(0.0001, nodes.masterGain.gain.value), now);
  nodes.masterGain.gain.linearRampToValueAtTime(0.0001, now + fadeDuration);

  nodes.stopTimeout = window.setTimeout(() => {
    clearAmbientNodesImmediate(nodes);
  }, (fadeDuration + 0.1) * 1000);
}

/* =====================================================================
   METAFÍSICA — MYSTICAL / COSMIC WEB AUDIO SYNTHESIS
   ===================================================================== */

/**
 * Soft ethereal crystalline chord played upon entering the Metafísica tab.
 */
export function playMetaphysicsEnterSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 196.0, delay: 0.0, dur: 1.5, vol: 0.042, type: 'sine' as OscillatorType },   // G3
    { freq: 293.66, delay: 0.06, dur: 1.4, vol: 0.038, type: 'sine' as OscillatorType }, // D4
    { freq: 432.0, delay: 0.14, dur: 1.35, vol: 0.044, type: 'triangle' as OscillatorType }, // A4-432
    { freq: 659.25, delay: 0.22, dur: 1.25, vol: 0.028, type: 'sine' as OscillatorType }, // E5 shimmer
  ];
  notes.forEach((n) => {
    playTone(ctx, {
      type: n.type,
      startFreq: n.freq,
      startTime: now + n.delay,
      duration: n.dur,
      volume: n.vol,
      attack: 0.09,
    });
  });
}

/**
 * Ascending harmonic chime with high shimmer for "Registrar Dia +1".
 * Pitch subtly rises with overall progress toward 99 days.
 */
export function playMetaphysicsDaySound(enabled: boolean, progressRatio = 0): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const clamped = Math.max(0, Math.min(1, progressRatio));
  const root = 396 + clamped * 165; // 396 Hz -> ~561 Hz
  const now = ctx.currentTime;

  playTone(ctx, {
    type: 'sine',
    startFreq: root,
    endFreq: root * 1.02,
    startTime: now,
    duration: 0.55,
    volume: 0.072,
    attack: 0.02,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: root * 1.25,
    startTime: now + 0.07,
    duration: 0.5,
    volume: 0.056,
    attack: 0.02,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: root * 1.5,
    startTime: now + 0.14,
    duration: 0.65,
    volume: 0.05,
    attack: 0.02,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: root * 2.0,
    endFreq: root * 2.03,
    startTime: now + 0.2,
    duration: 0.72,
    volume: 0.036,
    attack: 0.025,
  });
}

/**
 * Epic cosmic/zen fanfare for unlocking a 33, 66, 99 or 132+ day milestone.
 */
export function playMetaphysicsMilestoneSound(enabled: boolean): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;

  const now = ctx.currentTime;
  // Deep resonant foundation lift
  playTone(ctx, {
    type: 'triangle',
    startFreq: 108.0,
    endFreq: 216.0,
    startTime: now,
    duration: 2.8,
    volume: 0.065,
    attack: 0.12,
  });
  // Ascending Solfeggio harmonic wave
  const chord = [
    { freq: 396.0, delay: 0.08, dur: 2.2, vol: 0.052 },
    { freq: 417.0, delay: 0.22, dur: 2.0, vol: 0.044 },
    { freq: 528.0, delay: 0.36, dur: 2.6, vol: 0.072 },
    { freq: 639.0, delay: 0.52, dur: 2.5, vol: 0.062 },
    { freq: 741.0, delay: 0.68, dur: 2.4, vol: 0.052 },
    { freq: 852.0, delay: 0.84, dur: 2.3, vol: 0.048 },
    { freq: 963.0, delay: 1.0, dur: 2.6, vol: 0.058 },
  ];
  chord.forEach((n, idx) => {
    playTone(ctx, {
      type: idx === 2 || idx === chord.length - 1 ? 'triangle' : 'sine',
      startFreq: n.freq,
      startTime: now + n.delay,
      duration: n.dur,
      volume: n.vol,
      attack: 0.05,
    });
  });
  // High luminous crown shimmer
  playTone(ctx, {
    type: 'sine',
    startFreq: 1926.0,
    startTime: now + 1.12,
    duration: 1.8,
    volume: 0.025,
    attack: 0.08,
  });
}

/* =====================================================================
   HEADER ROBOT / IA MICRO-BLIP SYNTHESIS
   ===================================================================== */

export function playRobotBlipSound(
  enabled: boolean,
  variant: 'info' | 'celebrate' | 'alert' = 'info'
): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;
  const now = ctx.currentTime;

  if (variant === 'celebrate') {
    playTone(ctx, {
      type: 'triangle',
      startFreq: 660,
      endFreq: 880,
      startTime: now,
      duration: 0.11,
      volume: 0.045,
      attack: 0.008,
    });
    playTone(ctx, {
      type: 'sine',
      startFreq: 990,
      endFreq: 1320,
      startTime: now + 0.075,
      duration: 0.16,
      volume: 0.04,
      attack: 0.008,
    });
    return;
  }

  if (variant === 'alert') {
    playTone(ctx, {
      type: 'sine',
      startFreq: 740,
      endFreq: 590,
      startTime: now,
      duration: 0.09,
      volume: 0.036,
      attack: 0.006,
    });
    playTone(ctx, {
      type: 'sine',
      startFreq: 880,
      endFreq: 920,
      startTime: now + 0.08,
      duration: 0.12,
      volume: 0.036,
      attack: 0.006,
    });
    return;
  }

  playTone(ctx, {
    type: 'sine',
    startFreq: 580,
    endFreq: 820,
    startTime: now,
    duration: 0.085,
    volume: 0.034,
    attack: 0.006,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: 1040,
    startTime: now + 0.055,
    duration: 0.09,
    volume: 0.022,
    attack: 0.006,
  });
}

/* =====================================================================
   BOOK MINDFULNESS (30 MIN) — RHYTHMIC TICK-TOCK & ZEN PULSE ENGINE
   ===================================================================== */

export type BookMeditationAudioMode = 'rhythmic' | 'zen' | 'alerts';

interface ActiveBookAmbient {
  masterGain: GainNode;
  droneOsc: OscillatorNode | null;
  droneGain: GainNode | null;
  tickInterval: number | null;
  stopTimeout: number | null;
  mode: BookMeditationAudioMode;
  tickParity: boolean;
}

let activeBookAmbient: ActiveBookAmbient | null = null;

function clearBookAmbientImmediate(nodes: ActiveBookAmbient): void {
  if (nodes.tickInterval !== null) {
    window.clearInterval(nodes.tickInterval);
    nodes.tickInterval = null;
  }
  if (nodes.stopTimeout !== null) {
    window.clearTimeout(nodes.stopTimeout);
    nodes.stopTimeout = null;
  }
  try {
    nodes.droneOsc?.stop();
    nodes.droneOsc?.disconnect();
    nodes.droneGain?.disconnect();
    nodes.masterGain.disconnect();
  } catch {
    // Already disposed
  }
}

function playBookShortTick(ctx: AudioContext, destination: AudioNode, isEven: boolean): void {
  const now = ctx.currentTime;
  const freq = isEven ? 1480 : 1120;
  playNoiseBurst(ctx, {
    startTime: now,
    duration: 0.028,
    filterType: 'bandpass',
    startFreq: freq,
    q: 7.5,
    volume: isEven ? 0.08 : 0.055,
    destination,
  });
  playTone(ctx, {
    type: 'triangle',
    startFreq: isEven ? 620 : 495,
    endFreq: isEven ? 380 : 310,
    startTime: now,
    duration: 0.042,
    volume: isEven ? 0.032 : 0.024,
    attack: 0.002,
    destination,
  });
}

function playZenPulse(ctx: AudioContext, destination: AudioNode): void {
  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: 216,
    endFreq: 218,
    startTime: now,
    duration: 2.1,
    volume: 0.048,
    attack: 0.45,
    destination,
  });
  playTone(ctx, {
    type: 'sine',
    startFreq: 432,
    startTime: now + 0.12,
    duration: 1.9,
    volume: 0.02,
    attack: 0.5,
    destination,
  });
}

export function startBookMeditationAudio(
  mode: BookMeditationAudioMode,
  volume: number,
  enabled: boolean
): void {
  stopBookMeditationAudio(true);
  if (!enabled || mode === 'alerts' || volume <= 0.005) return;
  const ctx = ensureRunning(true);
  if (!ctx) return;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.connect(ctx.destination);
  const clamped = Math.max(0, Math.min(1, volume));
  masterGain.gain.linearRampToValueAtTime(clamped * 0.72, ctx.currentTime + 0.45);

  let droneOsc: OscillatorNode | null = null;
  let droneGain: GainNode | null = null;

  if (mode === 'zen') {
    droneOsc = ctx.createOscillator();
    droneOsc.type = 'sine';
    droneOsc.frequency.setValueAtTime(136.1, ctx.currentTime);
    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.05, ctx.currentTime);
    droneOsc.connect(droneGain);
    droneGain.connect(masterGain);
    droneOsc.start();
  }

  const nodeRef: ActiveBookAmbient = {
    masterGain,
    droneOsc,
    droneGain,
    tickInterval: null,
    stopTimeout: null,
    mode,
    tickParity: true,
  };

  if (mode === 'rhythmic') {
    playBookShortTick(ctx, masterGain, true);
    nodeRef.tickInterval = window.setInterval(() => {
      const c = getAudioContext();
      if (!c || c.state !== 'running') return;
      nodeRef.tickParity = !nodeRef.tickParity;
      playBookShortTick(c, masterGain, nodeRef.tickParity);
    }, 1000);
  } else if (mode === 'zen') {
    playZenPulse(ctx, masterGain);
    nodeRef.tickInterval = window.setInterval(() => {
      const c = getAudioContext();
      if (!c || c.state !== 'running') return;
      playZenPulse(c, masterGain);
    }, 4000);
  }

  activeBookAmbient = nodeRef;
}

export function updateBookMeditationAudio(
  mode: BookMeditationAudioMode,
  volume: number,
  enabled: boolean,
  isRunning: boolean
): void {
  if (!isRunning || !enabled || mode === 'alerts' || volume <= 0.005) {
    stopBookMeditationAudio(false);
    return;
  }
  if (!activeBookAmbient || activeBookAmbient.mode !== mode) {
    startBookMeditationAudio(mode, volume, enabled);
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) return;
  const clamped = Math.max(0, Math.min(1, volume));
  activeBookAmbient.masterGain.gain.cancelScheduledValues(ctx.currentTime);
  activeBookAmbient.masterGain.gain.linearRampToValueAtTime(clamped * 0.72, ctx.currentTime + 0.16);
}

export function stopBookMeditationAudio(immediate = false): void {
  if (!activeBookAmbient) return;
  const nodes = activeBookAmbient;
  activeBookAmbient = null;
  if (nodes.tickInterval !== null) {
    window.clearInterval(nodes.tickInterval);
    nodes.tickInterval = null;
  }
  if (nodes.stopTimeout !== null) {
    window.clearTimeout(nodes.stopTimeout);
    nodes.stopTimeout = null;
  }
  const ctx = getAudioContext();
  if (immediate || !ctx) {
    clearBookAmbientImmediate(nodes);
    return;
  }
  const now = ctx.currentTime;
  nodes.masterGain.gain.cancelScheduledValues(now);
  nodes.masterGain.gain.setValueAtTime(Math.max(0.0001, nodes.masterGain.gain.value), now);
  nodes.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
  nodes.stopTimeout = window.setTimeout(() => {
    clearBookAmbientImmediate(nodes);
  }, 520);
}

export function playBookStageTransitionSound(
  enabled: boolean,
  stage: 2 | 3 | 'complete'
): void {
  const ctx = ensureRunning(enabled);
  if (!ctx) return;
  const now = ctx.currentTime;

  if (stage === 2) {
    // Clear crystalline emerald bell for Etapa 2 (10:00 — Imersão na Temática)
    playTone(ctx, { type: 'sine', startFreq: 528, startTime: now, duration: 1.4, volume: 0.08, attack: 0.01 });
    playTone(ctx, { type: 'triangle', startFreq: 792, startTime: now + 0.05, duration: 1.15, volume: 0.045, attack: 0.01 });
    return;
  }

  if (stage === 3) {
    // Double golden harmonic bell for Etapa 3 (20:00 — Integração & Conclusão)
    [0, 0.22].forEach((offset, i) => {
      playTone(ctx, {
        type: 'sine',
        startFreq: i === 0 ? 587.33 : 880,
        startTime: now + offset,
        duration: 1.5,
        volume: 0.08,
        attack: 0.01,
      });
    });
    return;
  }

  // Full 30:00 triumphant chord for Book Mindfulness completion
  [396, 528, 660, 792, 1056].forEach((freq, idx) => {
    playTone(ctx, {
      type: idx === 1 ? 'triangle' : 'sine',
      startFreq: freq,
      startTime: now + idx * 0.08,
      duration: 2.2,
      volume: 0.068 - idx * 0.008,
      attack: 0.02,
    });
  });
}
