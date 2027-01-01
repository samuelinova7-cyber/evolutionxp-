import {
  ArrowUpRight,
  BookOpen,
  Brain,
  Clapperboard,
  Clock,
  Droplets,
  Dumbbell,
  LayoutGrid,
  RotateCcw,
  Sparkles,
  Trophy,
  TrendingUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ExerciseCard } from './components/ExerciseCard';
import { HeaderRobotAssistant } from './components/HeaderRobotAssistant';
import { HydrationSection } from './components/HydrationSection';
import { IntroVideoModal } from './components/IntroVideoModal';
import { LevelUpModal } from './components/LevelUpModal';
import { MetaphysicsMilestoneModal } from './components/MetaphysicsMilestoneModal';
import { MetaphysicsSection } from './components/MetaphysicsSection';
import { MindSetSection } from './components/CaibalionMindSetSection';
import { MindsetSection } from './components/MindsetSection';
import { MissionCompleteModal } from './components/MissionCompleteModal';
import { MoneySection } from './components/MoneySection';
import { OverviewSection } from './components/OverviewSection';
import { ParticleBackground } from './components/ParticleBackground';
import { PillarVideoBadge } from './components/PillarVideoBadge';
import { ProgressRing } from './components/ProgressRing';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { SplashScreen } from './components/SplashScreen';
import { SquatsSection } from './components/SquatsSection';
import { VideosSection } from './components/VideosSection';
import {
  type BookMeditationAudioMode,
  type MeditationAudioMode,
  playBookStageTransitionSound,
  playClickSound,
  playDynamicPopSound,
  playHoverSound,
  playLevelUpSound,
  playMeditationCompleteSound,
  playMetaphysicsDaySound,
  playMetaphysicsEnterSound,
  playMetaphysicsMilestoneSound,
  playMissionCompleteSound,
  playPartialGoalSound,
  playRobotBlipSound,
  playSaveResetSound,
  playSquatBlockCompleteSound,
  playSquatDailyCompleteSound,
  playSquatStepSound,
  playTabWhooshSound,
  playTripleVideoCompleteSound,
  playWaterSound,
  playXpGainSparkleSound,
  playXpSound,
  unlockAudio,
} from './lib/audio';
import {
  applyDailyRollover,
  type AppTab,
  BOOK_MINDFULNESS_MIN_SECONDS,
  BOOK_MINDFULNESS_XP,
  type BookRecord,
  type ClosingEntry,
  computeTotalXp,
  computeXpBreakdown,
  createDefaultIaVideoConfig,
  createDefaultMetaphysicsState,
  createDefaultMindSetStudyState,
  createDefaultRobotPreferences,
  createEmptyHydrationDay,
  createEmptyMindsetDay,
  createEmptyMoneyMonth,
  createEmptySquatDay,
  createEmptyVideoDay,
  DEFAULT_STATE,
  EXERCISE_GOAL,
  type EvolutionState,
  type ExchangeRates,
  type ExerciseId,
  formatNumber,
  getCycleInfoForDays,
  getLevelForXp,
  getMonthFinancials,
  getSquatDayStats,
  getTimeUntilMidnight,
  getTodayKey,
  type HermeticPracticeStepId,
  type LevelInfo,
  loadEvolutionState,
  type MeditationSessionId,
  METAPHYSICS_CYCLE_BONUS_XP,
  METAPHYSICS_CYCLE_DAYS,
  METAPHYSICS_PRIMARY_GOAL,
  METAPHYSICS_XP_PER_DAY,
  MINDSET_SESSION_MIN_SECONDS,
  MINDSET_STUDY_COMPLETE_BONUS_XP,
  MINDSET_STUDY_STEP_XP,
  MINDSET_STUDY_TOTAL_STEPS,
  MISSION_COMPLETION_BONUS_XP,
  MONEY_APPROACHES_GOAL,
  MONEY_CLOSINGS_GOAL,
  MONEY_MONTHLY_GOAL_BRL,
  MONEY_PRESENTATIONS_GOAL,
  type PaymentStatus,
  PILLAR_VIDEOS,
  type RobotFrequency,
  type RobotSpeechEntry,
  saveEvolutionState,
  SQUAT_BLOCK_GOAL,
  SQUAT_DAILY_BONUS_XP,
  SQUAT_TOTAL_GOAL,
  SQUAT_XP_PER_BLOCK_BONUS,
  type SquatBlockId,
  TOTAL_MISSION_GOAL,
  VIDEO_DAILY_GOAL,
  type VideoSlotId,
} from './lib/evolution';
import {
  collectPendingReminders,
  createSpeechEntry,
  generateGreetingMessage,
  generateLevelUpMessage,
  generateMilestoneMessage,
  generateSmartTip,
  speakWithBrowserVoice,
  stopBrowserVoice,
} from './lib/robotCoachService';

const NAV_ITEMS: { id: AppTab; label: string; shortLabel: string }[] = [
  { id: 'overview', label: 'Visão geral', shortLabel: 'Geral' },
  { id: 'physical', label: 'Physical', shortLabel: 'Físico' },
  { id: 'mindset', label: 'Mindfullness', shortLabel: 'Mind.' },
  { id: 'mindset_study', label: 'Mind Set', shortLabel: 'M.Set' },
  { id: 'hydration', label: 'Hydration', shortLabel: 'Água' },
  { id: 'money', label: 'Money', shortLabel: 'Money' },
  { id: 'videos', label: 'Vídeos Diários', shortLabel: 'Vídeos' },
  { id: 'metaphysics', label: 'Metafísica', shortLabel: 'Meta.' },
];

export default function App() {
  const [state, setState] = useState<EvolutionState>(() => loadEvolutionState());
  const [activeTab, setActiveTab] = useState<AppTab>('overview');
  const [showSplash, setShowSplash] = useState(true);
  const [showIntroVideo, setShowIntroVideo] = useState(false);
  const [missionModalOpen, setMissionModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [leveledUpInfo, setLeveledUpInfo] = useState<LevelInfo | null>(null);
  const [levelUpModalLevel, setLevelUpModalLevel] = useState<LevelInfo | null>(null);
  const [metaphysicsMilestone, setMetaphysicsMilestone] = useState<number | null>(null);
  const [toast, setToast] = useState<{ title: string; subtitle: string } | null>(null);
  const [xpPopups, setXpPopups] = useState<{ id: number; amount: number }[]>([]);
  const [countdown, setCountdown] = useState<string>(() => getTimeUntilMidnight());
  const [robotCurrentMessage, setRobotCurrentMessage] = useState<RobotSpeechEntry | null>(
    () => state.robotHistory?.[state.robotHistory.length - 1] ?? null
  );
  const [robotIsSpeaking, setRobotIsSpeaking] = useState(false);
  const [iaLocalVideoUrl, setIaLocalVideoUrl] = useState<string | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);
  const popupIdRef = useRef<number>(0);
  const lastHoverElRef = useRef<Element | null>(null);
  const robotStopVoiceRef = useRef<(() => void) | null>(null);
  const lastReminderAtRef = useRef<number>(Date.now());
  const greetedRef = useRef<boolean>(false);

  const stateRef = useRef<EvolutionState>(state);
  stateRef.current = state;

  useEffect(() => {
    saveEvolutionState(state);
  }, [state]);

  // First gesture unlocks Web Audio API (browser autoplay policy safe)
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

  // Global subtle hover minigame sound on interactive controls (throttled)
  useEffect(() => {
    const handlePointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target as Element | null;
      const interactive = target?.closest('button:not(:disabled), a[href], [role="button"]');
      if (!interactive || interactive === lastHoverElRef.current) return;
      lastHoverElRef.current = interactive;
      playHoverSound(stateRef.current.soundEnabled);
    };

    const handlePointerLeave = () => {
      lastHoverElRef.current = null;
    };

    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    document.addEventListener('pointerout', handlePointerLeave, { passive: true });
    return () => {
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('pointerout', handlePointerLeave);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      robotStopVoiceRef.current?.();
      stopBrowserVoice();
    };
  }, []);

  // Revoke previous ephemeral local blob URL cleanly when replaced or unmounted
  useEffect(() => {
    return () => {
      if (iaLocalVideoUrl && iaLocalVideoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(iaLocalVideoUrl);
      }
    };
  }, [iaLocalVideoUrl]);

  const triggerRobotSpeech = useCallback(
    (entry: RobotSpeechEntry, variant: 'info' | 'celebrate' | 'alert' = 'info') => {
      const prev = stateRef.current;
      const prefs = prev.robotPrefs ?? createDefaultRobotPreferences();

      robotStopVoiceRef.current?.();
      setRobotCurrentMessage(entry);

      const nextHistory = [...(prev.robotHistory ?? []).slice(-19), entry];
      const nextState: EvolutionState = { ...prev, robotHistory: nextHistory };
      stateRef.current = nextState;
      setState(nextState);

      playRobotBlipSound(prev.soundEnabled, variant);
      robotStopVoiceRef.current = speakWithBrowserVoice(entry.text, {
        enabled: prev.soundEnabled && prefs.voiceEnabled,
        onStart: () => setRobotIsSpeaking(true),
        onEnd: () => setRobotIsSpeaking(false),
      });
    },
    []
  );

  // Time-of-day greeting right after splash & intro video finish
  useEffect(() => {
    if (showSplash || showIntroVideo || greetedRef.current) return;
    greetedRef.current = true;
    const timerId = window.setTimeout(() => {
      const current = stateRef.current;
      const greeting = generateGreetingMessage({
        state: current,
        totalXp: computeTotalXp(current),
      });
      triggerRobotSpeech(greeting, 'info');
    }, 550);
    return () => window.clearTimeout(timerId);
  }, [showSplash, showIntroVideo, triggerRobotSpeech]);

  // Cooldown-guarded contextual reminders while user stays in the app
  useEffect(() => {
    if (showSplash || showIntroVideo) return;
    const intervalId = window.setInterval(() => {
      const current = stateRef.current;
      const freq = current.robotPrefs?.frequency ?? 'moderate';
      if (freq === 'achievements') return;

      const cooldownMs = freq === 'low' ? 10 * 60 * 1000 : 4 * 60 * 1000;
      if (Date.now() - lastReminderAtRef.current < cooldownMs) return;

      const reminders = collectPendingReminders({
        state: current,
        totalXp: computeTotalXp(current),
      });
      if (reminders.length === 0) return;

      lastReminderAtRef.current = Date.now();
      const picked = reminders[Math.floor(Math.random() * reminders.length)];
      triggerRobotSpeech(picked, 'alert');
    }, 30000);
    return () => window.clearInterval(intervalId);
  }, [showSplash, showIntroVideo, triggerRobotSpeech]);

  const showToast = useCallback((title: string, subtitle: string) => {
    setToast({ title, subtitle });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3800);
  }, []);

  const showXpPopup = useCallback((amount: number) => {
    if (amount <= 0) return;
    popupIdRef.current += 1;
    const id = popupIdRef.current;
    setXpPopups((prev) => [...prev.slice(-3), { id, amount }]);
    playXpGainSparkleSound(stateRef.current.soundEnabled);
    window.setTimeout(() => {
      setXpPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1200);
  }, []);

  // Live midnight countdown & automatic daily reset check
  useEffect(() => {
    const countdownId = window.setInterval(() => {
      setCountdown(getTimeUntilMidnight());
    }, 1000);

    const rolloverId = window.setInterval(() => {
      const { state: rolled, didRollover } = applyDailyRollover(stateRef.current);
      if (didRollover) {
        stateRef.current = rolled;
        setState(rolled);
        showToast('Novo dia iniciado!', 'Metas diárias renovadas. XP e nível preservados.');
      }
    }, 30000);

    return () => {
      window.clearInterval(countdownId);
      window.clearInterval(rolloverId);
    };
  }, [showToast]);

  const applyStateUpdate = useCallback(
    (
      updater: (prev: EvolutionState) => EvolutionState,
      options?: {
        playSound?: (soundEnabled: boolean, leveledUp: boolean) => void;
        toastOnBonus?: { title: string; subtitle: string };
        suppressLevelModal?: boolean;
      }
    ) => {
      const prev = stateRef.current;
      const prevXp = computeTotalXp(prev);
      const prevLevel = getLevelForXp(prevXp).current;

      const nextState = updater(prev);
      if (nextState === prev) return;

      const nextXp = computeTotalXp(nextState);
      const xpDelta = nextXp - prevXp;
      const nextLevel = getLevelForXp(nextXp).current;
      const leveledUp = nextLevel.level > prevLevel.level;

      stateRef.current = nextState;
      setState(nextState);

      if (xpDelta > 0) {
        showXpPopup(xpDelta);
      }

      if (options?.playSound) {
        options.playSound(prev.soundEnabled, leveledUp);
      }

      if (leveledUp && !options?.suppressLevelModal) {
        playLevelUpSound(prev.soundEnabled);
        setLevelUpModalLevel(nextLevel);
        triggerRobotSpeech(generateLevelUpMessage(nextLevel.level, nextLevel.title), 'celebrate');
      } else if (options?.toastOnBonus) {
        showToast(options.toastOnBonus.title, options.toastOnBonus.subtitle);
      }
    },
    [showToast, showXpPopup, triggerRobotSpeech]
  );

  const handleNavigate = useCallback((tab: AppTab) => {
    unlockAudio();
    if ((tab === 'metaphysics' || tab === 'mindset_study') && tab !== activeTab) {
      playMetaphysicsEnterSound(stateRef.current.soundEnabled);
    } else if (tab !== activeTab) {
      playTabWhooshSound(stateRef.current.soundEnabled);
    } else {
      playClickSound(stateRef.current.soundEnabled);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  // ---------- SOUND ----------
  const handleToggleSound = useCallback(() => {
    unlockAudio();
    const prev = stateRef.current;
    const nextEnabled = !prev.soundEnabled;
    if (nextEnabled) {
      playClickSound(true);
    } else {
      robotStopVoiceRef.current?.();
      stopBrowserVoice();
    }
    const nextState: EvolutionState = { ...prev, soundEnabled: nextEnabled };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  // ---------- PILLAR 01: PHYSICAL ----------
  const handleAddReps = useCallback((exercise: ExerciseId, amount: number) => {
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

    const todayKey = getTodayKey();
    const prevDay = prev.physicalHistory[todayKey] ?? { reps: 0, completedMission: false };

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
      physicalHistory: {
        ...prev.physicalHistory,
        [todayKey]: {
          reps: prevDay.reps + actualAdded,
          completedMission: prevDay.completedMission || justCompletedMission,
        },
      },
    };

    const nextXp = computeTotalXp(nextState);
    const xpDelta = nextXp - prevXp;
    const nextLevel = getLevelForXp(nextXp).current;
    const leveledUp = nextLevel.level > prevLevel.level;

    stateRef.current = nextState;
    setState(nextState);

    if (xpDelta > 0) {
      showXpPopup(xpDelta);
    }

    if (justCompletedMission) {
      setLeveledUpInfo(leveledUp ? nextLevel : null);
      setMissionModalOpen(true);
      playMissionCompleteSound(prev.soundEnabled);
      if (leveledUp) {
        window.setTimeout(() => playLevelUpSound(prev.soundEnabled), 420);
        triggerRobotSpeech(generateLevelUpMessage(nextLevel.level, nextLevel.title), 'celebrate');
      }
    } else if (leveledUp) {
      playLevelUpSound(prev.soundEnabled);
      setLevelUpModalLevel(nextLevel);
      triggerRobotSpeech(generateLevelUpMessage(nextLevel.level, nextLevel.title), 'celebrate');
    } else {
      const nextCount = exercise === 'pushups' ? nextPushups : nextPullups;
      playDynamicPopSound(prev.soundEnabled, nextCount / EXERCISE_GOAL);
    }
  }, [showXpPopup, triggerRobotSpeech]);

  const handleRemoveRep = useCallback((exercise: ExerciseId) => {
    unlockAudio();
    const prev = stateRef.current;
    if (prev[exercise] <= 0) return;

    playClickSound(prev.soundEnabled);
    const nextPushups = exercise === 'pushups' ? prev.pushups - 1 : prev.pushups;
    const nextPullups = exercise === 'pullups' ? prev.pullups - 1 : prev.pullups;
    const droppedBelowGoal =
      prev.bonusClaimedForCurrentMission && nextPushups + nextPullups < TOTAL_MISSION_GOAL;

    const todayKey = getTodayKey();
    const prevDay = prev.physicalHistory[todayKey];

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
      physicalHistory: prevDay
        ? {
            ...prev.physicalHistory,
            [todayKey]: {
              ...prevDay,
              reps: Math.max(0, prevDay.reps - 1),
            },
          }
        : prev.physicalHistory,
    };

    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const handleRestartMission = useCallback(() => {
    unlockAudio();
    const prev = stateRef.current;
    playClickSound(prev.soundEnabled);
    const sessionXp =
      prev.pushups +
      prev.pullups +
      (prev.bonusClaimedForCurrentMission ? MISSION_COMPLETION_BONUS_XP : 0);

    const nextState: EvolutionState = {
      ...prev,
      pushups: 0,
      pullups: 0,
      bankedXp: prev.bankedXp + sessionXp,
      bonusClaimedForCurrentMission: false,
      sessionSets: [],
    };
    stateRef.current = nextState;
    setState(nextState);
    setMissionModalOpen(false);
    setLeveledUpInfo(null);
  }, []);

  const handleFullReset = useCallback(() => {
    unlockAudio();
    const prev = stateRef.current;
    playClickSound(prev.soundEnabled);
    const nextState: EvolutionState = {
      ...DEFAULT_STATE,
      lastActiveDate: getTodayKey(),
      soundEnabled: prev.soundEnabled,
    };
    stateRef.current = nextState;
    setState(nextState);
    setMissionModalOpen(false);
    setLeveledUpInfo(null);
    setLevelUpModalLevel(null);
  }, []);

  // ---------- PILLAR 02: MINDSET ----------
  const handleUpdateSessionElapsed = useCallback(
    (dateKey: string, sessionId: MeditationSessionId, elapsedSeconds: number) => {
      setState((prev) => {
        const day = prev.mindsetHistory[dateKey] ?? createEmptyMindsetDay(dateKey);
        const session = day.sessions[sessionId];
        if (session.elapsedSeconds === elapsedSeconds) return prev;
        const nextState: EvolutionState = {
          ...prev,
          mindsetHistory: {
            ...prev.mindsetHistory,
            [dateKey]: {
              ...day,
              sessions: {
                ...day.sessions,
                [sessionId]: {
                  ...session,
                  elapsedSeconds: Math.max(session.elapsedSeconds, elapsedSeconds),
                },
              },
            },
          },
        };
        stateRef.current = nextState;
        return nextState;
      });
    },
    []
  );

  const handleCompleteSession = useCallback(
    (dateKey: string, sessionId: MeditationSessionId, elapsedSeconds: number) => {
      unlockAudio();
      if (elapsedSeconds < MINDSET_SESSION_MIN_SECONDS) return;

      const prev = stateRef.current;
      const day = prev.mindsetHistory[dateKey] ?? createEmptyMindsetDay(dateKey);
      if (day.sessions[sessionId].completed) return;

      const nextSessions = {
        ...day.sessions,
        [sessionId]: {
          elapsedSeconds: Math.max(elapsedSeconds, MINDSET_SESSION_MIN_SECONDS),
          completed: true,
          completedAt: Date.now(),
        },
      };
      const allThreeDone = (['morning', 'daily', 'night'] as MeditationSessionId[]).every(
        (id) => nextSessions[id].completed
      );

      applyStateUpdate(
        (current) => ({
          ...current,
          mindsetHistory: {
            ...current.mindsetHistory,
            [dateKey]: {
              ...day,
              sessions: nextSessions,
              bonusAwarded: day.bonusAwarded || allThreeDone,
            },
          },
        }),
        {
          playSound: (enabled) => {
            playMeditationCompleteSound(enabled);
            if (allThreeDone) {
              window.setTimeout(() => playMissionCompleteSound(enabled), 420);
            }
          },
          toastOnBonus: allThreeDone
            ? { title: 'MINDFULLNESS completo!', subtitle: '+30 XP sessão · +30 XP bônus diário' }
            : { title: 'Sessão concluída', subtitle: '+30 XP adicionados ao seu nível geral' },
        }
      );
    },
    [applyStateUpdate]
  );

  const handleResetSessionTimer = useCallback((dateKey: string, sessionId: MeditationSessionId) => {
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const day = prev.mindsetHistory[dateKey] ?? createEmptyMindsetDay(dateKey);
      if (day.sessions[sessionId].completed) return prev;
      const nextState: EvolutionState = {
        ...prev,
        mindsetHistory: {
          ...prev.mindsetHistory,
          [dateKey]: {
            ...day,
            sessions: {
              ...day.sessions,
              [sessionId]: { elapsedSeconds: 0, completed: false },
            },
          },
        },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleChangeMeditationAudioMode = useCallback((mode: MeditationAudioMode) => {
    setState((prev) => {
      const nextState: EvolutionState = { ...prev, meditationAudioMode: mode };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleChangeMeditationVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    setState((prev) => {
      const nextState: EvolutionState = { ...prev, meditationVolume: clamped };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  // ---------- PILLAR 03: HYDRATION ----------
  const handleAddWater = useCallback(
    (dateKey: string, ml: number) => {
      unlockAudio();
      if (!Number.isFinite(ml) || ml <= 0) return;
      const prev = stateRef.current;
      const day =
        prev.hydrationHistory[dateKey] ??
        createEmptyHydrationDay(dateKey, prev.hydrationBottleMl, prev.hydrationBottleCount);

      const nextVolume = day.volumeMl + Math.round(ml);
      const bottlesNow = Math.min(day.bottleCount, Math.floor(nextVolume / day.bottleMl));
      const newBottlesAwarded = Math.max(day.bottlesAwarded, bottlesNow);
      const gainedBottle = newBottlesAwarded > day.bottlesAwarded;
      const justCompletedGoal = !day.bonusAwarded && nextVolume >= day.goalMl;

      applyStateUpdate(
        (current) => ({
          ...current,
          hydrationHistory: {
            ...current.hydrationHistory,
            [dateKey]: {
              ...day,
              volumeMl: nextVolume,
              bottlesAwarded: newBottlesAwarded,
              bonusAwarded: day.bonusAwarded || justCompletedGoal,
              entries: [
                ...day.entries.slice(-39),
                {
                  id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  ml: Math.round(ml),
                  timestamp: Date.now(),
                },
              ],
            },
          },
        }),
        {
          playSound: (enabled) => {
            if (justCompletedGoal) playMissionCompleteSound(enabled);
            else if (gainedBottle) playPartialGoalSound(enabled);
            else playWaterSound(enabled, day.goalMl > 0 ? nextVolume / day.goalMl : 0);
          },
          toastOnBonus: justCompletedGoal
            ? { title: 'Meta de hidratação concluída!', subtitle: '+20 XP bônus diário' }
            : gainedBottle
              ? { title: 'Garrafa concluída', subtitle: '+10 XP adicionados' }
              : undefined,
        }
      );
    },
    [applyStateUpdate]
  );

  const handleUndoWater = useCallback((dateKey: string) => {
    unlockAudio();
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const day = prev.hydrationHistory[dateKey];
      if (!day || day.entries.length === 0) return prev;
      const last = day.entries[day.entries.length - 1];
      const nextState: EvolutionState = {
        ...prev,
        hydrationHistory: {
          ...prev.hydrationHistory,
          [dateKey]: {
            ...day,
            volumeMl: Math.max(0, day.volumeMl - last.ml),
            entries: day.entries.slice(0, -1),
          },
        },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleUpdateHydrationGoal = useCallback((bottleMl: number, bottleCount: number) => {
    playClickSound(stateRef.current.soundEnabled);
    const todayKey = getTodayKey();
    setState((prev) => {
      const existing =
        prev.hydrationHistory[todayKey] ??
        createEmptyHydrationDay(todayKey, bottleMl, bottleCount);
      const nextState: EvolutionState = {
        ...prev,
        hydrationBottleMl: bottleMl,
        hydrationBottleCount: bottleCount,
        hydrationHistory: {
          ...prev.hydrationHistory,
          [todayKey]: {
            ...existing,
            bottleMl,
            bottleCount,
            goalMl: bottleMl * bottleCount,
          },
        },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  // ---------- PILLAR 04: MONEY DASHBOARD ----------
  const handleToggleApproach = useCallback(
    (monthKey: string, num: number) => {
      unlockAudio();
      const prev = stateRef.current;
      const month = prev.moneyMonths[monthKey] ?? createEmptyMoneyMonth(monthKey);
      const isChecked = month.approaches.includes(num);
      const nextApproaches = isChecked
        ? month.approaches.filter((n) => n !== num)
        : [...month.approaches, num].sort((a, b) => a - b);
      const todayKey = getTodayKey();
      const nextLogs = isChecked
        ? month.approachLogs.filter((l) => l.number !== num)
        : [...month.approachLogs, { number: num, date: todayKey, timestamp: Date.now() }];

      const justHitGoal =
        nextApproaches.length >= MONEY_APPROACHES_GOAL && !month.xpAwarded.approaches;

      applyStateUpdate(
        (current) => ({
          ...current,
          moneyMonths: {
            ...current.moneyMonths,
            [monthKey]: {
              ...month,
              approaches: nextApproaches,
              approachLogs: nextLogs,
              xpAwarded: {
                ...month.xpAwarded,
                approaches: month.xpAwarded.approaches || justHitGoal,
              },
            },
          },
        }),
        {
          playSound: (enabled) => {
            if (justHitGoal) playMissionCompleteSound(enabled);
            else if (!isChecked) {
              playDynamicPopSound(enabled, nextApproaches.length / MONEY_APPROACHES_GOAL);
            } else playClickSound(enabled);
          },
          toastOnBonus: justHitGoal
            ? { title: '100 abordagens concluídas!', subtitle: '+50 XP adicionados' }
            : undefined,
        }
      );
    },
    [applyStateUpdate]
  );

  const handleQuickAddApproaches = useCallback(
    (monthKey: string, amount: number) => {
      unlockAudio();
      const prev = stateRef.current;
      const month = prev.moneyMonths[monthKey] ?? createEmptyMoneyMonth(monthKey);
      const existing = new Set(month.approaches);
      const toAdd: number[] = [];
      for (let i = 1; i <= MONEY_APPROACHES_GOAL && toAdd.length < amount; i++) {
        if (!existing.has(i)) toAdd.push(i);
      }
      if (toAdd.length === 0) return;

      const todayKey = getTodayKey();
      const nextApproaches = [...month.approaches, ...toAdd].sort((a, b) => a - b);
      const nextLogs = [
        ...month.approachLogs,
        ...toAdd.map((number) => ({ number, date: todayKey, timestamp: Date.now() })),
      ];
      const justHitGoal =
        nextApproaches.length >= MONEY_APPROACHES_GOAL && !month.xpAwarded.approaches;

      applyStateUpdate(
        (current) => ({
          ...current,
          moneyMonths: {
            ...current.moneyMonths,
            [monthKey]: {
              ...month,
              approaches: nextApproaches,
              approachLogs: nextLogs,
              xpAwarded: {
                ...month.xpAwarded,
                approaches: month.xpAwarded.approaches || justHitGoal,
              },
            },
          },
        }),
        {
          playSound: (enabled) => {
            if (justHitGoal) playMissionCompleteSound(enabled);
            else playDynamicPopSound(enabled, nextApproaches.length / MONEY_APPROACHES_GOAL);
          },
          toastOnBonus: justHitGoal
            ? { title: '100 abordagens concluídas!', subtitle: '+50 XP adicionados' }
            : undefined,
        }
      );
    },
    [applyStateUpdate]
  );

  const handleAddPresentation = useCallback(
    (monthKey: string, note: string) => {
      unlockAudio();
      const prev = stateRef.current;
      const month = prev.moneyMonths[monthKey] ?? createEmptyMoneyMonth(monthKey);
      if (month.presentations.length >= MONEY_PRESENTATIONS_GOAL) return;

      const nextPresentations = [
        ...month.presentations,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          note,
          date: getTodayKey(),
          timestamp: Date.now(),
        },
      ];
      const justHitGoal =
        nextPresentations.length >= MONEY_PRESENTATIONS_GOAL && !month.xpAwarded.presentations;

      applyStateUpdate(
        (current) => ({
          ...current,
          moneyMonths: {
            ...current.moneyMonths,
            [monthKey]: {
              ...month,
              presentations: nextPresentations,
              xpAwarded: {
                ...month.xpAwarded,
                presentations: month.xpAwarded.presentations || justHitGoal,
              },
            },
          },
        }),
        {
          playSound: (enabled) => {
            if (justHitGoal) playMissionCompleteSound(enabled);
            else playDynamicPopSound(enabled, nextPresentations.length / MONEY_PRESENTATIONS_GOAL);
          },
          toastOnBonus: justHitGoal
            ? { title: '50 apresentações concluídas!', subtitle: '+50 XP adicionados' }
            : undefined,
        }
      );
    },
    [applyStateUpdate]
  );

  const handleRemoveLastPresentation = useCallback((monthKey: string) => {
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const month = prev.moneyMonths[monthKey];
      if (!month || month.presentations.length === 0) return prev;
      const nextState: EvolutionState = {
        ...prev,
        moneyMonths: {
          ...prev.moneyMonths,
          [monthKey]: {
            ...month,
            presentations: month.presentations.slice(0, -1),
          },
        },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleDeletePresentation = useCallback((monthKey: string, id: string) => {
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const month = prev.moneyMonths[monthKey];
      if (!month) return prev;
      const nextState: EvolutionState = {
        ...prev,
        moneyMonths: {
          ...prev.moneyMonths,
          [monthKey]: {
            ...month,
            presentations: month.presentations.filter((p) => p.id !== id),
          },
        },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleResetApproaches = useCallback(
    (monthKey: string) => {
      unlockAudio();
      const prev = stateRef.current;
      const month = prev.moneyMonths[monthKey] ?? createEmptyMoneyMonth(monthKey);
      const countBeforeReset = month.approaches.length;
      if (countBeforeReset <= 0) return;

      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const newCycle = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: getTodayKey(now),
        time: timeStr,
        completedCount: countBeforeReset,
        goal: MONEY_APPROACHES_GOAL,
        timestamp: now.getTime(),
      };

      const nextState: EvolutionState = {
        ...prev,
        moneyMonths: {
          ...prev.moneyMonths,
          [monthKey]: {
            ...month,
            // Zero only current 0/100 counter; preserve xpAwarded so XP and Level stay intact
            approaches: [],
            approachLogs: [],
            approachCycles: [...(month.approachCycles ?? []), newCycle],
          },
        },
      };

      stateRef.current = nextState;
      setState(nextState);
      playSaveResetSound(prev.soundEnabled);
      showToast(
        'Ciclo salvo no histórico e zerado para nova rodada!',
        `${countBeforeReset}/${MONEY_APPROACHES_GOAL} abordagens arquivadas · XP mantido`
      );
    },
    [showToast]
  );

  const handleResetContacts = useCallback(
    (monthKey: string) => {
      unlockAudio();
      const prev = stateRef.current;
      const month = prev.moneyMonths[monthKey] ?? createEmptyMoneyMonth(monthKey);
      const countBeforeReset = month.presentations.length;
      if (countBeforeReset <= 0) return;

      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const newCycle = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: getTodayKey(now),
        time: timeStr,
        completedCount: countBeforeReset,
        goal: MONEY_PRESENTATIONS_GOAL,
        timestamp: now.getTime(),
      };

      const nextState: EvolutionState = {
        ...prev,
        moneyMonths: {
          ...prev.moneyMonths,
          [monthKey]: {
            ...month,
            // Zero only current 0/50 counter; preserve xpAwarded so XP and Level stay intact
            presentations: [],
            contactCycles: [...(month.contactCycles ?? []), newCycle],
          },
        },
      };

      stateRef.current = nextState;
      setState(nextState);
      playSaveResetSound(prev.soundEnabled);
      showToast(
        'Ciclo salvo no histórico e zerado para nova rodada!',
        `${countBeforeReset}/${MONEY_PRESENTATIONS_GOAL} contatos arquivados · XP mantido`
      );
    },
    [showToast]
  );

  const handleAddClosing = useCallback(
    (monthKey: string, entry: Omit<ClosingEntry, 'id' | 'timestamp'>) => {
      unlockAudio();
      const prev = stateRef.current;
      const month = prev.moneyMonths[monthKey] ?? createEmptyMoneyMonth(monthKey);
      const nextClosings: ClosingEntry[] = [
        ...month.closings,
        {
          ...entry,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: Date.now(),
        },
      ];
      const nextMonthCandidate = { ...month, closings: nextClosings };
      const fin = getMonthFinancials(nextMonthCandidate, prev.exchangeRates);
      const justHitClosings =
        nextClosings.length >= MONEY_CLOSINGS_GOAL && !month.xpAwarded.closings;
      const justHitRevenue =
        fin.consolidatedBrl >= (month.goalBrl || MONEY_MONTHLY_GOAL_BRL) &&
        !month.xpAwarded.revenueGoal;

      applyStateUpdate(
        (current) => ({
          ...current,
          moneyMonths: {
            ...current.moneyMonths,
            [monthKey]: {
              ...month,
              closings: nextClosings,
              xpAwarded: {
                ...month.xpAwarded,
                closings: month.xpAwarded.closings || justHitClosings,
                revenueGoal: month.xpAwarded.revenueGoal || justHitRevenue,
              },
            },
          },
        }),
        {
          playSound: (enabled) => {
            if (justHitRevenue || justHitClosings) playMissionCompleteSound(enabled);
            else playXpSound(enabled);
          },
          toastOnBonus: justHitRevenue
            ? { title: 'Meta mensal de R$ 5.000 atingida!', subtitle: '+150 XP adicionados' }
            : justHitClosings
              ? { title: '50 fechamentos concluídos!', subtitle: '+100 XP adicionados' }
              : { title: 'Venda registrada', subtitle: `${entry.client} · ${entry.currency}` },
        }
      );
    },
    [applyStateUpdate]
  );

  const handleCycleClosingStatus = useCallback((monthKey: string, id: string) => {
    playClickSound(stateRef.current.soundEnabled);
    const order: PaymentStatus[] = ['pendente', 'parcial', 'recebido'];
    setState((prev) => {
      const month = prev.moneyMonths[monthKey];
      if (!month) return prev;
      const nextClosings = month.closings.map((c) => {
        if (c.id !== id) return c;
        const nextIdx = (order.indexOf(c.status) + 1) % order.length;
        return { ...c, status: order[nextIdx] };
      });
      const nextState: EvolutionState = {
        ...prev,
        moneyMonths: {
          ...prev.moneyMonths,
          [monthKey]: { ...month, closings: nextClosings },
        },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleDeleteClosing = useCallback((monthKey: string, id: string) => {
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const month = prev.moneyMonths[monthKey];
      if (!month) return prev;
      const nextState: EvolutionState = {
        ...prev,
        moneyMonths: {
          ...prev.moneyMonths,
          [monthKey]: {
            ...month,
            closings: month.closings.filter((c) => c.id !== id),
          },
        },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleUpdateExchangeRates = useCallback((rates: ExchangeRates) => {
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const nextState: EvolutionState = { ...prev, exchangeRates: rates };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  // ---------- PILLAR 05: VÍDEOS DIÁRIOS ----------
  const handleToggleVideoSlot = useCallback(
    (dateKey: string, slotId: VideoSlotId) => {
      unlockAudio();
      const prev = stateRef.current;
      const day = prev.videosHistory[dateKey] ?? createEmptyVideoDay(dateKey);
      const currentSlot = day.slots[slotId] ?? { title: '', completed: false };
      const willComplete = !currentSlot.completed;

      const nextSlots = {
        ...day.slots,
        [slotId]: {
          ...currentSlot,
          completed: willComplete,
          completedAt: willComplete ? Date.now() : undefined,
        },
      };

      const doneCount = (['v1', 'v2', 'v3'] as VideoSlotId[]).filter(
        (id) => nextSlots[id]?.completed
      ).length;
      const justHitTriple = willComplete && doneCount === VIDEO_DAILY_GOAL && !day.bonusAwarded;
      const droppedBelowTriple = !willComplete && doneCount < VIDEO_DAILY_GOAL;

      applyStateUpdate(
        (current) => ({
          ...current,
          videosHistory: {
            ...current.videosHistory,
            [dateKey]: {
              ...day,
              slots: nextSlots,
              bonusAwarded: droppedBelowTriple ? false : day.bonusAwarded || justHitTriple,
            },
          },
        }),
        {
          playSound: (enabled) => {
            if (justHitTriple) playTripleVideoCompleteSound(enabled);
            else if (willComplete) playPartialGoalSound(enabled);
            else playClickSound(enabled);
          },
          toastOnBonus: justHitTriple
            ? { title: 'Meta 3/3 vídeos concluída!', subtitle: '+30 XP vídeo · +40 XP bônus' }
            : willComplete
              ? { title: 'Vídeo concluído!', subtitle: '+30 XP adicionados ao seu nível' }
              : undefined,
        }
      );
    },
    [applyStateUpdate]
  );

  const handleUpdateVideoTitle = useCallback(
    (dateKey: string, slotId: VideoSlotId, title: string) => {
      setState((prev) => {
        const day = prev.videosHistory[dateKey] ?? createEmptyVideoDay(dateKey);
        const currentSlot = day.slots[slotId] ?? { title: '', completed: false };
        const nextState: EvolutionState = {
          ...prev,
          videosHistory: {
            ...prev.videosHistory,
            [dateKey]: {
              ...day,
              slots: {
                ...day.slots,
                [slotId]: { ...currentSlot, title },
              },
            },
          },
        };
        stateRef.current = nextState;
        return nextState;
      });
    },
    []
  );

  // ---------- PILLAR 06: AGACHAMENTOS (150/dia) ----------
  const handleAddSquats = useCallback(
    (dateKey: string, blockId: SquatBlockId, amount: number) => {
      unlockAudio();
      if (!Number.isFinite(amount) || amount <= 0) return;
      const prev = stateRef.current;
      const day = prev.squatsHistory[dateKey] ?? createEmptySquatDay(dateKey);
      const currentCount = Math.max(0, Math.min(SQUAT_BLOCK_GOAL, day.counts[blockId] ?? 0));
      if (currentCount >= SQUAT_BLOCK_GOAL) return;

      const nextCount = Math.min(SQUAT_BLOCK_GOAL, currentCount + Math.round(amount));
      const nextCounts = { ...day.counts, [blockId]: nextCount };
      const justCompletedBlock = currentCount < SQUAT_BLOCK_GOAL && nextCount >= SQUAT_BLOCK_GOAL;
      const allDone = (['right', 'left', 'both'] as SquatBlockId[]).every(
        (id) => (nextCounts[id] ?? 0) >= SQUAT_BLOCK_GOAL
      );
      const justCompletedDaily = allDone && !day.bonusAwarded;

      applyStateUpdate(
        (current) => ({
          ...current,
          squatsHistory: {
            ...current.squatsHistory,
            [dateKey]: {
              ...day,
              counts: nextCounts,
              bonusAwarded: day.bonusAwarded || justCompletedDaily,
            },
          },
        }),
        {
          playSound: (enabled) => {
            if (justCompletedDaily) playSquatDailyCompleteSound(enabled);
            else if (justCompletedBlock) playSquatBlockCompleteSound(enabled);
            else playSquatStepSound(enabled, nextCount / SQUAT_BLOCK_GOAL);
          },
          toastOnBonus: justCompletedDaily
            ? {
                title: '150/150 agachamentos concluídos!',
                subtitle: `+${SQUAT_XP_PER_BLOCK_BONUS} XP bloco · +${SQUAT_DAILY_BONUS_XP} XP bônus`,
              }
            : justCompletedBlock
              ? {
                  title: 'Bloco 50/50 concluído!',
                  subtitle: `+${SQUAT_XP_PER_BLOCK_BONUS} XP bônus adicionados`,
                }
              : undefined,
        }
      );
    },
    [applyStateUpdate]
  );

  const handleCompleteSquatBlock = useCallback(
    (dateKey: string, blockId: SquatBlockId) => {
      const prev = stateRef.current;
      const day = prev.squatsHistory[dateKey] ?? createEmptySquatDay(dateKey);
      const remaining = SQUAT_BLOCK_GOAL - (day.counts[blockId] ?? 0);
      if (remaining > 0) {
        handleAddSquats(dateKey, blockId, remaining);
      }
    },
    [handleAddSquats]
  );

  const handleUndoSquat = useCallback((dateKey: string, blockId: SquatBlockId) => {
    unlockAudio();
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const day = prev.squatsHistory[dateKey];
      if (!day) return prev;
      const currentCount = Math.max(0, day.counts[blockId] ?? 0);
      if (currentCount <= 0) return prev;
      const nextCount = currentCount - 1;
      const nextCounts = { ...day.counts, [blockId]: nextCount };
      const allDone = (['right', 'left', 'both'] as SquatBlockId[]).every(
        (id) => (nextCounts[id] ?? 0) >= SQUAT_BLOCK_GOAL
      );
      const nextState: EvolutionState = {
        ...prev,
        squatsHistory: {
          ...prev.squatsHistory,
          [dateKey]: {
            ...day,
            counts: nextCounts,
            bonusAwarded: allDone ? day.bonusAwarded : false,
          },
        },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleResetSquatBlock = useCallback((dateKey: string, blockId: SquatBlockId) => {
    unlockAudio();
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const day = prev.squatsHistory[dateKey];
      if (!day || (day.counts[blockId] ?? 0) <= 0) return prev;
      const nextCounts = { ...day.counts, [blockId]: 0 };
      const nextState: EvolutionState = {
        ...prev,
        squatsHistory: {
          ...prev.squatsHistory,
          [dateKey]: {
            ...day,
            counts: nextCounts,
            bonusAwarded: false,
          },
        },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  // ---------- PILLAR 06: METAFÍSICA (NO midnight auto-reset) ----------
  const handleLogMetaphysicsDay = useCallback(() => {
    unlockAudio();
    const prev = stateRef.current;
    const meta = prev.metaphysics ?? createDefaultMetaphysicsState();
    const todayKey = getTodayKey();
    const nextDays = meta.currentDays + 1;
    const nextBest = Math.max(meta.bestStreak, nextDays);
    const isMilestone =
      nextDays > 0 &&
      nextDays % METAPHYSICS_CYCLE_DAYS === 0 &&
      !meta.awardedMilestones.includes(nextDays);
    const nextMilestones = isMilestone
      ? [...meta.awardedMilestones, nextDays]
      : meta.awardedMilestones;

    applyStateUpdate(
      (current) => ({
        ...current,
        metaphysics: {
          ...(current.metaphysics ?? createDefaultMetaphysicsState()),
          currentDays: nextDays,
          bestStreak: nextBest,
          totalDaysLogged: meta.totalDaysLogged + 1,
          startDate: meta.startDate ?? todayKey,
          lastLoggedDate: todayKey,
          awardedMilestones: nextMilestones,
        },
      }),
      {
        playSound: (enabled) => {
          if (isMilestone) playMetaphysicsMilestoneSound(enabled);
          else playMetaphysicsDaySound(enabled, nextDays / METAPHYSICS_PRIMARY_GOAL);
        },
        toastOnBonus: isMilestone
          ? {
              title: `Marco de ${nextDays} dias concluído!`,
              subtitle: `+${METAPHYSICS_XP_PER_DAY} XP dia · +${METAPHYSICS_CYCLE_BONUS_XP} XP bônus`,
            }
          : {
              title: `Dia ${nextDays} registrado!`,
              subtitle: `+${METAPHYSICS_XP_PER_DAY} XP de energia vital`,
            },
        suppressLevelModal: isMilestone,
      }
    );

    if (isMilestone) {
      setMetaphysicsMilestone(nextDays);
      triggerRobotSpeech(generateMilestoneMessage(nextDays), 'celebrate');
    }
  }, [applyStateUpdate, triggerRobotSpeech]);

  const handleResetMetaphysicsCycle = useCallback(() => {
    unlockAudio();
    const prev = stateRef.current;
    const meta = prev.metaphysics ?? createDefaultMetaphysicsState();
    if (meta.currentDays <= 0) return;

    const todayKey = getTodayKey();
    const cycleInfo = getCycleInfoForDays(meta.currentDays);
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      days: meta.currentDays,
      cycleLabel: `Ciclo ${cycleInfo.cycleNumber} · ${cycleInfo.title}`,
      startedAt: meta.startDate ?? todayKey,
      endedAt: todayKey,
      timestamp: Date.now(),
    };

    const nextState: EvolutionState = {
      ...prev,
      metaphysics: {
        ...meta,
        // Keep bestStreak, totalDaysLogged, and awardedMilestones intact so XP & Level never drop
        currentDays: 0,
        startDate: null,
        lastLoggedDate: null,
        cycleHistory: [...meta.cycleHistory, entry],
      },
    };
    stateRef.current = nextState;
    setState(nextState);
    playSaveResetSound(prev.soundEnabled);
    showToast(
      'Ciclo salvo no histórico e reiniciado!',
      `${entry.days} dias arquivados · Recorde e XP mantidos`
    );
  }, [showToast]);

  // ---------- PILLAR 07: MIND SET (O Caibalion — 0/8 prática) ----------
  const handleToggleMindSetStep = useCallback(
    (stepId: HermeticPracticeStepId) => {
      unlockAudio();
      const prev = stateRef.current;
      const study = prev.mindSetStudy ?? createDefaultMindSetStudyState();
      const alreadyDone = study.completedSteps.includes(stepId);
      const nextSteps = alreadyDone
        ? study.completedSteps.filter((id) => id !== stepId)
        : [...study.completedSteps, stepId];
      const justCompletedAll =
        !alreadyDone && nextSteps.length >= MINDSET_STUDY_TOTAL_STEPS;

      applyStateUpdate(
        (current) => ({
          ...current,
          mindSetStudy: {
            ...(current.mindSetStudy ?? createDefaultMindSetStudyState()),
            completedSteps: nextSteps,
          },
        }),
        {
          playSound: (enabled) => {
            if (justCompletedAll) playMissionCompleteSound(enabled);
            else if (!alreadyDone) {
              playDynamicPopSound(enabled, nextSteps.length / MINDSET_STUDY_TOTAL_STEPS);
            } else playClickSound(enabled);
          },
          toastOnBonus: justCompletedAll
            ? {
                title: 'Meditação dos sete princípios concluída!',
                subtitle: `+${MINDSET_STUDY_STEP_XP} XP etapa · +${MINDSET_STUDY_COMPLETE_BONUS_XP} XP bônus`,
              }
            : undefined,
        }
      );
    },
    [applyStateUpdate]
  );

  const handleResetMindSetPractice = useCallback(() => {
    unlockAudio();
    const prev = stateRef.current;
    const study = prev.mindSetStudy ?? createDefaultMindSetStudyState();
    if (study.completedSteps.length === 0) return;

    const finishedFull = study.completedSteps.length >= MINDSET_STUDY_TOTAL_STEPS;
    const nextState: EvolutionState = {
      ...prev,
      mindSetStudy: {
        ...study,
        completedSteps: [],
        // Only increment full banked practices when 8/8 was completed; preserve earned XP
        completedPractices: finishedFull
          ? study.completedPractices + 1
          : study.completedPractices,
      },
    };
    stateRef.current = nextState;
    setState(nextState);
    playSaveResetSound(prev.soundEnabled);
    showToast(
      finishedFull ? 'Prática concluída e reiniciada!' : 'Prática reiniciada!',
      finishedFull ? 'XP mantido · Nova rodada liberada' : 'Pronto para começar do 0/8'
    );
  }, [showToast]);

  const handleUpdateMindSetReflection = useCallback((text: string) => {
    setState((prev) => {
      const nextState: EvolutionState = {
        ...prev,
        mindSetStudy: {
          ...(prev.mindSetStudy ?? createDefaultMindSetStudyState()),
          dailyReflection: text,
        },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  // ---------- LIVROS & MEDITAÇÃO MINDFULNESS (30 MIN) ----------
  const handleAddBook = useCallback(
    (payload: { title: string; author: string; theme: string }) => {
      unlockAudio();
      playClickSound(stateRef.current.soundEnabled);
      const newBook: BookRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: payload.title.trim(),
        author: payload.author.trim(),
        theme: payload.theme.trim(),
        notes: '',
        elapsedSeconds: 0,
        completedCount: 0,
        sessions: [],
        createdAt: Date.now(),
      };
      setState((prev) => {
        const nextState: EvolutionState = {
          ...prev,
          books: [...(prev.books ?? []), newBook],
          selectedBookId: newBook.id,
        };
        stateRef.current = nextState;
        return nextState;
      });
      showToast('Livro adicionado!', `Âncora temática: ${newBook.theme}`);
    },
    [showToast]
  );

  const handleSelectBook = useCallback((bookId: string) => {
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      if (prev.selectedBookId === bookId) return prev;
      const nextState: EvolutionState = { ...prev, selectedBookId: bookId };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleDeleteBook = useCallback(
    (bookId: string) => {
      playClickSound(stateRef.current.soundEnabled);
      setState((prev) => {
        const remaining = (prev.books ?? []).filter((b) => b.id !== bookId);
        const nextSelected =
          prev.selectedBookId === bookId ? (remaining[0]?.id ?? null) : prev.selectedBookId;
        const nextState: EvolutionState = {
          ...prev,
          books: remaining,
          selectedBookId: nextSelected,
        };
        stateRef.current = nextState;
        return nextState;
      });
      showToast('Livro removido', 'Histórico de XP concluído preservado.');
    },
    [showToast]
  );

  const handleUpdateBookNotes = useCallback((bookId: string, notes: string) => {
    setState((prev) => {
      const nextBooks = (prev.books ?? []).map((b) =>
        b.id === bookId ? { ...b, notes } : b
      );
      const nextState: EvolutionState = { ...prev, books: nextBooks };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleUpdateBookElapsed = useCallback((bookId: string, elapsedSeconds: number) => {
    setState((prev) => {
      const current = (prev.books ?? []).find((b) => b.id === bookId);
      if (!current || current.elapsedSeconds === elapsedSeconds) return prev;
      const nextBooks = (prev.books ?? []).map((b) =>
        b.id === bookId ? { ...b, elapsedSeconds: Math.max(0, elapsedSeconds) } : b
      );
      const nextState: EvolutionState = { ...prev, books: nextBooks };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleCompleteBookSession = useCallback(
    (bookId: string, elapsedSeconds: number) => {
      unlockAudio();
      if (elapsedSeconds < BOOK_MINDFULNESS_MIN_SECONDS) return;

      const prev = stateRef.current;
      const target = (prev.books ?? []).find((b) => b.id === bookId);
      if (!target) return;

      const logEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        completedAt: Date.now(),
        date: getTodayKey(),
        durationSeconds: Math.max(elapsedSeconds, BOOK_MINDFULNESS_MIN_SECONDS),
        insightSnapshot: target.notes.trim(),
      };

      applyStateUpdate(
        (current) => ({
          ...current,
          books: (current.books ?? []).map((b) =>
            b.id === bookId
              ? {
                  ...b,
                  elapsedSeconds: 0,
                  completedCount: b.completedCount + 1,
                  sessions: [...(b.sessions ?? []), logEntry],
                }
              : b
          ),
        }),
        {
          playSound: (enabled) => playBookStageTransitionSound(enabled, 'complete'),
          toastOnBonus: {
            title: `Contemplação concluída: ${target.title}`,
            subtitle: `+${BOOK_MINDFULNESS_XP} XP adicionados ao seu nível geral`,
          },
        }
      );

      triggerRobotSpeech(
        createSpeechEntry(
          `Sessão de 30 min em “${target.title}” concluída! +${BOOK_MINDFULNESS_XP} XP no bolso.`,
          'celebration'
        ),
        'celebrate'
      );
    },
    [applyStateUpdate, triggerRobotSpeech]
  );

  const handleResetBookTimer = useCallback((bookId: string) => {
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const nextBooks = (prev.books ?? []).map((b) =>
        b.id === bookId ? { ...b, elapsedSeconds: 0 } : b
      );
      const nextState: EvolutionState = { ...prev, books: nextBooks };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleChangeBookAudioMode = useCallback((mode: BookMeditationAudioMode) => {
    setState((prev) => {
      const nextState: EvolutionState = { ...prev, bookAudioMode: mode };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleChangeBookAudioVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    setState((prev) => {
      const nextState: EvolutionState = { ...prev, bookAudioVolume: clamped };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  // ---------- ASSISTENTE ROBÔ / IA & SLOT DE VÍDEO REATIVO ----------
  const handleTriggerRobotTip = useCallback(() => {
    unlockAudio();
    const current = stateRef.current;
    void generateSmartTip({
      state: current,
      totalXp: computeTotalXp(current),
    }).then((tip) => {
      lastReminderAtRef.current = Date.now();
      triggerRobotSpeech(tip, 'info');
    });
  }, [triggerRobotSpeech]);

  const handleToggleRobotVoice = useCallback(() => {
    unlockAudio();
    const prev = stateRef.current;
    const prevPrefs = prev.robotPrefs ?? createDefaultRobotPreferences();
    const nextVoice = !prevPrefs.voiceEnabled;
    if (!nextVoice) {
      robotStopVoiceRef.current?.();
      stopBrowserVoice();
    } else {
      playClickSound(prev.soundEnabled);
    }
    const nextState: EvolutionState = {
      ...prev,
      robotPrefs: { ...prevPrefs, voiceEnabled: nextVoice },
    };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const handleChangeRobotFrequency = useCallback((frequency: RobotFrequency) => {
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const prevPrefs = prev.robotPrefs ?? createDefaultRobotPreferences();
      const nextState: EvolutionState = {
        ...prev,
        robotPrefs: { ...prevPrefs, frequency },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleClearRobotHistory = useCallback(() => {
    playClickSound(stateRef.current.soundEnabled);
    setRobotCurrentMessage(null);
    setState((prev) => {
      const nextState: EvolutionState = { ...prev, robotHistory: [] };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleSaveIaVideoUrl = useCallback(
    (url: string) => {
      playClickSound(stateRef.current.soundEnabled);
      setIaLocalVideoUrl(null);
      setState((prev) => {
        const prevCfg = prev.iaVideoConfig ?? createDefaultIaVideoConfig();
        const nextState: EvolutionState = {
          ...prev,
          iaVideoConfig: { ...prevCfg, videoUrl: url.trim() },
        };
        stateRef.current = nextState;
        return nextState;
      });
      showToast('Vídeo da IA atualizado', url.trim() ? 'URL salva com sucesso.' : 'Slot limpo.');
    },
    [showToast]
  );

  const handleSelectIaLocalVideo = useCallback(
    (file: File) => {
      playClickSound(stateRef.current.soundEnabled);
      const objectUrl = URL.createObjectURL(file);
      setIaLocalVideoUrl(objectUrl);
      showToast('Vídeo local carregado', `${file.name} conectado ao assistente.`);
    },
    [showToast]
  );

  const handleToggleIaVideoIdleMode = useCallback(() => {
    playClickSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const prevCfg = prev.iaVideoConfig ?? createDefaultIaVideoConfig();
      const nextIdleMode = prevCfg.idleMode === 'slow_loop' ? 'pause' : 'slow_loop';
      const nextState: EvolutionState = {
        ...prev,
        iaVideoConfig: { ...prevCfg, idleMode: nextIdleMode },
      };
      stateRef.current = nextState;
      return nextState;
    });
  }, []);

  const handleTestRobotSpeech = useCallback(() => {
    unlockAudio();
    const current = stateRef.current;
    const lvl = getLevelForXp(computeTotalXp(current)).current;
    triggerRobotSpeech(
      createSpeechEntry(
        `Sincronização ativa! Nível ${lvl.level} · ${lvl.title}. Pronto para sua próxima conquista!`,
        'tip'
      ),
      'celebrate'
    );
  }, [triggerRobotSpeech]);

  // Derived shared XP & physical stats
  const xp = computeXpBreakdown(state);
  const levelProgress = getLevelForXp(xp.total);
  const totalReps = state.pushups + state.pullups;
  const totalPercent = Math.min(100, Math.round((totalReps / TOTAL_MISSION_GOAL) * 100));
  const isMissionComplete = totalReps >= TOTAL_MISSION_GOAL;
  const hasActiveReps = totalReps > 0;
  const hasHistory = xp.total > 0 || state.completedMissions > 0;
  const todaySquats = getSquatDayStats(state.squatsHistory[getTodayKey()]);

  return (
    <div className="min-h-dvh bg-[#050706] text-[#F4F7F4] relative overflow-x-clip">
      {/* Splash Screen (Neon Green + Neon Red CTA) */}
      {showSplash && (
        <SplashScreen
          soundEnabled={state.soundEnabled}
          onComplete={() => {
            setShowSplash(false);
            setShowIntroVideo(true);
          }}
        />
      )}

      {/* Intro Art Video displayed AFTER SplashScreen, BEFORE entering the app */}
      {showIntroVideo && (
        <IntroVideoModal
          soundEnabled={state.soundEnabled}
          onComplete={() => setShowIntroVideo(false)}
        />
      )}

      {/* Ambient Depth Layer: Grid + Emerald Halos */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute inset-0 evo-subtle-grid opacity-55"
          style={{
            maskImage: 'radial-gradient(ellipse 85% 65% at 50% 0%, black, transparent 82%)',
            WebkitMaskImage: 'radial-gradient(ellipse 85% 65% at 50% 0%, black, transparent 82%)',
          }}
        />
        <div
          className="absolute -top-36 left-1/2 h-[480px] w-[860px] -translate-x-1/2 rounded-full blur-[130px]"
          style={{
            background:
              'radial-gradient(circle, rgba(0, 255, 136, 0.14) 0%, rgba(16, 185, 129, 0.08) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-[-160px] right-[-120px] h-[440px] w-[440px] rounded-full blur-[120px]"
          style={{
            background: 'radial-gradient(circle, rgba(52, 211, 153, 0.1), transparent 70%)',
          }}
        />
      </div>

      {/* 60fps Floating Luminous Emerald Particles */}
      <ParticleBackground />

      {/* Top Navigation Bar — Liquid Glass */}
      <header className="glass-nav sticky top-0 z-30 border-b">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="font-display text-lg sm:text-xl font-extrabold tracking-[0.16em] text-[#F4F7F4] whitespace-nowrap shrink-0 hover:text-[#00FF88] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00FF88]"
            >
              EVOLUTION
            </button>

            <HeaderRobotAssistant
              currentMessage={robotCurrentMessage}
              isSpeaking={robotIsSpeaking}
              soundEnabled={state.soundEnabled}
              prefs={state.robotPrefs ?? createDefaultRobotPreferences()}
              history={state.robotHistory ?? []}
              onTriggerTip={handleTriggerRobotTip}
              onToggleVoice={handleToggleRobotVoice}
              onChangeFrequency={handleChangeRobotFrequency}
              onClearHistory={handleClearRobotHistory}
            />
          </div>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-2.5 lg:gap-4 text-[12px] lg:text-[13px] font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    isActive
                      ? 'border-[#00FF88] text-[#00FF88] font-semibold'
                      : 'border-transparent text-[#A3B3A9] hover:text-[#F4F7F4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              title="Reinício automático das metas diárias à meia-noite (XP e nível preservados)"
              className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-[#34D399]/22 bg-[#0b1510]/65 px-3 py-2 text-[11px] font-mono-num text-[#A3B3A9] whitespace-nowrap"
            >
              <Clock className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
              <span>Reset em {countdown}</span>
            </div>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={state.soundEnabled}
              aria-label={state.soundEnabled ? 'Desativar sons' : 'Ativar sons'}
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-3 sm:px-3.5 text-xs font-semibold shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00FF88] ${
                state.soundEnabled
                  ? 'btn-glow-secondary text-[#00FF88] border-[#00FF88]/45'
                  : 'btn-glow-icon text-[#A3B3A9]'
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
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-28 md:pb-16">
        {activeTab === 'overview' && (
          <OverviewSection
            state={state}
            xp={xp}
            onNavigate={handleNavigate}
            iaLocalVideoUrl={iaLocalVideoUrl}
            isRobotSpeaking={robotIsSpeaking}
            onSaveIaVideoUrl={handleSaveIaVideoUrl}
            onSelectIaLocalVideo={handleSelectIaLocalVideo}
            onToggleIaVideoIdleMode={handleToggleIaVideoIdleMode}
            onTestRobotSpeech={handleTestRobotSpeech}
          />
        )}

        {activeTab === 'physical' && (
          <div className="space-y-12">
            {/* Physical Hero & Mission Overview */}
            <section>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div className="flex flex-col items-center text-center">
                    <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A3B3A9]">
                      <span className="text-[#34D399] font-semibold">Pilar 01 · PHYSICAL</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">Fase 01</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">50 + 50 + 150</span>
                    </div>

                    <PillarVideoBadge
                      src={PILLAR_VIDEOS.physical}
                      label="Physical"
                      className="mt-5 h-32 w-32 sm:h-36 sm:w-36 shadow-[0_0_34px_rgba(0,255,136,0.28)]"
                    />

                    <h1 className="mt-5 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.06] tracking-tight text-[#F4F7F4] [text-wrap:balance]">
                      Disciplina é evolução.
                    </h1>

                    <p className="mt-3 max-w-xl text-base sm:text-[17px] leading-relaxed text-[#A3B3A9]">
                      Uma missão. Três exercícios. Um objetivo. Complete{' '}
                      <span className="font-mono-num font-semibold text-[#F4F7F4]">
                        50 flexões, 50 barras e {SQUAT_TOTAL_GOAL} agachamentos
                      </span>{' '}
                      divididos em quantas séries precisar.
                    </p>
                  </div>

                  <div className="glass-panel mt-7 rounded-2xl p-5">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#A3B3A9]">
                          Nível geral ·{' '}
                          <span style={{ color: levelProgress.current.accent }}>
                            {levelProgress.current.tierName}
                          </span>
                        </p>
                        <p className="mt-1 font-display text-xl font-bold text-[#F4F7F4]">
                          Nível {levelProgress.current.level}{' '}
                          <span className="font-mono-num text-sm text-[#A3B3A9]">/ 33</span>{' '}
                          <span className="font-sans font-normal text-[#34D399]/35">·</span>{' '}
                          <span style={{ color: levelProgress.current.accent }}>
                            {levelProgress.current.title}
                          </span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-[#A3B3A9]">XP total</p>
                        <p
                          className="mt-1 font-mono-num text-xl font-bold text-[#FEF08A]"
                          style={{ textShadow: '0 0 14px rgba(250, 204, 21, 0.35)' }}
                        >
                          {formatNumber(xp.total)}{' '}
                          <span className="text-xs font-medium text-[#FACC15]/85">XP</span>
                        </p>
                      </div>
                    </div>

                    <div className="evo-progress-track mt-4 h-2.5 w-full overflow-hidden rounded-full">
                      <div
                        className="evo-xp-bar-fill h-full origin-left rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                          width: `${Math.max(xp.total > 0 ? 3 : 0, levelProgress.progressPercent)}%`,
                        }}
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A3B3A9]">
                      {levelProgress.next ? (
                        <>
                          <span>
                            Próximo: Nível {levelProgress.next.level} · {levelProgress.next.title}
                          </span>
                          <span className="font-mono-num text-[#FEF08A]/90 font-semibold">
                            {formatNumber(levelProgress.xpIntoLevel)} /{' '}
                            {formatNumber(levelProgress.xpForLevelSpan)} XP ({levelProgress.progressPercent}%)
                          </span>
                        </>
                      ) : (
                        <>
                          <span>Nível máximo alcançado</span>
                          <span className="font-mono-num text-[#FACC15] font-semibold">
                            Ápice 33
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="glass-panel-strong lg:col-span-5 flex flex-col items-center justify-center rounded-2xl p-6 sm:p-8 text-center">
                  <p className="text-xs font-medium text-[#A3B3A9]">Conclusão da missão</p>
                  <div className="my-5">
                    <ProgressRing
                      percent={totalPercent}
                      currentReps={totalReps}
                      goalReps={TOTAL_MISSION_GOAL}
                      size={196}
                    />
                  </div>
                  <p className="text-xs text-[#A3B3A9]">
                    Recompensa da missão:{' '}
                    <span className="font-mono-num font-semibold text-[#F4F7F4]">
                      {TOTAL_MISSION_GOAL + MISSION_COMPLETION_BONUS_XP} XP
                    </span>
                  </p>
                  <p className="mt-1 text-[11px] font-mono-num text-[#A3B3A9]/80">
                    {TOTAL_MISSION_GOAL} XP repetições + {MISSION_COMPLETION_BONUS_XP} XP bônus
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="glass-info rounded-2xl p-4 sm:p-5">
                  <p className="text-xs text-[#A3B3A9]">Flexões</p>
                  <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
                    {state.pushups}
                    <span className="text-sm font-medium text-[#A3B3A9]"> / {EXERCISE_GOAL}</span>
                  </p>
                </div>
                <div className="glass-info rounded-2xl p-4 sm:p-5">
                  <p className="text-xs text-[#A3B3A9]">Barras</p>
                  <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
                    {state.pullups}
                    <span className="text-sm font-medium text-[#A3B3A9]"> / {EXERCISE_GOAL}</span>
                  </p>
                </div>
                <div className="glass-info rounded-2xl p-4 sm:p-5">
                  <p className="text-xs text-[#A3B3A9]">Agachamentos</p>
                  <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
                    {todaySquats.totalReps}
                    <span className="text-sm font-medium text-[#A3B3A9]"> / {SQUAT_TOTAL_GOAL}</span>
                  </p>
                </div>
                <div className="glass-info rounded-2xl p-4 sm:p-5">
                  <p className="text-xs text-[#A3B3A9]">Missões concluídas</p>
                  <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#00FF88]">
                    {state.completedMissions}
                  </p>
                </div>
              </div>
            </section>

            <section aria-labelledby="checklist-heading">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2
                    id="checklist-heading"
                    className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
                  >
                    Checklist da missão
                  </h2>
                  <p className="mt-1 text-sm text-[#A3B3A9]">
                    Registre cada repetição no seu ritmo. Cada repetição vale +1 XP.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {isMissionComplete && (
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(state.soundEnabled);
                        setMissionModalOpen(true);
                      }}
                      className="btn-glow-primary min-h-[44px] inline-flex items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold whitespace-nowrap"
                    >
                      <Trophy className="h-4 w-4" aria-hidden="true" />
                      <span>Ver conquista</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(state.soundEnabled);
                      setResetModalOpen(true);
                    }}
                    className="btn-glow-secondary min-h-[44px] inline-flex items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold text-[#A3B3A9] whitespace-nowrap"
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

              <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[#34D399]/18 pt-4 text-xs text-[#A3B3A9]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>Cada flexão: +1 XP</span>
                  <span aria-hidden="true">·</span>
                  <span>Cada barra: +1 XP</span>
                  <span aria-hidden="true">·</span>
                  <span>Conclusão das 100 repetições: +30 XP bônus</span>
                </div>
                <div className="font-mono-num text-[#F4F7F4]/90">
                  Total histórico: {formatNumber(state.totalLifetimeReps)} reps
                </div>
              </div>
            </section>

            {/* Agachamentos (150/dia) integrated inside Physical */}
            <SquatsSection
              squatsHistory={state.squatsHistory}
              totalSquatsXp={xp.squats}
              onAddSquats={handleAddSquats}
              onUndoSquat={handleUndoSquat}
              onCompleteBlock={handleCompleteSquatBlock}
              onResetBlock={handleResetSquatBlock}
            />
          </div>
        )}

        {activeTab === 'mindset' && (
          <MindsetSection
            mindsetHistory={state.mindsetHistory}
            soundEnabled={state.soundEnabled}
            audioMode={state.meditationAudioMode ?? 'tictac'}
            audioVolume={state.meditationVolume ?? 0.65}
            totalMindsetXp={xp.mindset + xp.booksMindfulness}
            onChangeAudioMode={handleChangeMeditationAudioMode}
            onChangeAudioVolume={handleChangeMeditationVolume}
            onUpdateSessionElapsed={handleUpdateSessionElapsed}
            onCompleteSession={handleCompleteSession}
            onResetSessionTimer={handleResetSessionTimer}
            books={state.books ?? []}
            selectedBookId={state.selectedBookId ?? null}
            bookAudioMode={state.bookAudioMode ?? 'rhythmic'}
            bookAudioVolume={state.bookAudioVolume ?? 0.65}
            onAddBook={handleAddBook}
            onSelectBook={handleSelectBook}
            onDeleteBook={handleDeleteBook}
            onUpdateBookNotes={handleUpdateBookNotes}
            onUpdateBookElapsed={handleUpdateBookElapsed}
            onCompleteBookSession={handleCompleteBookSession}
            onResetBookTimer={handleResetBookTimer}
            onChangeBookAudioMode={handleChangeBookAudioMode}
            onChangeBookAudioVolume={handleChangeBookAudioVolume}
          />
        )}

        {activeTab === 'hydration' && (
          <HydrationSection
            hydrationHistory={state.hydrationHistory}
            bottleMl={state.hydrationBottleMl}
            bottleCount={state.hydrationBottleCount}
            totalHydrationXp={xp.hydration}
            onAddWater={handleAddWater}
            onUndoWater={handleUndoWater}
            onUpdateGoal={handleUpdateHydrationGoal}
          />
        )}

        {activeTab === 'money' && (
          <MoneySection
            moneyMonths={state.moneyMonths}
            exchangeRates={state.exchangeRates}
            totalMoneyXp={xp.money}
            soundEnabled={state.soundEnabled}
            onToggleApproach={handleToggleApproach}
            onQuickAddApproaches={handleQuickAddApproaches}
            onResetApproaches={handleResetApproaches}
            onAddPresentation={handleAddPresentation}
            onRemoveLastPresentation={handleRemoveLastPresentation}
            onDeletePresentation={handleDeletePresentation}
            onResetContacts={handleResetContacts}
            onAddClosing={handleAddClosing}
            onCycleClosingStatus={handleCycleClosingStatus}
            onDeleteClosing={handleDeleteClosing}
            onUpdateExchangeRates={handleUpdateExchangeRates}
          />
        )}

        {activeTab === 'videos' && (
          <VideosSection
            videosHistory={state.videosHistory}
            totalVideosXp={xp.videos}
            onToggleVideoSlot={handleToggleVideoSlot}
            onUpdateVideoTitle={handleUpdateVideoTitle}
          />
        )}

        {activeTab === 'mindset_study' && (
          <MindSetSection
            study={state.mindSetStudy ?? createDefaultMindSetStudyState()}
            totalMindSetXp={xp.mindSetStudy}
            soundEnabled={state.soundEnabled}
            onToggleStep={handleToggleMindSetStep}
            onResetPractice={handleResetMindSetPractice}
            onUpdateReflection={handleUpdateMindSetReflection}
          />
        )}

        {activeTab === 'metaphysics' && (
          <MetaphysicsSection
            metaphysics={state.metaphysics ?? createDefaultMetaphysicsState()}
            totalMetaphysicsXp={xp.metaphysics}
            soundEnabled={state.soundEnabled}
            onLogDay={handleLogMetaphysicsDay}
            onResetCycle={handleResetMetaphysicsCycle}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#34D399]/18 pt-8 pb-24 md:pb-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs text-[#A3B3A9]">
          <p>
            <span className="font-display font-bold tracking-[0.14em] text-[#F4F7F4]">
              EVOLUTION
            </span>{' '}
            <span aria-hidden="true">—</span> DISCIPLINE IS EVERYTHING.
          </p>
          <button
            type="button"
            onClick={() => {
              playClickSound(state.soundEnabled);
              setShowSplash(true);
            }}
            className="min-h-[40px] px-2 text-xs font-medium text-[#A3B3A9] underline-offset-4 hover:text-[#00FF88] hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-[#00FF88]"
          >
            Rever abertura
          </button>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar — Liquid Glass */}
      <nav
        aria-label="Navegação móvel"
        className="glass-nav-bottom md:hidden fixed bottom-0 left-0 right-0 z-30"
      >
        <div className="grid grid-cols-8 h-16">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const Icon =
              item.id === 'overview'
                ? LayoutGrid
                : item.id === 'physical'
                  ? Dumbbell
                  : item.id === 'mindset'
                    ? Brain
                    : item.id === 'mindset_study'
                      ? BookOpen
                      : item.id === 'hydration'
                        ? Droplets
                        : item.id === 'videos'
                          ? Clapperboard
                          : item.id === 'metaphysics'
                            ? Sparkles
                            : TrendingUp;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] px-0.5 transition-colors ${
                  isActive ? 'text-[#00FF88]' : 'text-[#A3B3A9]'
                }`}
              >
                <Icon className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
                <span className="text-[9px] font-semibold tracking-tight leading-none truncate max-w-full">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Reward Floating Toast — Liquid Glass */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="glass-modal fixed bottom-20 md:bottom-6 left-1/2 z-40 flex items-center gap-3 rounded-2xl px-5 py-3.5 text-sm animate-evo-toast-in max-w-[92vw]"
        >
          <ArrowUpRight className="h-5 w-5 text-[#00FF88] shrink-0" aria-hidden="true" />
          <div className="truncate">
            <span className="font-semibold text-[#00FF88]">{toast.title}</span>
            <span className="mx-2 text-[#34D399]/40" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-[#F4F7F4]">{toast.subtitle}</span>
          </div>
        </div>
      )}

      {/* Floating Golden XP Gain Popups */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-20 z-50 flex flex-col items-center gap-2"
      >
        {xpPopups.map((popup) => (
          <div
            key={popup.id}
            className="animate-evo-xp-popup absolute left-1/2 font-mono-num text-xl sm:text-2xl font-extrabold tracking-tight text-[#FEF08A]"
            style={{
              textShadow:
                '0 0 12px rgba(250, 204, 21, 0.95), 0 0 28px rgba(245, 158, 11, 0.72), 0 2px 6px rgba(0,0,0,0.85)',
            }}
          >
            +{popup.amount} XP
          </div>
        ))}
      </div>

      {/* Metafísica 33/66/99+ Milestone Celebration Modal */}
      <MetaphysicsMilestoneModal
        milestoneDays={metaphysicsMilestone}
        onClose={() => setMetaphysicsMilestone(null)}
      />

      {/* Celebratory Level-Up Modal (automatic across all 6 pillars) */}
      <LevelUpModal
        level={levelUpModalLevel}
        xp={xp}
        nextLevel={levelProgress.next}
        xpNeededForNext={levelProgress.xpNeededForNext}
        onClose={() => setLevelUpModalLevel(null)}
      />

      {/* Mission Complete Celebration Modal (Physical) */}
      <MissionCompleteModal
        open={missionModalOpen}
        leveledUpTo={leveledUpInfo}
        totalXp={xp.total}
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
