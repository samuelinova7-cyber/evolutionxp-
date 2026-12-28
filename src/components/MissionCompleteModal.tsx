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
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#050706]/80 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-complete-title"
      onClick={onClose}
    >
      <div
        className="glass-modal animate-evo-scale-in animate-evo-level-pulse w-full max-w-md overflow-hidden rounded-3xl p-7 sm:p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar aviso de conclusão"
          className="btn-glow-icon absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#A3B3A9]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Trophy emblem */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-[#00FF88]/55 bg-[#00FF88]/15 evo-neon-glow">
          <Trophy className="h-10 w-10 text-[#00FF88]" aria-hidden="true" />
        </div>

        <p className="mt-6 text-xs font-mono-num font-bold tracking-[0.2em] text-[#34D399]">
          CONQUISTA DESBLOQUEADA
        </p>

        <h2
          id="mission-complete-title"
          className="mt-2 font-display text-3xl sm:text-[34px] font-extrabold tracking-tight text-[#F4F7F4]"
        >
          MISSÃO CONCLUÍDA
        </h2>

        <div
          className="mt-5 font-display text-5xl font-extrabold tracking-tight text-[#00FF88] font-mono-num"
          style={{ textShadow: '0 0 24px rgba(0, 255, 136, 0.45)' }}
        >
          +{TOTAL_MISSION_GOAL + MISSION_COMPLETION_BONUS_XP} XP
        </div>

        <p className="mt-2 text-xs font-mono-num text-[#A3B3A9]">
          {TOTAL_MISSION_GOAL} XP pelas repetições · +{MISSION_COMPLETION_BONUS_XP} XP bônus de conclusão
        </p>

        <p className="mt-5 text-sm leading-relaxed text-[#F4F7F4]/92">
          Você completou as 100 repetições. Excelente trabalho!
        </p>

        {leveledUpTo ? (
          <div className="glass-subtile mt-5 rounded-xl border-[#00FF88]/45 px-4 py-3 text-sm">
            <div className="flex items-center justify-center gap-1.5 font-semibold text-[#00FF88]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              <span>Parabéns! Você está evoluindo — Nível {leveledUpTo.level} desbloqueado!</span>
            </div>
            <p className="mt-1 text-[#F4F7F4]">
              Nível {leveledUpTo.code} · {leveledUpTo.title}
            </p>
          </div>
        ) : (
          <div className="mt-5 text-xs text-[#A3B3A9]">
            Nível {currentLevel.code} · {currentLevel.title} · {totalXp.toLocaleString('pt-BR')} XP acumulados
          </div>
        )}

        <div className="mt-7 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onStartNewMission}
            className="btn-glow-primary flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Nova missão</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-glow-secondary flex-1 min-h-[48px] inline-flex items-center justify-center rounded-xl px-5 text-sm font-semibold whitespace-nowrap"
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}
