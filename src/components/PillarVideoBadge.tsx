import { Sparkles } from 'lucide-react';
import { useState } from 'react';

interface PillarVideoBadgeProps {
  src: string;
  label: string;
  className?: string;
}

/**
 * Framed liquid-glass looping MP4 showcase badge for pillar headers.
 * Uses muted autoplay + playsInline for smooth mobile & desktop playback,
 * with a clean gradient fallback if the remote stream fails to load.
 */
export function PillarVideoBadge({ src, label, className = '' }: PillarVideoBadgeProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-2xl border border-[#34D399]/35 bg-[#040907]/85 shadow-[0_0_26px_rgba(0,255,136,0.18),inset_0_1px_0_rgba(255,255,255,0.2)] ${className}`}
      style={{
        backdropFilter: 'blur(18px) saturate(160%)',
        WebkitBackdropFilter: 'blur(18px) saturate(160%)',
      }}
    >
      {!hasError ? (
        <video
          src={src}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-label={`Animação 3D do pilar ${label}`}
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#0e261b] via-[#07110d] to-[#050706] text-[#34D399]"
          aria-label={label}
        >
          <Sparkles className="h-6 w-6 opacity-85" aria-hidden="true" />
          <span className="text-[10px] font-mono-num uppercase tracking-widest opacity-80">
            {label}
          </span>
        </div>
      )}

      {/* Subtle glass specular reflection overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 38%, rgba(0,255,136,0.06) 100%)',
        }}
      />
    </div>
  );
}
