export const EXERCISE_GOAL = 50;
export const TOTAL_MISSION_GOAL = EXERCISE_GOAL * 2; // 100
export const XP_PER_REP = 1;
export const MISSION_COMPLETION_BONUS_XP = 30;
export const STORAGE_KEY = 'evolution_phase01_state_v1';

export type ExerciseId = 'pushups' | 'pullups';

export interface LevelInfo {
  level: number;
  code: string;
  title: string;
  minXp: number;
  maxXp: number | null; // null for highest level (1000+)
  rangeLabel: string;
}

export const LEVELS: LevelInfo[] = [
  { level: 1, code: '01', title: 'Iniciante', minXp: 0, maxXp: 149, rangeLabel: '0–149 XP' },
  { level: 2, code: '02', title: 'Recruta', minXp: 150, maxXp: 349, rangeLabel: '150–349 XP' },
  { level: 3, code: '03', title: 'Disciplinado', minXp: 350, maxXp: 599, rangeLabel: '350–599 XP' },
  { level: 4, code: '04', title: 'Guerreiro', minXp: 600, maxXp: 999, rangeLabel: '600–999 XP' },
  { level: 5, code: '05', title: 'Elite', minXp: 1000, maxXp: null, rangeLabel: '1.000+ XP' },
];

export interface SetLogEntry {
  id: string;
  exercise: ExerciseId;
  amount: number;
  timestamp: number;
}

export interface EvolutionState {
  pushups: number;
  pullups: number;
  bankedXp: number;
  bonusClaimedForCurrentMission: boolean;
  completedMissions: number;
  totalLifetimeReps: number;
  soundEnabled: boolean;
  sessionSets: SetLogEntry[];
}

export const DEFAULT_STATE: EvolutionState = {
  pushups: 0,
  pullups: 0,
  bankedXp: 0,
  bonusClaimedForCurrentMission: false,
  completedMissions: 0,
  totalLifetimeReps: 0,
  soundEnabled: true,
  sessionSets: [],
};

export interface RoadmapPhase {
  code: string;
  title: string;
  description: string;
  current?: boolean;
}

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    code: '01',
    title: 'Treinamento físico',
    description: 'Flexões, barras, séries, metas e evolução de desempenho.',
    current: true,
  },
  {
    code: '02',
    title: 'Perfil do atleta',
    description: 'Nome, avatar, nível geral, XP acumulado e estatísticas.',
  },
  {
    code: '03',
    title: 'Conquistas e recompensas',
    description: 'Medalhas, troféus, desafios especiais e marcos alcançados.',
  },
  {
    code: '04',
    title: 'Calendário e consistência',
    description: 'Histórico diário, calendário de treinos e sequência de dias.',
  },
  {
    code: '05',
    title: 'Desenvolvimento pessoal',
    description: 'Leitura, estudos, disciplina, hábitos e metas profissionais.',
  },
  {
    code: '06',
    title: 'Sistema completo de evolução',
    description: 'Banco de dados, login, sincronização, notificações e acompanhamento de longo prazo.',
  },
];

export function computeTotalXp(state: EvolutionState): number {
  const missionRepXp = (state.pushups + state.pullups) * XP_PER_REP;
  const missionBonus = state.bonusClaimedForCurrentMission ? MISSION_COMPLETION_BONUS_XP : 0;
  return state.bankedXp + missionRepXp + missionBonus;
}

export function getLevelForXp(xp: number): {
  current: LevelInfo;
  next: LevelInfo | null;
  progressPercent: number;
  xpIntoLevel: number;
  xpNeededForNext: number | null;
} {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.minXp) {
      current = lvl;
    }
  }
  const currentIndex = LEVELS.findIndex((l) => l.level === current.level);
  const next = currentIndex < LEVELS.length - 1 ? LEVELS[currentIndex + 1] : null;

  if (!next) {
    return {
      current,
      next: null,
      progressPercent: 100,
      xpIntoLevel: xp - current.minXp,
      xpNeededForNext: null,
    };
  }

  const span = next.minXp - current.minXp;
  const xpIntoLevel = Math.max(0, xp - current.minXp);
  const progressPercent = Math.min(100, Math.round((xpIntoLevel / span) * 100));

  return {
    current,
    next,
    progressPercent,
    xpIntoLevel,
    xpNeededForNext: Math.max(0, next.minXp - xp),
  };
}

export function loadEvolutionState(): EvolutionState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<EvolutionState>;

    const pushups =
      typeof parsed.pushups === 'number'
        ? Math.max(0, Math.min(EXERCISE_GOAL, Math.floor(parsed.pushups)))
        : 0;
    const pullups =
      typeof parsed.pullups === 'number'
        ? Math.max(0, Math.min(EXERCISE_GOAL, Math.floor(parsed.pullups)))
        : 0;
    const bankedXp =
      typeof parsed.bankedXp === 'number' && Number.isFinite(parsed.bankedXp)
        ? Math.max(0, Math.floor(parsed.bankedXp))
        : 0;
    const completedMissions =
      typeof parsed.completedMissions === 'number' && Number.isFinite(parsed.completedMissions)
        ? Math.max(0, Math.floor(parsed.completedMissions))
        : 0;
    const totalLifetimeReps =
      typeof parsed.totalLifetimeReps === 'number' && Number.isFinite(parsed.totalLifetimeReps)
        ? Math.max(pushups + pullups, Math.floor(parsed.totalLifetimeReps))
        : pushups + pullups;

    return {
      pushups,
      pullups,
      bankedXp,
      bonusClaimedForCurrentMission: Boolean(parsed.bonusClaimedForCurrentMission),
      completedMissions,
      totalLifetimeReps,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      sessionSets: Array.isArray(parsed.sessionSets) ? parsed.sessionSets.slice(-24) : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveEvolutionState(state: EvolutionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function formatNumber(n: number): string {
  return n.toLocaleString('pt-BR');
}
