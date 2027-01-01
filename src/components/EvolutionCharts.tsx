import { BarChart3, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { playChartSelectSound, playClickSound, unlockAudio } from '../lib/audio';
import { formatNumber } from '../lib/evolution';

export interface XpSliceItem {
  label: string;
  value: number;
  color: string;
}

export interface EvolutionDayPoint {
  dateKey: string;
  label: string;
  score: number; // 0..4 completed daily goals
  physicalReps: number;
  mindsetMinutes: number;
  videosDone: number;
}

interface LevelProgressPieProps {
  percent: number;
  level: number;
  xpIntoLevel: number;
  xpForSpan: number;
  accent: string;
  size?: number;
}

/**
 * Gráfico de pizza/anel luminoso dourado para progresso do nível atual (1 a 33).
 */
export function LevelProgressPie({
  percent,
  level,
  xpIntoLevel,
  xpForSpan,
  accent,
  size = 156,
}: LevelProgressPieProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const stroke = 13;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Progresso do nível ${level}: ${clamped}%`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 drop-shadow-[0_0_20px_rgba(250,204,21,0.34)]"
      >
        <defs>
          <linearGradient id="evo-level-pie-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="52%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#FEF08A" />
          </linearGradient>
        </defs>
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="rgba(5, 11, 8, 0.72)"
          stroke="rgba(52, 211, 153, 0.16)"
          strokeWidth={stroke}
        />
        {/* Active pie arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#evo-level-pie-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: accent }}>
          Nível {level}
        </span>
        <span
          className="font-mono-num text-3xl font-extrabold text-[#FEF08A] leading-tight"
          style={{ textShadow: '0 0 14px rgba(250, 204, 21, 0.5)' }}
        >
          {clamped}%
        </span>
        <span className="font-mono-num text-[10px] text-[#A3B3A9] mt-0.5">
          {xpForSpan > 0 ? `${formatNumber(xpIntoLevel)}/${formatNumber(xpForSpan)}` : 'Ápice 33'}
        </span>
      </div>
    </div>
  );
}

interface PillarMiniPieProps {
  percent: number;
  size?: number;
}

/**
 * Mini gráfico de pizza/anel para cada um dos 7 cards de pilares.
 */
export function PillarMiniPie({ percent, size = 54 }: PillarMiniPieProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const stroke = 5.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;
  const isComplete = clamped >= 100;

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="rgba(5, 11, 8, 0.72)"
          stroke="rgba(52, 211, 153, 0.16)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isComplete ? '#FACC15' : '#00FF88'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            filter: isComplete
              ? 'drop-shadow(0 0 6px rgba(250,204,21,0.65))'
              : clamped > 0
                ? 'drop-shadow(0 0 6px rgba(0,255,136,0.55))'
                : 'none',
          }}
        />
      </svg>
      <span
        className={`pointer-events-none absolute font-mono-num text-[11px] font-extrabold ${
          isComplete ? 'text-[#FEF08A]' : 'text-[#F4F7F4]'
        }`}
      >
        {clamped}%
      </span>
    </div>
  );
}

interface XpDonutChartProps {
  items: XpSliceItem[];
  totalXp: number;
  soundEnabled: boolean;
}

/**
 * Gráfico de pizza (donut) interativo de distribuição de XP entre os 7 pilares.
 */
export function XpDonutChart({ items, totalXp, soundEnabled }: XpDonutChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const safeTotal = Math.max(1, totalXp);
  const size = 216;
  const stroke = 28;
  const radius = (size - stroke) / 2 - 4;
  const circumference = 2 * Math.PI * radius;

  const positiveItems = items.filter((item) => item.value > 0);
  let cumulativeFraction = 0;

  const activeItem =
    activeIndex !== null && positiveItems[activeIndex] ? positiveItems[activeIndex] : null;

  const handleSelectSlice = (idx: number | null) => {
    if (idx === activeIndex) return;
    setActiveIndex(idx);
    if (idx !== null) {
      unlockAudio();
      playChartSelectSound(soundEnabled, idx);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
      {/* Interactive SVG Donut/Pie */}
      <div className="md:col-span-5 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90 overflow-visible"
            onMouseLeave={() => setActiveIndex(null)}
          >
            {/* Base track */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="rgba(5, 11, 8, 0.55)"
              stroke="rgba(52, 211, 153, 0.14)"
              strokeWidth={stroke}
              strokeDasharray={totalXp === 0 ? '6 6' : undefined}
            />

            {totalXp > 0 &&
              positiveItems.map((item, idx) => {
                const fraction = item.value / safeTotal;
                const arcLen = Math.max(2, fraction * circumference - 2.5);
                const offset = -cumulativeFraction * circumference;
                cumulativeFraction += fraction;
                const isSelected = activeIndex === idx;
                const isDimmed = activeIndex !== null && !isSelected;

                return (
                  <circle
                    key={item.label}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={isSelected ? stroke + 7 : stroke}
                    strokeDasharray={`${arcLen} ${circumference}`}
                    strokeDashoffset={offset}
                    onMouseEnter={() => handleSelectSlice(idx)}
                    onClick={() => handleSelectSlice(isSelected ? null : idx)}
                    className="cursor-pointer transition-all duration-200"
                    style={{
                      opacity: isDimmed ? 0.42 : 1,
                      filter: isSelected ? `drop-shadow(0 0 12px ${item.color})` : 'none',
                    }}
                  />
                );
              })}
          </svg>

          {/* Center readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            {activeItem ? (
              <>
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] truncate max-w-[120px]"
                  style={{ color: activeItem.color }}
                >
                  {activeItem.label}
                </span>
                <span className="font-mono-num text-2xl font-extrabold text-[#F4F7F4] mt-0.5">
                  {formatNumber(activeItem.value)}
                </span>
                <span className="font-mono-num text-xs font-semibold text-[#FEF08A]">
                  {Math.round((activeItem.value / safeTotal) * 100)}% do total
                </span>
              </>
            ) : (
              <>
                <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#A3B3A9]">
                  Total XP
                </span>
                <span
                  className="font-mono-num text-3xl font-extrabold text-[#FEF08A] mt-0.5"
                  style={{ textShadow: '0 0 16px rgba(250,204,21,0.38)' }}
                >
                  {formatNumber(totalXp)}
                </span>
                <span className="text-[10px] text-[#A3B3A9] mt-0.5">
                  {totalXp > 0 ? 'Toque em uma fatia' : 'Sem XP ainda'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Legend List */}
      <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {items.map((item) => {
          const posIdx = positiveItems.findIndex((p) => p.label === item.label);
          const pct = totalXp > 0 ? Math.round((item.value / safeTotal) * 100) : 0;
          const isSelected = posIdx >= 0 && activeIndex === posIdx;

          return (
            <button
              key={item.label}
              type="button"
              onMouseEnter={() => {
                if (posIdx >= 0) handleSelectSlice(posIdx);
              }}
              onMouseLeave={() => {
                if (posIdx >= 0) setActiveIndex(null);
              }}
              onClick={() => {
                if (posIdx >= 0) handleSelectSlice(isSelected ? null : posIdx);
              }}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                isSelected
                  ? 'border-[#00FF88]/70 bg-[#0d1f16]/90 scale-[1.015]'
                  : 'border-[#34D399]/18 bg-[#07100c]/70 hover:border-[#34D399]/42'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{
                    backgroundColor: item.color,
                    boxShadow: isSelected ? `0 0 10px ${item.color}` : 'none',
                  }}
                />
                <span className="text-xs sm:text-sm font-semibold text-[#F4F7F4] truncate">
                  {item.label}
                </span>
              </div>
              <div className="text-right shrink-0 font-mono-num">
                <p className="text-xs font-bold text-[#F4F7F4]">{formatNumber(item.value)} XP</p>
                <p className="text-[10px] font-semibold" style={{ color: item.value > 0 ? item.color : '#A3B3A9' }}>
                  {pct}%
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface EvolutionTrendChartProps {
  days: EvolutionDayPoint[];
  xpItems: XpSliceItem[];
  totalXp: number;
  soundEnabled: boolean;
}

type ChartMode = 'trend' | 'bars' | 'pillars';

/**
 * Painel de gráficos interativos para medir evolução temporal (14 dias) e ranking de XP por pilar.
 */
export function EvolutionTrendChart({
  days,
  xpItems,
  totalXp,
  soundEnabled,
}: EvolutionTrendChartProps) {
  const [mode, setMode] = useState<ChartMode>('trend');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const safeMaxReps = Math.max(100, ...days.map((d) => d.physicalReps));
  const sortedPillars = [...xpItems].sort((a, b) => b.value - a.value);
  const maxPillarXp = Math.max(100, ...sortedPillars.map((p) => p.value));

  // SVG coordinates for area/line chart (14 days score 0..4)
  const w = 640;
  const h = 190;
  const padX = 28;
  const padY = 20;
  const usableW = w - padX * 2;
  const usableH = h - padY * 2;

  const points = days.map((d, idx) => {
    const x = padX + (days.length > 1 ? (idx / (days.length - 1)) * usableW : usableW / 2);
    const y = padY + usableH - (d.score / 4) * usableH;
    return { x, y, day: d };
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(h - padY).toFixed(1)} L ${points[0].x.toFixed(1)} ${(h - padY).toFixed(1)} Z`
      : '';

  const hoveredDay = hoveredIdx !== null ? days[hoveredIdx] : null;

  const switchMode = (next: ChartMode) => {
    unlockAudio();
    playClickSound(soundEnabled);
    setHoveredIdx(null);
    setMode(next);
  };

  return (
    <div className="glass-panel-strong rounded-3xl p-5 sm:p-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#34D399]">
            Painel Analítico
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#F4F7F4]">
            Gráficos de evolução
          </h2>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#34D399]/22 bg-[#060c09]/80 p-1.5">
          <button
            type="button"
            onClick={() => switchMode('trend')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-all whitespace-nowrap ${
              mode === 'trend'
                ? 'btn-glow-primary'
                : 'text-[#A3B3A9] hover:text-[#F4F7F4] hover:bg-white/[0.04]'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Metas 14d</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode('bars')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-all whitespace-nowrap ${
              mode === 'bars'
                ? 'btn-glow-primary'
                : 'text-[#A3B3A9] hover:text-[#F4F7F4] hover:bg-white/[0.04]'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volume Físico</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode('pillars')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-all whitespace-nowrap ${
              mode === 'pillars'
                ? 'btn-glow-primary'
                : 'text-[#A3B3A9] hover:text-[#F4F7F4] hover:bg-white/[0.04]'
            }`}
          >
            <PieChartIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ranking XP</span>
          </button>
        </div>
      </div>

      {mode === 'trend' && (
        <div className="space-y-4">
          <div className="overflow-x-auto pb-1">
            <svg
              viewBox={`0 0 ${w} ${h + 26}`}
              className="w-full min-w-[440px] h-auto"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <defs>
                <linearGradient id="evo-area-emerald" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(0, 255, 136, 0.36)" />
                  <stop offset="100%" stopColor="rgba(0, 255, 136, 0.01)" />
                </linearGradient>
                <linearGradient id="evo-line-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="60%" stopColor="#00FF88" />
                  <stop offset="100%" stopColor="#FACC15" />
                </linearGradient>
              </defs>

              {/* Horizontal grid lines (0..4) */}
              {[0, 1, 2, 3, 4].map((level) => {
                const y = padY + usableH - (level / 4) * usableH;
                return (
                  <g key={level}>
                    <line
                      x1={padX}
                      x2={w - padX}
                      y1={y}
                      y2={y}
                      stroke="rgba(52, 211, 153, 0.14)"
                      strokeDasharray={level === 0 ? undefined : '4 5'}
                    />
                    <text
                      x={10}
                      y={y + 4}
                      fill="#A3B3A9"
                      fontSize="10"
                      className="font-mono-num"
                    >
                      {level}
                    </text>
                  </g>
                );
              })}

              {/* Area fill */}
              {areaPath && <path d={areaPath} fill="url(#evo-area-emerald)" />}

              {/* Line stroke */}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="url(#evo-line-grad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(0,255,136,0.48))' }}
                />
              )}

              {/* Data points */}
              {points.map((pt, idx) => {
                const isHovered = hoveredIdx === idx;
                const isFull = pt.day.score === 4;
                return (
                  <g
                    key={pt.day.dateKey}
                    className="cursor-pointer"
                    onMouseEnter={() => {
                      setHoveredIdx(idx);
                      playChartSelectSound(soundEnabled, idx);
                    }}
                    onClick={() => {
                      setHoveredIdx(idx);
                      playChartSelectSound(soundEnabled, idx);
                    }}
                  >
                    <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 6.5 : 4.5}
                      fill={isFull ? '#FACC15' : '#00FF88'}
                      stroke="#050706"
                      strokeWidth="2"
                      className="transition-all duration-150"
                      style={{
                        filter: isHovered || isFull ? 'drop-shadow(0 0 8px rgba(250,204,21,0.8))' : 'none',
                      }}
                    />
                    <text
                      x={pt.x}
                      y={h + 10}
                      textAnchor="middle"
                      fill={isHovered ? '#00FF88' : '#A3B3A9'}
                      fontSize="10"
                      className="font-mono-num font-semibold"
                    >
                      {pt.day.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="glass-subtile rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            {hoveredDay ? (
              <>
                <span className="font-mono-num font-bold text-[#00FF88]">
                  Dia {hoveredDay.dateKey}
                </span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-num text-[#E2ECE6]">
                  <span>Metas: <strong className="text-[#FEF08A]">{hoveredDay.score}/4</strong></span>
                  <span>Reps: <strong>{hoveredDay.physicalReps}</strong></span>
                  <span>Meditação: <strong>{hoveredDay.mindsetMinutes}m</strong></span>
                  <span>Vídeos: <strong>{hoveredDay.videosDone}/3</strong></span>
                </div>
              </>
            ) : (
              <>
                <span className="text-[#A3B3A9]">
                  Passe o mouse ou toque nos pontos para inspecionar cada dia.
                </span>
                <span className="font-mono-num text-[#FEF08A]">
                  Média 14d:{' '}
                  {(days.reduce((acc, d) => acc + d.score, 0) / Math.max(1, days.length)).toFixed(1)}
                  /4 metas
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {mode === 'bars' && (
        <div className="space-y-4">
          <div className="grid grid-cols-14 gap-1.5 sm:gap-2 items-end h-44 pt-4 px-1">
            {days.map((d, idx) => {
              const pct = Math.min(100, Math.round((d.physicalReps / safeMaxReps) * 100));
              const isHovered = hoveredIdx === idx;
              return (
                <button
                  key={d.dateKey}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredIdx(idx);
                    playChartSelectSound(soundEnabled, idx);
                  }}
                  onClick={() => {
                    setHoveredIdx(idx);
                    playChartSelectSound(soundEnabled, idx);
                  }}
                  className="flex flex-col items-center gap-2 h-full justify-end group"
                  title={`${d.dateKey}: ${d.physicalReps} reps`}
                >
                  <div className="evo-progress-track relative w-full flex-1 rounded-lg overflow-hidden flex items-end">
                    <div
                      className="w-full rounded-lg transition-all duration-300"
                      style={{
                        height: `${d.physicalReps > 0 ? Math.max(10, pct) : 0}%`,
                        background:
                          d.physicalReps >= 250
                            ? 'linear-gradient(180deg, #FEF08A 0%, #FACC15 100%)'
                            : 'linear-gradient(180deg, #00FF88 0%, #059669 100%)',
                        boxShadow: isHovered
                          ? '0 0 14px rgba(0,255,136,0.75)'
                          : 'none',
                      }}
                    />
                  </div>
                  <span
                    className={`font-mono-num text-[10px] font-semibold ${
                      isHovered ? 'text-[#00FF88]' : 'text-[#A3B3A9]'
                    }`}
                  >
                    {d.label}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="glass-subtile rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num">
            <span className="text-[#A3B3A9]">
              {hoveredDay
                ? `${hoveredDay.dateKey}: ${hoveredDay.physicalReps} repetições totais`
                : 'Soma diária de Flexões, Barras e Agachamentos'}
            </span>
            <span className="text-[#00FF88] font-bold">
              Total 14d: {formatNumber(days.reduce((a, b) => a + b.physicalReps, 0))} reps
            </span>
          </div>
        </div>
      )}

      {mode === 'pillars' && (
        <div className="space-y-3">
          {sortedPillars.map((pillar, idx) => {
            const pctMax = Math.round((pillar.value / maxPillarXp) * 100);
            const share = totalXp > 0 ? Math.round((pillar.value / totalXp) * 100) : 0;
            return (
              <div
                key={pillar.label}
                onMouseEnter={() => playChartSelectSound(soundEnabled, idx)}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="font-semibold text-[#F4F7F4] inline-flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: pillar.color }}
                    />
                    {pillar.label}
                  </span>
                  <span className="font-mono-num text-[#E2ECE6]">
                    <strong className="text-[#F4F7F4]">{formatNumber(pillar.value)} XP</strong>{' '}
                    <span className="text-xs text-[#A3B3A9]">({share}%)</span>
                  </span>
                </div>
                <div className="evo-progress-track h-2.5 w-full overflow-hidden rounded-full">
                  <div
                    className="h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                      width: `${pillar.value > 0 ? Math.max(4, pctMax) : 0}%`,
                      backgroundColor: pillar.color,
                      boxShadow: pillar.value > 0 ? `0 0 12px ${pillar.color}` : 'none',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
