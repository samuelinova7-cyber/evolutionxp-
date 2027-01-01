import { useCallback, useEffect, useRef, useState } from 'react';
import { PILLAR_VIDEOS } from '../lib/evolution';

interface IntroVideoModalProps {
  soundEnabled: boolean;
  onComplete: () => void;
}

const FADE_OUT_MS = 520;
const FALLBACK_MAX_MS = 22000;

export function IntroVideoModal({ onComplete }: IntroVideoModalProps) {
  const [fading, setFading] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const exitingRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const fadeTimerRef = useRef<number | undefined>(undefined);

  onCompleteRef.current = onComplete;

  const finishIntro = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setFading(true);
    fadeTimerRef.current = window.setTimeout(() => {
      onCompleteRef.current();
    }, FADE_OUT_MS);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finishIntro();
      return;
    }

    const fallbackId = window.setTimeout(() => {
      finishIntro();
    }, FALLBACK_MAX_MS);

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.play().catch(() => {
        // Fallback timeout will gracefully transition into the app
      });
    }

    return () => {
      window.clearTimeout(fallbackId);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, [finishIntro]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Abertura Evolution"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#050706] p-3 sm:p-5 transition-opacity duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <video
        ref={videoRef}
        src={PILLAR_VIDEOS.mindSetArt}
        autoPlay
        muted
        playsInline
        onEnded={finishIntro}
        onError={finishIntro}
        className="h-full w-full max-w-6xl object-contain rounded-2xl"
      />
    </div>
  );
}
