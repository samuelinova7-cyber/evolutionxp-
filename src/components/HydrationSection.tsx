import { Check, Droplets, Plus, SlidersHorizontal, Undo2 } from 'lucide-react';
import { useState } from 'react';
import {
  computeConsecutiveStreak,
  createEmptyHydrationDay,
  formatLiters,
  getLastNDaysKeys,
  getTodayKey,
  HYDRATION_DAILY_BONUS_XP,
  HYDRATION_XP_PER_BOTTLE,
  type HydrationDayRecord,
  PILLAR_VIDEOS,
} from '../lib/evolution';
import { PillarVideoBadge } from './PillarVideoBadge';

interface HydrationSectionProps {
  hydrationHistory: Record<string, HydrationDayRecord>;
  bottleMl: number;
  bottleCount: number;
  totalHydrationXp: number;
  onAddWater: (dateKey: string, ml: number) => void;
  onUndoWater: (dateKey: string) => void;
  onUpdateGoal: (bottleMl: number, bottleCount: number) => void;
}

const WEEKDAY_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const QUICK_AMOUNTS = [250, 500, 750];

export function HydrationSection({
  hydrationHistory,
  bottleMl,
  bottleCount,
  totalHydrationXp,
  onAddWater,
  onUndoWater,
  onUpdateGoal,
}: HydrationSectionProps) {
  const todayKey = getTodayKey();
  const todayRecord =
    hydrationHistory[todayKey] ?? createEmptyHydrationDay(todayKey, bottleMl, bottleCount);

  const activeBottleMl = todayRecord.bottleMl || bottleMl;
  const activeBottleCount = todayRecord.bottleCount || bottleCount;
  const goalMl = activeBottleMl * activeBottleCount;
  const consumedMl = todayRecord.volumeMl;
  const remainingMl = Math.max(0, goalMl - consumedMl);
  const totalPercent = goalMl > 0 ? Math.min(100, Math.round((consumedMl / goalMl) * 100)) : 0;
  const completedBottles = Math.min(activeBottleCount, Math.floor(consumedMl / activeBottleMl));

  const [customMlInput, setCustomMlInput] = useState('350');
  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [draftBottleMl, setDraftBottleMl] = useState(String(activeBottleMl));
  const [draftBottleCount, setDraftBottleCount] = useState(String(activeBottleCount));

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(customMlInput, 10);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 10000) return;
    onAddWater(todayKey, parsed);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const nextMl = Math.max(250, Math.min(5000, parseInt(draftBottleMl, 10) || activeBottleMl));
    const nextCount = Math.max(1, Math.min(10, parseInt(draftBottleCount, 10) || activeBottleCount));
    onUpdateGoal(nextMl, nextCount);
    setShowGoalEditor(false);
  };

  const allDays = Object.values(hydrationHistory);
  const goalDays = allDays.filter((d) => d.goalMl > 0 && d.volumeMl >= d.goalMl).length;
  const streak = computeConsecutiveStreak((key) => {
    const d = hydrationHistory[key];
    return Boolean(d && d.goalMl > 0 && d.volumeMl >= d.goalMl);
  });

  const last7Keys = getLastNDaysKeys(7);
  const last30Keys = getLastNDaysKeys(30);
  const weeklyTotalMl = last7Keys.reduce((sum, key) => sum + (hydrationHistory[key]?.volumeMl ?? 0), 0);
  const weeklyAvgMl = Math.round(weeklyTotalMl / 7);

  const bottlesArray = Array.from({ length: activeBottleCount }, (_, idx) => {
    const bottleStart = idx * activeBottleMl;
    const filledInBottle = Math.max(0, Math.min(activeBottleMl, consumedMl - bottleStart));
    const percent = Math.round((filledInBottle / activeBottleMl) * 100);
    const isFull = percent >= 100;
    return {
      index: idx + 1,
      filledInBottle,
      remainingInBottle: activeBottleMl - filledInBottle,
      percent,
      isFull,
    };
  });

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Header */}
      <section className="pt-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A3B3A9]">
          <span className="font-semibold text-[#34D399]">Pilar 03</span>
          <span aria-hidden="true">·</span>
          <span>Hydrate your body. Fuel your evolution.</span>
        </div>

        <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="min-w-0">
            <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight text-[#F4F7F4]">
              HYDRATION
            </h1>
            <p className="mt-2.5 text-base sm:text-[17px] text-[#A3B3A9]">
              Discipline your body. Maintain your energy.
            </p>
            <button
              type="button"
              onClick={() => {
                setDraftBottleMl(String(activeBottleMl));
                setDraftBottleCount(String(activeBottleCount));
                setShowGoalEditor((v) => !v);
              }}
              className="btn-glow-secondary mt-4 min-h-[44px] inline-flex items-center gap-2 rounded-xl px-4 text-xs font-semibold whitespace-nowrap"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Ajustar meta</span>
            </button>
          </div>

          <PillarVideoBadge
            src={PILLAR_VIDEOS.hydration}
            label="Hidratação"
            className="h-28 w-28 sm:h-32 sm:w-32 self-start sm:self-center"
          />
        </div>

        {showGoalEditor && (
          <form
            onSubmit={handleSaveGoal}
            className="glass-panel-strong mt-5 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end animate-evo-fade-up"
          >
            <div>
              <label
                htmlFor="hydration-bottle-ml"
                className="block text-xs font-medium text-[#A3B3A9] mb-1.5"
              >
                Volume por garrafa (ml)
              </label>
              <input
                id="hydration-bottle-ml"
                type="number"
                min={250}
                max={5000}
                step={50}
                value={draftBottleMl}
                onChange={(e) => setDraftBottleMl(e.target.value)}
                className="glass-input w-full min-h-[44px] rounded-xl px-3.5 text-sm font-mono-num"
              />
            </div>
            <div>
              <label
                htmlFor="hydration-bottle-count"
                className="block text-xs font-medium text-[#A3B3A9] mb-1.5"
              >
                Quantidade de garrafas
              </label>
              <input
                id="hydration-bottle-count"
                type="number"
                min={1}
                max={10}
                value={draftBottleCount}
                onChange={(e) => setDraftBottleCount(e.target.value)}
                className="glass-input w-full min-h-[44px] rounded-xl px-3.5 text-sm font-mono-num"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="btn-glow-primary flex-1 min-h-[44px] rounded-xl px-4 text-sm font-bold"
              >
                Salvar meta
              </button>
              <button
                type="button"
                onClick={() => setShowGoalEditor(false)}
                className="btn-glow-secondary min-h-[44px] rounded-xl px-4 text-xs font-semibold text-[#A3B3A9]"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {/* Daily KPIs */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Meta diária</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {formatLiters(goalMl)}
            </p>
            <p className="mt-0.5 text-[11px] font-mono-num text-[#A3B3A9]">
              {activeBottleCount} garrafas × {formatLiters(activeBottleMl)}
            </p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Progresso diário</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#00FF88]">
              {completedBottles}
              <span className="text-sm font-medium text-[#A3B3A9]"> / {activeBottleCount} garrafas</span>
            </p>
            <p className="mt-0.5 text-[11px] font-mono-num text-[#A3B3A9]">{totalPercent}% da meta</p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Volume registrado hoje</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {formatLiters(consumedMl)}
            </p>
            <p className="mt-0.5 text-[11px] font-mono-num text-[#A3B3A9]">
              de {formatLiters(goalMl)}
            </p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Falta consumir</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {remainingMl === 0 ? 'Concluído' : formatLiters(remainingMl)}
            </p>
            <p className="mt-0.5 text-[11px] font-mono-num text-[#A3B3A9]">
              +{HYDRATION_XP_PER_BOTTLE * activeBottleCount + HYDRATION_DAILY_BONUS_XP} XP / dia
            </p>
          </div>
        </div>

        <div className="glass-panel mt-4 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="font-semibold text-[#F4F7F4]">DAILY WATER INTAKE</span>
            <span className="font-mono-num text-[#A3B3A9]">
              {formatLiters(consumedMl)} / {formatLiters(goalMl)} ({totalPercent}%)
            </span>
          </div>
          <div className="evo-progress-track mt-3 h-2.5 w-full overflow-hidden rounded-full">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                totalPercent > 0 ? 'evo-neon-bar-glow' : ''
              }`}
              style={{
                background: 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                transform: `scaleX(${totalPercent / 100})`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Four Individual Interactive Water Bottles */}
      <section aria-labelledby="bottles-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2
            id="bottles-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
          >
            Controle das garrafas
          </h2>
          <p className="text-xs font-mono-num text-[#A3B3A9]">
            +{HYDRATION_XP_PER_BOTTLE} XP por garrafa · +{HYDRATION_DAILY_BONUS_XP} XP bônus ao concluir
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
          {bottlesArray.map((bottle) => (
            <article
              key={bottle.index}
              className={`flex flex-col items-center justify-between rounded-2xl p-5 text-center transition-all duration-200 ${
                bottle.isFull ? 'glass-panel-strong' : 'glass-panel'
              }`}
            >
              <div className="flex w-full items-center justify-between text-xs font-mono-num">
                <span className={bottle.isFull ? 'text-[#00FF88] font-bold' : 'text-[#A3B3A9]'}>
                  Garrafa {bottle.index}
                </span>
                <span className={bottle.isFull ? 'text-[#00FF88] font-bold' : 'text-[#F4F7F4]'}>
                  {bottle.percent}%
                </span>
              </div>

              {/* Liquid Bottle Visual */}
              <div className="my-5 flex flex-col items-center">
                <div
                  className={`h-3 w-8 rounded-t-md border border-b-0 transition-colors ${
                    bottle.isFull
                      ? 'border-[#00FF88]/70 bg-[#00FF88]/25'
                      : 'border-[#34D399]/30 bg-[#102018]/70'
                  }`}
                />
                <div
                  className={`h-2.5 w-10 border-x transition-colors ${
                    bottle.isFull ? 'border-[#00FF88]/65' : 'border-[#34D399]/28'
                  } bg-[#102018]/60`}
                />
                <div
                  className={`relative h-32 w-20 overflow-hidden rounded-2xl border-2 bg-[#040907]/75 transition-all duration-300 ${
                    bottle.isFull
                      ? 'border-[#00FF88]/85 shadow-[0_0_24px_rgba(0,255,136,0.3)]'
                      : 'border-[#34D399]/30'
                  }`}
                >
                  <div
                    className="absolute inset-x-0 bottom-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                      height: `${bottle.percent}%`,
                      background: bottle.isFull
                        ? 'linear-gradient(180deg, rgba(0,255,136,0.88) 0%, rgba(16,185,129,0.78) 100%)'
                        : 'linear-gradient(180deg, rgba(52,211,153,0.62) 0%, rgba(16,185,129,0.45) 100%)',
                    }}
                  >
                    {bottle.percent > 0 && (
                      <div className="absolute inset-x-0 top-0 h-1 bg-[#F4F7F4]/50" />
                    )}
                  </div>

                  <div className="pointer-events-none absolute inset-y-3 right-2 flex flex-col justify-between">
                    <span className="h-[1px] w-2 bg-[#F4F7F4]/25" />
                    <span className="h-[1px] w-3 bg-[#F4F7F4]/30" />
                    <span className="h-[1px] w-2 bg-[#F4F7F4]/25" />
                  </div>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    {bottle.isFull ? (
                      <Check className="h-6 w-6 text-[#03120B] stroke-[3]" aria-hidden="true" />
                    ) : (
                      <span className="font-mono-num text-xs font-bold text-[#F4F7F4]/92">
                        {formatLiters(activeBottleMl)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={bottle.isFull}
                onClick={() => onAddWater(todayKey, bottle.remainingInBottle)}
                className={`min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold whitespace-nowrap ${
                  bottle.isFull
                    ? 'glass-subtile border-[#00FF88]/45 text-[#00FF88] cursor-default'
                    : 'btn-glow-primary'
                }`}
              >
                {bottle.isFull ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Concluída</span>
                  </>
                ) : (
                  <>
                    <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {bottle.percent > 0
                        ? `Completar (${bottle.remainingInBottle} ml)`
                        : `Registrar ${formatLiters(activeBottleMl)}`}
                    </span>
                  </>
                )}
              </button>
            </article>
          ))}
        </div>

        {/* Quick volumes */}
        <div className="glass-panel mt-5 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#F4F7F4]">Registro rápido</p>
            <button
              type="button"
              onClick={() => onUndoWater(todayKey)}
              disabled={todayRecord.entries.length === 0}
              className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold ${
                todayRecord.entries.length === 0
                  ? 'glass-subtile text-[#A3B3A9]/40 cursor-not-allowed'
                  : 'btn-glow-secondary text-[#A3B3A9]'
              }`}
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Desfazer último</span>
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-3">
            <div className="grid grid-cols-3 gap-2.5 flex-1">
              {QUICK_AMOUNTS.map((ml) => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => onAddWater(todayKey, ml)}
                  className="btn-glow-secondary min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-mono-num font-bold"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{ml} ml</span>
                </button>
              ))}
            </div>

            <form onSubmit={handleAddCustom} className="flex gap-2.5 lg:w-[290px]">
              <input
                type="number"
                min={50}
                max={10000}
                step={50}
                value={customMlInput}
                onChange={(e) => setCustomMlInput(e.target.value)}
                aria-label="Volume personalizado em ml"
                placeholder="Ex: 350"
                className="glass-input flex-1 min-h-[46px] rounded-xl px-3.5 text-sm font-mono-num placeholder:text-[#A3B3A9]/60"
              />
              <button
                type="submit"
                className="btn-glow-primary min-h-[46px] rounded-xl px-4 text-xs sm:text-sm font-bold whitespace-nowrap"
              >
                Adicionar ml
              </button>
            </form>
          </div>

          {todayRecord.entries.length > 0 && (
            <div className="border-t border-[#34D399]/18 pt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono-num text-[#A3B3A9]">
              <span className="font-sans">Hoje:</span>
              {todayRecord.entries.slice(-8).map((entry, idx) => (
                <span key={entry.id} className="inline-flex items-center gap-2 text-[#F4F7F4]/90">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#34D399]/30">
                      ·
                    </span>
                  )}
                  +{entry.ml} ml
                </span>
              ))}
            </div>
          )}
        </div>

        <p className="glass-info mt-4 rounded-xl px-4 py-3 text-xs leading-relaxed text-[#A3B3A9]">
          Nota de saúde: 6 litros por dia é uma quantidade elevada para muitas pessoas e não deve
          ser tratada como meta universal. As necessidades hídricas variam conforme alimentação,
          atividade física, clima e condições individuais — você pode ajustar sua meta acima a
          qualquer momento.
        </p>
      </section>

      {/* Consistency & History */}
      <section aria-labelledby="hydration-history-heading" className="space-y-6">
        <h2
          id="hydration-history-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
        >
          Histórico e consistência
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Dias meta alcançada</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">{goalDays}</p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Média semanal</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {formatLiters(weeklyAvgMl)}
            </p>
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
            <p className="text-xs text-[#A3B3A9]">XP do Hydration</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {totalHydrationXp} <span className="text-xs font-medium text-[#A3B3A9]">XP</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <div className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#F4F7F4]">Últimos 7 dias</h3>
              <span className="font-mono-num text-xs text-[#A3B3A9]">
                Meta: {formatLiters(goalMl)} / dia
              </span>
            </div>

            <div className="mt-6 grid grid-cols-7 gap-2 items-end h-36">
              {last7Keys.map((key) => {
                const d = hydrationHistory[key];
                const vol = d?.volumeMl ?? 0;
                const dGoal = d?.goalMl || goalMl;
                const pct = dGoal > 0 ? Math.min(100, Math.round((vol / dGoal) * 100)) : 0;
                const dateObj = new Date(`${key}T12:00:00`);
                const weekday = WEEKDAY_SHORT[dateObj.getDay()];
                const isToday = key === todayKey;

                return (
                  <div key={key} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-mono-num text-[10px] text-[#A3B3A9]">
                      {(vol / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}L
                    </span>
                    <div className="evo-progress-track relative w-full max-w-[32px] flex-1 rounded-lg overflow-hidden flex items-end">
                      <div
                        className="w-full rounded-lg transition-all duration-300"
                        style={{
                          height: `${vol > 0 ? Math.max(8, pct) : 0}%`,
                          background:
                            pct >= 100
                              ? '#00FF88'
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
              <span className="text-xs text-[#A3B3A9]">Verde intenso = meta atingida</span>
            </div>

            <div className="mt-6 grid grid-cols-10 gap-2">
              {last30Keys.map((key) => {
                const d = hydrationHistory[key];
                const vol = d?.volumeMl ?? 0;
                const dGoal = d?.goalMl || goalMl;
                const complete = dGoal > 0 && vol >= dGoal;
                const dayNum = key.slice(-2);
                const isToday = key === todayKey;
                return (
                  <div
                    key={key}
                    title={`${key}: ${formatLiters(vol)} / ${formatLiters(dGoal)}`}
                    className={`aspect-square rounded-lg border flex items-center justify-center font-mono-num text-[10px] transition-colors ${
                      complete
                        ? 'border-[#00FF88]/70 bg-[#00FF88]/22 text-[#00FF88] font-bold'
                        : vol > 0
                          ? 'border-[#10B981]/50 bg-[#10B981]/18 text-[#F4F7F4]'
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
