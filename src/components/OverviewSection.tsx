import { ArrowRight, Award, Check } from 'lucide-react';
import {
  type AppTab,
  createEmptyHydrationDay,
  createEmptyMindsetDay,
  createEmptyMoneyMonth,
  type EvolutionState,
  formatCurrencyShort,
  formatLiters,
  formatNumber,
  getLastNDaysKeys,
  getLevelForXp,
  getMindsetDayStats,
  getMonthFinancials,
  getMonthKey,
  getTodayKey,
  LEVELS,
  MONEY_MONTHLY_GOAL_BRL,
  TOTAL_MISSION_GOAL,
  type XpBreakdown,
} from '../lib/evolution';

interface OverviewSectionProps {
  state: EvolutionState;
  xp: XpBreakdown;
  onNavigate: (tab: AppTab) => void;
}

export function OverviewSection({ state, xp, onNavigate }: OverviewSectionProps) {
  const todayKey = getTodayKey();
  const monthKey = getMonthKey();
  const levelProgress = getLevelForXp(xp.total);

  const physicalReps = state.pushups + state.pullups;
  const physicalPct = Math.min(100, Math.round((physicalReps / TOTAL_MISSION_GOAL) * 100));

  const mindsetToday = state.mindsetHistory[todayKey] ?? createEmptyMindsetDay(todayKey);
  const mindsetStats = getMindsetDayStats(mindsetToday);

  const hydrationToday =
    state.hydrationHistory[todayKey] ??
    createEmptyHydrationDay(todayKey, state.hydrationBottleMl, state.hydrationBottleCount);
  const hydrationGoal = hydrationToday.bottleMl * hydrationToday.bottleCount;
  const hydrationPct =
    hydrationGoal > 0
      ? Math.min(100, Math.round((hydrationToday.volumeMl / hydrationGoal) * 100))
      : 0;
  const hydrationBottlesDone = Math.min(
    hydrationToday.bottleCount,
    Math.floor(hydrationToday.volumeMl / hydrationToday.bottleMl)
  );

  const currentMoneyMonth = state.moneyMonths[monthKey] ?? createEmptyMoneyMonth(monthKey);
  const moneyStats = getMonthFinancials(currentMoneyMonth, state.exchangeRates);

  const last14Keys = getLastNDaysKeys(14);

  const pillars: {
    id: AppTab;
    code: string;
    name: string;
    summary: string;
    percent: number;
    metric: string;
    xpValue: number;
  }[] = [
    {
      id: 'physical',
      code: '01',
      name: 'PHYSICAL',
      summary: 'Treinamento físico · Flexões e Barras',
      percent: physicalPct,
      metric: `${physicalReps} / ${TOTAL_MISSION_GOAL} reps`,
      xpValue: xp.physical,
    },
    {
      id: 'mindset',
      code: '02',
      name: 'MINDSET',
      summary: 'Meditação diária · 3 sessões × 30 min',
      percent: mindsetStats.percent,
      metric: `${mindsetStats.completedSessions} / 3 sessões`,
      xpValue: xp.mindset,
    },
    {
      id: 'hydration',
      code: '03',
      name: 'HYDRATION',
      summary: `Ingestão de água · ${hydrationToday.bottleCount} garrafas`,
      percent: hydrationPct,
      metric: `${formatLiters(hydrationToday.volumeMl)} / ${formatLiters(hydrationGoal)}`,
      xpValue: xp.hydration,
    },
    {
      id: 'money',
      code: '04',
      name: 'MONEY DASHBOARD',
      summary: `Vendas e meta · ${formatCurrencyShort(MONEY_MONTHLY_GOAL_BRL, 'BRL')}/mês`,
      percent: moneyStats.goalPercent,
      metric: `${formatCurrencyShort(moneyStats.consolidatedBrl, 'BRL')} · ${moneyStats.closingCount} vendas`,
      xpValue: xp.money,
    },
  ];

  const safeTotal = Math.max(1, xp.total);
  const breakdownItems = [
    { label: 'Physical', value: xp.physical, color: '#00FF88' },
    { label: 'Mindset', value: xp.mindset, color: '#34D399' },
    { label: 'Hydration', value: xp.hydration, color: '#10B981' },
    { label: 'Money', value: xp.money, color: '#059669' },
  ];

  return (
    <div className="space-y-12">
      {/* Unified Profile & Global Level Hero (Informational Block) */}
      <section className="pt-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A3B3A9]">
          <span className="font-semibold text-[#34D399]">Sistema integrado</span>
          <span aria-hidden="true">·</span>
          <span>Disciplina é evolução.</span>
        </div>

        <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[1.06] tracking-tight text-[#F4F7F4] [text-wrap:balance]">
          Evolução física, mental e financeira.
        </h1>
        <p className="mt-3 max-w-2xl text-base sm:text-[17px] leading-relaxed text-[#A3B3A9]">
          Quatro pilares integrados, um único saldo de experiência e um único nível geral.
        </p>

        {/* Global XP Card — Liquid Glass */}
        <div className="glass-panel-strong mt-7 rounded-2xl p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[#A3B3A9]">Perfil geral</p>
              <p className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#F4F7F4]">
                Nível {levelProgress.current.code}{' '}
                <span className="font-sans font-normal text-[#34D399]/35">·</span>{' '}
                <span
                  className="text-[#00FF88]"
                  style={{ textShadow: '0 0 22px rgba(0, 255, 136, 0.35)' }}
                >
                  {levelProgress.current.title}
                </span>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#A3B3A9]">Saldo total de XP</p>
              <p className="mt-1 font-mono-num text-3xl font-extrabold text-[#F4F7F4]">
                {formatNumber(xp.total)}{' '}
                <span className="text-sm font-medium text-[#A3B3A9]">XP</span>
              </p>
            </div>
          </div>

          <div className="evo-progress-track mt-5 h-3 w-full overflow-hidden rounded-full">
            <div
              className="h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] evo-neon-bar-glow"
              style={{
                background: 'linear-gradient(90deg, #10B981 0%, #34D399 48%, #00FF88 100%)',
                transform: `scaleX(${levelProgress.progressPercent / 100})`,
              }}
            />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A3B3A9]">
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
                <span className="font-mono-num text-[#00FF88] font-semibold">Elite</span>
              </>
            )}
          </div>

          {/* XP distribution by pillar */}
          <div className="mt-6 border-t border-[#34D399]/18 pt-5">
            <div className="evo-progress-track flex h-2 w-full overflow-hidden rounded-full gap-0.5">
              {xp.total > 0 &&
                breakdownItems.map((item) =>
                  item.value > 0 ? (
                    <div
                      key={item.label}
                      style={{
                        width: `${(item.value / safeTotal) * 100}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  ) : null
                )}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono-num text-[#A3B3A9]">
              {breakdownItems.map((item) => (
                <span key={item.label}>
                  {item.label}: <strong className="text-[#F4F7F4]">{item.value} XP</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Four Core Pillars (Interactive Blocks) */}
      <section aria-labelledby="pillars-heading" className="space-y-5">
        <h2 id="pillars-heading" className="font-display text-2xl font-bold text-[#F4F7F4]">
          Os quatro pilares
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {pillars.map((pillar) => (
            <button
              key={pillar.id}
              type="button"
              onClick={() => onNavigate(pillar.id)}
              className="glass-interactive group text-left flex flex-col justify-between rounded-2xl p-5 sm:p-6 focus-visible:outline-2 focus-visible:outline-[#00FF88]"
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-mono-num font-bold text-[#34D399]">
                    {pillar.code} · {pillar.xpValue} XP
                  </span>
                  <span className="font-mono-num font-bold text-[#00FF88]">{pillar.percent}%</span>
                </div>

                <h3 className="mt-2 font-display text-2xl font-bold text-[#F4F7F4] group-hover:text-[#00FF88] transition-colors">
                  {pillar.name}
                </h3>
                <p className="mt-1 text-sm text-[#A3B3A9]">{pillar.summary}</p>

                <div className="evo-progress-track mt-5 h-2 w-full overflow-hidden rounded-full">
                  <div
                    className={`h-full w-full origin-left rounded-full transition-transform duration-300 ${
                      pillar.percent > 0 ? 'evo-neon-bar-glow' : ''
                    }`}
                    style={{
                      background: 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                      transform: `scaleX(${pillar.percent / 100})`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 text-xs">
                <span className="font-mono-num text-[#F4F7F4]/92">{pillar.metric}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#34D399] group-hover:text-[#00FF88] transition-colors">
                  Abrir
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Integrated 14-day Consistency Calendar (Informational Block) */}
      <section aria-labelledby="consistency-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="consistency-heading"
              className="font-display text-2xl font-bold text-[#F4F7F4]"
            >
              Calendário de consistência
            </h2>
            <p className="mt-1 text-sm text-[#A3B3A9]">
              Últimos 14 dias combinando Physical, Mindset e Hydration.
            </p>
          </div>
          <span className="text-xs font-mono-num text-[#A3B3A9]">
            {hydrationBottlesDone}/{hydrationToday.bottleCount} garrafas hoje
          </span>
        </div>

        <div className="glass-info rounded-2xl p-5 overflow-x-auto">
          <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 min-w-[300px]">
            {last14Keys.map((key) => {
              const phys = state.physicalHistory[key];
              const mind = getMindsetDayStats(state.mindsetHistory[key]);
              const hyd = state.hydrationHistory[key];
              const physDone = Boolean(phys?.completedMission);
              const mindDone = mind.isComplete;
              const hydDone = Boolean(hyd && hyd.goalMl > 0 && hyd.volumeMl >= hyd.goalMl);
              const score = Number(physDone) + Number(mindDone) + Number(hydDone);
              const anyActivity =
                Boolean(phys && phys.reps > 0) ||
                mind.totalSeconds > 0 ||
                Boolean(hyd && hyd.volumeMl > 0);
              const isToday = key === todayKey;

              return (
                <div
                  key={key}
                  title={`${key}: ${score}/3 metas diárias completas`}
                  className={`rounded-xl border p-2.5 flex flex-col items-center gap-1.5 text-center transition-colors ${
                    score === 3
                      ? 'border-[#00FF88]/70 bg-[#00FF88]/20 evo-neon-glow'
                      : score > 0
                        ? 'border-[#10B981]/55 bg-[#10B981]/18'
                        : anyActivity
                          ? 'border-[#34D399]/30 bg-[#10B981]/10'
                          : isToday
                            ? 'border-[#34D399]/55 bg-[#101c16]/70'
                            : 'border-[#34D399]/14 bg-[#050a08]/60'
                  }`}
                >
                  <span className="font-mono-num text-[11px] font-bold text-[#F4F7F4]">
                    {key.slice(-2)}
                  </span>
                  <span className="font-mono-num text-[10px] text-[#A3B3A9]">{score}/3</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Levels Table (Informational Block) */}
      <section aria-labelledby="levels-heading" className="space-y-4">
        <h2 id="levels-heading" className="font-display text-2xl font-bold text-[#F4F7F4]">
          Sistema de níveis
        </h2>

        <div className="glass-panel overflow-hidden rounded-2xl divide-y divide-[#34D399]/16">
          {LEVELS.map((lvl) => {
            const isCurrent = levelProgress.current.level === lvl.level;
            const isUnlocked = xp.total >= lvl.minXp;
            return (
              <div
                key={lvl.level}
                className={`flex flex-wrap items-center justify-between gap-4 px-5 sm:px-6 py-4 transition-colors ${
                  isCurrent ? 'bg-[#00FF88]/8' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`font-mono-num text-sm font-bold w-8 ${
                      isCurrent
                        ? 'text-[#00FF88]'
                        : isUnlocked
                          ? 'text-[#34D399]'
                          : 'text-[#A3B3A9]/60'
                    }`}
                  >
                    {lvl.code}
                  </span>
                  <div>
                    <p
                      className={`text-sm sm:text-base font-semibold ${
                        isCurrent
                          ? 'text-[#F4F7F4]'
                          : isUnlocked
                            ? 'text-[#F4F7F4]/92'
                            : 'text-[#A3B3A9]'
                      }`}
                    >
                      {lvl.title}
                    </p>
                    <p className="font-mono-num text-xs text-[#A3B3A9]">{lvl.rangeLabel}</p>
                  </div>
                </div>

                <div className="text-xs font-semibold">
                  {isCurrent ? (
                    <span className="inline-flex items-center gap-1.5 text-[#00FF88]">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      Nível atual
                    </span>
                  ) : isUnlocked ? (
                    <span className="inline-flex items-center gap-1.5 text-[#34D399]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Alcançado
                    </span>
                  ) : (
                    <span className="font-mono-num text-[#A3B3A9]">
                      Faltam {formatNumber(lvl.minXp - xp.total)} XP
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
