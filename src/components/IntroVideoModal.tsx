import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { playClickSound, unlockAudio } from '../lib/audio';
import { PILLAR_VIDEOS } from '../lib/evolution';

interface IntroVideoModalProps {
  soundEnabled: boolean;
  onComplete: () => void;
}

const FADE_OUT_MS = 520;
const FALLBACK_MAX_MS = 22000;

export function IntroVideoModal({ soundEnabled, onComplete }: IntroVideoModalProps) {
  const [fading, setFading] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const exitingRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const fadeTimerRef = useRef<number | undefined>(undefined);

  onCompleteRef.current = onComplete;

  const finishIntro = useCallback(
    (withClick = false) => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      if (withClick) {
        unlockAudio();
        playClickSound(soundEnabled);
      }
      setFading(true);
      fadeTimerRef.current = window.setTimeout(() => {
        onCompleteRef.current();
      }, FADE_OUT_MS);
    },
    [soundEnabled]
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finishIntro(false);
      return;
    }

    const fallbackId = window.setTimeout(() => {
      finishIntro(false);
    }, FALLBACK_MAX_MS);

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.play().catch(() => {
        // Autoplay might be blocked if unmuted; keep muted fallback or let user skip
      });
    }

    return () => {
      window.clearTimeout(fallbackId);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, [finishIntro]);

  const toggleMute = () => {
    unlockAudio();
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Abertura Evolution"
      className={`fixed inset-0 z-50 flex flex-col bg-[#050706] transition-opacity duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Clean unobstructed video stage (no text overlaid on the video) */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#050706] p-3 sm:p-5">
        <video
          ref={videoRef}
          src={PILLAR_VIDEOS.mindSetArt}
          autoPlay
          muted={muted}
          playsInline
          onEnded={() => finishIntro(false)}
          onError={() => finishIntro(false)}
          className="h-full w-full max-w-6xl object-contain rounded-2xl"
        />
      </div>

      {/* Controls cleanly BELOW the video frame */}
      <div className="shrink-0 border-t border-[#34D399]/18 bg-[#050706]/95 px-4 py-3.5 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Ativar áudio do vídeo' : 'Silenciar áudio do vídeo'}
            className="btn-glow-secondary min-h-[44px] inline-flex items-center gap-2 rounded-xl px-4 text-xs font-semibold text-[#A3B3A9] hover:text-[#F4F7F4]"
          >
            {muted ? (
              <>
                <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Ativar áudio</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-[#00FF88] shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline text-[#00FF88]">Áudio ativo</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => finishIntro(true)}
            className="btn-glow-primary min-h-[44px] inline-flex items-center gap-2 rounded-xl px-5 text-xs sm:text-sm font-bold whitespace-nowrap"
          >
            <span>Entrar no Evolution</span>
            <ArrowRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
