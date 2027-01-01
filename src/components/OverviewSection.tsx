import { ArrowRight, Award, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import {
  type AppTab,
  createEmptyHydrationDay,
  createEmptyMindsetDay,
  createEmptyMoneyMonth,
  createEmptySquatDay,
  createEmptyVideoDay,
  type EvolutionState,
  formatCurrencyShort,
  formatLiters,
  formatNumber,
  getLastNDaysKeys,
  getLevelForXp,
  getMetaphysicsStats,
  getMindsetDayStats,
  getMonthFinancials,
  getMonthKey,
  getSquatDayStats,
  getTodayKey,
  getVideoDayStats,
  LEVELS,
  METAPHYSICS_PRIMARY_GOAL,
  MINDSET_STUDY_TOTAL_STEPS,
  MONEY_MONTHLY_GOAL_BRL,
  PILLAR_VIDEOS,
  SQUAT_TOTAL_GOAL,
  type TierId,
  TIERS,
  TOTAL_MISSION_GOAL,
  VIDEO_DAILY_GOAL,
  type XpBreakdown,
} from '../lib/evolution';
import { IaReactiveVideoSlot } from './IaReactiveVideoSlot';
import { PillarVideoBadge } from './PillarVideoBadge';

interface OverviewSectionProps {
  state: EvolutionState;
  xp: XpBreakdown;
  onNavigate: (tab: AppTab) => void;
  iaLocalVideoUrl: string | null;
  isRobotSpeaking: boolean;
  onSaveIaVideoUrl: (url: string) => void;
  onSelectIaLocalVideo: (file: File) => void;
  onToggleIaVideoIdleMode: () => void;
  onTestRobotSpeech: () => void;
}

const TIER_ORDER: TierId[] = ['bronze', 'prata', 'ouro', 'esmeralda', 'safira', 'diamante'];

export function OverviewSection({
  state,
  xp,
  onNavigate,
  iaLocalVideoUrl,
  isRobotSpeaking,
  onSaveIaVideoUrl,
  onSelectIaLocalVideo,
  onToggleIaVideoIdleMode,
  onTestRobotSpeech,
}: OverviewSectionProps) {
  const todayKey = getTodayKey();
  const monthKey = getMonthKey();
  const levelProgress = getLevelForXp(xp.total);

  const [expandedTier, setExpandedTier] = useState<TierId | null>(levelProgress.current.tier);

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

  const videosToday = state.videosHistory[todayKey] ?? createEmptyVideoDay(todayKey);
  const videosStats = getVideoDayStats(videosToday);

  const squatsToday = state.squatsHistory[todayKey] ?? createEmptySquatDay(todayKey);
  const squatsStats = getSquatDayStats(squatsToday);

  const combinedPhysicalGoal = TOTAL_MISSION_GOAL + SQUAT_TOTAL_GOAL;
  const combinedPhysicalDone = physicalReps + squatsStats.totalReps;
  const combinedPhysicalPct = Math.min(
    100,
    Math.round((combinedPhysicalDone / combinedPhysicalGoal) * 100)
  );

  const last14Keys = getLastNDaysKeys(14);

  const metaStats = getMetaphysicsStats(state.metaphysics);

  const pillars: {
    id: AppTab;
    code: string;
    name: string;
    summary: string;
    percent: number;
    metric: string;
    xpValue: number;
    videoSrc: string;
  }[] = [
    {
      id: 'physical',
      code: '01',
      name: 'PHYSICAL',
      summary: 'Flexões, Barras e Agachamentos',
      percent: combinedPhysicalPct,
      metric: `${physicalReps}/${TOTAL_MISSION_GOAL} reps · ${squatsStats.totalReps}/${SQUAT_TOTAL_GOAL} agach.`,
      xpValue: xp.physical + xp.squats,
      videoSrc: PILLAR_VIDEOS.physical,
    },
    {
      id: 'mindset',
      code: '02',
      name: 'MINDFULLNESS',
      summary: 'Meditação diária & livros (30 min)',
      percent: mindsetStats.percent,
      metric: `${mindsetStats.completedSessions} / 3 sessões · ${state.books?.length ?? 0} livros`,
      xpValue: xp.mindset + xp.booksMindfulness,
      videoSrc: PILLAR_VIDEOS.mindset,
    },
    {
      id: 'hydration',
      code: '03',
      name: 'HYDRATION',
      summary: `Ingestão de água · ${hydrationToday.bottleCount} garrafas`,
      percent: hydrationPct,
      metric: `${formatLiters(hydrationToday.volumeMl)} / ${formatLiters(hydrationGoal)}`,
      xpValue: xp.hydration,
      videoSrc: PILLAR_VIDEOS.hydration,
    },
    {
      id: 'money',
      code: '04',
      name: 'MONEY DASHBOARD',
      summary: `Vendas e meta · ${formatCurrencyShort(MONEY_MONTHLY_GOAL_BRL, 'BRL')}/mês`,
      percent: moneyStats.goalPercent,
      metric: `${formatCurrencyShort(moneyStats.consolidatedBrl, 'BRL')} · ${moneyStats.closingCount} vendas`,
      xpValue: xp.money,
      videoSrc: PILLAR_VIDEOS.money,
    },
    {
      id: 'videos',
      code: '05',
      name: 'VÍDEOS DIÁRIOS',
      summary: `Criação de conteúdo · Meta ${VIDEO_DAILY_GOAL} vídeos/dia`,
      percent: videosStats.percent,
      metric: `${videosStats.completedCount} / ${VIDEO_DAILY_GOAL} vídeos hoje`,
      xpValue: xp.videos,
      videoSrc: PILLAR_VIDEOS.videos,
    },
    {
      id: 'metaphysics',
      code: '06',
      name: 'METAFÍSICA',
      summary: 'Retenção Seminal & Ativação da Kundalini',
      percent: metaStats.overall99Percent,
      metric: `Dia ${metaStats.days} / ${METAPHYSICS_PRIMARY_GOAL} · ${metaStats.vibrationalHz} Hz`,
      xpValue: xp.metaphysics,
      videoSrc: PILLAR_VIDEOS.metaphysicsAura,
    },
    {
      id: 'mindset_study',
      code: '07',
      name: 'MIND SET',
      summary: 'O Caibalion · 7 princípios herméticos',
      percent: Math.round(
        ((state.mindSetStudy?.completedSteps.length ?? 0) / MINDSET_STUDY_TOTAL_STEPS) * 100
      ),
      metric: `${state.mindSetStudy?.completedSteps.length ?? 0} / ${MINDSET_STUDY_TOTAL_STEPS} etapas da prática`,
      xpValue: xp.mindSetStudy,
      videoSrc: PILLAR_VIDEOS.mindSetTop,
    },
  ];

  const safeTotal = Math.max(1, xp.total);
  const breakdownItems = [
    { label: 'Physical', value: xp.physical + xp.squats, color: '#00FF88' },
    { label: 'Mindfullness', value: xp.mindset + xp.booksMindfulness, color: '#34D399' },
    { label: 'Hydration', value: xp.hydration, color: '#10B981' },
    { label: 'Money', value: xp.money, color: '#059669' },
    { label: 'Vídeos', value: xp.videos, color: '#FACC15' },
    { label: 'Metafísica', value: xp.metaphysics, color: '#A855F7' },
    { label: 'Mind Set', value: xp.mindSetStudy, color: '#38BDF8' },
  ];

  return (
    <div className="space-y-12">
      {/* Unified Profile & Global Level Hero */}
      <section className="pt-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A3B3A9]">
          <span className="font-semibold text-[#34D399]">Sistema integrado</span>
          <span aria-hidden="true">·</span>
          <span>Disciplina é evolução.</span>
        </div>

        <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[1.06] tracking-tight text-[#F4F7F4] [text-wrap:balance]">
          Evolução física, mental, energética e financeira.
        </h1>
        <p className="mt-3 max-w-2xl text-base sm:text-[17px] leading-relaxed text-[#A3B3A9]">
          Sete pilares integrados, um único saldo de experiência e progressão até o Nível 33.
        </p>

        {/* Global Golden Luminous XP Card — Liquid Glass */}
        <div className="glass-panel-strong mt-7 rounded-2xl p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#A3B3A9]">Perfil geral</span>
                <span aria-hidden="true" className="text-[#34D399]/35">
                  ·
                </span>
                <span
                  className="font-semibold"
                  style={{ color: levelProgress.current.accent }}
                >
                  Patamar {levelProgress.current.tierName} · {levelProgress.current.tierSubtitle}
                </span>
              </div>
              <p className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold text-[#F4F7F4]">
                Nível {levelProgress.current.level}{' '}
                <span className="font-mono-num text-xl sm:text-2xl font-bold text-[#A3B3A9]">
                  / 33
                </span>{' '}
                <span className="font-sans font-normal text-[#34D399]/35">·</span>{' '}
                <span
                  style={{
                    color: levelProgress.current.accent,
                    textShadow: `0 0 22px ${levelProgress.current.glow}`,
                  }}
                >
                  {levelProgress.current.title}
                </span>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#A3B3A9]">Saldo total de XP</p>
              <p
                className="mt-1 font-mono-num text-3xl font-extrabold text-[#FEF08A]"
                style={{ textShadow: '0 0 18px rgba(250, 204, 21, 0.4)' }}
              >
                {formatNumber(xp.total)}{' '}
                <span className="text-sm font-medium text-[#FACC15]/85">XP</span>
              </p>
            </div>
          </div>

          {/* Golden / Yellow Luminous XP Bar */}
          <div className="evo-progress-track mt-5 h-3.5 w-full overflow-hidden rounded-full">
            <div
              className="evo-xp-bar-fill h-full origin-left rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                width: `${Math.max(xp.total > 0 ? 3 : 0, levelProgress.progressPercent)}%`,
              }}
            />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A3B3A9]">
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
                  Ápice 33 · 100%
                </span>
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
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}: <strong className="text-[#F4F7F4]">{item.value} XP</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Reactive IA Video Slot synchronized with the header robot */}
      <IaReactiveVideoSlot
        config={state.iaVideoConfig ?? { videoUrl: '', idleMode: 'pause' }}
        localObjectUrl={iaLocalVideoUrl}
        isSpeaking={isRobotSpeaking}
        soundEnabled={state.soundEnabled}
        onSaveUrl={onSaveIaVideoUrl}
        onSelectLocalFile={onSelectIaLocalVideo}
        onToggleIdleMode={onToggleIaVideoIdleMode}
        onTestSpeech={onTestRobotSpeech}
      />

      {/* Seven Core Pillars (Interactive Blocks with Video Badges) */}
      <section aria-labelledby="pillars-heading" className="space-y-5">
        <h2 id="pillars-heading" className="font-display text-2xl font-bold text-[#F4F7F4]">
          Os sete pilares
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {pillars.map((pillar) => (
            <button
              key={pillar.id}
              type="button"
              onClick={() => onNavigate(pillar.id)}
              className="glass-interactive group text-left flex flex-col justify-between rounded-2xl p-5 sm:p-6 focus-visible:outline-2 focus-visible:outline-[#00FF88]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono-num font-bold text-[#34D399]">
                        {pillar.code} · {pillar.xpValue} XP
                      </span>
                      <span
                        className={`font-mono-num font-bold ${
                          pillar.percent >= 100 ? 'text-[#FACC15]' : 'text-[#00FF88]'
                        }`}
                      >
                        {pillar.percent}%
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-bold text-[#F4F7F4] group-hover:text-[#00FF88] transition-colors">
                      {pillar.name}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#A3B3A9]">{pillar.summary}</p>
                  </div>

                  <PillarVideoBadge
                    src={pillar.videoSrc}
                    label={pillar.name}
                    className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 shadow-[0_0_20px_rgba(0,255,136,0.22)]"
                  />
                </div>

                <div className="evo-progress-track mt-5 h-2 w-full overflow-hidden rounded-full">
                  <div
                    className={`h-full w-full origin-left rounded-full transition-transform duration-300 ${
                      pillar.percent > 0 ? 'evo-neon-bar-glow' : ''
                    }`}
                    style={{
                      background:
                        pillar.percent >= 100
                          ? 'linear-gradient(90deg, #F59E0B 0%, #FACC15 55%, #FEF08A 100%)'
                          : 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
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

      {/* Integrated 14-day Consistency Calendar (0/4 daily goals) */}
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
              Últimos 14 dias combinando Physical (flexões, barras e agachamentos), Mindfullness, Hydration e Vídeos.
            </p>
          </div>
          <span className="text-xs font-mono-num text-[#A3B3A9]">
            {hydrationBottlesDone}/{hydrationToday.bottleCount} garrafas · {videosStats.completedCount}/{VIDEO_DAILY_GOAL} vídeos · {squatsStats.totalReps}/{SQUAT_TOTAL_GOAL} agach.
          </span>
        </div>

        <div className="glass-info rounded-2xl p-5 overflow-x-auto">
          <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 min-w-[300px]">
            {last14Keys.map((key) => {
              const phys = state.physicalHistory[key];
              const mind = getMindsetDayStats(state.mindsetHistory[key]);
              const hyd = state.hydrationHistory[key];
              const vid = getVideoDayStats(state.videosHistory[key]);
              const sq = getSquatDayStats(state.squatsHistory[key]);
              const physDone = Boolean(phys?.completedMission) && sq.isComplete;
              const mindDone = mind.isComplete;
              const hydDone = Boolean(hyd && hyd.goalMl > 0 && hyd.volumeMl >= hyd.goalMl);
              const vidDone = vid.isComplete;
              const score =
                Number(physDone) + Number(mindDone) + Number(hydDone) + Number(vidDone);
              const anyActivity =
                Boolean(phys && phys.reps > 0) ||
                mind.totalSeconds > 0 ||
                Boolean(hyd && hyd.volumeMl > 0) ||
                vid.completedCount > 0 ||
                sq.totalReps > 0;
              const isToday = key === todayKey;

              return (
                <div
                  key={key}
                  title={`${key}: ${score}/4 metas diárias completas`}
                  className={`rounded-xl border p-2.5 flex flex-col items-center gap-1.5 text-center transition-colors ${
                    score === 4
                      ? 'border-[#FACC15]/80 bg-[#FACC15]/20 shadow-[0_0_16px_rgba(250,204,21,0.3)]'
                      : score > 0
                        ? 'border-[#00FF88]/55 bg-[#00FF88]/16'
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
                  <span
                    className={`font-mono-num text-[10px] ${
                      score === 4 ? 'text-[#FEF08A] font-bold' : 'text-[#A3B3A9]'
                    }`}
                  >
                    {score}/4
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 33-Level Progression grouped by 6 Patamares */}
      <section aria-labelledby="levels-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="levels-heading" className="font-display text-2xl font-bold text-[#F4F7F4]">
              Sistema de níveis (1 a 33)
            </h2>
            <p className="mt-1 text-sm text-[#A3B3A9]">
              Seis patamares evolutivos alimentados por todos os sete pilares.
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold text-[#FACC15]">
            Nível {levelProgress.current.level} de 33
          </span>
        </div>

        <div className="space-y-3.5">
          {TIER_ORDER.map((tierId) => {
            const tier = TIERS[tierId];
            const tierLevels = LEVELS.filter((l) => l.tier === tierId);
            const tierMinXp = tierLevels[0].minXp;
            const unlockedCount = tierLevels.filter((l) => xp.total >= l.minXp).length;
            const isCurrentTier = levelProgress.current.tier === tierId;
            const isExpanded = expandedTier === tierId;

            return (
              <div
                key={tierId}
                className={`overflow-hidden rounded-2xl transition-all ${
                  isCurrentTier ? 'glass-panel-strong' : 'glass-panel'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedTier(isExpanded ? null : tierId)}
                  aria-expanded={isExpanded}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{
                        backgroundColor: tier.accent,
                        boxShadow: `0 0 12px ${tier.glow}`,
                      }}
                    />
                    <div className="min-w-0">
                      <p className="font-display text-base sm:text-lg font-bold text-[#F4F7F4]">
                        {tier.name}{' '}
                        <span className="font-sans text-sm font-medium text-[#A3B3A9]">
                          · {tier.subtitle}
                        </span>
                      </p>
                      <p className="font-mono-num text-xs text-[#A3B3A9]">
                        {tier.range} · a partir de {formatNumber(tierMinXp)} XP
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className="font-mono-num text-xs font-bold"
                      style={{ color: isCurrentTier ? tier.accent : '#A3B3A9' }}
                    >
                      {unlockedCount}/{tierLevels.length}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-[#A3B3A9]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#A3B3A9]" aria-hidden="true" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-[#34D399]/16 divide-y divide-[#34D399]/12">
                    {tierLevels.map((lvl) => {
                      const isCurrent = levelProgress.current.level === lvl.level;
                      const isUnlocked = xp.total >= lvl.minXp;
                      return (
                        <div
                          key={lvl.level}
                          className={`flex flex-wrap items-center justify-between gap-4 px-5 sm:px-6 py-3.5 transition-colors ${
                            isCurrent ? 'bg-[#FACC15]/8' : ''
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <span
                              className={`font-mono-num text-sm font-bold w-8 ${
                                isCurrent
                                  ? 'text-[#FACC15]'
                                  : isUnlocked
                                    ? ''
                                    : 'text-[#A3B3A9]/60'
                              }`}
                              style={isUnlocked && !isCurrent ? { color: tier.accent } : undefined}
                            >
                              {lvl.code}
                            </span>
                            <div>
                              <p
                                className={`text-sm sm:text-base font-semibold ${
                                  isCurrent
                                    ? 'text-[#FEF08A]'
                                    : isUnlocked
                                      ? 'text-[#F4F7F4]/92'
                                      : 'text-[#A3B3A9]'
                                }`}
                              >
                                {lvl.title}
                              </p>
                              <p className="font-mono-num text-xs text-[#A3B3A9]">
                                {lvl.rangeLabel}
                              </p>
                            </div>
                          </div>

                          <div className="text-xs font-semibold">
                            {isCurrent ? (
                              <span className="inline-flex items-center gap-1.5 text-[#FACC15]">
                                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                                Nível atual
                              </span>
                            ) : isUnlocked ? (
                              <span
                                className="inline-flex items-center gap-1.5"
                                style={{ color: tier.accent }}
                              >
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
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
