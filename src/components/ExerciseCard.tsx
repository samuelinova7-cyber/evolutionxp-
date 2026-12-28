import { Check, Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EXERCISE_GOAL, type ExerciseId, type SetLogEntry } from '../lib/evolution';

interface ExerciseCardProps {
  id: ExerciseId;
  indexLabel: string;
  title: string;
  subtitle: string;
  count: number;
  goal?: number;
  sets: SetLogEntry[];
  onAdd: (exercise: ExerciseId, amount: number) => void;
  onRemove: (exercise: ExerciseId) => void;
}

interface FloatingBadge {
  id: number;
  text: string;
}

export function ExerciseCard({
  id,
  indexLabel,
  title,
  subtitle,
  count,
  goal = EXERCISE_GOAL,
  sets,
  onAdd,
  onRemove,
}: ExerciseCardProps) {
  const remaining = Math.max(0, goal - count);
  const percent = Math.min(100, Math.round((count / goal) * 100));
  const isComplete = count >= goal;

  const [popKey, setPopKey] = useState(0);
  const [floatingBadges, setFloatingBadges] = useState<FloatingBadge[]>([]);
  const badgeSeq = useRef(0);
  const prevCountRef = useRef(count);

  useEffect(() => {
    const delta = count - prevCountRef.current;
    if (delta > 0) {
      setPopKey((k) => k + 1);
      const badgeId = ++badgeSeq.current;
      setFloatingBadges((prev) => [...prev.slice(-3), { id: badgeId, text: `+${delta} XP` }]);
      const timer = window.setTimeout(() => {
        setFloatingBadges((prev) => prev.filter((item) => item.id !== badgeId));
      }, 780);
      prevCountRef.current = count;
      return () => window.clearTimeout(timer);
    }
    prevCountRef.current = count;
  }, [count]);

  const exerciseSets = sets.filter((s) => s.exercise === id);
  const recentSets = exerciseSets.slice(-6);

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl p-5 sm:p-6 transition-all duration-200 ${
        isComplete ? 'glass-panel-strong' : 'glass-panel'
      }`}
    >
      {/* Floating XP feedback */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-6 flex flex-col items-end gap-1"
      >
        {floatingBadges.map((badge) => (
          <span
            key={badge.id}
            className="font-mono-num text-xs font-bold text-[#00FF88] animate-evo-float-xp"
            style={{ textShadow: '0 0 12px rgba(0, 255, 136, 0.7)' }}
          >
            {badge.text}
          </span>
        ))}
      </div>

      {/* Top header */}
      <div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#A3B3A9]">
            <span className="font-mono-num font-semibold text-[#34D399]">
              Exercício {indexLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>Meta {goal}</span>
          </div>
          {isComplete && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00FF88]">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Meta concluída
            </span>
          )}
        </div>

        <h3 className="mt-2 font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#F4F7F4]">
          {title}
        </h3>
        <p className="mt-1 text-sm text-[#A3B3A9]">{subtitle}</p>

        {/* Big counter + percentage */}
        <div className="mt-6 flex items-baseline justify-between gap-4">
          <div
            key={popKey}
            className="flex items-baseline gap-1.5 animate-evo-rep-pop origin-left"
          >
            <span
              className={`font-display text-5xl sm:text-[54px] font-extrabold leading-none tracking-tight font-mono-num ${
                isComplete ? 'text-[#00FF88]' : 'text-[#F4F7F4]'
              }`}
            >
              {count}
            </span>
            <span className="font-mono-num text-xl font-medium text-[#A3B3A9]">/ {goal}</span>
          </div>

          <div className="text-right">
            <div className="font-mono-num text-base font-bold text-[#F4F7F4]">{percent}%</div>
            <div className="mt-0.5 text-xs text-[#A3B3A9]">
              {isComplete
                ? 'Sem pendências'
                : remaining === 1
                  ? 'Falta 1 repetição'
                  : `Faltam ${remaining} repetições`}
            </div>
          </div>
        </div>

        {/* Luminous emerald progress bar */}
        <div className="mt-4">
          <div className="evo-progress-track h-2.5 w-full overflow-hidden rounded-full">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                percent > 0 ? 'evo-neon-bar-glow' : ''
              }`}
              style={{
                background: 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                transform: `scaleX(${percent / 100})`,
              }}
            />
          </div>
        </div>

        {/* Recent sets inline metadata */}
        <div className="mt-4 min-h-[20px] flex items-center justify-between gap-2 text-xs text-[#A3B3A9]">
          {recentSets.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-num">
              <span className="text-[#A3B3A9] font-sans">Séries:</span>
              {recentSets.map((entry, idx) => (
                <span key={entry.id} className="inline-flex items-center gap-2 text-[#F4F7F4]/90">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#34D399]/30">
                      ·
                    </span>
                  )}
                  +{entry.amount}
                </span>
              ))}
            </div>
          ) : (
            <span>Divida em quantas séries precisar.</span>
          )}
        </div>
      </div>

      {/* Action buttons — luminous shimmer & tactile press */}
      <div className="mt-6 flex items-stretch gap-2.5">
        <button
          type="button"
          onClick={() => onAdd(id, 1)}
          disabled={isComplete}
          className={`flex-1 min-h-[50px] inline-flex items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00FF88] ${
            isComplete
              ? 'glass-subtile text-[#A3B3A9]/55 cursor-not-allowed'
              : 'btn-glow-primary'
          }`}
        >
          <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          <span>1 repetição</span>
        </button>

        <button
          type="button"
          onClick={() => onAdd(id, 5)}
          disabled={isComplete}
          className={`flex-1 min-h-[50px] inline-flex items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00FF88] ${
            isComplete
              ? 'glass-subtile text-[#A3B3A9]/55 cursor-not-allowed'
              : 'btn-glow-secondary'
          }`}
        >
          <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          <span>{remaining > 0 && remaining < 5 ? `${remaining} restantes` : '5 repetições'}</span>
        </button>

        <button
          type="button"
          onClick={() => onRemove(id)}
          disabled={count <= 0}
          aria-label={`Remover 1 repetição de ${title}`}
          title="Desfazer 1 repetição"
          className={`min-h-[50px] min-w-[50px] inline-flex items-center justify-center rounded-xl shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00FF88] ${
            count <= 0
              ? 'glass-subtile text-[#A3B3A9]/35 cursor-not-allowed'
              : 'btn-glow-icon text-[#A3B3A9]'
          }`}
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
