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

const SPARKS = [
  { x: '-115px', y: '-85px', delay: '0ms', size: 6 },
  { x: '110px', y: '-90px', delay: '40ms', size: 7 },
  { x: '-145px', y: '-10px', delay: '80ms', size: 5 },
  { x: '148px', y: '-12px', delay: '60ms', size: 6 },
  { x: '-96px', y: '88px', delay: '100ms', size: 6 },
  { x: '98px', y: '82px', delay: '20ms', size: 5 },
  { x: '0px', y: '-120px', delay: '50ms', size: 8 },
  { x: '-48px', y: '-112px', delay: '120ms', size: 5 },
  { x: '52px', y: '-108px', delay: '90ms', size: 5 },
  { x: '-128px', y: '44px', delay: '130ms', size: 4 },
  { x: '126px', y: '46px', delay: '110ms', size: 4 },
  { x: '4px', y: '114px', delay: '70ms', size: 6 },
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050706]/80 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up-title"
      onClick={onClose}
    >
      <div className="relative w-full max-w-md flex items-center justify-center">
        {/* Micro-celebration expanding glow ring & flying sparks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="h-64 w-64 rounded-full border-2 border-[#00FF88]/70 animate-evo-burst-ring" />
          {SPARKS.map((s, idx) => (
            <span
              key={idx}
              className="absolute rounded-full bg-[#00FF88] animate-evo-spark"
              style={
                {
                  width: s.size,
                  height: s.size,
                  boxShadow: '0 0 12px #00FF88',
                  animationDelay: s.delay,
                  '--spark-x': s.x,
                  '--spark-y': s.y,
                } as CSSProperties
              }
            />
          ))}
        </div>

        {/* Liquid Glass Celebratory Card */}
        <div
          className="glass-modal animate-evo-scale-in animate-evo-level-pulse w-full rounded-3xl p-7 sm:p-8 text-center"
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

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-[#00FF88]/60 bg-[#00FF88]/15 evo-neon-glow">
            <Sparkles className="h-10 w-10 text-[#00FF88]" aria-hidden="true" />
          </div>

          <p className="mt-6 text-xs font-mono-num font-bold tracking-[0.22em] text-[#34D399]">
            LEVEL UP · EVOLUÇÃO DESBLOQUEADA
          </p>

          <h2
            id="level-up-title"
            className="mt-2 font-display text-2xl sm:text-[28px] font-extrabold leading-tight text-[#F4F7F4] [text-wrap:balance]"
          >
            Parabéns! Você está evoluindo — Nível {level.level} desbloqueado!
          </h2>

          <div className="mt-5 inline-flex items-baseline gap-2.5">
            <span className="font-display text-4xl sm:text-5xl font-extrabold font-mono-num text-[#00FF88]">
              Nível {level.code}
            </span>
            <span className="text-xl font-bold text-[#F4F7F4]">· {level.title}</span>
          </div>

          {/* Progress Summary Block */}
          <div className="glass-subtile mt-6 rounded-2xl p-4 text-left space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#A3B3A9]">Saldo total de XP</span>
              <span className="font-mono-num font-bold text-[#00FF88]">
                {formatNumber(xp.total)} XP
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-[#34D399]/18 pt-2.5 font-mono-num text-[#A3B3A9]">
              <span>
                Physical: <strong className="text-[#F4F7F4]">{xp.physical}</strong>
              </span>
              <span>
                Mindset: <strong className="text-[#F4F7F4]">{xp.mindset}</strong>
              </span>
              <span>
                Hydration: <strong className="text-[#F4F7F4]">{xp.hydration}</strong>
              </span>
              <span>
                Money: <strong className="text-[#F4F7F4]">{xp.money}</strong>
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
