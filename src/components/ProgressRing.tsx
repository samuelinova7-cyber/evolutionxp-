interface ProgressRingProps {
  percent: number;
  currentReps: number;
  goalReps: number;
  size?: number;
}

export function ProgressRing({
  percent,
  currentReps,
  goalReps,
  size = 188,
}: ProgressRingProps) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const dashOffset = circumference * (1 - clamped / 100);
  const isComplete = clamped >= 100;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Conclusão total: ${clamped}%`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <defs>
          <linearGradient id="evoRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="55%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#00FF88" />
          </linearGradient>
          <filter id="evoRingGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Glass recessed track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(16, 185, 129, 0.14)"
          strokeWidth={strokeWidth}
        />

        {/* Subtle luminous tick ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius - 13}
          fill="none"
          stroke="rgba(52, 211, 153, 0.28)"
          strokeWidth="1"
          strokeDasharray="2 7"
          opacity="0.75"
        />

        {/* Active progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#evoRingGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          filter={clamped > 0 ? 'url(#evoRingGlow)' : undefined}
          className="transition-[stroke-dashoffset] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        />
      </svg>

      {/* Center metric */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`font-display font-extrabold tracking-tight leading-none font-mono-num transition-colors duration-200 ${
            isComplete ? 'text-[#00FF88]' : 'text-[#F4F7F4]'
          }`}
          style={{
            fontSize: size >= 170 ? '2.75rem' : '2.1rem',
            textShadow: isComplete ? '0 0 24px rgba(0, 255, 136, 0.45)' : undefined,
          }}
        >
          {clamped}%
        </span>
        <span className="mt-2 text-xs font-mono-num text-[#A3B3A9]">
          {currentReps} / {goalReps} reps
        </span>
        {isComplete && (
          <span className="mt-1 text-[11px] font-semibold tracking-wide text-[#00FF88]">
            Concluída
          </span>
        )}
      </div>
    </div>
  );
}
