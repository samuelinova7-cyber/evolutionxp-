import { ArrowUpRight, RotateCcw, Trophy, X } from 'lucide-react';
import { useEffect } from 'react';
import { MISSION_COMPLETION_BONUS_XP, TOTAL_MISSION_GOAL, type LevelInfo } from '../lib/evolution';

interface MissionCompleteModalProps {
  open: boolean;
  leveledUpTo: LevelInfo | null;
  totalXp: number;
  currentLevel: LevelInfo;
  onClose: () => void;
  onStartNewMission: () => void;
}

export function MissionCompleteModal({
  open,
  leveledUpTo,
  totalXp,
  currentLevel,
  onClose,
  onStartNewMission,
}: MissionCompleteModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#050706]/85 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-complete-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#39FF14]/45 bg-[#101612] p-7 sm:p-8 text-center animate-evo-scale-in"
        style={{
          boxShadow: '0 0 60px rgba(57, 255, 20, 0.14)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar aviso de conclusão"
          className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#9AA69D] transition-colors hover:bg-[#151D17] hover:text-[#F4F7F4] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Trophy emblem */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-[#39FF14]/40 bg-[#151D17] evo-neon-glow">
          <Trophy className="h-10 w-10 text-[#39FF14]" aria-hidden="true" />
        </div>

        <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-[#12B76A]">
          CONQUISTA DESBLOQUEADA
        </p>

        <h2
          id="mission-complete-title"
          className="mt-2 font-display text-3xl sm:text-[34px] font-extrabold tracking-tight text-[#F4F7F4]"
        >
          MISSÃO CONCLUÍDA
        </h2>

        <div className="mt-5 font-display text-5xl font-extrabold tracking-tight text-[#39FF14] font-mono-num">
          +{TOTAL_MISSION_GOAL + MISSION_COMPLETION_BONUS_XP} XP
        </div>

        <p className="mt-2 text-xs font-mono-num text-[#9AA69D]">
          {TOTAL_MISSION_GOAL} XP pelas repetições · +{MISSION_COMPLETION_BONUS_XP} XP bônus de conclusão
        </p>

        <p className="mt-5 text-sm leading-relaxed text-[#F4F7F4]/90">
          Você completou as 100 repetições. Excelente trabalho!
        </p>

        {leveledUpTo ? (
          <div className="mt-5 rounded-xl border border-[#39FF14]/35 bg-[#151D17] px-4 py-3 text-sm">
            <div className="flex items-center justify-center gap-1.5 font-semibold text-[#39FF14]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              <span>Evolução de nível</span>
            </div>
            <p className="mt-1 text-[#F4F7F4]">
              Nível {leveledUpTo.code} · {leveledUpTo.title}
            </p>
          </div>
        ) : (
          <div className="mt-5 text-xs text-[#9AA69D]">
            Nível {currentLevel.code} · {currentLevel.title} · {totalXp.toLocaleString('pt-BR')} XP acumulados
          </div>
        )}

        <div className="mt-7 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onStartNewMission}
            className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#39FF14] px-5 text-sm font-bold text-[#050706] transition-all duration-150 hover:bg-[#52FF2E] active:scale-[0.98] evo-neon-glow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Nova missão</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] inline-flex items-center justify-center rounded-xl border border-[#26332A] bg-[#151D17] px-5 text-sm font-semibold text-[#F4F7F4] transition-colors duration-150 hover:border-[#9AA69D]/60 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14] whitespace-nowrap"
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}
