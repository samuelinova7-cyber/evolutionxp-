import {
  ArrowUpRight,
  Award,
  Check,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ExerciseCard } from './components/ExerciseCard';
import { MissionCompleteModal } from './components/MissionCompleteModal';
import { ProgressRing } from './components/ProgressRing';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { SplashScreen } from './components/SplashScreen';
import {
  playLevelUpSound,
  playMissionCompleteSound,
  playRepSound,
  playXpSound,
  unlockAudio,
} from './lib/audio';
import {
  computeTotalXp,
  DEFAULT_STATE,
  EXERCISE_GOAL,
  type EvolutionState,
  type ExerciseId,
  formatNumber,
  getLevelForXp,
  LEVELS,
  type LevelInfo,
  loadEvolutionState,
  MISSION_COMPLETION_BONUS_XP,
  ROADMAP_PHASES,
  saveEvolutionState,
  TOTAL_MISSION_GOAL,
} from './lib/evolution';

export default function App() {
  const [state, setState] = useState<EvolutionState>(() => loadEvolutionState());
  const [showSplash, setShowSplash] = useState(true);
  const [missionModalOpen, setMissionModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [leveledUpInfo, setLeveledUpInfo] = useState<LevelInfo | null>(null);
  const [levelUpToast, setLevelUpToast] = useState<LevelInfo | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    saveEvolutionState(state);
  }, [state]);

  // Global first-gesture audio unlock (especially helpful for mobile Safari/Chrome)
  useEffect(() => {
    const unlock = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const totalReps = state.pushups + state.pullups;
  const totalPercent = Math.min(100, Math.round((totalReps / TOTAL_MISSION_GOAL) * 100));
  const isMissionComplete = totalReps >= TOTAL_MISSION_GOAL;
  const totalXp = computeTotalXp(state);
  const levelProgress = getLevelForXp(totalXp);

  const showLevelToast = useCallback((lvl: LevelInfo) => {
    setLevelUpToast(lvl);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setLevelUpToast(null);
    }, 4200);
  }, []);

  const stateRef = useRef<EvolutionState>(state);
  stateRef.current = state;

  const handleAddReps = useCallback(
    (exercise: ExerciseId, amount: number) => {
      unlockAudio();
      const prev = stateRef.current;
      const currentCount = prev[exercise];
      if (currentCount >= EXERCISE_GOAL) return;

      const actualAdded = Math.min(amount, EXERCISE_GOAL - currentCount);
      if (actualAdded <= 0) return;

      const prevXp = computeTotalXp(prev);
      const prevLevel = getLevelForXp(prevXp).current;

      const nextPushups = exercise === 'pushups' ? prev.pushups + actualAdded : prev.pushups;
      const nextPullups = exercise === 'pullups' ? prev.pullups + actualAdded : prev.pullups;
      const nextTotalReps = nextPushups + nextPullups;

      const justCompletedMission =
        nextTotalReps >= TOTAL_MISSION_GOAL && !prev.bonusClaimedForCurrentMission;

      const nextState: EvolutionState = {
        ...prev,
        pushups: nextPushups,
        pullups: nextPullups,
        bonusClaimedForCurrentMission:
          prev.bonusClaimedForCurrentMission || justCompletedMission,
        completedMissions: justCompletedMission
          ? prev.completedMissions + 1
          : prev.completedMissions,
        totalLifetimeReps: prev.totalLifetimeReps + actualAdded,
        sessionSets: [
          ...prev.sessionSets.slice(-23),
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            exercise,
            amount: actualAdded,
            timestamp: Date.now(),
          },
        ],
      };

      const nextXp = computeTotalXp(nextState);
      const nextLevel = getLevelForXp(nextXp).current;
      const leveledUp = nextLevel.level > prevLevel.level;

      stateRef.current = nextState;
      setState(nextState);

      if (justCompletedMission) {
        setLeveledUpInfo(leveledUp ? nextLevel : null);
        setMissionModalOpen(true);
        playMissionCompleteSound(prev.soundEnabled);
        if (leveledUp) {
          window.setTimeout(() => playLevelUpSound(prev.soundEnabled), 460);
        }
      } else if (leveledUp) {
        playLevelUpSound(prev.soundEnabled);
        showLevelToast(nextLevel);
      } else if (actualAdded >= 5) {
        playXpSound(prev.soundEnabled);
      } else {
        playRepSound(prev.soundEnabled);
      }
    },
    [showLevelToast]
  );

  const handleRemoveRep = useCallback((exercise: ExerciseId) => {
    unlockAudio();
    const prev = stateRef.current;
    if (prev[exercise] <= 0) return;

    const nextPushups = exercise === 'pushups' ? prev.pushups - 1 : prev.pushups;
    const nextPullups = exercise === 'pullups' ? prev.pullups - 1 : prev.pullups;
    const droppedBelowGoal =
      prev.bonusClaimedForCurrentMission && nextPushups + nextPullups < TOTAL_MISSION_GOAL;

    const nextState: EvolutionState = {
      ...prev,
      pushups: nextPushups,
      pullups: nextPullups,
      bonusClaimedForCurrentMission: droppedBelowGoal
        ? false
        : prev.bonusClaimedForCurrentMission,
      completedMissions: droppedBelowGoal
        ? Math.max(0, prev.completedMissions - 1)
        : prev.completedMissions,
      totalLifetimeReps: Math.max(0, prev.totalLifetimeReps - 1),
    };

    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const handleToggleSound = useCallback(() => {
    unlockAudio();
    const prev = stateRef.current;
    const nextEnabled = !prev.soundEnabled;
    if (nextEnabled) {
      playRepSound(true);
    }
    const nextState: EvolutionState = {
      ...prev,
      soundEnabled: nextEnabled,
    };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const handleRestartMission = useCallback(() => {
    unlockAudio();
    setState((prev) => {
      const sessionXp =
        prev.pushups +
        prev.pullups +
        (prev.bonusClaimedForCurrentMission ? MISSION_COMPLETION_BONUS_XP : 0);

      return {
        ...prev,
        pushups: 0,
        pullups: 0,
        bankedXp: prev.bankedXp + sessionXp,
        bonusClaimedForCurrentMission: false,
        sessionSets: [],
      };
    });
    setMissionModalOpen(false);
    setLeveledUpInfo(null);
  }, []);

  const handleFullReset = useCallback(() => {
    unlockAudio();
    setState((prev) => ({
      ...DEFAULT_STATE,
      soundEnabled: prev.soundEnabled,
    }));
    setMissionModalOpen(false);
    setLeveledUpInfo(null);
  }, []);

  const hasActiveReps = totalReps > 0;
  const hasHistory = totalXp > 0 || state.completedMissions > 0;

  return (
    <div className="min-h-dvh bg-[#050706] text-[#F4F7F4] relative">
      {/* Splash Screen (Deep Black #050505 + Neon Red #FF2929) */}
      {showSplash && (
        <SplashScreen
          soundEnabled={state.soundEnabled}
          onComplete={() => setShowSplash(false)}
        />
      )}

      {/* Subtle atmospheric background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0 evo-subtle-grid opacity-45"
          style={{
            maskImage: 'radial-gradient(ellipse 80% 55% at 50% 0%, black, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 55% at 50% 0%, black, transparent 78%)',
          }}
        />
        <div
          className="absolute -top-32 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full blur-[120px]"
          style={{
            background: 'radial-gradient(circle, rgba(57, 255, 20, 0.09), transparent 70%)',
          }}
        />
      </div>

      {/* Top Navigation Bar — Clean 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-[#26332A]/80 bg-[#050706]/88 backdrop-blur-md">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#missao"
            className="font-display text-lg sm:text-xl font-extrabold tracking-[0.16em] text-[#F4F7F4] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#39FF14]"
          >
            EVOLUTION
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9AA69D]"
          >
            <a
              href="#missao"
              className="hover:text-[#F4F7F4] transition-colors whitespace-nowrap shrink-0"
            >
              Missão
            </a>
            <a
              href="#progressao"
              className="hover:text-[#F4F7F4] transition-colors whitespace-nowrap shrink-0"
            >
              Níveis
            </a>
            <a
              href="#fases"
              className="hover:text-[#F4F7F4] transition-colors whitespace-nowrap shrink-0"
            >
              Fases
            </a>
          </nav>

          {/* Zone 3: Primary utility action (sound toggle) */}
          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={state.soundEnabled}
            aria-label={state.soundEnabled ? 'Desativar sons' : 'Ativar sons'}
            className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 rounded-xl border px-3 sm:px-3.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14] shrink-0 whitespace-nowrap ${
              state.soundEnabled
                ? 'border-[#12B76A]/50 bg-[#101612] text-[#39FF14] hover:border-[#39FF14]'
                : 'border-[#26332A] bg-[#101612] text-[#9AA69D] hover:text-[#F4F7F4]'
            }`}
          >
            {state.soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Sons ativos</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Som desligado</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-16">
        {/* Hero & Mission Overview */}
        <section id="missao" className="pt-8 sm:pt-12 scroll-mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left mission identity */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#9AA69D]">
                  <span className="text-[#12B76A] font-semibold">Treinamento físico</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">Fase 01</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">50 + 50</span>
                </div>

                <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[1.06] tracking-tight text-[#F4F7F4] [text-wrap:balance]">
                  Disciplina é evolução.
                </h1>

                <p className="mt-4 max-w-xl text-base sm:text-[17px] leading-relaxed text-[#9AA69D]">
                  Uma missão. Dois exercícios. Um objetivo. Complete{' '}
                  <span className="font-mono-num font-semibold text-[#F4F7F4]">
                    {TOTAL_MISSION_GOAL} repetições
                  </span>{' '}
                  divididas em quantas séries precisar.
                </p>
              </div>

              {/* Compact active level bar inside hero */}
              <div className="mt-8 rounded-2xl border border-[#26332A] bg-[#101612] p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#9AA69D]">Nível atual</p>
                    <p className="mt-1 font-display text-xl font-bold text-[#F4F7F4]">
                      Nível {levelProgress.current.code}{' '}
                      <span className="font-sans font-normal text-[#26332A]">·</span>{' '}
                      <span className="text-[#39FF14]">{levelProgress.current.title}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#9AA69D]">XP total</p>
                    <p className="mt-1 font-mono-num text-xl font-bold text-[#F4F7F4]">
                      {formatNumber(totalXp)} <span className="text-xs font-medium text-[#9AA69D]">XP</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#151D17]">
                    <div
                      className="h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      style={{
                        background: 'linear-gradient(90deg, #12B76A 0%, #39FF14 100%)',
                        transform: `scaleX(${levelProgress.progressPercent / 100})`,
                      }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#9AA69D]">
                    {levelProgress.next ? (
                      <>
                        <span>
                          Próximo: Nível {levelProgress.next.code} · {levelProgress.next.title}
                        </span>
                        <span className="font-mono-num">
                          Faltam {formatNumber(levelProgress.xpNeededForNext ?? 0)} XP
                        </span>
                      </>
                    ) : (
                      <>
                        <span>Nível máximo alcançado</span>
                        <span className="font-mono-num text-[#39FF14]">Elite</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right focal anchor: total progress ring */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-[#26332A] bg-[#101612] p-6 sm:p-8 text-center">
              <p className="text-xs font-medium text-[#9AA69D]">Conclusão da missão</p>
              <div className="my-5">
                <ProgressRing
                  percent={totalPercent}
                  currentReps={totalReps}
                  goalReps={TOTAL_MISSION_GOAL}
                  size={196}
                />
              </div>
              <p className="text-xs text-[#9AA69D]">
                Recompensa da missão:{' '}
                <span className="font-mono-num font-semibold text-[#F4F7F4]">
                  {TOTAL_MISSION_GOAL + MISSION_COMPLETION_BONUS_XP} XP
                </span>
              </p>
              <p className="mt-1 text-[11px] font-mono-num text-[#9AA69D]/80">
                {TOTAL_MISSION_GOAL} XP repetições + {MISSION_COMPLETION_BONUS_XP} XP bônus
              </p>
            </div>
          </div>

          {/* 4-column summary KPI strip */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
              <p className="text-xs text-[#9AA69D]">Total realizado</p>
              <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
                {totalReps}
                <span className="text-sm font-medium text-[#9AA69D]"> / {TOTAL_MISSION_GOAL}</span>
              </p>
            </div>

            <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
              <p className="text-xs text-[#9AA69D]">Flexões</p>
              <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
                {state.pushups}
                <span className="text-sm font-medium text-[#9AA69D]"> / {EXERCISE_GOAL}</span>
              </p>
            </div>

            <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
              <p className="text-xs text-[#9AA69D]">Barras</p>
              <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
                {state.pullups}
                <span className="text-sm font-medium text-[#9AA69D]"> / {EXERCISE_GOAL}</span>
              </p>
            </div>

            <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
              <p className="text-xs text-[#9AA69D]">Missões concluídas</p>
              <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#39FF14]">
                {state.completedMissions}
              </p>
            </div>
          </div>
        </section>

        {/* Checklist Exercises */}
        <section aria-labelledby="checklist-heading" className="mt-12 sm:mt-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2
                id="checklist-heading"
                className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
              >
                Checklist da missão
              </h2>
              <p className="mt-1 text-sm text-[#9AA69D]">
                Registre cada repetição no seu ritmo. Cada repetição vale +1 XP.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {isMissionComplete && (
                <button
                  type="button"
                  onClick={() => setMissionModalOpen(true)}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#39FF14] px-4 text-xs sm:text-sm font-bold text-[#050706] transition-all duration-150 hover:bg-[#52FF2E] evo-neon-glow active:scale-[0.98] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14]"
                >
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  <span>Ver conquista</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setResetModalOpen(true)}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#26332A] bg-[#101612] px-4 text-xs sm:text-sm font-semibold text-[#9AA69D] transition-colors duration-150 hover:border-[#9AA69D]/60 hover:text-[#F4F7F4] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reiniciar missão</span>
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 items-stretch">
            <ExerciseCard
              id="pushups"
              indexLabel="01"
              title="Flexões"
              subtitle="Peitoral, ombros e core com execução controlada."
              count={state.pushups}
              sets={state.sessionSets}
              onAdd={handleAddReps}
              onRemove={handleRemoveRep}
            />
            <ExerciseCard
              id="pullups"
              indexLabel="02"
              title="Barras"
              subtitle="Dorsais, bíceps e força de tração completa."
              count={state.pullups}
              sets={state.sessionSets}
              onAdd={handleAddReps}
              onRemove={handleRemoveRep}
            />
          </div>

          {/* Quiet XP breakdown strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[#26332A]/70 pt-4 text-xs text-[#9AA69D]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Cada flexão: +1 XP</span>
              <span aria-hidden="true">·</span>
              <span>Cada barra: +1 XP</span>
              <span aria-hidden="true">·</span>
              <span>Conclusão das 100 repetições: +30 XP bônus</span>
            </div>
            <div className="font-mono-num text-[#F4F7F4]/85">
              Total histórico: {formatNumber(state.totalLifetimeReps)} reps
            </div>
          </div>
        </section>

        {/* Levels Progression System */}
        <section id="progressao" className="mt-16 sm:mt-20 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]">
                Sistema de níveis
              </h2>
              <p className="mt-1 text-sm text-[#9AA69D]">
                Cada missão concluída soma 130 XP para evoluir sua classificação.
              </p>
            </div>
            <div className="text-xs font-mono-num text-[#9AA69D]">
              Progresso salvo localmente
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-[#26332A] bg-[#101612]">
            <div className="divide-y divide-[#26332A]/80">
              {LEVELS.map((lvl) => {
                const isCurrent = levelProgress.current.level === lvl.level;
                const isUnlocked = totalXp >= lvl.minXp;
                return (
                  <div
                    key={lvl.level}
                    className={`flex flex-wrap items-center justify-between gap-4 px-5 sm:px-6 py-4 transition-colors ${
                      isCurrent ? 'bg-[#151D17]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`font-mono-num text-sm font-bold w-8 ${
                          isCurrent
                            ? 'text-[#39FF14]'
                            : isUnlocked
                              ? 'text-[#12B76A]'
                              : 'text-[#9AA69D]/60'
                        }`}
                      >
                        {lvl.code}
                      </span>
                      <div>
                        <p
                          className={`text-sm sm:text-base font-semibold ${
                            isCurrent ? 'text-[#F4F7F4]' : isUnlocked ? 'text-[#F4F7F4]/90' : 'text-[#9AA69D]'
                          }`}
                        >
                          {lvl.title}
                        </p>
                        <p className="font-mono-num text-xs text-[#9AA69D]">{lvl.rangeLabel}</p>
                      </div>
                    </div>

                    <div className="text-xs font-semibold">
                      {isCurrent ? (
                        <span className="inline-flex items-center gap-1.5 text-[#39FF14]">
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          Nível atual
                        </span>
                      ) : isUnlocked ? (
                        <span className="inline-flex items-center gap-1.5 text-[#12B76A]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Alcançado
                        </span>
                      ) : (
                        <span className="font-mono-num text-[#9AA69D]">
                          Faltam {formatNumber(lvl.minXp - totalXp)} XP
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Future Phases Roadmap */}
        <section id="fases" className="mt-16 sm:mt-20 scroll-mt-20">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]">
            Próximas fases
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[#9AA69D]">
            Estrutura preparada para crescer de um checklist físico para um sistema completo de
            evolução pessoal.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {ROADMAP_PHASES.map((phase) => (
              <div
                key={phase.code}
                className={`flex flex-col justify-between rounded-2xl border p-5 ${
                  phase.current
                    ? 'border-[#39FF14]/45 bg-[#151D17]'
                    : 'border-[#26332A] bg-[#101612]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span
                      className={`font-mono-num font-bold ${
                        phase.current ? 'text-[#39FF14]' : 'text-[#9AA69D]'
                      }`}
                    >
                      {phase.code}
                    </span>
                    {phase.current && (
                      <span className="font-semibold text-[#39FF14]">Fase atual</span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-[#F4F7F4]">
                    {phase.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#9AA69D]">
                    {phase.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#26332A]/70 py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs text-[#9AA69D]">
          <p>
            <span className="font-display font-bold tracking-[0.14em] text-[#F4F7F4]">
              EVOLUTION
            </span>{' '}
            <span aria-hidden="true">—</span> Become better every day.
          </p>
          <button
            type="button"
            onClick={() => setShowSplash(true)}
            className="min-h-[40px] px-2 text-xs font-medium text-[#9AA69D] underline-offset-4 hover:text-[#F4F7F4] hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-[#39FF14]"
          >
            Rever abertura
          </button>
        </div>
      </footer>

      {/* Level-up floating toast (when leveling up outside mission completion modal) */}
      {levelUpToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-40 flex items-center gap-3 rounded-2xl border border-[#39FF14]/50 bg-[#101612] px-5 py-3.5 text-sm shadow-2xl animate-evo-toast-in evo-neon-glow"
        >
          <ArrowUpRight className="h-5 w-5 text-[#39FF14] shrink-0" aria-hidden="true" />
          <div className="whitespace-nowrap">
            <span className="font-semibold text-[#39FF14]">Evolução de nível</span>
            <span className="mx-2 text-[#26332A]" aria-hidden="true">·</span>
            <span className="font-semibold text-[#F4F7F4]">
              Nível {levelUpToast.code} · {levelUpToast.title}
            </span>
          </div>
        </div>
      )}

      {/* Mission Complete Celebration Modal */}
      <MissionCompleteModal
        open={missionModalOpen}
        leveledUpTo={leveledUpInfo}
        totalXp={totalXp}
        currentLevel={levelProgress.current}
        onClose={() => setMissionModalOpen(false)}
        onStartNewMission={handleRestartMission}
      />

      {/* Reset Confirmation Modal */}
      <ResetConfirmModal
        open={resetModalOpen}
        hasActiveReps={hasActiveReps}
        hasHistory={hasHistory}
        onClose={() => setResetModalOpen(false)}
        onRestartMission={handleRestartMission}
        onFullReset={handleFullReset}
      />
    </div>
  );
}
