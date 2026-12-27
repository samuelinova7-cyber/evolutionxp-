import { Check, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { playMeditationStartSound } from '../lib/audio';
import {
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
} from '../lib/evolution';

interface MindsetSectionProps {
  mindsetHistory: Record<string, MindsetDayRecord>;
  soundEnabled: boolean;
  totalMindsetXp: number;
  onUpdateSessionElapsed: (dateKey: string, sessionId: MeditationSessionId, elapsedSeconds: number) => void;
  onCompleteSession: (dateKey: string, sessionId: MeditationSessionId, elapsedSeconds: number) => void;
  onResetSessionTimer: (dateKey: string, sessionId: MeditationSessionId) => void;
}

const WEEKDAY_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function MindsetSection({
  mindsetHistory,
  soundEnabled,
  totalMindsetXp,
  onUpdateSessionElapsed,
  onCompleteSession,
  onResetSessionTimer,
}: MindsetSectionProps) {
  const todayKey = getTodayKey();
  const todayRecord = mindsetHistory[todayKey] ?? createEmptyMindsetDay(todayKey);
  const todayStats = getMindsetDayStats(todayRecord);

  // Only one meditation timer runs at a time; paused sessions NEVER accumulate time.
  const [activeSessionId, setActiveSessionId] = useState<MeditationSessionId | null>(null);
  const [liveElapsed, setLiveElapsed] = useState<number>(0);
  const [hintSessionId, setHintSessionId] = useState<MeditationSessionId | null>(null);
  const startTimestampRef = useRef<number | null>(null);
  const baseElapsedRef = useRef<number>(0);
  const notifiedThresholdRef = useRef<boolean>(false);

  const persistActiveElapsed = (sessionId: MeditationSessionId, seconds: number) => {
    onUpdateSessionElapsed(todayKey, sessionId, Math.floor(seconds));
  };

  useEffect(() => {
    if (!activeSessionId) return;

    const intervalId = window.setInterval(() => {
      if (startTimestampRef.current === null) return;
      const deltaSeconds = Math.floor((Date.now() - startTimestampRef.current) / 1000);
      const nextElapsed = Math.max(0, baseElapsedRef.current + deltaSeconds);
      setLiveElapsed(nextElapsed);

      // Persist every 5 seconds so progress survives unexpected refresh (paused on reload)
      if (nextElapsed > 0 && nextElapsed % 5 === 0) {
        persistActiveElapsed(activeSessionId, nextElapsed);
      }

      // Soft cue when reaching the 30-minute threshold (keeps running until finalized or paused)
      if (
        nextElapsed >= MINDSET_SESSION_MIN_SECONDS &&
        !notifiedThresholdRef.current &&
        !todayRecord.sessions[activeSessionId].completed
      ) {
        notifiedThresholdRef.current = true;
        onCompleteSession(todayKey, activeSessionId, nextElapsed);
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
    // Pause any other running session first (saving its exact elapsed time)
    if (activeSessionId && activeSessionId !== sessionId && startTimestampRef.current !== null) {
      const delta = Math.floor((Date.now() - startTimestampRef.current) / 1000);
      persistActiveElapsed(activeSessionId, baseElapsedRef.current + delta);
    }

    const storedElapsed = todayRecord.sessions[sessionId].elapsedSeconds;
    baseElapsedRef.current = storedElapsed;
    startTimestampRef.current = Date.now();
    notifiedThresholdRef.current = todayRecord.sessions[sessionId].completed;
    setLiveElapsed(storedElapsed);
    setHintSessionId(null);
    setActiveSessionId(sessionId);
    playMeditationStartSound(soundEnabled);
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
  };

  const handleFinalize = (sessionId: MeditationSessionId) => {
    const isRunningThis = activeSessionId === sessionId;
    const currentSeconds =
      isRunningThis && startTimestampRef.current !== null
        ? baseElapsedRef.current + Math.floor((Date.now() - startTimestampRef.current) / 1000)
        : todayRecord.sessions[sessionId].elapsedSeconds;

    if (currentSeconds < MINDSET_SESSION_MIN_SECONDS) {
      setHintSessionId(sessionId);
      window.setTimeout(() => {
        setHintSessionId((curr) => (curr === sessionId ? null : curr));
      }, 3600);
      return;
    }

    if (isRunningThis) {
      startTimestampRef.current = null;
      setActiveSessionId(null);
    }
    onCompleteSession(todayKey, sessionId, currentSeconds);
  };

  const handleReset = (sessionId: MeditationSessionId) => {
    if (activeSessionId === sessionId) {
      startTimestampRef.current = null;
      setActiveSessionId(null);
      setLiveElapsed(0);
    }
    setHintSessionId(null);
    onResetSessionTimer(todayKey, sessionId);
  };

  // Consistency calculations
  const allDays = Object.values(mindsetHistory);
  const fullDaysCount = allDays.filter((d) => getMindsetDayStats(d).isComplete).length;
  const streak = computeConsecutiveStreak((key) => getMindsetDayStats(mindsetHistory[key]).isComplete);
  const last7Keys = getLastNDaysKeys(7);
  const last30Keys = getLastNDaysKeys(30);

  // Include live active elapsed seconds in daily totals for instant feedback
  const activeDelta =
    activeSessionId && liveElapsed > todayRecord.sessions[activeSessionId].elapsedSeconds
      ? liveElapsed - todayRecord.sessions[activeSessionId].elapsedSeconds
      : 0;
  const liveTotalSeconds = todayStats.totalSeconds + activeDelta;
  const liveTotalMinutes = Math.floor(liveTotalSeconds / 60);
  const liveOverallPercent = Math.min(
    100,
    Math.round((Math.min(liveTotalSeconds, MINDSET_SESSION_MIN_SECONDS * 3) / (MINDSET_SESSION_MIN_SECONDS * 3)) * 100)
  );

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Header & daily progress */}
      <section className="pt-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#9AA69D]">
          <span className="font-semibold text-[#12B76A]">Pilar 02</span>
          <span aria-hidden="true">·</span>
          <span>Disciplina mental é evolução.</span>
        </div>

        <div className="mt-3 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight text-[#F4F7F4]">
              MINDSET
            </h1>
            <p className="mt-2.5 text-base sm:text-[17px] text-[#9AA69D]">
              Train your mind. Evolve yourself.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono-num text-[#9AA69D]">
            <span>+{MINDSET_XP_PER_SESSION} XP por sessão (30 min)</span>
            <span aria-hidden="true">·</span>
            <span>+{MINDSET_DAILY_BONUS_XP} XP bônus (3/3)</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#39FF14] font-semibold">120 XP / dia</span>
          </div>
        </div>

        {/* Daily Progress Panel */}
        <div className="mt-6 rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs text-[#9AA69D]">Progresso diário</p>
              <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#F4F7F4] font-mono-num">
                {todayStats.completedSessions}{' '}
                <span className="text-base font-medium text-[#9AA69D]">de 3 sessões concluídas</span>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono-num text-xl font-bold text-[#39FF14]">{liveOverallPercent}%</p>
              <p className="font-mono-num text-xs text-[#9AA69D]">
                {liveTotalMinutes} de 90 minutos realizados
              </p>
            </div>
          </div>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#151D17] ring-1 ring-[#26332A]/70">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                liveOverallPercent > 0 ? 'evo-neon-bar-glow' : ''
              }`}
              style={{
                background: 'linear-gradient(90deg, #12B76A 0%, #39FF14 100%)',
                transform: `scaleX(${liveOverallPercent / 100})`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Three Meditation Cards */}
      <section aria-labelledby="meditation-sessions-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2
            id="meditation-sessions-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
          >
            Sessões diárias
          </h2>
          <p className="text-xs text-[#9AA69D]">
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

            // Circular ring math
            const ringSize = 152;
            const stroke = 8;
            const radius = (ringSize - stroke) / 2;
            const circumference = 2 * Math.PI * radius;
            const dashOffset = circumference * (1 - progress / 100);

            return (
              <article
                key={meta.id}
                className={`flex flex-col justify-between rounded-2xl border bg-[#101612] p-5 sm:p-6 transition-colors duration-200 ${
                  isCompleted
                    ? 'border-[#39FF14]/50'
                    : isRunning
                      ? 'border-[#12B76A]'
                      : 'border-[#26332A]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-num text-[#12B76A] font-semibold">
                      {meta.code} · {meta.periodLabel}
                    </span>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#39FF14]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Concluída
                      </span>
                    )}
                    {!isCompleted && isRunning && (
                      <span className="font-medium text-[#39FF14]">Em andamento</span>
                    )}
                  </div>

                  <p className="mt-2 font-mono-num text-[11px] tracking-[0.14em] text-[#9AA69D]">
                    {meta.englishTitle}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#F4F7F4]">
                    {meta.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#9AA69D]">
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
                          stroke="#151D17"
                          strokeWidth={stroke}
                        />
                        <circle
                          cx={ringSize / 2}
                          cy={ringSize / 2}
                          r={radius}
                          fill="none"
                          stroke={isCompleted || isRunning ? '#39FF14' : '#12B76A'}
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
                            isCompleted ? 'text-[#39FF14]' : 'text-[#F4F7F4]'
                          }`}
                        >
                          {isCompleted ? '00:00' : formatTimerMMSS(remaining)}
                        </span>
                        <span className="mt-1 text-[11px] text-[#9AA69D]">
                          {isCompleted
                            ? `${Math.max(30, Math.floor(elapsed / 60))} min reais`
                            : 'Tempo mínimo'}
                        </span>
                      </div>
                    </div>

                    {hintSessionId === meta.id && !isCompleted && (
                      <p className="mt-3 text-center text-xs text-[#F4F7F4]/85">
                        Faltam {formatTimerMMSS(remaining)} de meditação real para concluir.
                      </p>
                    )}
                  </div>
                </div>

                {/* Controls */}
                <div className="space-y-2.5">
                  {isCompleted ? (
                    <div className="flex items-center justify-between rounded-xl border border-[#39FF14]/30 bg-[#151D17] px-4 py-3 text-xs font-semibold text-[#39FF14]">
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
                            className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#39FF14]/60 bg-[#151D17] px-4 text-sm font-bold text-[#39FF14] transition-colors hover:border-[#39FF14] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14]"
                          >
                            <Pause className="h-4 w-4" aria-hidden="true" />
                            <span>Pausar</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStartOrContinue(meta.id)}
                            className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#39FF14] px-4 text-sm font-bold text-[#050706] transition-all hover:bg-[#52FF2E] evo-neon-glow active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14]"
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
                            className="min-h-[46px] min-w-[46px] inline-flex items-center justify-center rounded-xl border border-[#26332A] bg-[#151D17] text-[#9AA69D] transition-colors hover:border-[#9AA69D]/60 hover:text-[#F4F7F4] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
                          >
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleFinalize(meta.id)}
                        className={`min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#39FF14] ${
                          canFinalize
                            ? 'border-[#39FF14] bg-[#39FF14]/15 text-[#39FF14] hover:bg-[#39FF14]/25'
                            : 'border-[#26332A] bg-[#151D17]/70 text-[#9AA69D] hover:text-[#F4F7F4]'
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
          <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
            <p className="text-xs text-[#9AA69D]">Sessões hoje</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {todayStats.completedSessions}
              <span className="text-sm font-medium text-[#9AA69D]"> / 3</span>
            </p>
          </div>
          <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
            <p className="text-xs text-[#9AA69D]">Dias completos (3/3)</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">{fullDaysCount}</p>
          </div>
          <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
            <p className="text-xs text-[#9AA69D]">Sequência atual</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#39FF14]">
              {streak} <span className="text-sm font-medium text-[#9AA69D]">{streak === 1 ? 'dia' : 'dias'}</span>
            </p>
          </div>
          <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
            <p className="text-xs text-[#9AA69D]">XP do Mindset</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {totalMindsetXp} <span className="text-xs font-medium text-[#9AA69D]">XP</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {/* Weekly 7-day chart */}
          <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#F4F7F4]">Últimos 7 dias</h3>
              <span className="font-mono-num text-xs text-[#9AA69D]">Meta: 90 min / dia</span>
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
                    <span className="font-mono-num text-[10px] text-[#9AA69D]">{mins}m</span>
                    <div className="relative w-full max-w-[32px] flex-1 rounded-lg bg-[#151D17] overflow-hidden flex items-end">
                      <div
                        className="w-full rounded-lg transition-all duration-300"
                        style={{
                          height: `${mins > 0 ? Math.max(8, heightPct) : 0}%`,
                          background: stats.isComplete
                            ? '#39FF14'
                            : 'linear-gradient(180deg, #39FF14 0%, #12B76A 100%)',
                        }}
                      />
                    </div>
                    <span
                      className={`font-mono-num text-[11px] font-semibold ${
                        isToday ? 'text-[#39FF14]' : 'text-[#9AA69D]'
                      }`}
                    >
                      {weekday}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly 30-day grid */}
          <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#F4F7F4]">Últimos 30 dias</h3>
              <span className="text-xs text-[#9AA69D]">
                Verde intenso = 3/3 sessões
              </span>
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
                        ? 'border-[#39FF14]/60 bg-[#39FF14]/25 text-[#39FF14] font-bold'
                        : stats.completedSessions > 0 || stats.totalMinutes > 0
                          ? 'border-[#12B76A]/50 bg-[#12B76A]/18 text-[#F4F7F4]'
                          : isToday
                            ? 'border-[#9AA69D]/50 bg-[#151D17] text-[#F4F7F4]'
                            : 'border-[#26332A]/70 bg-[#151D17]/50 text-[#9AA69D]/65'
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
