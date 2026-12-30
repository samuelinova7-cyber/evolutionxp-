import { Check, Minus, RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import {
  computeConsecutiveStreak,
  createEmptySquatDay,
  getLastNDaysKeys,
  getSquatDayStats,
  getTodayKey,
  SQUAT_BLOCK_GOAL,
  SQUAT_BLOCKS_META,
  SQUAT_DAILY_BONUS_XP,
  SQUAT_REPS_PER_XP,
  SQUAT_TOTAL_GOAL,
  SQUAT_XP_PER_BLOCK_BONUS,
  type SquatBlockId,
  type SquatDayRecord,
} from '../lib/evolution';

interface SquatsSectionProps {
  squatsHistory: Record<string, SquatDayRecord>;
  totalSquatsXp: number;
  onAddSquats: (dateKey: string, blockId: SquatBlockId, amount: number) => void;
  onUndoSquat: (dateKey: string, blockId: SquatBlockId) => void;
  onCompleteBlock: (dateKey: string, blockId: SquatBlockId) => void;
  onResetBlock: (dateKey: string, blockId: SquatBlockId) => void;
}

const WEEKDAY_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function SquatsSection({
  squatsHistory,
  totalSquatsXp,
  onAddSquats,
  onUndoSquat,
  onCompleteBlock,
  onResetBlock,
}: SquatsSectionProps) {
  const todayKey = getTodayKey();
  const todayRecord = squatsHistory[todayKey] ?? createEmptySquatDay(todayKey);
  const todayStats = getSquatDayStats(todayRecord);

  // Brief pulse feedback per block when incrementing reps
  const [pulseState, setPulseState] = useState<Partial<Record<SquatBlockId, number>>>({});

  const triggerPulse = (blockId: SquatBlockId) => {
    setPulseState((prev) => ({ ...prev, [blockId]: (prev[blockId] ?? 0) + 1 }));
  };

  const allDays = Object.values(squatsHistory);
  const fullDaysCount = allDays.filter((d) => getSquatDayStats(d).isComplete).length;
  const totalRepsLifetime = allDays.reduce((sum, d) => sum + getSquatDayStats(d).totalReps, 0);
  const streak = computeConsecutiveStreak((key) => getSquatDayStats(squatsHistory[key]).isComplete);

  const last7Keys = getLastNDaysKeys(7);
  const last30Keys = getLastNDaysKeys(30);
  const dailyPotentialXp =
    (SQUAT_TOTAL_GOAL / SQUAT_REPS_PER_XP) + SQUAT_XP_PER_BLOCK_BONUS * 3 + SQUAT_DAILY_BONUS_XP;

  return (
    <div className="space-y-8 sm:space-y-10 border-t border-[#34D399]/18 pt-10 sm:pt-12">
      {/* Embedded Header & Combined Daily Summary */}
      <section aria-labelledby="squats-section-heading">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A3B3A9]">
              <span className="font-mono-num font-bold text-[#34D399]">EXERCÍCIO 03</span>
              <span aria-hidden="true">·</span>
              <span>Membros inferiores · Meta 150 agachamentos/dia</span>
            </div>
            <h2
              id="squats-section-heading"
              className="mt-2 font-display text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-[#F4F7F4]"
            >
              Agachamentos
            </h2>
            <p className="mt-1.5 text-sm sm:text-[15px] text-[#A3B3A9]">
              Base forte junto com flexões e barras. Três séries de 50 para dominar o dia.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono-num text-[#A3B3A9]">
            <span>+1 XP / {SQUAT_REPS_PER_XP} reps</span>
            <span aria-hidden="true">·</span>
            <span>+{SQUAT_XP_PER_BLOCK_BONUS} XP por bloco (50)</span>
            <span aria-hidden="true">·</span>
            <span>+{SQUAT_DAILY_BONUS_XP} XP bônus (150)</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#FACC15]">{dailyPotentialXp} XP / dia</span>
          </div>
        </div>

        {/* Combined Daily Progress Card */}
        <div
          className={`mt-6 rounded-2xl p-5 sm:p-6 transition-all duration-300 ${
            todayStats.isComplete
              ? 'glass-panel-strong border-[#FACC15]/60 shadow-[0_0_34px_rgba(250,204,21,0.25),0_0_24px_rgba(0,255,136,0.24)]'
              : 'glass-panel'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs text-[#A3B3A9]">Resumo da meta diária</p>
              <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#F4F7F4] font-mono-num">
                Total do Dia: {todayStats.totalReps}{' '}
                <span className="text-base sm:text-lg font-medium text-[#A3B3A9]">
                  / {SQUAT_TOTAL_GOAL} agachamentos
                </span>
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p
                className={`font-mono-num text-xl font-bold ${
                  todayStats.isComplete ? 'text-[#FACC15]' : 'text-[#00FF88]'
                }`}
              >
                {todayStats.percent}%
              </p>
              <p className="font-mono-num text-xs text-[#FACC15]/90">
                +{todayStats.earnedXp} / {dailyPotentialXp} XP hoje
              </p>
            </div>
          </div>

          <div className="evo-progress-track mt-4 h-3 w-full overflow-hidden rounded-full">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                todayStats.isComplete
                  ? 'evo-xp-bar-fill'
                  : todayStats.totalReps > 0
                    ? 'evo-neon-bar-glow'
                    : ''
              }`}
              style={{
                background: todayStats.isComplete
                  ? undefined
                  : 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                transform: `scaleX(${todayStats.percent / 100})`,
              }}
            />
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A3B3A9]">
            <span className="font-mono-num">
              {todayStats.completedBlocks}/3 blocos concluídos
            </span>
            <span className="font-mono-num">
              Faltam {Math.max(0, SQUAT_TOTAL_GOAL - todayStats.totalReps)} repetições
            </span>
          </div>

          {todayStats.isComplete && (
            <div className="mt-4 flex items-center gap-2 border-t border-[#FACC15]/25 pt-3.5 text-xs sm:text-sm font-semibold text-[#FEF08A]">
              <Sparkles className="h-4 w-4 text-[#FACC15] shrink-0" aria-hidden="true" />
              <span>
                Meta diária de 150/150 agachamentos batida! Bônus extra de +{SQUAT_DAILY_BONUS_XP}{' '}
                XP desbloqueado.
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Three Interactive Squat Blocks */}
      <section aria-labelledby="squat-blocks-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2
            id="squat-blocks-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
          >
            Séries do dia ({todayStats.completedBlocks}/3)
          </h2>
          <p className="text-xs text-[#A3B3A9]">
            Toques amplos para marcar rápido entre uma série e outra. Reinicia à meia-noite.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {SQUAT_BLOCKS_META.map((block) => {
            const count = Math.max(
              0,
              Math.min(SQUAT_BLOCK_GOAL, todayRecord.counts[block.id] ?? 0)
            );
            const remaining = Math.max(0, SQUAT_BLOCK_GOAL - count);
            const percent = Math.round((count / SQUAT_BLOCK_GOAL) * 100);
            const isComplete = count >= SQUAT_BLOCK_GOAL;
            const pulseKey = pulseState[block.id] ?? 0;

            return (
              <article
                key={block.id}
                className={`flex flex-col justify-between rounded-2xl p-5 sm:p-6 transition-all duration-250 ${
                  isComplete
                    ? 'glass-panel-strong border-[#FACC15]/65 shadow-[0_0_28px_rgba(0,255,136,0.22),0_0_18px_rgba(250,204,21,0.2)]'
                    : 'glass-panel border-[#34D399]/35 hover:border-[#00FF88]/55'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-num font-bold text-[#34D399]">
                      BLOCO {block.code}
                    </span>
                    {isComplete ? (
                      <span className="inline-flex items-center gap-1 font-mono-num font-bold text-[#FACC15]">
                        <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                        +{SQUAT_XP_PER_BLOCK_BONUS} XP bônus
                      </span>
                    ) : (
                      <span className="font-mono-num text-[#A3B3A9]">
                        Faltam {remaining}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 font-display text-lg sm:text-xl font-bold leading-snug text-[#F4F7F4]">
                    {block.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A3B3A9]">
                    {block.description}
                  </p>

                  {/* Counter with pulse effect */}
                  <div className="mt-5 flex items-baseline justify-between gap-3">
                    <div
                      key={pulseKey}
                      className={`inline-flex items-baseline gap-1.5 ${
                        pulseKey > 0 ? 'animate-evo-rep-pop' : ''
                      }`}
                    >
                      <span
                        className={`font-display font-mono-num text-5xl font-extrabold leading-none ${
                          isComplete ? 'text-[#FEF08A]' : 'text-[#F4F7F4]'
                        }`}
                        style={
                          isComplete
                            ? { textShadow: '0 0 18px rgba(250, 204, 21, 0.45)' }
                            : undefined
                        }
                      >
                        {count}
                      </span>
                      <span className="font-mono-num text-xl font-semibold text-[#A3B3A9]">
                        / {SQUAT_BLOCK_GOAL}
                      </span>
                    </div>

                    <span
                      className={`font-mono-num text-sm font-bold ${
                        isComplete ? 'text-[#FACC15]' : 'text-[#00FF88]'
                      }`}
                    >
                      {percent}%
                    </span>
                  </div>

                  {/* Internal progress bar — intense emerald + gold when 50/50 */}
                  <div className="evo-progress-track mt-4 h-3 w-full overflow-hidden rounded-full">
                    <div
                      className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isComplete
                          ? 'evo-xp-bar-fill'
                          : count > 0
                            ? 'evo-neon-bar-glow'
                            : ''
                      }`}
                      style={{
                        background: isComplete
                          ? undefined
                          : 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                        transform: `scaleX(${percent / 100})`,
                      }}
                    />
                  </div>
                </div>

                {/* Large touch-friendly controls */}
                <div className="mt-6 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={isComplete}
                      onClick={() => {
                        triggerPulse(block.id);
                        onAddSquats(todayKey, block.id, 5);
                      }}
                      className="btn-glow-primary min-h-[52px] inline-flex items-center justify-center rounded-xl px-4 text-base font-mono-num font-extrabold disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      +5
                    </button>
                    <button
                      type="button"
                      disabled={isComplete}
                      onClick={() => {
                        triggerPulse(block.id);
                        onAddSquats(todayKey, block.id, 10);
                      }}
                      className="btn-glow-primary min-h-[52px] inline-flex items-center justify-center rounded-xl px-4 text-base font-mono-num font-extrabold disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      +10
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isComplete}
                    onClick={() => {
                      triggerPulse(block.id);
                      onCompleteBlock(todayKey, block.id);
                    }}
                    className={`min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold whitespace-nowrap ${
                      isComplete
                        ? 'glass-subtile border-[#FACC15]/50 text-[#FEF08A] cursor-default'
                        : 'btn-glow-secondary text-[#00FF88]'
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[2.6]" aria-hidden="true" />
                    <span>{isComplete ? 'Bloco 50/50 concluído' : 'Concluir 50'}</span>
                  </button>

                  {/* Discreet undo / reset controls */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={count <= 0}
                      onClick={() => onUndoSquat(todayKey, block.id)}
                      aria-label={`Desfazer 1 agachamento de ${block.shortLabel}`}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg px-2.5 text-xs font-mono-num font-semibold text-[#A3B3A9] hover:text-[#F4F7F4] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>-1</span>
                    </button>

                    <button
                      type="button"
                      disabled={count <= 0}
                      onClick={() => onResetBlock(todayKey, block.id)}
                      aria-label={`Resetar bloco ${block.shortLabel}`}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#A3B3A9] hover:text-[#FF6B6B] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Resetar bloco</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Consistency & History */}
      <section aria-labelledby="squats-history-heading" className="space-y-6">
        <h2
          id="squats-history-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
        >
          Histórico e consistência
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Agachamentos hoje</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {todayStats.totalReps}
              <span className="text-sm font-medium text-[#A3B3A9]"> / {SQUAT_TOTAL_GOAL}</span>
            </p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Dias completos (150)</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">{fullDaysCount}</p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Sequência atual</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#00FF88]">
              {streak}{' '}
              <span className="text-sm font-medium text-[#A3B3A9]">
                {streak === 1 ? 'dia' : 'dias'}
              </span>
            </p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">XP de Agachamentos</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#FACC15]">
              {totalSquatsXp} <span className="text-xs font-medium text-[#A3B3A9]">XP</span>
            </p>
            <p className="mt-0.5 text-[11px] font-mono-num text-[#A3B3A9]">
              {totalRepsLifetime.toLocaleString('pt-BR')} reps totais
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <div className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#F4F7F4]">Últimos 7 dias</h3>
              <span className="font-mono-num text-xs text-[#A3B3A9]">
                Meta: {SQUAT_TOTAL_GOAL} / dia
              </span>
            </div>

            <div className="mt-6 grid grid-cols-7 gap-2 items-end h-36">
              {last7Keys.map((key) => {
                const stats = getSquatDayStats(squatsHistory[key]);
                const dateObj = new Date(`${key}T12:00:00`);
                const weekday = WEEKDAY_SHORT[dateObj.getDay()];
                const isToday = key === todayKey;

                return (
                  <div key={key} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-mono-num text-[10px] text-[#A3B3A9]">
                      {stats.totalReps}
                    </span>
                    <div className="evo-progress-track relative w-full max-w-[32px] flex-1 rounded-lg overflow-hidden flex items-end">
                      <div
                        className="w-full rounded-lg transition-all duration-300"
                        style={{
                          height: `${stats.totalReps > 0 ? Math.max(10, stats.percent) : 0}%`,
                          background: stats.isComplete
                            ? 'linear-gradient(180deg, #FEF08A 0%, #FACC15 55%, #F59E0B 100%)'
                            : 'linear-gradient(180deg, #00FF88 0%, #10B981 100%)',
                        }}
                      />
                    </div>
                    <span
                      className={`font-mono-num text-[11px] font-semibold ${
                        isToday ? 'text-[#00FF88]' : 'text-[#A3B3A9]'
                      }`}
                    >
                      {weekday}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#F4F7F4]">Últimos 30 dias</h3>
              <span className="text-xs text-[#A3B3A9]">Dourado = 150/150</span>
            </div>

            <div className="mt-6 grid grid-cols-10 gap-2">
              {last30Keys.map((key) => {
                const stats = getSquatDayStats(squatsHistory[key]);
                const dayNum = key.slice(-2);
                const isToday = key === todayKey;
                return (
                  <div
                    key={key}
                    title={`${key}: ${stats.totalReps}/${SQUAT_TOTAL_GOAL} agachamentos`}
                    className={`aspect-square rounded-lg border flex items-center justify-center font-mono-num text-[10px] transition-colors ${
                      stats.isComplete
                        ? 'border-[#FACC15]/75 bg-[#FACC15]/22 text-[#FEF08A] font-bold shadow-[0_0_10px_rgba(250,204,21,0.28)]'
                        : stats.totalReps > 0
                          ? 'border-[#10B981]/55 bg-[#10B981]/20 text-[#F4F7F4]'
                          : isToday
                            ? 'border-[#34D399]/55 bg-[#101c16]/70 text-[#F4F7F4]'
                            : 'border-[#34D399]/14 bg-[#050a08]/55 text-[#A3B3A9]/65'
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
