export const EXERCISE_GOAL = 50;
export const TOTAL_MISSION_GOAL = EXERCISE_GOAL * 2; // 100
export const XP_PER_REP = 1;
export const MISSION_COMPLETION_BONUS_XP = 30;

export const MINDSET_SESSION_MIN_SECONDS = 30 * 60; // 1800s (30 minutos reais)
export const MINDSET_XP_PER_SESSION = 30;
export const MINDSET_DAILY_BONUS_XP = 30;

export const BOOK_MINDFULNESS_MIN_SECONDS = 30 * 60; // 1800s (30 minutos reais)
export const BOOK_MINDFULNESS_XP = 50; // +50 XP ao concluir meditação de 30 min do livro
export const MINDSET_STUDY_TIMER_MIN_SECONDS = 30 * 60; // 1800s (30 minutos reais)
export const MINDSET_STUDY_TIMER_XP = 50; // +50 XP por sessão de meditação dos 7 princípios

export const HYDRATION_DEFAULT_BOTTLE_ML = 1500;
export const HYDRATION_DEFAULT_BOTTLE_COUNT = 4;
export const HYDRATION_XP_PER_BOTTLE = 10;
export const HYDRATION_DAILY_BONUS_XP = 20;

export const VIDEO_DAILY_GOAL = 3;
export const VIDEO_XP_PER_VIDEO = 30;
export const VIDEO_DAILY_BONUS_XP = 40;

export const SQUAT_BLOCK_GOAL = 50;
export const SQUAT_TOTAL_GOAL = SQUAT_BLOCK_GOAL * 3; // 150
export const SQUAT_XP_PER_BLOCK_BONUS = 15; // ao bater 50/50 de cada bloco
export const SQUAT_DAILY_BONUS_XP = 30; // bônus extra ao bater 150/150
export const SQUAT_REPS_PER_XP = 5; // +1 XP proporcional a cada 5 repetições

export const METAPHYSICS_CYCLE_DAYS = 33;
export const METAPHYSICS_PRIMARY_GOAL = 99;
export const METAPHYSICS_XP_PER_DAY = 25;
export const METAPHYSICS_CYCLE_BONUS_XP = 150;

export const MINDSET_STUDY_STEP_XP = 10; // +10 XP por etapa concluída na prática de 20 min (0/8)
export const MINDSET_STUDY_COMPLETE_BONUS_XP = 40; // +40 XP bônus ao concluir 8/8 etapas
export const MINDSET_STUDY_TOTAL_STEPS = 8;

export const MONEY_MONTHLY_GOAL_BRL = 5000;
export const MONEY_APPROACHES_GOAL = 100;
export const MONEY_PRESENTATIONS_GOAL = 50;
export const MONEY_CLOSINGS_GOAL = 50;
export const MONEY_XP_APPROACHES = 50;
export const MONEY_XP_PRESENTATIONS = 50;
export const MONEY_XP_CLOSINGS = 100;
export const MONEY_XP_REVENUE_GOAL = 150;

export const STORAGE_KEY_V1 = 'evolution_phase01_state_v1';
export const STORAGE_KEY_V2 = 'evolution_system_state_v2';
export const STORAGE_KEY_V3 = 'evolution_system_state_v3';

// Exact Cloudinary MP4 video showcases mapped by pillar
export const PILLAR_VIDEOS = {
  physical:
    'https://res.cloudinary.com/ojr5viii/video/upload/v1798600098/Add_rotating_movement_to_icon_7c2fb3a4.mp4',
  hydration:
    'https://res.cloudinary.com/ojr5viii/video/upload/v1798600098/Add_rotation_and_camera_movement_db45a1c7.mp4',
  mindset:
    'https://res.cloudinary.com/ojr5viii/video/upload/v1798600098/Add_360_rotation_to_icon_2fee39d2.mp4',
  money:
    'https://res.cloudinary.com/ojr5viii/video/upload/v1798600098/Add_rotation_and_camera_zoom_fc332310.mp4',
  videos:
    'https://res.cloudinary.com/ojr5viii/video/upload/v1798600461/Aplicar_movimento_girat%C3%B3rio_ao_%C3%AD__eb266332.mp4',
  metaphysicsAura:
    'https://res.cloudinary.com/ojr5viii/video/upload/v1798734035/Animate_energy_and_chakras_4fa6ffed_1.mp4',
  metaphysicsLab:
    'https://res.cloudinary.com/ojr5viii/video/upload/v1798734043/Adicionar_movimentos_leves_16_9_af61448d.mp4',
  mindSetTop:
    'https://res.cloudinary.com/ojr5viii/video/upload/v1798761629/Adicionar_anima%C3%A7%C3%A3o_aos_elementos__5588ed28.mp4',
  mindSetArt:
    'https://res.cloudinary.com/ojr5viii/video/upload/v1798761603/coloque_movimentos_leves_nessa_arte_2e58d24c_1.mp4',
} as const;

export type AppTab =
  | 'overview'
  | 'physical'
  | 'mindset'
  | 'mindset_study'
  | 'hydration'
  | 'money'
  | 'videos'
  | 'metaphysics';
export type HermeticPracticeStepId =
  | 'mentalismo'
  | 'correspondencia'
  | 'vibracao'
  | 'polaridade'
  | 'ritmo'
  | 'causa_efeito'
  | 'genero'
  | 'integracao';
export type MetaphysicsViewMode = 'hybrid' | 'aura' | 'lab';
export type ExerciseId = 'pushups' | 'pullups';
export type SquatBlockId = 'right' | 'left' | 'both';
export type MeditationSessionId = 'morning' | 'daily' | 'night';
export type VideoSlotId = 'v1' | 'v2' | 'v3';
export type Currency = 'BRL' | 'USD' | 'EUR';
export type PaymentStatus = 'pendente' | 'parcial' | 'recebido';

export type TierId = 'bronze' | 'prata' | 'ouro' | 'esmeralda' | 'safira' | 'diamante';

export interface TierMeta {
  id: TierId;
  name: string;
  subtitle: string;
  accent: string;
  glow: string;
  range: string;
}

export const TIERS: Record<TierId, TierMeta> = {
  bronze: {
    id: 'bronze',
    name: 'Bronze',
    subtitle: 'Despertar',
    accent: '#E09F5A',
    glow: 'rgba(224, 159, 90, 0.36)',
    range: 'Níveis 1–5',
  },
  prata: {
    id: 'prata',
    name: 'Prata',
    subtitle: 'Construtor',
    accent: '#CBD5E1',
    glow: 'rgba(203, 213, 225, 0.34)',
    range: 'Níveis 6–11',
  },
  ouro: {
    id: 'ouro',
    name: 'Ouro',
    subtitle: 'Visionário',
    accent: '#FACC15',
    glow: 'rgba(250, 204, 21, 0.42)',
    range: 'Níveis 12–17',
  },
  esmeralda: {
    id: 'esmeralda',
    name: 'Esmeralda',
    subtitle: 'Mestre',
    accent: '#00FF88',
    glow: 'rgba(0, 255, 136, 0.42)',
    range: 'Níveis 18–23',
  },
  safira: {
    id: 'safira',
    name: 'Safira',
    subtitle: 'Lendário',
    accent: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.42)',
    range: 'Níveis 24–29',
  },
  diamante: {
    id: 'diamante',
    name: 'Diamante',
    subtitle: 'Ápice',
    accent: '#C4B5FD',
    glow: 'rgba(167, 139, 250, 0.46)',
    range: 'Níveis 30–33',
  },
};

export interface LevelInfo {
  level: number;
  code: string;
  title: string;
  tier: TierId;
  tierName: string;
  tierSubtitle: string;
  accent: string;
  glow: string;
  minXp: number;
  maxXp: number | null;
  rangeLabel: string;
}

const RAW_33_LEVELS: { title: string; tier: TierId }[] = [
  // Níveis 1 a 5 (Bronze / Despertar)
  { title: 'Iniciante', tier: 'bronze' },
  { title: 'Focado', tier: 'bronze' },
  { title: 'Consistente', tier: 'bronze' },
  { title: 'Ativo', tier: 'bronze' },
  { title: 'Em Ritmo', tier: 'bronze' },
  // Níveis 6 a 11 (Prata / Construtor)
  { title: 'Disciplinado', tier: 'prata' },
  { title: 'Executor', tier: 'prata' },
  { title: 'Estrategista', tier: 'prata' },
  { title: 'Criador', tier: 'prata' },
  { title: 'Produtivo', tier: 'prata' },
  { title: 'Imparável', tier: 'prata' },
  // Níveis 12 a 17 (Ouro / Visionário)
  { title: 'Referência', tier: 'ouro' },
  { title: 'Influente', tier: 'ouro' },
  { title: 'Especialista', tier: 'ouro' },
  { title: 'Arquiteto', tier: 'ouro' },
  { title: 'Líder', tier: 'ouro' },
  { title: 'Alta Performance', tier: 'ouro' },
  // Níveis 18 a 23 (Esmeralda / Mestre)
  { title: 'Mestre da Rotina', tier: 'esmeralda' },
  { title: 'Elite', tier: 'esmeralda' },
  { title: 'Visionário', tier: 'esmeralda' },
  { title: 'Magneto', tier: 'esmeralda' },
  { title: 'Implacável', tier: 'esmeralda' },
  { title: 'Extraordinário', tier: 'esmeralda' },
  // Níveis 24 a 29 (Safira / Lendário)
  { title: 'Lendário', tier: 'safira' },
  { title: 'Guardião', tier: 'safira' },
  { title: 'Soberano', tier: 'safira' },
  { title: 'Fenômeno', tier: 'safira' },
  { title: 'Ascendente', tier: 'safira' },
  { title: 'Ícone', tier: 'safira' },
  // Níveis 30 a 33 (Diamante / Ápice)
  { title: 'Transcendente', tier: 'diamante' },
  { title: 'Grande Mestre', tier: 'diamante' },
  { title: 'Mito', tier: 'diamante' },
  { title: 'Ápice 33', tier: 'diamante' },
];

// Steeply escalating XP curve: each level grows noticeably harder to unlock.
// Bronze (1-5) = fast start; Diamante / Ápice 33 = true long-term mastery (~100k+ XP).
function buildLevelThresholds(count: number): number[] {
  const thresholds: number[] = [0];
  let cumulative = 0;
  for (let lvl = 2; lvl <= count; lvl++) {
    const step = lvl - 1;
    // L1→L2: 150 XP | L5→L6: 530 XP | L10→L11: 1,270 XP | L20→L21: 3,770 XP | L32→L33: 8,700 XP
    const delta = 80 + step * 65 + Math.pow(step, 2.15) * 3.8;
    cumulative += Math.round(delta / 10) * 10;
    thresholds.push(cumulative);
  }
  return thresholds;
}

const THRESHOLDS = buildLevelThresholds(RAW_33_LEVELS.length);

export const LEVELS: LevelInfo[] = RAW_33_LEVELS.map((entry, idx) => {
  const level = idx + 1;
  const minXp = THRESHOLDS[idx];
  const maxXp = idx < RAW_33_LEVELS.length - 1 ? THRESHOLDS[idx + 1] - 1 : null;
  const tierMeta = TIERS[entry.tier];
  return {
    level,
    code: String(level).padStart(2, '0'),
    title: entry.title,
    tier: entry.tier,
    tierName: tierMeta.name,
    tierSubtitle: tierMeta.subtitle,
    accent: tierMeta.accent,
    glow: tierMeta.glow,
    minXp,
    maxXp,
    rangeLabel:
      maxXp === null
        ? `${minXp.toLocaleString('pt-BR')}+ XP`
        : `${minXp.toLocaleString('pt-BR')}–${maxXp.toLocaleString('pt-BR')} XP`,
  };
});

export const MEDITATION_SESSIONS_META: {
  id: MeditationSessionId;
  code: string;
  englishTitle: string;
  periodLabel: string;
  title: string;
  description: string;
}[] = [
  {
    id: 'morning',
    code: '01',
    englishTitle: 'MORNING MEDITATION',
    periodLabel: 'MANHÃ',
    title: 'Meditação ao acordar',
    description: 'Comece o dia com clareza e presença.',
  },
  {
    id: 'daily',
    code: '02',
    englishTitle: 'DAILY RESET',
    periodLabel: 'SEGUNDA SESSÃO',
    title: 'Meditação diária',
    description: 'Reorganize seus pensamentos e recupere o foco.',
  },
  {
    id: 'night',
    code: '03',
    englishTitle: 'NIGHT MEDITATION',
    periodLabel: 'NOITE',
    title: 'Meditação antes de dormir',
    description: 'Desacelere a mente e finalize o dia em equilíbrio.',
  },
];

export const VIDEO_SLOTS_META: {
  id: VideoSlotId;
  number: number;
  label: string;
  placeholder: string;
}[] = [
  { id: 'v1', number: 1, label: 'Vídeo 1', placeholder: 'Tema ou título rápido (ex.: Hook de abertura)' },
  { id: 'v2', number: 2, label: 'Vídeo 2', placeholder: 'Tema ou título rápido (ex.: Dica prática)' },
  { id: 'v3', number: 3, label: 'Vídeo 3', placeholder: 'Tema ou título rápido (ex.: Bastidores ou prova)' },
];

export const SQUAT_BLOCKS_META: {
  id: SquatBlockId;
  code: string;
  shortLabel: string;
  title: string;
  description: string;
}[] = [
  {
    id: 'right',
    code: '01',
    shortLabel: 'Perna Direita',
    title: '50 Agachamentos — Perna Direita',
    description: 'Foco unilateral, equilíbrio e força da perna direita.',
  },
  {
    id: 'left',
    code: '02',
    shortLabel: 'Perna Esquerda',
    title: '50 Agachamentos — Perna Esquerda',
    description: 'Simetria muscular, estabilidade e potência na esquerda.',
  },
  {
    id: 'both',
    code: '03',
    shortLabel: 'Duas Pernas',
    title: '50 Agachamentos — Duas Pernas',
    description: 'Volume bilateral para fechar as 150 repetições do dia.',
  },
];

export const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const MONTH_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

export interface SetLogEntry {
  id: string;
  exercise: ExerciseId;
  amount: number;
  timestamp: number;
}

export interface MeditationSessionRecord {
  elapsedSeconds: number;
  completed: boolean;
  completedAt?: number;
}

export interface MindsetDayRecord {
  date: string;
  sessions: Record<MeditationSessionId, MeditationSessionRecord>;
  bonusAwarded: boolean;
}

export interface WaterLogEntry {
  id: string;
  ml: number;
  timestamp: number;
}

export interface HydrationDayRecord {
  date: string;
  volumeMl: number;
  goalMl: number;
  bottleMl: number;
  bottleCount: number;
  bottlesAwarded: number;
  bonusAwarded: boolean;
  entries: WaterLogEntry[];
}

export interface VideoSlotRecord {
  title: string;
  completed: boolean;
  completedAt?: number;
}

export interface VideoDayRecord {
  date: string;
  slots: Record<VideoSlotId, VideoSlotRecord>;
  bonusAwarded: boolean;
}

export interface SquatDayRecord {
  date: string;
  counts: Record<SquatBlockId, number>;
  bonusAwarded: boolean;
}

export interface ApproachLogEntry {
  number: number;
  date: string;
  timestamp: number;
}

export interface PresentationLogEntry {
  id: string;
  note: string;
  date: string;
  timestamp: number;
}

export interface ClosingEntry {
  id: string;
  client: string;
  service: string;
  amount: number;
  currency: Currency;
  date: string;
  status: PaymentStatus;
  timestamp: number;
}

export interface MoneyMonthXpFlags {
  approaches: boolean;
  presentations: boolean;
  closings: boolean;
  revenueGoal: boolean;
}

export interface ContactCycleEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  completedCount: number;
  goal: number;
  timestamp: number;
}

export interface MoneyMonthRecord {
  monthKey: string;
  goalBrl: number;
  approaches: number[];
  approachLogs: ApproachLogEntry[];
  presentations: PresentationLogEntry[];
  closings: ClosingEntry[];
  approachCycles?: ContactCycleEntry[];
  contactCycles?: ContactCycleEntry[];
  xpAwarded: MoneyMonthXpFlags;
}

export interface ExchangeRates {
  USD: number;
  EUR: number;
}

export interface PhysicalDaySummary {
  reps: number;
  completedMission: boolean;
}

export interface EvolutionState {
  soundEnabled: boolean;
  lastActiveDate: string; // YYYY-MM-DD for automatic midnight rollover

  // Pillar 01 — Physical
  pushups: number;
  pullups: number;
  bankedXp: number;
  bonusClaimedForCurrentMission: boolean;
  completedMissions: number;
  totalLifetimeReps: number;
  sessionSets: SetLogEntry[];
  physicalHistory: Record<string, PhysicalDaySummary>;

  // Pillar 02 — Mindset
  mindsetHistory: Record<string, MindsetDayRecord>;
  meditationAudioMode?: 'tictac' | 'ambient' | 'alerts';
  meditationVolume?: number;

  // Pillar 03 — Hydration
  hydrationBottleMl: number;
  hydrationBottleCount: number;
  hydrationHistory: Record<string, HydrationDayRecord>;

  // Pillar 04 — Money Dashboard
  exchangeRates: ExchangeRates;
  moneyMonths: Record<string, MoneyMonthRecord>;

  // Pillar 05 — Vídeos Diários
  videosHistory: Record<string, VideoDayRecord>;

  // Pillar 06 — Agachamentos (150/dia)
  squatsHistory: Record<string, SquatDayRecord>;

  // Pillar 06 — Metafísica (Retenção Seminal & Kundalini — NÃO reseta à meia-noite)
  metaphysics: MetaphysicsState;

  // Pillar 07 — Mind Set (O Caibalion — prática dos 7 princípios 0/8)
  mindSetStudy: MindSetStudyState;

  // Livros & Meditação Mindfulness (30 min vinculados à temática de cada livro)
  books: BookRecord[];
  selectedBookId: string | null;
  bookAudioMode?: 'rhythmic' | 'zen' | 'alerts';
  bookAudioVolume?: number;

  // Assistente Robô / IA no cabeçalho + Slot de vídeo reativo na aba Geral
  robotPrefs: RobotPreferences;
  robotHistory: RobotSpeechEntry[];
  iaVideoConfig: IaVideoConfig;
}

export interface BookMindfulnessSessionLog {
  id: string;
  completedAt: number;
  date: string;
  durationSeconds: number;
  insightSnapshot: string;
}

export interface BookRecord {
  id: string;
  title: string;
  author: string;
  theme: string;
  notes: string;
  elapsedSeconds: number;
  completedCount: number;
  sessions: BookMindfulnessSessionLog[];
  createdAt: number;
}

export type RobotFrequency = 'moderate' | 'low' | 'achievements';

export interface RobotSpeechEntry {
  id: string;
  text: string;
  category: 'greeting' | 'celebration' | 'reminder' | 'book' | 'tip';
  timestamp: number;
}

export interface RobotPreferences {
  voiceEnabled: boolean;
  frequency: RobotFrequency;
}

export interface IaVideoConfig {
  videoUrl: string;
  idleMode: 'pause' | 'slow_loop';
}

export function createDefaultRobotPreferences(): RobotPreferences {
  return {
    voiceEnabled: false,
    frequency: 'moderate',
  };
}

export function createDefaultIaVideoConfig(): IaVideoConfig {
  return {
    videoUrl: '',
    idleMode: 'pause',
  };
}

export interface MindSetStudyState {
  completedSteps: HermeticPracticeStepId[];
  completedPractices: number;
  dailyReflection: string;
  timerElapsedSeconds: number;
  timerCompletedCount: number;
}

export function createDefaultMindSetStudyState(): MindSetStudyState {
  return {
    completedSteps: [],
    completedPractices: 0,
    dailyReflection: '',
    timerElapsedSeconds: 0,
    timerCompletedCount: 0,
  };
}

export interface ChakraMeta {
  id: string;
  index: number;
  name: string;
  sanskrit: string;
  hz: number;
  color: string;
  glow: string;
  activationDay: number;
  focus: string;
}

export const CHAKRAS_META: ChakraMeta[] = [
  {
    id: 'root',
    index: 1,
    name: 'Raiz',
    sanskrit: 'Muladhara',
    hz: 396,
    color: '#EF4444',
    glow: 'rgba(239, 68, 68, 0.58)',
    activationDay: 1,
    focus: 'Base, vitalidade e enraizamento',
  },
  {
    id: 'sacral',
    index: 2,
    name: 'Sacral',
    sanskrit: 'Svadhisthana',
    hz: 417,
    color: '#F97316',
    glow: 'rgba(249, 115, 22, 0.58)',
    activationDay: 15,
    focus: 'Transmutação criativa e fluxo',
  },
  {
    id: 'solar',
    index: 3,
    name: 'Plexo Solar',
    sanskrit: 'Manipura',
    hz: 528,
    color: '#FACC15',
    glow: 'rgba(250, 204, 21, 0.62)',
    activationDay: 30,
    focus: 'Vontade, poder pessoal e foco',
  },
  {
    id: 'heart',
    index: 4,
    name: 'Cardíaco',
    sanskrit: 'Anahata',
    hz: 639,
    color: '#10B981',
    glow: 'rgba(16, 185, 129, 0.62)',
    activationDay: 45,
    focus: 'Coerência emocional e harmonia',
  },
  {
    id: 'throat',
    index: 5,
    name: 'Laríngeo',
    sanskrit: 'Vishuddha',
    hz: 741,
    color: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.6)',
    activationDay: 60,
    focus: 'Clareza mental e expressão autêntica',
  },
  {
    id: 'thirdEye',
    index: 6,
    name: 'Terceiro Olho',
    sanskrit: 'Ajna',
    hz: 852,
    color: '#6366F1',
    glow: 'rgba(99, 102, 241, 0.62)',
    activationDay: 75,
    focus: 'Intuição, presença e lucidez',
  },
  {
    id: 'crown',
    index: 7,
    name: 'Coronário',
    sanskrit: 'Sahasrara',
    hz: 963,
    color: '#A855F7',
    glow: 'rgba(168, 85, 247, 0.65)',
    activationDay: 90,
    focus: 'Maestria e expansão plena',
  },
];

export interface MetaphysicsCycleHistoryEntry {
  id: string;
  days: number;
  cycleLabel: string;
  startedAt: string;
  endedAt: string;
  timestamp: number;
}

export interface MetaphysicsState {
  currentDays: number;
  bestStreak: number;
  totalDaysLogged: number;
  startDate: string | null;
  lastLoggedDate: string | null;
  awardedMilestones: number[];
  cycleHistory: MetaphysicsCycleHistoryEntry[];
  viewMode: MetaphysicsViewMode;
}

export function createDefaultMetaphysicsState(): MetaphysicsState {
  return {
    currentDays: 0,
    bestStreak: 0,
    totalDaysLogged: 0,
    startDate: null,
    lastLoggedDate: null,
    awardedMilestones: [],
    cycleHistory: [],
    viewMode: 'hybrid',
  };
}

export function getCycleInfoForDays(days: number): {
  cycleNumber: number;
  title: string;
  subtitle: string;
  rangeStart: number;
  rangeEnd: number;
} {
  if (days <= 33) {
    return {
      cycleNumber: 1,
      title: 'Despertar & Fundação',
      subtitle: 'Foco na base e energia vital',
      rangeStart: 1,
      rangeEnd: 33,
    };
  }
  if (days <= 66) {
    return {
      cycleNumber: 2,
      title: 'Ascensão & Canalização',
      subtitle: 'Clareza mental, magnetismo e expansão',
      rangeStart: 34,
      rangeEnd: 66,
    };
  }
  if (days <= 99) {
    return {
      cycleNumber: 3,
      title: 'Maestria da Kundalini',
      subtitle: 'Meta principal de 99 dias',
      rangeStart: 67,
      rangeEnd: 99,
    };
  }
  const cycleNumber = Math.ceil(days / METAPHYSICS_CYCLE_DAYS);
  const rangeStart = (cycleNumber - 1) * METAPHYSICS_CYCLE_DAYS + 1;
  const rangeEnd = cycleNumber * METAPHYSICS_CYCLE_DAYS;
  return {
    cycleNumber,
    title: 'Transcendência',
    subtitle: `Ciclo infinito ${cycleNumber} (${rangeStart}–${rangeEnd} dias)`,
    rangeStart,
    rangeEnd,
  };
}

export function getMetaphysicsStats(meta: MetaphysicsState | undefined) {
  const safe = meta ?? createDefaultMetaphysicsState();
  const days = Math.max(0, safe.currentDays);
  const cycle = getCycleInfoForDays(days === 0 ? 1 : days);
  const dayInCycle =
    days === 0 ? 0 : days % METAPHYSICS_CYCLE_DAYS === 0 ? METAPHYSICS_CYCLE_DAYS : days % METAPHYSICS_CYCLE_DAYS;
  const cyclePercent = Math.min(100, Math.round((dayInCycle / METAPHYSICS_CYCLE_DAYS) * 100));
  const overall99Percent = Math.min(100, Math.round((days / METAPHYSICS_PRIMARY_GOAL) * 100));
  const nextMilestone =
    days === 0
      ? METAPHYSICS_CYCLE_DAYS
      : Math.ceil((days + 1) / METAPHYSICS_CYCLE_DAYS) * METAPHYSICS_CYCLE_DAYS;

  // Dynamic bioenergetics telemetry scaling from 0 to 99+ days
  const ratio = Math.min(1, days / METAPHYSICS_PRIMARY_GOAL);
  const vibrationalHz = Math.round(396 + ratio * (963 - 396));
  const is528Highlight = vibrationalHz >= 505 && vibrationalHz <= 555;
  const energyPercent = Math.min(100, Math.round(days === 0 ? 12 : 12 + ratio * 88));
  const coherencePercent = Math.min(100, Math.round(days === 0 ? 18 : 18 + ratio * 82));

  let kundaliniStatus: 'Dormente' | 'Despertando' | 'Ascendente' | 'Expansão' | 'Pleno' = 'Dormente';
  if (days >= 99) kundaliniStatus = 'Pleno';
  else if (days >= 66) kundaliniStatus = 'Expansão';
  else if (days >= 33) kundaliniStatus = 'Ascendente';
  else if (days >= 14) kundaliniStatus = 'Despertando';

  const chakras = CHAKRAS_META.map((c, i) => {
    const start = i === 0 ? 0 : c.activationDay - 1;
    const end = i === CHAKRAS_META.length - 1 ? 99 : CHAKRAS_META[i + 1].activationDay - 1;
    const span = Math.max(1, end - start);
    const activation = days === 0 ? (i === 0 ? 0.16 : 0) : Math.max(0, Math.min(1, (days - start) / span));
    const isUnlocked = days >= c.activationDay;
    const isFull = days >= end || (i === CHAKRAS_META.length - 1 && days >= 99);
    return { ...c, activation, isUnlocked, isFull };
  });

  const unlockedChakrasCount = chakras.filter((c) => c.isUnlocked).length;

  return {
    days,
    bestStreak: Math.max(safe.bestStreak, days),
    cycle,
    dayInCycle,
    cyclePercent,
    overall99Percent,
    nextMilestone,
    vibrationalHz,
    is528Highlight,
    energyPercent,
    coherencePercent,
    kundaliniStatus,
    chakras,
    unlockedChakrasCount,
    auraIntensity: Math.min(1, days / METAPHYSICS_PRIMARY_GOAL),
  };
}

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getMonthKeyForYearMonth(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

export function getTimeUntilMidnight(): string {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function createEmptyMindsetDay(date: string): MindsetDayRecord {
  return {
    date,
    sessions: {
      morning: { elapsedSeconds: 0, completed: false },
      daily: { elapsedSeconds: 0, completed: false },
      night: { elapsedSeconds: 0, completed: false },
    },
    bonusAwarded: false,
  };
}

export function createEmptyHydrationDay(
  date: string,
  bottleMl = HYDRATION_DEFAULT_BOTTLE_ML,
  bottleCount = HYDRATION_DEFAULT_BOTTLE_COUNT
): HydrationDayRecord {
  return {
    date,
    volumeMl: 0,
    goalMl: bottleMl * bottleCount,
    bottleMl,
    bottleCount,
    bottlesAwarded: 0,
    bonusAwarded: false,
    entries: [],
  };
}

export function createEmptyVideoDay(date: string): VideoDayRecord {
  return {
    date,
    slots: {
      v1: { title: '', completed: false },
      v2: { title: '', completed: false },
      v3: { title: '', completed: false },
    },
    bonusAwarded: false,
  };
}

export function createEmptySquatDay(date: string): SquatDayRecord {
  return {
    date,
    counts: {
      right: 0,
      left: 0,
      both: 0,
    },
    bonusAwarded: false,
  };
}

export function createEmptyMoneyMonth(monthKey: string): MoneyMonthRecord {
  return {
    monthKey,
    goalBrl: MONEY_MONTHLY_GOAL_BRL,
    approaches: [],
    approachLogs: [],
    presentations: [],
    closings: [],
    approachCycles: [],
    contactCycles: [],
    xpAwarded: {
      approaches: false,
      presentations: false,
      closings: false,
      revenueGoal: false,
    },
  };
}

export const DEFAULT_EXCHANGE_RATES: ExchangeRates = {
  USD: 5.8,
  EUR: 6.2,
};

export const DEFAULT_STATE: EvolutionState = {
  soundEnabled: true,
  lastActiveDate: getTodayKey(),
  pushups: 0,
  pullups: 0,
  bankedXp: 0,
  bonusClaimedForCurrentMission: false,
  completedMissions: 0,
  totalLifetimeReps: 0,
  sessionSets: [],
  physicalHistory: {},
  mindsetHistory: {},
  meditationAudioMode: 'tictac',
  meditationVolume: 0.65,
  hydrationBottleMl: HYDRATION_DEFAULT_BOTTLE_ML,
  hydrationBottleCount: HYDRATION_DEFAULT_BOTTLE_COUNT,
  hydrationHistory: {},
  exchangeRates: DEFAULT_EXCHANGE_RATES,
  moneyMonths: {},
  videosHistory: {},
  squatsHistory: {},
  metaphysics: createDefaultMetaphysicsState(),
  mindSetStudy: createDefaultMindSetStudyState(),
  books: [],
  selectedBookId: null,
  bookAudioMode: 'rhythmic',
  bookAudioVolume: 0.65,
  robotPrefs: createDefaultRobotPreferences(),
  robotHistory: [],
  iaVideoConfig: createDefaultIaVideoConfig(),
};

export interface XpBreakdown {
  physical: number;
  mindset: number;
  booksMindfulness: number;
  mindSetStudy: number;
  hydration: number;
  money: number;
  videos: number;
  squats: number;
  metaphysics: number;
  total: number;
}

export function computePhysicalXp(state: EvolutionState): number {
  const missionRepXp = (state.pushups + state.pullups) * XP_PER_REP;
  const missionBonus = state.bonusClaimedForCurrentMission ? MISSION_COMPLETION_BONUS_XP : 0;
  return state.bankedXp + missionRepXp + missionBonus;
}

export function computeMindsetXp(state: EvolutionState): number {
  let xp = 0;
  for (const day of Object.values(state.mindsetHistory)) {
    const doneCount = (['morning', 'daily', 'night'] as MeditationSessionId[]).filter(
      (id) => day.sessions[id]?.completed
    ).length;
    xp += doneCount * MINDSET_XP_PER_SESSION;
    if (day.bonusAwarded || doneCount === 3) {
      xp += MINDSET_DAILY_BONUS_XP;
    }
  }
  return xp;
}

export function computeHydrationXp(state: EvolutionState): number {
  let xp = 0;
  for (const day of Object.values(state.hydrationHistory)) {
    xp += day.bottlesAwarded * HYDRATION_XP_PER_BOTTLE;
    if (day.bonusAwarded) {
      xp += HYDRATION_DAILY_BONUS_XP;
    }
  }
  return xp;
}

export function computeMoneyXp(state: EvolutionState): number {
  let xp = 0;
  for (const m of Object.values(state.moneyMonths)) {
    if (m.xpAwarded.approaches) xp += MONEY_XP_APPROACHES;
    if (m.xpAwarded.presentations) xp += MONEY_XP_PRESENTATIONS;
    if (m.xpAwarded.closings) xp += MONEY_XP_CLOSINGS;
    if (m.xpAwarded.revenueGoal) xp += MONEY_XP_REVENUE_GOAL;
  }
  return xp;
}

export function computeVideosXp(state: EvolutionState): number {
  let xp = 0;
  for (const day of Object.values(state.videosHistory)) {
    const doneCount = (['v1', 'v2', 'v3'] as VideoSlotId[]).filter(
      (id) => day.slots[id]?.completed
    ).length;
    xp += doneCount * VIDEO_XP_PER_VIDEO;
    if (day.bonusAwarded || doneCount === VIDEO_DAILY_GOAL) {
      xp += VIDEO_DAILY_BONUS_XP;
    }
  }
  return xp;
}

export function computeSquatDayXp(day: SquatDayRecord | undefined): number {
  if (!day) return 0;
  const ids: SquatBlockId[] = ['right', 'left', 'both'];
  let xp = 0;
  let completedBlocks = 0;
  for (const id of ids) {
    const reps = Math.max(0, Math.min(SQUAT_BLOCK_GOAL, day.counts[id] ?? 0));
    xp += Math.floor(reps / SQUAT_REPS_PER_XP);
    if (reps >= SQUAT_BLOCK_GOAL) {
      xp += SQUAT_XP_PER_BLOCK_BONUS;
      completedBlocks += 1;
    }
  }
  if (day.bonusAwarded || completedBlocks === 3) {
    xp += SQUAT_DAILY_BONUS_XP;
  }
  return xp;
}

export function computeSquatsXp(state: EvolutionState): number {
  let xp = 0;
  for (const day of Object.values(state.squatsHistory)) {
    xp += computeSquatDayXp(day);
  }
  return xp;
}

export function computeMetaphysicsXp(state: EvolutionState): number {
  const meta = state.metaphysics ?? createDefaultMetaphysicsState();
  return (
    Math.max(0, meta.totalDaysLogged) * METAPHYSICS_XP_PER_DAY +
    meta.awardedMilestones.length * METAPHYSICS_CYCLE_BONUS_XP
  );
}

export function computeMindSetStudyXp(state: EvolutionState): number {
  const study = state.mindSetStudy ?? createDefaultMindSetStudyState();
  const completedPracticesXp =
    Math.max(0, study.completedPractices) *
    (MINDSET_STUDY_TOTAL_STEPS * MINDSET_STUDY_STEP_XP + MINDSET_STUDY_COMPLETE_BONUS_XP);
  const currentSteps = Math.min(MINDSET_STUDY_TOTAL_STEPS, study.completedSteps.length);
  const currentBonus =
    currentSteps >= MINDSET_STUDY_TOTAL_STEPS ? MINDSET_STUDY_COMPLETE_BONUS_XP : 0;
  const timerXp = Math.max(0, study.timerCompletedCount ?? 0) * MINDSET_STUDY_TIMER_XP;
  return completedPracticesXp + currentSteps * MINDSET_STUDY_STEP_XP + currentBonus + timerXp;
}

export function computeBooksMindfulnessXp(state: EvolutionState): number {
  const list = state.books ?? [];
  let xp = 0;
  for (const b of list) {
    xp += Math.max(0, b.completedCount ?? 0) * BOOK_MINDFULNESS_XP;
  }
  return xp;
}

export function computeXpBreakdown(state: EvolutionState): XpBreakdown {
  const physical = computePhysicalXp(state);
  const mindset = computeMindsetXp(state);
  const booksMindfulness = computeBooksMindfulnessXp(state);
  const mindSetStudy = computeMindSetStudyXp(state);
  const hydration = computeHydrationXp(state);
  const money = computeMoneyXp(state);
  const videos = computeVideosXp(state);
  const squats = computeSquatsXp(state);
  const metaphysics = computeMetaphysicsXp(state);
  return {
    physical,
    mindset,
    booksMindfulness,
    mindSetStudy,
    hydration,
    money,
    videos,
    squats,
    metaphysics,
    total:
      physical +
      mindset +
      booksMindfulness +
      mindSetStudy +
      hydration +
      money +
      videos +
      squats +
      metaphysics,
  };
}

export function computeTotalXp(state: EvolutionState): number {
  return computeXpBreakdown(state).total;
}

export function getLevelForXp(xp: number): {
  current: LevelInfo;
  next: LevelInfo | null;
  progressPercent: number;
  xpIntoLevel: number;
  xpForLevelSpan: number;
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
      xpForLevelSpan: 0,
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
    xpForLevelSpan: span,
    xpNeededForNext: Math.max(0, next.minXp - xp),
  };
}

export function getVideoDayStats(day: VideoDayRecord | undefined) {
  if (!day) {
    return {
      completedCount: 0,
      percent: 0,
      isComplete: false,
    };
  }
  const completedCount = (['v1', 'v2', 'v3'] as VideoSlotId[]).filter(
    (id) => day.slots[id]?.completed
  ).length;
  return {
    completedCount,
    percent: Math.round((completedCount / VIDEO_DAILY_GOAL) * 100),
    isComplete: completedCount >= VIDEO_DAILY_GOAL,
  };
}

export function getSquatDayStats(day: SquatDayRecord | undefined) {
  if (!day) {
    return {
      right: 0,
      left: 0,
      both: 0,
      totalReps: 0,
      completedBlocks: 0,
      percent: 0,
      isComplete: false,
      earnedXp: 0,
    };
  }
  const right = Math.max(0, Math.min(SQUAT_BLOCK_GOAL, day.counts.right ?? 0));
  const left = Math.max(0, Math.min(SQUAT_BLOCK_GOAL, day.counts.left ?? 0));
  const both = Math.max(0, Math.min(SQUAT_BLOCK_GOAL, day.counts.both ?? 0));
  const totalReps = right + left + both;
  const completedBlocks =
    Number(right >= SQUAT_BLOCK_GOAL) +
    Number(left >= SQUAT_BLOCK_GOAL) +
    Number(both >= SQUAT_BLOCK_GOAL);
  return {
    right,
    left,
    both,
    totalReps,
    completedBlocks,
    percent: Math.min(100, Math.round((totalReps / SQUAT_TOTAL_GOAL) * 100)),
    isComplete: totalReps >= SQUAT_TOTAL_GOAL,
    earnedXp: computeSquatDayXp(day),
  };
}

export function convertToBrl(
  amount: number,
  currency: Currency,
  rates: ExchangeRates
): number {
  if (currency === 'BRL') return amount;
  if (currency === 'USD') return amount * rates.USD;
  return amount * rates.EUR;
}

export function getMonthFinancials(month: MoneyMonthRecord, rates: ExchangeRates) {
  let brl = 0;
  let usd = 0;
  let eur = 0;
  let consolidatedBrl = 0;
  let receivedBrl = 0;
  let pendingBrl = 0;
  let partialBrl = 0;

  for (const c of month.closings) {
    if (c.currency === 'BRL') brl += c.amount;
    if (c.currency === 'USD') usd += c.amount;
    if (c.currency === 'EUR') eur += c.amount;

    const valueBrl = convertToBrl(c.amount, c.currency, rates);
    consolidatedBrl += valueBrl;
    if (c.status === 'recebido') receivedBrl += valueBrl;
    if (c.status === 'parcial') partialBrl += valueBrl;
    if (c.status === 'pendente') pendingBrl += valueBrl;
  }

  const closingCount = month.closings.length;
  const avgTicketBrl = closingCount > 0 ? consolidatedBrl / closingCount : 0;
  const goalPercent =
    month.goalBrl > 0 ? Math.min(100, Math.round((consolidatedBrl / month.goalBrl) * 100)) : 0;
  const rawGoalPercent =
    month.goalBrl > 0 ? Math.round((consolidatedBrl / month.goalBrl) * 100) : 0;

  const approachCount = month.approaches.length;
  const presentationCount = month.presentations.length;
  const todayKey = getTodayKey();
  const approachesToday = month.approachLogs.filter((l) => l.date === todayKey).length;
  const presentationsToday = month.presentations.filter((p) => p.date === todayKey).length;
  const closingsToday = month.closings.filter((c) => c.date === todayKey).length;

  const approachToPresentationRate =
    approachCount > 0 ? Math.round((presentationCount / approachCount) * 100) : 0;
  const presentationToClosingRate =
    presentationCount > 0 ? Math.round((closingCount / presentationCount) * 100) : 0;

  return {
    brl,
    usd,
    eur,
    consolidatedBrl,
    receivedBrl,
    partialBrl,
    pendingBrl,
    closingCount,
    avgTicketBrl,
    goalPercent,
    rawGoalPercent,
    approachCount,
    presentationCount,
    approachesToday,
    presentationsToday,
    closingsToday,
    approachToPresentationRate,
    presentationToClosingRate,
  };
}

export function getLastNDaysKeys(n: number, endDate: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(d.getDate() - i);
    keys.push(getTodayKey(d));
  }
  return keys;
}

export function computeConsecutiveStreak(isDayComplete: (dateKey: string) => boolean): number {
  const today = new Date();
  let streak = 0;
  const todayKey = getTodayKey(today);
  const startOffset = isDayComplete(todayKey) ? 0 : 1;

  for (let i = startOffset; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (isDayComplete(getTodayKey(d))) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function getMindsetDayStats(day: MindsetDayRecord | undefined) {
  if (!day) {
    return {
      completedSessions: 0,
      totalSeconds: 0,
      totalMinutes: 0,
      isComplete: false,
      percent: 0,
    };
  }
  const ids: MeditationSessionId[] = ['morning', 'daily', 'night'];
  const completedSessions = ids.filter((id) => day.sessions[id]?.completed).length;
  const totalSeconds = ids.reduce(
    (sum, id) => sum + Math.max(0, day.sessions[id]?.elapsedSeconds ?? 0),
    0
  );
  const totalMinutes = Math.floor(totalSeconds / 60);
  const targetSeconds = MINDSET_SESSION_MIN_SECONDS * 3;
  const percent = Math.min(
    100,
    Math.round((Math.min(totalSeconds, targetSeconds) / targetSeconds) * 100)
  );
  return {
    completedSessions,
    totalSeconds,
    totalMinutes,
    isComplete: completedSessions === 3,
    percent,
  };
}

/**
 * Automatic midnight rollover: banks completed Physical XP and resets daily
 * checklists while keeping total XP, Level (1-33), history, and streaks intact.
 */
export function applyDailyRollover(state: EvolutionState, todayKey = getTodayKey()): {
  state: EvolutionState;
  didRollover: boolean;
} {
  if (state.lastActiveDate === todayKey) {
    return { state, didRollover: false };
  }

  const sessionPhysicalXp =
    state.pushups +
    state.pullups +
    (state.bonusClaimedForCurrentMission ? MISSION_COMPLETION_BONUS_XP : 0);

  return {
    didRollover: true,
    state: {
      ...state,
      lastActiveDate: todayKey,
      pushups: 0,
      pullups: 0,
      bankedXp: state.bankedXp + sessionPhysicalXp,
      bonusClaimedForCurrentMission: false,
      sessionSets: [],
    },
  };
}

export function loadEvolutionState(): EvolutionState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const rawV3 = window.localStorage.getItem(STORAGE_KEY_V3);
    if (rawV3) {
      const normalized = normalizeState(JSON.parse(rawV3) as Partial<EvolutionState>);
      return applyDailyRollover(normalized).state;
    }

    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const normalized = normalizeState(JSON.parse(rawV2) as Partial<EvolutionState>);
      return applyDailyRollover(normalized).state;
    }

    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const normalized = normalizeState(JSON.parse(rawV1) as Partial<EvolutionState>);
      return applyDailyRollover(normalized).state;
    }

    return DEFAULT_STATE;
  } catch {
    return DEFAULT_STATE;
  }
}

function normalizeState(parsed: Partial<EvolutionState>): EvolutionState {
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

  const bottleMl =
    typeof parsed.hydrationBottleMl === 'number' && parsed.hydrationBottleMl >= 250
      ? Math.round(parsed.hydrationBottleMl)
      : HYDRATION_DEFAULT_BOTTLE_ML;
  const bottleCount =
    typeof parsed.hydrationBottleCount === 'number' && parsed.hydrationBottleCount >= 1
      ? Math.min(10, Math.round(parsed.hydrationBottleCount))
      : HYDRATION_DEFAULT_BOTTLE_COUNT;

  const usdRate =
    typeof parsed.exchangeRates?.USD === 'number' && parsed.exchangeRates.USD > 0
      ? parsed.exchangeRates.USD
      : DEFAULT_EXCHANGE_RATES.USD;
  const eurRate =
    typeof parsed.exchangeRates?.EUR === 'number' && parsed.exchangeRates.EUR > 0
      ? parsed.exchangeRates.EUR
      : DEFAULT_EXCHANGE_RATES.EUR;

  return {
    soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    lastActiveDate:
      typeof parsed.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastActiveDate)
        ? parsed.lastActiveDate
        : getTodayKey(),
    pushups,
    pullups,
    bankedXp,
    bonusClaimedForCurrentMission: Boolean(parsed.bonusClaimedForCurrentMission),
    completedMissions,
    totalLifetimeReps,
    sessionSets: Array.isArray(parsed.sessionSets) ? parsed.sessionSets.slice(-24) : [],
    physicalHistory:
      parsed.physicalHistory && typeof parsed.physicalHistory === 'object'
        ? parsed.physicalHistory
        : {},
    mindsetHistory:
      parsed.mindsetHistory && typeof parsed.mindsetHistory === 'object'
        ? parsed.mindsetHistory
        : {},
    meditationAudioMode:
      parsed.meditationAudioMode === 'tictac' ||
      parsed.meditationAudioMode === 'ambient' ||
      parsed.meditationAudioMode === 'alerts'
        ? parsed.meditationAudioMode
        : 'tictac',
    meditationVolume:
      typeof parsed.meditationVolume === 'number' && Number.isFinite(parsed.meditationVolume)
        ? Math.max(0, Math.min(1, parsed.meditationVolume))
        : 0.65,
    hydrationBottleMl: bottleMl,
    hydrationBottleCount: bottleCount,
    hydrationHistory:
      parsed.hydrationHistory && typeof parsed.hydrationHistory === 'object'
        ? parsed.hydrationHistory
        : {},
    exchangeRates: { USD: usdRate, EUR: eurRate },
    moneyMonths:
      parsed.moneyMonths && typeof parsed.moneyMonths === 'object' ? parsed.moneyMonths : {},
    videosHistory:
      parsed.videosHistory && typeof parsed.videosHistory === 'object'
        ? parsed.videosHistory
        : {},
    squatsHistory:
      parsed.squatsHistory && typeof parsed.squatsHistory === 'object'
        ? parsed.squatsHistory
        : {},
    metaphysics: (() => {
      const raw = parsed.metaphysics;
      if (!raw || typeof raw !== 'object') return createDefaultMetaphysicsState();
      const currentDays =
        typeof raw.currentDays === 'number' && Number.isFinite(raw.currentDays)
          ? Math.max(0, Math.floor(raw.currentDays))
          : 0;
      const bestStreak =
        typeof raw.bestStreak === 'number' && Number.isFinite(raw.bestStreak)
          ? Math.max(currentDays, Math.floor(raw.bestStreak))
          : currentDays;
      const totalDaysLogged =
        typeof raw.totalDaysLogged === 'number' && Number.isFinite(raw.totalDaysLogged)
          ? Math.max(currentDays, Math.floor(raw.totalDaysLogged))
          : currentDays;
      return {
        currentDays,
        bestStreak,
        totalDaysLogged,
        startDate: typeof raw.startDate === 'string' ? raw.startDate : null,
        lastLoggedDate: typeof raw.lastLoggedDate === 'string' ? raw.lastLoggedDate : null,
        awardedMilestones: Array.isArray(raw.awardedMilestones)
          ? raw.awardedMilestones.filter((n): n is number => typeof n === 'number' && n > 0)
          : [],
        cycleHistory: Array.isArray(raw.cycleHistory) ? raw.cycleHistory : [],
        viewMode:
          raw.viewMode === 'hybrid' || raw.viewMode === 'aura' || raw.viewMode === 'lab'
            ? raw.viewMode
            : 'hybrid',
      };
    })(),
    mindSetStudy: (() => {
      const raw = parsed.mindSetStudy;
      if (!raw || typeof raw !== 'object') return createDefaultMindSetStudyState();
      const validIds: HermeticPracticeStepId[] = [
        'mentalismo',
        'correspondencia',
        'vibracao',
        'polaridade',
        'ritmo',
        'causa_efeito',
        'genero',
        'integracao',
      ];
      const completedSteps = Array.isArray(raw.completedSteps)
        ? Array.from(
            new Set(
              raw.completedSteps.filter((id): id is HermeticPracticeStepId =>
                validIds.includes(id as HermeticPracticeStepId)
              )
            )
          )
        : [];
      const completedPractices =
        typeof raw.completedPractices === 'number' && Number.isFinite(raw.completedPractices)
          ? Math.max(0, Math.floor(raw.completedPractices))
          : 0;
      return {
        completedSteps,
        completedPractices,
        dailyReflection: typeof raw.dailyReflection === 'string' ? raw.dailyReflection : '',
        timerElapsedSeconds:
          typeof raw.timerElapsedSeconds === 'number' && Number.isFinite(raw.timerElapsedSeconds)
            ? Math.max(0, Math.floor(raw.timerElapsedSeconds))
            : 0,
        timerCompletedCount:
          typeof raw.timerCompletedCount === 'number' && Number.isFinite(raw.timerCompletedCount)
            ? Math.max(0, Math.floor(raw.timerCompletedCount))
            : 0,
      };
    })(),
    books: Array.isArray(parsed.books)
      ? parsed.books
          .filter((b): b is BookRecord => Boolean(b && typeof b === 'object' && typeof b.id === 'string' && typeof b.title === 'string'))
          .map((b) => ({
            id: b.id,
            title: b.title,
            author: typeof b.author === 'string' ? b.author : '',
            theme: typeof b.theme === 'string' ? b.theme : '',
            notes: typeof b.notes === 'string' ? b.notes : '',
            elapsedSeconds:
              typeof b.elapsedSeconds === 'number' && Number.isFinite(b.elapsedSeconds)
                ? Math.max(0, Math.floor(b.elapsedSeconds))
                : 0,
            completedCount:
              typeof b.completedCount === 'number' && Number.isFinite(b.completedCount)
                ? Math.max(0, Math.floor(b.completedCount))
                : 0,
            sessions: Array.isArray(b.sessions) ? b.sessions : [],
            createdAt: typeof b.createdAt === 'number' ? b.createdAt : Date.now(),
          }))
      : [],
    selectedBookId: typeof parsed.selectedBookId === 'string' ? parsed.selectedBookId : null,
    bookAudioMode:
      parsed.bookAudioMode === 'rhythmic' ||
      parsed.bookAudioMode === 'zen' ||
      parsed.bookAudioMode === 'alerts'
        ? parsed.bookAudioMode
        : 'rhythmic',
    bookAudioVolume:
      typeof parsed.bookAudioVolume === 'number' && Number.isFinite(parsed.bookAudioVolume)
        ? Math.max(0, Math.min(1, parsed.bookAudioVolume))
        : 0.65,
    robotPrefs: {
      voiceEnabled: Boolean(parsed.robotPrefs?.voiceEnabled),
      frequency:
        parsed.robotPrefs?.frequency === 'moderate' ||
        parsed.robotPrefs?.frequency === 'low' ||
        parsed.robotPrefs?.frequency === 'achievements'
          ? parsed.robotPrefs.frequency
          : 'moderate',
    },
    robotHistory: Array.isArray(parsed.robotHistory) ? parsed.robotHistory.slice(-20) : [],
    iaVideoConfig: {
      videoUrl:
        typeof parsed.iaVideoConfig?.videoUrl === 'string' &&
        !parsed.iaVideoConfig.videoUrl.startsWith('blob:')
          ? parsed.iaVideoConfig.videoUrl
          : '',
      idleMode:
        parsed.iaVideoConfig?.idleMode === 'slow_loop' ? 'slow_loop' : 'pause',
    },
  };
}

export function saveEvolutionState(state: EvolutionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function formatNumber(n: number): string {
  return n.toLocaleString('pt-BR');
}

export function formatCurrency(amount: number, currency: Currency): string {
  if (currency === 'BRL') {
    return amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  if (currency === 'USD') {
    return `US$ ${amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `€ ${amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatCurrencyShort(amount: number, currency: Currency): string {
  const digits = Number.isInteger(amount) ? 0 : 2;
  if (currency === 'BRL') {
    return `R$ ${amount.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: 2 })}`;
  }
  if (currency === 'USD') {
    return `US$ ${amount.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: 2 })}`;
  }
  return `€ ${amount.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: 2 })}`;
}

export function formatTimerMMSS(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatLiters(ml: number): string {
  const liters = ml / 1000;
  return `${liters.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} L`;
}
