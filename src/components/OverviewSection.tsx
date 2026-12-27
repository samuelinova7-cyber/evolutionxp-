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

  // Pillar live summaries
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

  // Global XP breakdown percentages
  const safeTotal = Math.max(1, xp.total);
  const breakdownItems = [
    { label: 'Physical', value: xp.physical, color: '#39FF14' },
    { label: 'Mindset', value: xp.mindset, color: '#22C55E' },
    { label: 'Hydration', value: xp.hydration, color: '#12B76A' },
    { label: 'Money', value: xp.money, color: '#0F766E' },
  ];

  return (
    <div className="space-y-12">
      {/* Unified Profile & Global Level Hero */}
      <section className="pt-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#9AA69D]">
          <span className="font-semibold text-[#12B76A]">Sistema integrado</span>
          <span aria-hidden="true">·</span>
          <span>Disciplina é evolução.</span>
        </div>

        <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[1.06] tracking-tight text-[#F4F7F4] [text-wrap:balance]">
          Evolução física, mental e financeira.
        </h1>
        <p className="mt-3 max-w-2xl text-base sm:text-[17px] leading-relaxed text-[#9AA69D]">
          Quatro pilares integrados, um único saldo de experiência e um único nível geral.
        </p>

        {/* Global XP Card */}
        <div className="mt-7 rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[#9AA69D]">Perfil geral</p>
              <p className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#F4F7F4]">
                Nível {levelProgress.current.code}{' '}
                <span className="font-sans font-normal text-[#26332A]">·</span>{' '}
                <span className="text-[#39FF14]">{levelProgress.current.title}</span>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#9AA69D]">Saldo total de XP</p>
              <p className="mt-1 font-mono-num text-3xl font-extrabold text-[#F4F7F4]">
                {formatNumber(xp.total)} <span className="text-sm font-medium text-[#9AA69D]">XP</span>
              </p>
            </div>
          </div>

          <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-[#151D17] ring-1 ring-[#26332A]/70">
            <div
              className="h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] evo-neon-bar-glow"
              style={{
                background: 'linear-gradient(90deg, #12B76A 0%, #39FF14 100%)',
                transform: `scaleX(${levelProgress.progressPercent / 100})`,
              }}
            />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9AA69D]">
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
                <span className="font-mono-num text-[#39FF14] font-semibold">Elite</span>
              </>
            )}
          </div>

          {/* XP distribution by pillar */}
          <div className="mt-6 border-t border-[#26332A]/70 pt-5">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#151D17] gap-0.5">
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
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono-num text-[#9AA69D]">
              {breakdownItems.map((item) => (
                <span key={item.label}>
                  {item.label}: <strong className="text-[#F4F7F4]">{item.value} XP</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Four Core Pillars */}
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
              className="group text-left flex flex-col justify-between rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-6 transition-all duration-200 hover:border-[#39FF14]/55 focus-visible:outline-2 focus-visible:outline-[#39FF14]"
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-mono-num font-bold text-[#12B76A]">
                    {pillar.code} · {pillar.xpValue} XP
                  </span>
                  <span className="font-mono-num font-bold text-[#39FF14]">{pillar.percent}%</span>
                </div>

                <h3 className="mt-2 font-display text-2xl font-bold text-[#F4F7F4] group-hover:text-[#39FF14] transition-colors">
                  {pillar.name}
                </h3>
                <p className="mt-1 text-sm text-[#9AA69D]">{pillar.summary}</p>

                <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#151D17]">
                  <div
                    className="h-full w-full origin-left rounded-full transition-transform duration-300"
                    style={{
                      background: 'linear-gradient(90deg, #12B76A 0%, #39FF14 100%)',
                      transform: `scaleX(${pillar.percent / 100})`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 text-xs">
                <span className="font-mono-num text-[#F4F7F4]/90">{pillar.metric}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#9AA69D] group-hover:text-[#39FF14] transition-colors">
                  Abrir
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Integrated 14-day Consistency Calendar */}
      <section aria-labelledby="consistency-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="consistency-heading"
              className="font-display text-2xl font-bold text-[#F4F7F4]"
            >
              Calendário de consistência
            </h2>
            <p className="mt-1 text-sm text-[#9AA69D]">
              Últimos 14 dias combinando Physical, Mindset e Hydration.
            </p>
          </div>
          <span className="text-xs font-mono-num text-[#9AA69D]">
            {hydrationBottlesDone}/{hydrationToday.bottleCount} garrafas hoje
          </span>
        </div>

        <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5 overflow-x-auto">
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
                Boolean(phys && phys.reps > 0) || mind.totalSeconds > 0 || Boolean(hyd && hyd.volumeMl > 0);
              const isToday = key === todayKey;

              return (
                <div
                  key={key}
                  title={`${key}: ${score}/3 metas diárias completas`}
                  className={`rounded-xl border p-2.5 flex flex-col items-center gap-1.5 text-center ${
                    score === 3
                      ? 'border-[#39FF14]/65 bg-[#39FF14]/20'
                      : score > 0
                        ? 'border-[#12B76A]/55 bg-[#12B76A]/15'
                        : anyActivity
                          ? 'border-[#26332A] bg-[#151D17]'
                          : isToday
                            ? 'border-[#9AA69D]/50 bg-[#151D17]'
                            : 'border-[#26332A]/60 bg-[#050706]'
                  }`}
                >
                  <span className="font-mono-num text-[11px] font-bold text-[#F4F7F4]">
                    {key.slice(-2)}
                  </span>
                  <span className="font-mono-num text-[10px] text-[#9AA69D]">{score}/3</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Levels Table */}
      <section aria-labelledby="levels-heading" className="space-y-4">
        <h2 id="levels-heading" className="font-display text-2xl font-bold text-[#F4F7F4]">
          Sistema de níveis
        </h2>

        <div className="overflow-hidden rounded-2xl border border-[#26332A] bg-[#101612] divide-y divide-[#26332A]/80">
          {LEVELS.map((lvl) => {
            const isCurrent = levelProgress.current.level === lvl.level;
            const isUnlocked = xp.total >= lvl.minXp;
            return (
              <div
                key={lvl.level}
                className={`flex flex-wrap items-center justify-between gap-4 px-5 sm:px-6 py-4 ${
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
