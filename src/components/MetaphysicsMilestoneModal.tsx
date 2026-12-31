import { ArrowUpRight, Sparkles, X } from 'lucide-react';
import { type CSSProperties, useEffect } from 'react';
import {
  getCycleInfoForDays,
  METAPHYSICS_CYCLE_BONUS_XP,
} from '../lib/evolution';

interface MetaphysicsMilestoneModalProps {
  milestoneDays: number | null;
  onClose: () => void;
}

const BURST_PARTICLES = [
  { x: '-140px', y: '-120px', delay: '0ms', color: '#EF4444' },
  { x: '135px', y: '-115px', delay: '40ms', color: '#F97316' },
  { x: '-165px', y: '-15px', delay: '80ms', color: '#FACC15' },
  { x: '165px', y: '-10px', delay: '60ms', color: '#10B981' },
  { x: '-120px', y: '110px', delay: '100ms', color: '#38BDF8' },
  { x: '125px', y: '102px', delay: '30ms', color: '#6366F1' },
  { x: '0px', y: '-155px', delay: '20ms', color: '#A855F7' },
  { x: '-65px', y: '-140px', delay: '75ms', color: '#00FF88' },
  { x: '70px', y: '-136px', delay: '55ms', color: '#FEF08A' },
  { x: '-148px', y: '56px', delay: '110ms', color: '#A855F7' },
  { x: '148px', y: '54px', delay: '95ms', color: '#00FF88' },
  { x: '-38px', y: '138px', delay: '85ms', color: '#FACC15' },
  { x: '42px', y: '136px', delay: '65ms', color: '#38BDF8' },
  { x: '-96px', y: '-68px', delay: '130ms', color: '#FFFFFF' },
  { x: '96px', y: '-64px', delay: '120ms', color: '#00FF88' },
];

export function MetaphysicsMilestoneModal({
  milestoneDays,
  onClose,
}: MetaphysicsMilestoneModalProps) {
  useEffect(() => {
    if (milestoneDays === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [milestoneDays, onClose]);

  if (milestoneDays === null) return null;

  const info = getCycleInfoForDays(milestoneDays);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050706]/84 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="metaphysics-milestone-title"
      onClick={onClose}
    >
      <div className="relative w-full max-w-md flex items-center justify-center">
        {/* Expanding chakra rings & luminous particle burst */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="h-64 w-64 rounded-full border-2 border-[#A855F7]/70 animate-evo-burst-ring" />
          <div
            className="absolute h-56 w-56 rounded-full border-2 border-[#00FF88]/75 animate-evo-burst-ring"
            style={{ animationDelay: '130ms' }}
          />
          <div
            className="absolute h-48 w-48 rounded-full border-2 border-[#FACC15]/70 animate-evo-burst-ring"
            style={{ animationDelay: '260ms' }}
          />
          {BURST_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="absolute h-2 w-2 rounded-full animate-evo-confetti"
              style={
                {
                  backgroundColor: p.color,
                  boxShadow: `0 0 14px ${p.color}`,
                  animationDelay: p.delay,
                  '--spark-x': p.x,
                  '--spark-y': p.y,
                  '--spark-rot': '180deg',
                } as CSSProperties
              }
            />
          ))}
        </div>

        {/* Celebratory Liquid Glass Card */}
        <div
          className="glass-modal-levelup animate-evo-scale-in w-full rounded-3xl p-7 sm:p-8 text-center"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar celebração de ciclo"
            className="btn-glow-icon absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#A3B3A9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#A855F7]/75 bg-gradient-to-br from-[#A855F7]/30 via-[#00FF88]/22 to-[#FACC15]/20"
            style={{
              boxShadow: '0 0 34px rgba(168, 85, 247, 0.5), 0 0 22px rgba(0, 255, 136, 0.35)',
            }}
          >
            <Sparkles className="h-10 w-10 text-[#FEF08A]" aria-hidden="true" />
          </div>

          <p className="mt-5 text-xs font-mono-num font-bold tracking-[0.22em] text-[#00FF88]">
            CICLO {info.cycleNumber} DESBLOQUEADO · {milestoneDays} DIAS
          </p>

          <h2
            id="metaphysics-milestone-title"
            className="mt-2.5 font-display text-xl sm:text-2xl font-extrabold leading-snug text-[#F4F7F4] [text-wrap:balance]"
          >
            Parabéns! Você completou {milestoneDays} dias — Ciclo {info.cycleNumber} da Kundalini
            Desbloqueado!
          </h2>

          <p className="mt-2 text-sm text-[#A3B3A9]">
            <strong className="text-[#F4F7F4]">{info.title}</strong> · {info.subtitle}
          </p>

          <div className="glass-subtile mt-6 rounded-2xl p-4 flex items-center justify-between text-xs">
            <span className="text-[#A3B3A9]">Bônus de maestria energética</span>
            <span
              className="font-mono-num text-base font-extrabold text-[#FEF08A]"
              style={{ textShadow: '0 0 12px rgba(250, 204, 21, 0.55)' }}
            >
              +{METAPHYSICS_CYCLE_BONUS_XP} XP
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-glow-primary mt-6 min-h-[50px] w-full inline-flex items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold"
          >
            <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Continuar ascensão</span>
          </button>
        </div>
      </div>
    </div>
  );
}
