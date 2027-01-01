import { Check, Pause, Play, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  type BookMeditationAudioMode,
  type MeditationAudioMode,
  playClickSound,
  playErrorSound,
  playMeditationMilestone10Sound,
  playMeditationMilestone20Sound,
  playMeditationStartSound,
  startMeditationAmbient,
  stopMeditationAmbient,
  unlockAudio,
  updateMeditationAmbient,
} from '../lib/audio';
import {
  type BookRecord,
  computeConsecutiveStreak,
  createEmptyMindsetDay,
  formatTimerMMSS,
  getLastNDaysKeys,
  getMindsetDayStats,
  getTodayKey,
  MEDITATION_SESSIONS_META,
  type MeditationSessionId,
  MINDSET_DAILY_BONUS_XP,
  MINDSET_SESSION_MIN_SECONDS,
  MINDSET_XP_PER_SESSION,
  type MindsetDayRecord,
  PILLAR_VIDEOS,
} from '../lib/evolution';
import { BookMindfulnessPanel } from './BookMindfulnessPanel';
import { PillarVideoBadge } from './PillarVideoBadge';

interface MindsetSectionProps {
  mindsetHistory: Record<string, MindsetDayRecord>;
  soundEnabled: boolean;
  audioMode: MeditationAudioMode;
  audioVolume: number;
  totalMindsetXp: number;
  onChangeAudioMode: (mode: MeditationAudioMode) => void;
  onChangeAudioVolume: (volume: number) => void;
  onUpdateSessionElapsed: (dateKey: string, sessionId: MeditationSessionId, elapsedSeconds: number) => void;
  onCompleteSession: (dateKey: string, sessionId: MeditationSessionId, elapsedSeconds: number) => void;
  onResetSessionTimer: (dateKey: string, sessionId: MeditationSessionId) => void;
  books: BookRecord[];
  selectedBookId: string | null;
  bookAudioMode: BookMeditationAudioMode;
  bookAudioVolume: number;
  onAddBook: (payload: { title: string; author: string; theme: string }) => void;
  onSelectBook: (bookId: string) => void;
  onDeleteBook: (bookId: string) => void;
  onUpdateBookNotes: (bookId: string, notes: string) => void;
  onUpdateBookElapsed: (bookId: string, elapsedSeconds: number) => void;
  onCompleteBookSession: (bookId: string, elapsedSeconds: number) => void;
  onResetBookTimer: (bookId: string) => void;
  onChangeBookAudioMode: (mode: BookMeditationAudioMode) => void;
  onChangeBookAudioVolume: (volume: number) => void;
}

const WEEKDAY_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const MILESTONE_10_SECONDS = 10 * 60;
const MILESTONE_20_SECONDS = 20 * 60;

const AUDIO_MODES: { id: MeditationAudioMode; label: string; hint: string }[] = [
  { id: 'tictac', label: 'Tic-Tac Zen', hint: 'Pulso rítmico + base grave suave' },
  { id: 'ambient', label: 'Ambiente Profundo', hint: 'Pad harmônico contínuo e calmante' },
  { id: 'alerts', label: 'Só Alertas', hint: 'Silêncio com sinos em 10, 20 e 30 min' },
];

export function MindsetSection({
  mindsetHistory,
  soundEnabled,
  audioMode,
  audioVolume,
  totalMindsetXp,
  onChangeAudioMode,
  onChangeAudioVolume,
  onUpdateSessionElapsed,
  onCompleteSession,
  onResetSessionTimer,
  books,
  selectedBookId,
  bookAudioMode,
  bookAudioVolume,
  onAddBook,
  onSelectBook,
  onDeleteBook,
  onUpdateBookNotes,
  onUpdateBookElapsed,
  onCompleteBookSession,
  onResetBookTimer,
  onChangeBookAudioMode,
  onChangeBookAudioVolume,
}: MindsetSectionProps) {
  const todayKey = getTodayKey();
  const todayRecord = mindsetHistory[todayKey] ?? createEmptyMindsetDay(todayKey);
  const todayStats = getMindsetDayStats(todayRecord);

  const [activeSessionId, setActiveSessionId] = useState<MeditationSessionId | null>(null);
  const [liveElapsed, setLiveElapsed] = useState<number>(0);
  const [hintSessionId, setHintSessionId] = useState<MeditationSessionId | null>(null);
  const [milestoneNotice, setMilestoneNotice] = useState<{
    sessionId: MeditationSessionId;
    text: string;
    key: number;
  } | null>(null);
  const [pulseSessionId, setPulseSessionId] = useState<MeditationSessionId | null>(null);

  const startTimestampRef = useRef<number | null>(null);
  const baseElapsedRef = useRef<number>(0);
  const notifiedThresholdRef = useRef<boolean>(false);
  const firedMilestonesRef = useRef<Record<string, { m10: boolean; m20: boolean }>>({});
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const noticeTimerRef = useRef<number | undefined>(undefined);
  const pulseTimerRef = useRef<number | undefined>(undefined);

  soundEnabledRef.current = soundEnabled;

  const persistActiveElapsed = (sessionId: MeditationSessionId, seconds: number) => {
    onUpdateSessionElapsed(todayKey, sessionId, Math.floor(seconds));
  };

  const triggerMilestoneBanner = (sessionId: MeditationSessionId, text: string) => {
    setMilestoneNotice({ sessionId, text, key: Date.now() });
    setPulseSessionId(sessionId);
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => {
      setPulseSessionId((curr) => (curr === sessionId ? null : curr));
    }, 2600);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setMilestoneNotice((curr) => (curr?.sessionId === sessionId ? null : curr));
    }, 8000);
  };

  // Stop ambient audio and clear timers on unmount (e.g., switching tabs)
  useEffect(() => {
    return () => {
      stopMeditationAmbient(false);
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  // Keep Web Audio ambient loop in sync with timer running state, mode, volume, and global mute
  useEffect(() => {
    updateMeditationAmbient(audioMode, audioVolume, soundEnabled, Boolean(activeSessionId));
  }, [audioMode, audioVolume, soundEnabled, activeSessionId]);

  useEffect(() => {
    if (!activeSessionId) return;

    const intervalId = window.setInterval(() => {
      if (startTimestampRef.current === null) return;
      const deltaSeconds = Math.floor((Date.now() - startTimestampRef.current) / 1000);
      const nextElapsed = Math.max(0, baseElapsedRef.current + deltaSeconds);
      setLiveElapsed(nextElapsed);

      if (nextElapsed > 0 && nextElapsed % 5 === 0) {
        persistActiveElapsed(activeSessionId, nextElapsed);
      }

      const mKey = `${todayKey}:${activeSessionId}`;
      const fired = firedMilestonesRef.current[mKey] ?? {
        m10: baseElapsedRef.current >= MILESTONE_10_SECONDS,
        m20: baseElapsedRef.current >= MILESTONE_20_SECONDS,
      };
      firedMilestonesRef.current[mKey] = fired;

      if (!fired.m10 && nextElapsed >= MILESTONE_10_SECONDS && nextElapsed < MILESTONE_20_SECONDS) {
        fired.m10 = true;
        playMeditationMilestone10Sound(soundEnabledRef.current);
        triggerMilestoneBanner(activeSessionId, '10 minutos concluídos — mantenha o foco');
      }

      if (
        !fired.m20 &&
        nextElapsed >= MILESTONE_20_SECONDS &&
        nextElapsed < MINDSET_SESSION_MIN_SECONDS
      ) {
        fired.m10 = true;
        fired.m20 = true;
        playMeditationMilestone20Sound(soundEnabledRef.current);
        triggerMilestoneBanner(activeSessionId, '20 minutos concluídos — reta final');
      }

      if (
        nextElapsed >= MINDSET_SESSION_MIN_SECONDS &&
        !notifiedThresholdRef.current &&
        !todayRecord.sessions[activeSessionId].completed
      ) {
        notifiedThresholdRef.current = true;
        stopMeditationAmbient(false);
        onCompleteSession(todayKey, activeSessionId, nextElapsed);
        triggerMilestoneBanner(activeSessionId, '30 minutos concluídos — mente em equilíbrio');
        startTimestampRef.current = null;
        setActiveSessionId(null);
      }
    }, 500);

    return () => {
      window.clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSessionId, todayKey]);

  const handleStartOrContinue = (sessionId: MeditationSessionId) => {
    unlockAudio();
    if (activeSessionId && activeSessionId !== sessionId && startTimestampRef.current !== null) {
      const delta = Math.floor((Date.now() - startTimestampRef.current) / 1000);
      persistActiveElapsed(activeSessionId, baseElapsedRef.current + delta);
    }

    const storedElapsed = todayRecord.sessions[sessionId].elapsedSeconds;
    const mKey = `${todayKey}:${sessionId}`;
    if (!firedMilestonesRef.current[mKey]) {
      firedMilestonesRef.current[mKey] = {
        m10: storedElapsed >= MILESTONE_10_SECONDS,
        m20: storedElapsed >= MILESTONE_20_SECONDS,
      };
    }

    baseElapsedRef.current = storedElapsed;
    startTimestampRef.current = Date.now();
    notifiedThresholdRef.current = todayRecord.sessions[sessionId].completed;
    setLiveElapsed(storedElapsed);
    setHintSessionId(null);
    setActiveSessionId(sessionId);
    playMeditationStartSound(soundEnabled);
    startMeditationAmbient(audioMode, audioVolume, soundEnabled);
  };

  const handlePause = (sessionId: MeditationSessionId) => {
    if (activeSessionId !== sessionId) return;
    if (startTimestampRef.current !== null) {
      const delta = Math.floor((Date.now() - startTimestampRef.current) / 1000);
      const total = baseElapsedRef.current + delta;
      persistActiveElapsed(sessionId, total);
      setLiveElapsed(total);
    }
    startTimestampRef.current = null;
    setActiveSessionId(null);
    stopMeditationAmbient(false);
    playClickSound(soundEnabled);
  };

  const handleFinalize = (sessionId: MeditationSessionId) => {
    const isRunningThis = activeSessionId === sessionId;
    const currentSeconds =
      isRunningThis && startTimestampRef.current !== null
        ? baseElapsedRef.current + Math.floor((Date.now() - startTimestampRef.current) / 1000)
        : todayRecord.sessions[sessionId].elapsedSeconds;

    if (currentSeconds < MINDSET_SESSION_MIN_SECONDS) {
      playErrorSound(soundEnabled);
      setHintSessionId(sessionId);
      window.setTimeout(() => {
        setHintSessionId((curr) => (curr === sessionId ? null : curr));
      }, 3600);
      return;
    }

    if (isRunningThis) {
      startTimestampRef.current = null;
      setActiveSessionId(null);
      stopMeditationAmbient(false);
    }
    onCompleteSession(todayKey, sessionId, currentSeconds);
  };

  const handleReset = (sessionId: MeditationSessionId) => {
    if (activeSessionId === sessionId) {
      startTimestampRef.current = null;
      setActiveSessionId(null);
      setLiveElapsed(0);
      stopMeditationAmbient(false);
    }
    delete firedMilestonesRef.current[`${todayKey}:${sessionId}`];
    setHintSessionId(null);
    setMilestoneNotice((curr) => (curr?.sessionId === sessionId ? null : curr));
    onResetSessionTimer(todayKey, sessionId);
  };

  const allDays = Object.values(mindsetHistory);
  const fullDaysCount = allDays.filter((d) => getMindsetDayStats(d).isComplete).length;
  const streak = computeConsecutiveStreak((key) => getMindsetDayStats(mindsetHistory[key]).isComplete);
  const last7Keys = getLastNDaysKeys(7);
  const last30Keys = getLastNDaysKeys(30);

  const activeDelta =
    activeSessionId && liveElapsed > todayRecord.sessions[activeSessionId].elapsedSeconds
      ? liveElapsed - todayRecord.sessions[activeSessionId].elapsedSeconds
      : 0;
  const liveTotalSeconds = todayStats.totalSeconds + activeDelta;
  const liveTotalMinutes = Math.floor(liveTotalSeconds / 60);
  const liveOverallPercent = Math.min(
    100,
    Math.round(
      (Math.min(liveTotalSeconds, MINDSET_SESSION_MIN_SECONDS * 3) /
        (MINDSET_SESSION_MIN_SECONDS * 3)) *
        100
    )
  );

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Header & daily progress */}
      <section className="pt-2">
        <div className="flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A3B3A9]">
            <span className="font-semibold text-[#34D399]">Pilar 02</span>
            <span aria-hidden="true">·</span>
            <span>Disciplina mental é evolução.</span>
          </div>

          <PillarVideoBadge
            src={PILLAR_VIDEOS.mindset}
            label="Mindfullness"
            className="mt-5 h-32 w-32 sm:h-36 sm:w-36 shadow-[0_0_34px_rgba(0,255,136,0.28)]"
          />

          <h1 className="mt-5 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight text-[#F4F7F4]">
            MINDFULLNESS
          </h1>
          <p className="mt-2.5 text-base sm:text-[17px] text-[#A3B3A9]">
            Train your mind. Evolve yourself.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-mono-num text-[#A3B3A9]">
            <span>+{MINDSET_XP_PER_SESSION} XP por sessão (30 min)</span>
            <span aria-hidden="true">·</span>
            <span>+{MINDSET_DAILY_BONUS_XP} XP bônus (3/3)</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#00FF88] font-semibold">120 XP / dia</span>
          </div>
        </div>

        {/* Daily Progress Panel */}
        <div className="glass-panel mt-6 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs text-[#A3B3A9]">Progresso diário</p>
              <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#F4F7F4] font-mono-num">
                {todayStats.completedSessions}{' '}
                <span className="text-base font-medium text-[#A3B3A9]">de 3 sessões concluídas</span>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono-num text-xl font-bold text-[#00FF88]">{liveOverallPercent}%</p>
              <p className="font-mono-num text-xs text-[#A3B3A9]">
                {liveTotalMinutes} de 90 minutos realizados
              </p>
            </div>
          </div>

          <div className="evo-progress-track mt-4 h-2.5 w-full overflow-hidden rounded-full">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                liveOverallPercent > 0 ? 'evo-neon-bar-glow' : ''
              }`}
              style={{
                background: 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                transform: `scaleX(${liveOverallPercent / 100})`,
              }}
            />
          </div>
        </div>

        {/* Independent Meditation Audio Selector & Volume Control */}
        <div className="glass-panel mt-4 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#F4F7F4]">Trilha sonora da meditação</span>
              <span aria-hidden="true" className="text-[#34D399]/40">
                ·
              </span>
              <span className="text-[#A3B3A9]">
                {AUDIO_MODES.find((m) => m.id === audioMode)?.hint}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {AUDIO_MODES.map((m) => {
                const selected = audioMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      unlockAudio();
                      playClickSound(soundEnabled);
                      onChangeAudioMode(m.id);
                    }}
                    aria-pressed={selected}
                    className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-all whitespace-nowrap ${
                      selected
                        ? 'btn-glow-primary'
                        : 'glass-interactive border border-[#34D399]/25 text-[#A3B3A9] hover:text-[#F4F7F4]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 lg:min-w-[240px]">
            {soundEnabled && audioVolume > 0 && audioMode !== 'alerts' ? (
              <Volume2 className="h-4 w-4 text-[#00FF88] shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#A3B3A9] shrink-0" aria-hidden="true" />
            )}
            <label htmlFor="meditation-volume" className="sr-only">
              Volume do som de fundo da meditação
            </label>
            <input
              id="meditation-volume"
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(audioVolume * 100)}
              onChange={(e) => onChangeAudioVolume(Number(e.target.value) / 100)}
              disabled={audioMode === 'alerts'}
              className="flex-1 h-2 rounded-full accent-[#00FF88] cursor-pointer disabled:opacity-40"
            />
            <span className="font-mono-num text-xs font-semibold text-[#F4F7F4] w-9 text-right">
              {audioMode === 'alerts' ? 'OFF' : `${Math.round(audioVolume * 100)}%`}
            </span>
          </div>
        </div>
      </section>

      {/* Book-linked 30-min Mindfulness Meditation (NO duplicate tab) */}
      <BookMindfulnessPanel
        books={books}
        selectedBookId={selectedBookId}
        soundEnabled={soundEnabled}
        audioMode={bookAudioMode}
        audioVolume={bookAudioVolume}
        onAddBook={onAddBook}
        onSelectBook={onSelectBook}
        onDeleteBook={onDeleteBook}
        onUpdateNotes={onUpdateBookNotes}
        onUpdateElapsed={onUpdateBookElapsed}
        onCompleteBookSession={onCompleteBookSession}
        onResetBookTimer={onResetBookTimer}
        onChangeAudioMode={onChangeBookAudioMode}
        onChangeAudioVolume={onChangeBookAudioVolume}
      />

      {/* Three Meditation Cards */}
      <section aria-labelledby="meditation-sessions-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2
            id="meditation-sessions-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
          >
            Sessões diárias
          </h2>
          <p className="text-xs text-[#A3B3A9]">
            Pausar interrompe a contagem. Apenas tempo real meditado é validado.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {MEDITATION_SESSIONS_META.map((meta) => {
            const record = todayRecord.sessions[meta.id];
            const isRunning = activeSessionId === meta.id;
            const elapsed = isRunning ? liveElapsed : record.elapsedSeconds;
            const remaining = Math.max(0, MINDSET_SESSION_MIN_SECONDS - elapsed);
            const progress = Math.min(100, Math.round((elapsed / MINDSET_SESSION_MIN_SECONDS) * 100));
            const isCompleted = record.completed;
            const hasStarted = elapsed > 0;
            const canFinalize = !isCompleted && elapsed >= MINDSET_SESSION_MIN_SECONDS;

            const ringSize = 152;
            const stroke = 8;
            const radius = (ringSize - stroke) / 2;
            const circumference = 2 * Math.PI * radius;
            const dashOffset = circumference * (1 - progress / 100);

            const isPulsing = pulseSessionId === meta.id;
            const activeNotice =
              milestoneNotice && milestoneNotice.sessionId === meta.id ? milestoneNotice : null;

            return (
              <article
                key={meta.id}
                className={`flex flex-col justify-between rounded-2xl p-5 sm:p-6 transition-all duration-300 ${
                  isPulsing
                    ? 'glass-panel-strong border-[#00FF88] shadow-[0_0_40px_rgba(0,255,136,0.48),inset_0_0_24px_rgba(0,255,136,0.16)] scale-[1.01]'
                    : isCompleted || isRunning
                      ? 'glass-panel-strong'
                      : 'glass-panel'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-num text-[#34D399] font-semibold">
                      {meta.code} · {meta.periodLabel}
                    </span>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#00FF88]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Concluída
                      </span>
                    )}
                    {!isCompleted && isRunning && (
                      <span className="font-semibold text-[#00FF88]">Em andamento</span>
                    )}
                  </div>

                  <p className="mt-2 font-mono-num text-[11px] tracking-[0.14em] text-[#A3B3A9]">
                    {meta.englishTitle}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#F4F7F4]">
                    {meta.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A3B3A9]">
                    {meta.description}
                  </p>

                  {/* Circular countdown timer */}
                  <div className="my-7 flex flex-col items-center">
                    <div
                      className="relative inline-flex items-center justify-center"
                      style={{ width: ringSize, height: ringSize }}
                      role="progressbar"
                      aria-valuenow={progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${meta.title}: ${progress}%`}
                    >
                      <svg width={ringSize} height={ringSize} className="-rotate-90">
                        <circle
                          cx={ringSize / 2}
                          cy={ringSize / 2}
                          r={radius}
                          fill="none"
                          stroke="rgba(16, 185, 129, 0.14)"
                          strokeWidth={stroke}
                        />
                        <circle
                          cx={ringSize / 2}
                          cy={ringSize / 2}
                          r={radius}
                          fill="none"
                          stroke={isCompleted || isRunning ? '#00FF88' : '#10B981'}
                          strokeWidth={stroke}
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashOffset}
                          className="transition-[stroke-dashoffset] duration-300 ease-linear"
                        />
                      </svg>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span
                          className={`font-mono-num text-3xl font-bold tracking-tight ${
                            isCompleted ? 'text-[#00FF88]' : 'text-[#F4F7F4]'
                          }`}
                        >
                          {isCompleted ? '00:00' : formatTimerMMSS(remaining)}
                        </span>
                        <span className="mt-1 text-[11px] text-[#A3B3A9]">
                          {isCompleted
                            ? `${Math.max(30, Math.floor(elapsed / 60))} min reais`
                            : 'Tempo mínimo'}
                        </span>
                      </div>
                    </div>

                    {activeNotice && (
                      <p
                        key={activeNotice.key}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[#00FF88]/45 bg-[#00FF88]/12 px-3 py-1.5 text-center text-xs font-semibold text-[#A7F3D0] animate-evo-fade-up"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#00FF88] shrink-0" aria-hidden="true" />
                        <span>{activeNotice.text}</span>
                      </p>
                    )}

                    {hintSessionId === meta.id && !isCompleted && (
                      <p className="mt-3 text-center text-xs text-[#F4F7F4]/90">
                        Faltam {formatTimerMMSS(remaining)} de meditação real para concluir.
                      </p>
                    )}
                  </div>
                </div>

                {/* Controls */}
                <div className="space-y-2.5">
                  {isCompleted ? (
                    <div className="glass-subtile flex items-center justify-between rounded-xl border-[#00FF88]/40 px-4 py-3 text-xs font-semibold text-[#00FF88]">
                      <span>Sessão validada</span>
                      <span className="font-mono-num">+{MINDSET_XP_PER_SESSION} XP</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-stretch gap-2">
                        {isRunning ? (
                          <button
                            type="button"
                            onClick={() => handlePause(meta.id)}
                            className="btn-glow-secondary flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-[#00FF88]"
                          >
                            <Pause className="h-4 w-4" aria-hidden="true" />
                            <span>Pausar</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStartOrContinue(meta.id)}
                            className="btn-glow-primary flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold"
                          >
                            <Play className="h-4 w-4" aria-hidden="true" />
                            <span>{hasStarted ? 'Continuar' : 'Iniciar'}</span>
                          </button>
                        )}

                        {hasStarted && (
                          <button
                            type="button"
                            onClick={() => handleReset(meta.id)}
                            aria-label={`Zerar cronômetro de ${meta.title}`}
                            title="Zerar cronômetro"
                            className="btn-glow-icon min-h-[46px] min-w-[46px] inline-flex items-center justify-center rounded-xl text-[#A3B3A9]"
                          >
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleFinalize(meta.id)}
                        className={`min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold ${
                          canFinalize
                            ? 'btn-glow-primary'
                            : 'btn-glow-secondary text-[#A3B3A9]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Finalizar sessão (mínimo 30:00)</span>
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Consistency & History */}
      <section aria-labelledby="mindset-history-heading" className="space-y-6">
        <h2
          id="mindset-history-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
        >
          Histórico e consistência
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Sessões hoje</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {todayStats.completedSessions}
              <span className="text-sm font-medium text-[#A3B3A9]"> / 3</span>
            </p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Dias completos (3/3)</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">{fullDaysCount}</p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Sequência atual</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#00FF88]">
              {streak}{' '}
              <span className="text-sm font-medium text-[#A3B3A9]">
                {streak === 1 ? 'dia' : 'dias'}
              </span>
            </p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">XP do Mindfullness</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {totalMindsetXp} <span className="text-xs font-medium text-[#A3B3A9]">XP</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <div className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#F4F7F4]">Últimos 7 dias</h3>
              <span className="font-mono-num text-xs text-[#A3B3A9]">Meta: 90 min / dia</span>
            </div>

            <div className="mt-6 grid grid-cols-7 gap-2 items-end h-36">
              {last7Keys.map((key) => {
                const stats = getMindsetDayStats(mindsetHistory[key]);
                const dateObj = new Date(`${key}T12:00:00`);
                const weekday = WEEKDAY_SHORT[dateObj.getDay()];
                const isToday = key === todayKey;
                const mins = isToday ? liveTotalMinutes : stats.totalMinutes;
                const heightPct = Math.min(100, Math.round((mins / 90) * 100));

                return (
                  <div key={key} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-mono-num text-[10px] text-[#A3B3A9]">{mins}m</span>
                    <div className="evo-progress-track relative w-full max-w-[32px] flex-1 rounded-lg overflow-hidden flex items-end">
                      <div
                        className="w-full rounded-lg transition-all duration-300"
                        style={{
                          height: `${mins > 0 ? Math.max(8, heightPct) : 0}%`,
                          background: stats.isComplete
                            ? '#00FF88'
                            : 'linear-gradient(180deg, #00FF88 0%, #10B981 100%)',
                        }}
                      />
                    </div>
                    <span
                      className={`font-mono-num text-[11px] font-semibold ${
                        isToday ? 'text-[#00FF88]' : 'text-[#A3B3A9]'
                      }`}
                    >
                      {weekday}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#F4F7F4]">Últimos 30 dias</h3>
              <span className="text-xs text-[#A3B3A9]">Verde intenso = 3/3 sessões</span>
            </div>

            <div className="mt-6 grid grid-cols-10 gap-2">
              {last30Keys.map((key) => {
                const stats = getMindsetDayStats(mindsetHistory[key]);
                const dayNum = key.slice(-2);
                const isToday = key === todayKey;
                return (
                  <div
                    key={key}
                    title={`${key}: ${stats.completedSessions}/3 sessões · ${stats.totalMinutes} min`}
                    className={`aspect-square rounded-lg border flex items-center justify-center font-mono-num text-[10px] transition-colors ${
                      stats.isComplete
                        ? 'border-[#00FF88]/70 bg-[#00FF88]/22 text-[#00FF88] font-bold'
                        : stats.completedSessions > 0 || stats.totalMinutes > 0
                          ? 'border-[#10B981]/50 bg-[#10B981]/18 text-[#F4F7F4]'
                          : isToday
                            ? 'border-[#34D399]/55 bg-[#101c16]/70 text-[#F4F7F4]'
                            : 'border-[#34D399]/14 bg-[#050a08]/55 text-[#A3B3A9]/65'
                    }`}
                  >
                    {dayNum}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
