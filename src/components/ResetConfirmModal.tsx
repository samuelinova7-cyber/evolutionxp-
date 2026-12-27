import { RotateCcw, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';

interface ResetConfirmModalProps {
  open: boolean;
  hasActiveReps: boolean;
  hasHistory: boolean;
  onClose: () => void;
  onRestartMission: () => void;
  onFullReset: () => void;
}

export function ResetConfirmModal({
  open,
  hasActiveReps,
  hasHistory,
  onClose,
  onRestartMission,
  onFullReset,
}: ResetConfirmModalProps) {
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
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#050706]/82 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-[#26332A] bg-[#101612] p-6 sm:p-7 animate-evo-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cancelar"
          className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#9AA69D] transition-colors hover:bg-[#151D17] hover:text-[#F4F7F4] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <h2
          id="reset-modal-title"
          className="font-display text-xl font-bold tracking-tight text-[#F4F7F4] pr-10"
        >
          Reiniciar missão
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#9AA69D]">
          Os contadores de Flexões e Barras voltam para 0/50 para uma nova sessão. Seu XP e nível
          conquistados são mantidos automaticamente.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              onRestartMission();
              onClose();
            }}
            disabled={!hasActiveReps}
            className={`min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14] ${
              hasActiveReps
                ? 'bg-[#39FF14] text-[#050706] hover:bg-[#52FF2E] evo-neon-glow active:scale-[0.98]'
                : 'bg-[#151D17] text-[#9AA69D]/50 border border-[#26332A] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reiniciar missão atual (manter XP)</span>
          </button>

          {hasHistory && (
            <button
              type="button"
              onClick={() => {
                onFullReset();
                onClose();
              }}
              className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#26332A] bg-[#151D17] px-5 text-xs font-semibold text-[#9AA69D] transition-colors hover:border-[#FF2929]/50 hover:text-[#FF6B6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF2929]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Zerar todo o progresso e XP</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full inline-flex items-center justify-center rounded-xl px-5 text-sm font-medium text-[#9AA69D] transition-colors hover:text-[#F4F7F4]"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
