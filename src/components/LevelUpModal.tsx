import { ArrowUpRight, Sparkles, X } from 'lucide-react';
import { type CSSProperties, useEffect } from 'react';
import { formatNumber, type LevelInfo, type XpBreakdown } from '../lib/evolution';

interface LevelUpModalProps {
  level: LevelInfo | null;
  xp: XpBreakdown;
  nextLevel: LevelInfo | null;
  xpNeededForNext: number | null;
  onClose: () => void;
}

const CONFETTI = [
  { x: '-135px', y: '-115px', delay: '0ms', w: 8, h: 5, rot: '210deg', color: '#00FF88' },
  { x: '132px', y: '-110px', delay: '35ms', w: 9, h: 5, rot: '-260deg', color: '#FACC15' },
  { x: '-168px', y: '-24px', delay: '70ms', w: 6, h: 6, rot: '180deg', color: '#F59E0B' },
  { x: '166px', y: '-20px', delay: '50ms', w: 8, h: 4, rot: '310deg', color: '#00FF88' },
  { x: '-118px', y: '108px', delay: '95ms', w: 7, h: 5, rot: '-190deg', color: '#FEF08A' },
  { x: '122px', y: '98px', delay: '25ms', w: 8, h: 5, rot: '240deg', color: '#FACC15' },
  { x: '-18px', y: '-148px', delay: '45ms', w: 9, h: 5, rot: '150deg', color: '#FACC15' },
  { x: '26px', y: '-140px', delay: '105ms', w: 6, h: 6, rot: '-280deg', color: '#FFFFFF' },
  { x: '-68px', y: '-132px', delay: '80ms', w: 7, h: 4, rot: '300deg', color: '#34D399' },
  { x: '72px', y: '-128px', delay: '60ms', w: 7, h: 5, rot: '-220deg', color: '#F59E0B' },
  { x: '-152px', y: '56px', delay: '120ms', w: 6, h: 4, rot: '195deg', color: '#FFFFFF' },
  { x: '150px', y: '52px', delay: '110ms', w: 6, h: 5, rot: '-245deg', color: '#00FF88' },
  { x: '-40px', y: '136px', delay: '85ms', w: 8, h: 4, rot: '270deg', color: '#FACC15' },
  { x: '44px', y: '132px', delay: '65ms', w: 6, h: 6, rot: '-160deg', color: '#34D399' },
  { x: '-96px', y: '-68px', delay: '135ms', w: 5, h: 5, rot: '340deg', color: '#FEF08A' },
  { x: '96px', y: '-66px', delay: '125ms', w: 6, h: 4, rot: '-310deg', color: '#00FF88' },
  { x: '-110px', y: '20px', delay: '145ms', w: 5, h: 5, rot: '215deg', color: '#FACC15' },
  { x: '112px', y: '22px', delay: '155ms', w: 5, h: 5, rot: '-205deg', color: '#FFFFFF' },
];

export function LevelUpModal({
  level,
  xp,
  nextLevel,
  xpNeededForNext,
  onClose,
}: LevelUpModalProps) {
  useEffect(() => {
    if (!level) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [level, onClose]);

  if (!level) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050706]/82 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up-title"
      onClick={onClose}
    >
      <div className="relative w-full max-w-md flex items-center justify-center">
        {/* Expanding dual emerald/gold ring & confetti burst */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="h-64 w-64 rounded-full border-2 border-[#FACC15]/75 animate-evo-burst-ring" />
          <div
            className="absolute h-56 w-56 rounded-full border-2 border-[#00FF88]/70 animate-evo-burst-ring"
            style={{ animationDelay: '120ms' }}
          />
          {CONFETTI.map((c, idx) => (
            <span
              key={idx}
              className="absolute rounded-[2px] animate-evo-confetti"
              style={
                {
                  width: c.w,
                  height: c.h,
                  backgroundColor: c.color,
                  boxShadow: `0 0 12px ${c.color}`,
                  animationDelay: c.delay,
                  '--spark-x': c.x,
                  '--spark-y': c.y,
                  '--spark-rot': c.rot,
                } as CSSProperties
              }
            />
          ))}
        </div>

        {/* Double-Bordered Liquid Glass Celebratory Card */}
        <div
          className="glass-modal-levelup animate-evo-scale-in w-full rounded-3xl p-7 sm:p-8 text-center"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar celebração de nível"
            className="btn-glow-icon absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#A3B3A9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#FACC15]/75 bg-gradient-to-br from-[#FACC15]/25 via-[#00FF88]/18 to-[#050706]/60"
            style={{
              boxShadow: `0 0 28px ${level.glow}, 0 0 18px rgba(0, 255, 136, 0.35)`,
            }}
          >
            <Sparkles className="h-10 w-10 text-[#FEF08A]" aria-hidden="true" />
          </div>

          <p className="mt-5 text-xs font-mono-num font-bold tracking-[0.22em] text-[#FACC15]">
            LEVEL UP · PATAMAR {level.tierName.toUpperCase()}
          </p>

          <h2
            id="level-up-title"
            className="mt-2.5 font-display text-xl sm:text-2xl font-extrabold leading-snug text-[#F4F7F4] [text-wrap:balance]"
          >
            Parabéns! Você está evoluindo! Nível {level.level} desbloqueado —{' '}
            <span style={{ color: level.accent }}>{level.title}</span> (Patamar {level.tierName})
          </h2>

          <div className="mt-5 inline-flex flex-wrap items-baseline justify-center gap-2">
            <span
              className="font-display text-4xl sm:text-5xl font-extrabold font-mono-num text-[#FACC15]"
              style={{ textShadow: '0 0 22px rgba(250, 204, 21, 0.45)' }}
            >
              Nível {level.level}
            </span>
            <span className="font-mono-num text-xl font-bold text-[#A3B3A9]">/ 33</span>
          </div>

          <p className="mt-1 text-xs font-medium" style={{ color: level.accent }}>
            {level.tierName} · {level.tierSubtitle}
          </p>

          {/* Progress Summary Block across all 5 pillars */}
          <div className="glass-subtile mt-6 rounded-2xl p-4 text-left space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#A3B3A9]">Saldo total de XP</span>
              <span className="font-mono-num font-bold text-[#FACC15]">
                {formatNumber(xp.total)} XP
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1.5 border-t border-[#34D399]/18 pt-2.5 font-mono-num text-[#A3B3A9]">
              <span>
                Physical: <strong className="text-[#F4F7F4]">{xp.physical + xp.squats}</strong>
              </span>
              <span>
                Mindfullness:{' '}
                <strong className="text-[#F4F7F4]">{xp.mindset + xp.booksMindfulness}</strong>
              </span>
              <span>
                Mind Set: <strong className="text-[#F4F7F4]">{xp.mindSetStudy}</strong>
              </span>
              <span>
                Hydration: <strong className="text-[#F4F7F4]">{xp.hydration}</strong>
              </span>
              <span>
                Money: <strong className="text-[#F4F7F4]">{xp.money}</strong>
              </span>
              <span>
                Vídeos: <strong className="text-[#F4F7F4]">{xp.videos}</strong>
              </span>
              <span>
                Metafísica: <strong className="text-[#F4F7F4]">{xp.metaphysics}</strong>
              </span>
            </div>
            {nextLevel && xpNeededForNext !== null && (
              <div className="flex items-center justify-between border-t border-[#34D399]/18 pt-2.5 text-[#A3B3A9]">
                <span>Próximo: {nextLevel.title}</span>
                <span className="font-mono-num text-[#F4F7F4]">
                  Faltam {formatNumber(xpNeededForNext)} XP
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-glow-primary mt-6 min-h-[50px] w-full inline-flex items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold"
          >
            <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Continuar evoluindo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
