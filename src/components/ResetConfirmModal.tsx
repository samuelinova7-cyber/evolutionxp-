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
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#050706]/80 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-modal animate-evo-scale-in w-full max-w-md rounded-2xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cancelar"
          className="btn-glow-icon absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#A3B3A9]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <h2
          id="reset-modal-title"
          className="font-display text-xl font-bold tracking-tight text-[#F4F7F4] pr-10"
        >
          Reiniciar missão
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#A3B3A9]">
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
            className={`min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold ${
              hasActiveReps
                ? 'btn-glow-primary'
                : 'glass-subtile text-[#A3B3A9]/45 cursor-not-allowed'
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
              className="btn-glow-secondary min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 text-xs font-semibold text-[#A3B3A9] hover:border-[#FF2929]/55 hover:text-[#FF6B6B]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Zerar todo o progresso e XP</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full inline-flex items-center justify-center rounded-xl px-5 text-sm font-medium text-[#A3B3A9] transition-colors hover:text-[#F4F7F4]"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
