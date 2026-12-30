import { Check, Clapperboard, Sparkles, Undo2, Video } from 'lucide-react';
import {
  computeConsecutiveStreak,
  createEmptyVideoDay,
  getLastNDaysKeys,
  getTodayKey,
  getVideoDayStats,
  PILLAR_VIDEOS,
  VIDEO_DAILY_BONUS_XP,
  VIDEO_DAILY_GOAL,
  VIDEO_SLOTS_META,
  VIDEO_XP_PER_VIDEO,
  type VideoDayRecord,
  type VideoSlotId,
} from '../lib/evolution';
import { PillarVideoBadge } from './PillarVideoBadge';

interface VideosSectionProps {
  videosHistory: Record<string, VideoDayRecord>;
  totalVideosXp: number;
  onToggleVideoSlot: (dateKey: string, slotId: VideoSlotId) => void;
  onUpdateVideoTitle: (dateKey: string, slotId: VideoSlotId, title: string) => void;
}

const WEEKDAY_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function VideosSection({
  videosHistory,
  totalVideosXp,
  onToggleVideoSlot,
  onUpdateVideoTitle,
}: VideosSectionProps) {
  const todayKey = getTodayKey();
  const todayRecord = videosHistory[todayKey] ?? createEmptyVideoDay(todayKey);
  const todayStats = getVideoDayStats(todayRecord);

  const allDays = Object.values(videosHistory);
  const fullDaysCount = allDays.filter((d) => getVideoDayStats(d).isComplete).length;
  const totalVideosLifetime = allDays.reduce(
    (sum, d) => sum + getVideoDayStats(d).completedCount,
    0
  );
  const streak = computeConsecutiveStreak((key) => getVideoDayStats(videosHistory[key]).isComplete);

  const last7Keys = getLastNDaysKeys(7);
  const last30Keys = getLastNDaysKeys(30);
  const dailyPotentialXp = VIDEO_DAILY_GOAL * VIDEO_XP_PER_VIDEO + VIDEO_DAILY_BONUS_XP;
  const todayEarnedXp =
    todayStats.completedCount * VIDEO_XP_PER_VIDEO +
    (todayStats.isComplete || todayRecord.bonusAwarded ? VIDEO_DAILY_BONUS_XP : 0);

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Header & Showcase */}
      <section className="pt-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A3B3A9]">
          <span className="font-semibold text-[#34D399]">Pilar 05</span>
          <span aria-hidden="true">·</span>
          <span>Criação de conteúdo diária · Meta 3 vídeos/dia</span>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="min-w-0">
            <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight text-[#F4F7F4]">
              VÍDEOS DIÁRIOS
            </h1>
            <p className="mt-2.5 text-base sm:text-[17px] text-[#A3B3A9]">
              Grave, publique e construa consistência todos os dias.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono-num text-[#A3B3A9]">
              <span>+{VIDEO_XP_PER_VIDEO} XP por vídeo</span>
              <span aria-hidden="true">·</span>
              <span>+{VIDEO_DAILY_BONUS_XP} XP bônus (3/3)</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#FACC15]">{dailyPotentialXp} XP / dia</span>
            </div>
          </div>

          <PillarVideoBadge
            src={PILLAR_VIDEOS.videos}
            label="Vídeos"
            className="h-28 w-28 sm:h-32 sm:w-32 self-start sm:self-center"
          />
        </div>

        {/* Daily Progress Panel */}
        <div
          className={`mt-6 rounded-2xl p-5 sm:p-6 transition-all duration-300 ${
            todayStats.isComplete
              ? 'glass-panel-strong border-[#FACC15]/55 shadow-[0_0_32px_rgba(250,204,21,0.22),0_0_24px_rgba(0,255,136,0.22)]'
              : 'glass-panel'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs text-[#A3B3A9]">Progresso diário</p>
              <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#F4F7F4] font-mono-num">
                {todayStats.completedCount}/{VIDEO_DAILY_GOAL}{' '}
                <span className="text-base font-medium text-[#A3B3A9]">
                  {todayStats.isComplete ? 'meta diária concluída!' : 'vídeos gravados hoje'}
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
                +{todayEarnedXp} / {dailyPotentialXp} XP hoje
              </p>
            </div>
          </div>

          <div className="evo-progress-track mt-4 h-3 w-full overflow-hidden rounded-full">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                todayStats.isComplete
                  ? 'evo-xp-bar-fill'
                  : todayStats.completedCount > 0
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

          {todayStats.isComplete && (
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#FACC15]">
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Bônus de +{VIDEO_DAILY_BONUS_XP} XP desbloqueado! Consistência diária garantida.
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Three Interactive Video Cards */}
      <section aria-labelledby="video-slots-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2
            id="video-slots-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
          >
            Slots de gravação ({todayStats.completedCount}/{VIDEO_DAILY_GOAL})
          </h2>
          <p className="text-xs text-[#A3B3A9]">
            O título/tema é opcional e fica salvo automaticamente. Reinicia à meia-noite.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {VIDEO_SLOTS_META.map((meta) => {
            const slot = todayRecord.slots[meta.id] ?? { title: '', completed: false };
            const isDone = slot.completed;

            return (
              <article
                key={meta.id}
                className={`flex flex-col justify-between rounded-2xl p-5 sm:p-6 transition-all duration-200 ${
                  isDone
                    ? 'glass-panel-strong border-[#00FF88]/65 shadow-[0_0_26px_rgba(0,255,136,0.2)]'
                    : 'glass-panel'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono-num font-bold text-[#34D399]">
                      <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
                      0{meta.number} · {meta.label.toUpperCase()}
                    </span>
                    <span
                      className={`font-mono-num font-bold ${
                        isDone ? 'text-[#FACC15]' : 'text-[#A3B3A9]'
                      }`}
                    >
                      {isDone ? `+${VIDEO_XP_PER_VIDEO} XP` : '0%'}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 ${
                        isDone
                          ? 'border-[#00FF88]/75 bg-[#00FF88]/20 text-[#00FF88] shadow-[0_0_16px_rgba(0,255,136,0.34)]'
                          : 'border-[#34D399]/28 bg-[#0b1611]/70 text-[#A3B3A9]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-6 w-6 stroke-[2.6]" aria-hidden="true" />
                      ) : (
                        <Video className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-bold text-[#F4F7F4]">
                        {meta.label}
                      </h3>
                      <p className="text-xs text-[#A3B3A9]">
                        {isDone ? 'Gravado e concluído' : 'Pendente de gravação'}
                      </p>
                    </div>
                  </div>

                  {/* Internal slot progress bar */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-[11px] font-mono-num text-[#A3B3A9] mb-1.5">
                      <span>Progresso</span>
                      <span className={isDone ? 'text-[#00FF88] font-bold' : ''}>
                        {isDone ? '100%' : '0%'}
                      </span>
                    </div>
                    <div className="evo-progress-track h-2 w-full overflow-hidden rounded-full">
                      <div
                        className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isDone ? 'evo-neon-bar-glow' : ''
                        }`}
                        style={{
                          background: 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                          transform: `scaleX(${isDone ? 1 : 0})`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Optional quick theme/title input */}
                  <div className="mt-5">
                    <label
                      htmlFor={`video-title-${meta.id}`}
                      className="block text-[11px] font-medium text-[#A3B3A9] mb-1.5"
                    >
                      Título ou tema rápido (opcional)
                    </label>
                    <input
                      id={`video-title-${meta.id}`}
                      type="text"
                      maxLength={80}
                      value={slot.title}
                      onChange={(e) => onUpdateVideoTitle(todayKey, meta.id, e.target.value)}
                      placeholder={meta.placeholder}
                      className="glass-input w-full min-h-[44px] rounded-xl px-3.5 text-sm placeholder:text-[#A3B3A9]/50"
                    />
                  </div>
                </div>

                {/* Luminous Action Button */}
                <button
                  type="button"
                  onClick={() => onToggleVideoSlot(todayKey, meta.id)}
                  className={`mt-6 min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold whitespace-nowrap ${
                    isDone ? 'btn-glow-secondary text-[#00FF88]' : 'btn-glow-primary'
                  }`}
                >
                  {isDone ? (
                    <>
                      <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Concluído — desmarcar</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 shrink-0 stroke-[2.6]" aria-hidden="true" />
                      <span>Marcar concluído</span>
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Consistency & History */}
      <section aria-labelledby="videos-history-heading" className="space-y-6">
        <h2
          id="videos-history-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#F4F7F4]"
        >
          Histórico e consistência
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Vídeos hoje</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#F4F7F4]">
              {todayStats.completedCount}
              <span className="text-sm font-medium text-[#A3B3A9]"> / {VIDEO_DAILY_GOAL}</span>
            </p>
          </div>
          <div className="glass-info rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-[#A3B3A9]">Dias completos (3/3)</p>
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
            <p className="text-xs text-[#A3B3A9]">XP de Vídeos</p>
            <p className="mt-2 font-mono-num text-2xl font-bold text-[#FACC15]">
              {totalVideosXp} <span className="text-xs font-medium text-[#A3B3A9]">XP</span>
            </p>
            <p className="mt-0.5 text-[11px] font-mono-num text-[#A3B3A9]">
              {totalVideosLifetime} no total
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <div className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#F4F7F4]">Últimos 7 dias</h3>
              <span className="font-mono-num text-xs text-[#A3B3A9]">
                Meta: {VIDEO_DAILY_GOAL} vídeos / dia
              </span>
            </div>

            <div className="mt-6 grid grid-cols-7 gap-2 items-end h-36">
              {last7Keys.map((key) => {
                const stats = getVideoDayStats(videosHistory[key]);
                const dateObj = new Date(`${key}T12:00:00`);
                const weekday = WEEKDAY_SHORT[dateObj.getDay()];
                const isToday = key === todayKey;

                return (
                  <div key={key} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-mono-num text-[10px] text-[#A3B3A9]">
                      {stats.completedCount}/{VIDEO_DAILY_GOAL}
                    </span>
                    <div className="evo-progress-track relative w-full max-w-[32px] flex-1 rounded-lg overflow-hidden flex items-end">
                      <div
                        className="w-full rounded-lg transition-all duration-300"
                        style={{
                          height: `${stats.completedCount > 0 ? Math.max(12, stats.percent) : 0}%`,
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
              <span className="text-xs text-[#A3B3A9]">Dourado = meta 3/3</span>
            </div>

            <div className="mt-6 grid grid-cols-10 gap-2">
              {last30Keys.map((key) => {
                const stats = getVideoDayStats(videosHistory[key]);
                const dayNum = key.slice(-2);
                const isToday = key === todayKey;
                return (
                  <div
                    key={key}
                    title={`${key}: ${stats.completedCount}/${VIDEO_DAILY_GOAL} vídeos`}
                    className={`aspect-square rounded-lg border flex items-center justify-center font-mono-num text-[10px] transition-colors ${
                      stats.isComplete
                        ? 'border-[#FACC15]/75 bg-[#FACC15]/22 text-[#FEF08A] font-bold shadow-[0_0_10px_rgba(250,204,21,0.28)]'
                        : stats.completedCount > 0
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
