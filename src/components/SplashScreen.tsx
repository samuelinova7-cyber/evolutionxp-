import { useEffect, useRef, useState } from 'react';
import { playStartupSound, unlockAudio } from '../lib/audio';

interface SplashScreenProps {
  soundEnabled: boolean;
  onComplete: () => void;
}

const LOADING_DURATION_MS = 3500;
const COMPLETE_HOLD_MS = 320;
const FADE_OUT_MS = 560;

export function SplashScreen({ soundEnabled, onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'enter' | 'loading' | 'fading'>('enter');
  const soundPlayedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const soundEnabledRef = useRef(soundEnabled);

  onCompleteRef.current = onComplete;
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    const enterTimer = window.setTimeout(() => {
      setPhase('loading');
    }, 80);

    const startTime = performance.now();
    let rafId = 0;
    let holdTimer: number | undefined;
    let doneTimer: number | undefined;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / LOADING_DURATION_MS);
      // Smooth progressive curve with subtle system-initialization pacing
      const eased =
        linear < 0.72
          ? (linear / 0.72) * 0.76 + Math.sin((linear / 0.72) * Math.PI * 2) * 0.012
          : 0.76 + ((linear - 0.72) / 0.28) * 0.24;
      const clamped = Math.min(1, Math.max(0, linear >= 1 ? 1 : eased));
      setProgress(Math.round(clamped * 100));

      if (linear < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setProgress(100);
        if (!soundPlayedRef.current) {
          soundPlayedRef.current = true;
          playStartupSound(soundEnabledRef.current);
        }
        holdTimer = window.setTimeout(() => {
          setPhase('fading');
          doneTimer = window.setTimeout(() => {
            onCompleteRef.current();
          }, FADE_OUT_MS);
        }, COMPLETE_HOLD_MS);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(enterTimer);
      window.cancelAnimationFrame(rafId);
      if (holdTimer) window.clearTimeout(holdTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, []);

  const handleInteractionUnlock = () => {
    unlockAudio();
  };

  const scaleValue = Math.max(0, Math.min(1, progress / 100));
  const isVisible = phase !== 'enter';
  const isFading = phase === 'fading';

  return (
    <div
      onPointerDown={handleInteractionUnlock}
      onTouchStart={handleInteractionUnlock}
      role="status"
      aria-live="polite"
      aria-label={`Carregando EVOLUTION: ${progress}%`}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] px-6 select-none transition-opacity duration-[560ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle deep crimson atmospheric glow centered behind the bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 24% at 50% 56%, rgba(255, 41, 41, 0.11), transparent 72%)',
        }}
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        {/* Brand title */}
        <h1
          className={`font-display text-[clamp(2.5rem,9vw,4.25rem)] font-extrabold tracking-[0.22em] text-[#F4F7F4] pl-[0.22em] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          EVOLUTION
        </h1>

        {/* Secondary tagline */}
        <p
          className={`mt-3 text-xs sm:text-[13px] font-medium tracking-[0.28em] text-[#8E9296] pl-[0.28em] transition-all duration-700 delay-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          DISCIPLINE IS EVERYTHING
        </p>

        {/* Loading bar section */}
        <div
          className={`mt-14 w-full transition-all duration-700 delay-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          <div className="mb-3 flex items-baseline justify-between text-[11px] font-mono-num tracking-[0.18em]">
            <span className="text-[#787C80]">INITIALIZING SYSTEM</span>
            <span className="text-sm font-semibold text-[#F4F7F4] tracking-[0.06em]">
              {progress}%
            </span>
          </div>

          {/* Neon red progress track */}
          <div className="relative h-[6px] w-full overflow-hidden rounded-full bg-[#260707] ring-1 ring-[#FF2929]/20">
            <div
              className="relative h-full w-full origin-left rounded-full bg-[#FF2929] evo-red-bar-glow transition-transform duration-75 ease-linear"
              style={{ transform: `scaleX(${scaleValue})` }}
            >
              {/* Luminous highlight sweep */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-evo-shimmer"
              />
            </div>
          </div>

          {/* Outer soft halo reflection beneath bar */}
          <div
            aria-hidden="true"
            className="mx-auto mt-1 h-4 w-full origin-left rounded-full blur-xl opacity-65 transition-transform duration-75 ease-linear"
            style={{
              background: 'linear-gradient(90deg, rgba(255,41,41,0.35), rgba(255,41,41,0.8))',
              transform: `scaleX(${scaleValue})`,
            }}
          />

          <p className="mt-4 text-[11px] font-mono-num tracking-[0.2em] text-[#6B6F73]">
            {progress >= 100 ? 'SYSTEM READY' : 'PREPARING YOUR EVOLUTION…'}
          </p>
        </div>
      </div>

      {/* Quiet bottom version mark */}
      <div
        className={`absolute bottom-8 left-0 right-0 text-center text-[10px] font-mono-num tracking-[0.24em] text-[#52565A] transition-opacity duration-700 delay-300 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        VERSION 1.0 · SYSTEM STARTUP
      </div>
    </div>
  );
}
