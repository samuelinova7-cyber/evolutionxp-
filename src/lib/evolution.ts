export const EXERCISE_GOAL = 50;
export const TOTAL_MISSION_GOAL = EXERCISE_GOAL * 2; // 100
export const XP_PER_REP = 1;
export const MISSION_COMPLETION_BONUS_XP = 30;

export const MINDSET_SESSION_MIN_SECONDS = 30 * 60; // 1800s (30 minutos reais)
export const MINDSET_XP_PER_SESSION = 30;
export const MINDSET_DAILY_BONUS_XP = 30;

export const HYDRATION_DEFAULT_BOTTLE_ML = 1500;
export const HYDRATION_DEFAULT_BOTTLE_COUNT = 4;
export const HYDRATION_XP_PER_BOTTLE = 10;
export const HYDRATION_DAILY_BONUS_XP = 20;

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

export type AppTab = 'overview' | 'physical' | 'mindset' | 'hydration' | 'money';
export type ExerciseId = 'pushups' | 'pullups';
export type MeditationSessionId = 'morning' | 'daily' | 'night';
export type Currency = 'BRL' | 'USD' | 'EUR';
export type PaymentStatus = 'pendente' | 'parcial' | 'recebido';

export interface LevelInfo {
  level: number;
  code: string;
  title: string;
  minXp: number;
  maxXp: number | null;
  rangeLabel: string;
}

export const LEVELS: LevelInfo[] = [
  { level: 1, code: '01', title: 'Iniciante', minXp: 0, maxXp: 149, rangeLabel: '0–149 XP' },
  { level: 2, code: '02', title: 'Recruta', minXp: 150, maxXp: 349, rangeLabel: '150–349 XP' },
  { level: 3, code: '03', title: 'Disciplinado', minXp: 350, maxXp: 599, rangeLabel: '350–599 XP' },
  { level: 4, code: '04', title: 'Guerreiro', minXp: 600, maxXp: 999, rangeLabel: '600–999 XP' },
  { level: 5, code: '05', title: 'Elite', minXp: 1000, maxXp: null, rangeLabel: '1.000+ XP' },
];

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
  date: string; // YYYY-MM-DD
  sessions: Record<MeditationSessionId, MeditationSessionRecord>;
  bonusAwarded: boolean;
}

export interface WaterLogEntry {
  id: string;
  ml: number;
  timestamp: number;
}

export interface HydrationDayRecord {
  date: string; // YYYY-MM-DD
  volumeMl: number;
  goalMl: number;
  bottleMl: number;
  bottleCount: number;
  bottlesAwarded: number; // max bottle count rewarded this day
  bonusAwarded: boolean;
  entries: WaterLogEntry[];
}

export interface ApproachLogEntry {
  number: number; // 1..100
  date: string; // YYYY-MM-DD
  timestamp: number;
}

export interface PresentationLogEntry {
  id: string;
  note: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
}

export interface ClosingEntry {
  id: string;
  client: string;
  service: string;
  amount: number;
  currency: Currency;
  date: string; // YYYY-MM-DD
  status: PaymentStatus;
  timestamp: number;
}

export interface MoneyMonthXpFlags {
  approaches: boolean;
  presentations: boolean;
  closings: boolean;
  revenueGoal: boolean;
}

export interface MoneyMonthRecord {
  monthKey: string; // YYYY-MM
  goalBrl: number;
  approaches: number[]; // checked numbers 1..100
  approachLogs: ApproachLogEntry[];
  presentations: PresentationLogEntry[];
  closings: ClosingEntry[];
  xpAwarded: MoneyMonthXpFlags;
}

export interface ExchangeRates {
  USD: number; // 1 USD in BRL
  EUR: number; // 1 EUR in BRL
}

export interface PhysicalDaySummary {
  reps: number;
  completedMission: boolean;
}

export interface EvolutionState {
  // Global preferences
  soundEnabled: boolean;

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

  // Pillar 03 — Hydration
  hydrationBottleMl: number;
  hydrationBottleCount: number;
  hydrationHistory: Record<string, HydrationDayRecord>;

  // Pillar 04 — Money Dashboard
  exchangeRates: ExchangeRates;
  moneyMonths: Record<string, MoneyMonthRecord>;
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

export function createEmptyMoneyMonth(monthKey: string): MoneyMonthRecord {
  return {
    monthKey,
    goalBrl: MONEY_MONTHLY_GOAL_BRL,
    approaches: [],
    approachLogs: [],
    presentations: [],
    closings: [],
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
  pushups: 0,
  pullups: 0,
  bankedXp: 0,
  bonusClaimedForCurrentMission: false,
  completedMissions: 0,
  totalLifetimeReps: 0,
  sessionSets: [],
  physicalHistory: {},
  mindsetHistory: {},
  hydrationBottleMl: HYDRATION_DEFAULT_BOTTLE_ML,
  hydrationBottleCount: HYDRATION_DEFAULT_BOTTLE_COUNT,
  hydrationHistory: {},
  exchangeRates: DEFAULT_EXCHANGE_RATES,
  moneyMonths: {},
};

export interface XpBreakdown {
  physical: number;
  mindset: number;
  hydration: number;
  money: number;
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

export function computeXpBreakdown(state: EvolutionState): XpBreakdown {
  const physical = computePhysicalXp(state);
  const mindset = computeMindsetXp(state);
  const hydration = computeHydrationXp(state);
  const money = computeMoneyXp(state);
  return {
    physical,
    mindset,
    hydration,
    money,
    total: physical + mindset + hydration + money,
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
  // Allow streak to stay alive if today isn't completed yet but yesterday was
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
  const targetSeconds = MINDSET_SESSION_MIN_SECONDS * 3; // 90 min
  const percent = Math.min(100, Math.round((Math.min(totalSeconds, targetSeconds) / targetSeconds) * 100));
  return {
    completedSessions,
    totalSeconds,
    totalMinutes,
    isComplete: completedSessions === 3,
    percent,
  };
}

export function loadEvolutionState(): EvolutionState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<EvolutionState>;
      return normalizeState(parsed);
    }

    // Seamless migration from Phase 01 state
    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const v1 = JSON.parse(rawV1) as Partial<EvolutionState>;
      return normalizeState(v1);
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
    pushups,
    pullups,
    bankedXp,
    bonusClaimedForCurrentMission: Boolean(parsed.bonusClaimedForCurrentMission),
    completedMissions,
    totalLifetimeReps,
    sessionSets: Array.isArray(parsed.sessionSets) ? parsed.sessionSets.slice(-24) : [],
    physicalHistory: parsed.physicalHistory && typeof parsed.physicalHistory === 'object' ? parsed.physicalHistory : {},
    mindsetHistory: parsed.mindsetHistory && typeof parsed.mindsetHistory === 'object' ? parsed.mindsetHistory : {},
    hydrationBottleMl: bottleMl,
    hydrationBottleCount: bottleCount,
    hydrationHistory: parsed.hydrationHistory && typeof parsed.hydrationHistory === 'object' ? parsed.hydrationHistory : {},
    exchangeRates: { USD: usdRate, EUR: eurRate },
    moneyMonths: parsed.moneyMonths && typeof parsed.moneyMonths === 'object' ? parsed.moneyMonths : {},
  };
}

export function saveEvolutionState(state: EvolutionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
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
