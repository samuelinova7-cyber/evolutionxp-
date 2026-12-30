import { useEffect, useMemo, useRef, useState } from 'react';
import { playClickSound, playStartupSound, unlockAudio } from '../lib/audio';

interface SplashScreenProps {
  soundEnabled: boolean;
  onComplete: () => void;
}

const DOT_COUNT = 96;
const RING_RADIUS = 92;
const LOADING_DURATION_MS = 2800;
const COMPLETE_HOLD_MS = 1350;
const FADE_OUT_MS = 560;
const DUST_COUNT = 190;

interface DustParticle {
  x: number;
  y: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  size: number;
  alpha: number;
  color: string;
}

export function SplashScreen({ soundEnabled, onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'ready' | 'fading'>('loading');
  const [sweepActive, setSweepActive] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const lightRef = useRef<HTMLDivElement | null>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundPlayedRef = useRef(false);
  const exitingRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const soundEnabledRef = useRef(soundEnabled);

  // Pointer & idle light state kept outside React renders for smooth 60fps
  const pointerActiveRef = useRef(false);
  const touchReleaseTimerRef = useRef<number | undefined>(undefined);
  const targetLightRef = useRef({ x: 50, y: 42 });
  const currentLightRef = useRef({ x: 50, y: 42 });
  const timersRef = useRef<number[]>([]);

  onCompleteRef.current = onComplete;
  soundEnabledRef.current = soundEnabled;

  // Precompute 96 circle positions around radius 92 starting at 12 o'clock
  const ringDots = useMemo(() => {
    return Array.from({ length: DOT_COUNT }, (_, i) => {
      const angle = -Math.PI / 2 + (i / DOT_COUNT) * Math.PI * 2;
      return {
        index: i,
        cx: Math.cos(angle) * RING_RADIUS,
        cy: Math.sin(angle) * RING_RADIUS,
      };
    });
  }, []);

  const triggerExit = (withClick = false) => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    unlockAudio();
    if (withClick) playClickSound(soundEnabledRef.current);
    setPhase('fading');
    const id = window.setTimeout(() => {
      onCompleteRef.current();
    }, FADE_OUT_MS);
    timersRef.current.push(id);
  };

  // Loading progress sequence + startup sound + diagonal shine sweep
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(100);
      setPhase('ready');
      return;
    }

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / LOADING_DURATION_MS);
      // Smooth progressive curve
      const eased = 1 - Math.pow(1 - linear, 1.45);
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (eased >= 0.55) {
        setPhase((curr) => (curr === 'loading' ? 'ready' : curr));
      }

      if (linear < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setProgress(100);
        setPhase('ready');
        setSweepActive(true);
        if (!soundPlayedRef.current) {
          soundPlayedRef.current = true;
          playStartupSound(soundEnabledRef.current);
        }
        const holdId = window.setTimeout(() => {
          triggerExit(false);
        }, COMPLETE_HOLD_MS);
        timersRef.current.push(holdId);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (touchReleaseTimerRef.current) window.clearTimeout(touchReleaseTimerRef.current);
    };
  }, []);

  // 60fps floating dust canvas + smooth cursor/idle light loop
  useEffect(() => {
    const canvas = dustCanvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = [
      '0, 255, 136',   // neon emerald
      '52, 211, 153',  // bright mint green
      '16, 185, 129',  // rich emerald
      '187, 247, 208', // crisp luminous highlight
    ];

    let width = 1;
    let height = 1;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: DustParticle[] = Array.from({ length: DUST_COUNT }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      speedY: 0.14 + Math.random() * 0.34,
      swayAmp: 0.18 + Math.random() * 0.45,
      swayFreq: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      size: 0.7 + Math.random() * 2.0,
      alpha: 0.16 + Math.random() * 0.48,
      color: idx % 7 === 0 ? palette[3] : palette[idx % 3],
    }));

    const observer = new ResizeObserver(resize);
    observer.observe(stage);

    if (prefersReduced) {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha * 0.65})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      return () => observer.disconnect();
    }

    let rafId = 0;
    let lastTime = performance.now();
    let elapsedSec = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsedSec += dt;

      // Update idle or cursor-driven light position smoothly
      if (!pointerActiveRef.current) {
        targetLightRef.current.x = 50 + Math.sin(elapsedSec * 0.45) * 20;
        targetLightRef.current.y = 42 + Math.cos(elapsedSec * 0.33) * 14;
      }

      const smooth = 1 - Math.exp(-(pointerActiveRef.current ? 5.5 : 1.8) * dt);
      currentLightRef.current.x += (targetLightRef.current.x - currentLightRef.current.x) * smooth;
      currentLightRef.current.y += (targetLightRef.current.y - currentLightRef.current.y) * smooth;

      if (lightRef.current) {
        const lx = currentLightRef.current.x.toFixed(2);
        const ly = currentLightRef.current.y.toFixed(2);
        lightRef.current.style.background = `
          radial-gradient(circle 360px at ${lx}% ${ly}%, rgba(0, 255, 136, 0.3), rgba(52, 211, 153, 0.16) 44%, transparent 76%),
          radial-gradient(circle 150px at ${lx}% ${ly}%, rgba(187, 247, 208, 0.18), transparent 72%)
        `;
      }

      // Draw ambient upward-drifting dust particles
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.speedY * (dt * 60);
        p.x += Math.sin(elapsedSec * p.swayFreq + p.phase) * p.swayAmp * (dt * 60);
        if (p.y < -6) {
          p.y = height + 6;
          p.x = Math.random() * width;
        }
        if (p.x < -6) p.x = width + 6;
        if (p.x > width + 6) p.x = -6;

        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const updatePointerTarget = (clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const nx = Math.max(0, Math.min(100, ((clientX - rect.left) / Math.max(1, rect.width)) * 100));
    const ny = Math.max(0, Math.min(100, ((clientY - rect.top) / Math.max(1, rect.height)) * 100));
    targetLightRef.current.x = nx;
    targetLightRef.current.y = ny;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as Element | null;
    if (target?.closest('button, a')) return;
    const isTouchLike =
      window.matchMedia('(max-width: 700px), (pointer: coarse)').matches || e.pointerType === 'touch';
    if (isTouchLike && e.buttons === 0) return;

    pointerActiveRef.current = true;
    updatePointerTarget(e.clientX, e.clientY);

    if (isTouchLike) {
      if (touchReleaseTimerRef.current) window.clearTimeout(touchReleaseTimerRef.current);
      touchReleaseTimerRef.current = window.setTimeout(() => {
        pointerActiveRef.current = false;
      }, 2000);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    unlockAudio();
    const target = e.target as Element | null;
    if (target?.closest('button, a')) return;
    pointerActiveRef.current = true;
    updatePointerTarget(e.clientX, e.clientY);
    if (touchReleaseTimerRef.current) window.clearTimeout(touchReleaseTimerRef.current);
    touchReleaseTimerRef.current = window.setTimeout(() => {
      pointerActiveRef.current = false;
    }, 2000);
  };

  const handlePointerCancel = () => {
    if (touchReleaseTimerRef.current) window.clearTimeout(touchReleaseTimerRef.current);
    pointerActiveRef.current = false;
  };

  const isReady = phase === 'ready' || phase === 'fading';
  const isFading = phase === 'fading';
  const activeDotsCount = Math.round((progress / 100) * DOT_COUNT);
  const paddedProgress = String(progress).padStart(3, '0');

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerCancel={handlePointerCancel}
      role="status"
      aria-live="polite"
      className={`evo-splash-shell fixed inset-0 z-50 select-none overflow-y-auto md:overflow-hidden transition-opacity duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="evo-splash-layout" data-phase={isReady ? 'ready' : 'loading'}>
        {/* Interactive Particle Bust Stage + Dust + Cursor Light */}
        <div
          ref={stageRef}
          aria-hidden="true"
          className="evo-splash-stage-wrap absolute inset-0 z-[1]"
        >
          {/* Supplied Desktop/Mobile Particle-Bust Portrait */}
          <div
            className="evo-splash-stage absolute inset-0 transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              opacity: isReady ? 0.96 : 0.42 + (progress / 100) * 0.45,
              transform: isReady ? 'scale(1)' : 'scale(1.035)',
            }}
          />

          {/* Neon green color tint overlay over the particle-bust portrait */}
          <div
            className="pointer-events-none absolute inset-0 mix-blend-color"
            style={{
              background:
                'radial-gradient(ellipse 68% 72% at 50% 48%, rgba(0, 255, 136, 0.85) 0%, rgba(16, 185, 129, 0.65) 58%, rgba(5, 9, 6, 0.4) 100%)',
              opacity: 0.62,
            }}
          />

          {/* Subtle emerald atmospheric bloom around center bust */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 46% 52% at 50% 46%, rgba(0, 255, 136, 0.18) 0%, rgba(16, 185, 129, 0.06) 52%, transparent 78%)',
            }}
          />

          {/* Subtle vignette to preserve clean reading contrast on side copy */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 64% 68% at 50% 48%, transparent 28%, rgba(5, 9, 6, 0.72) 86%, rgba(5, 9, 6, 0.95) 100%)',
            }}
          />

          {/* Cursor-driven / Idle Luminous Light Layer */}
          <div
            ref={lightRef}
            className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-500"
          />

          {/* Diagonal Shine Sweep upon completion */}
          {sweepActive && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div
                className="animate-evo-splash-sweep absolute inset-y-0 w-[38%]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(0,255,136,0.28) 48%, rgba(52,211,153,0.18) 62%, transparent 100%)',
                }}
              />
            </div>
          )}

          {/* Ambient floating dust particles canvas */}
          <canvas ref={dustCanvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

          {/* 96-Dot Circular Ring Loader overlaid on stage */}
          <div
            role="progressbar"
            aria-label="Carregando o EVOLUTION"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className={`pointer-events-none absolute inset-0 z-[5] flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              progress >= 100 ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
            }`}
            style={{ transitionDelay: progress >= 100 ? '150ms' : '0ms' }}
          >
            <div className="relative flex h-[220px] w-[220px] items-center justify-center">
              <svg viewBox="-110 -110 220 220" className="h-full w-full" aria-hidden="true">
                {ringDots.map((dot) => {
                  const isActive = dot.index < activeDotsCount;
                  return (
                    <circle
                      key={dot.index}
                      cx={dot.cx}
                      cy={dot.cy}
                      r={isActive ? 2.2 : 1.6}
                      fill={isActive ? '#00ff88' : 'rgba(0, 255, 136, 0.2)'}
                      style={
                        isActive
                          ? { filter: 'drop-shadow(0 0 6px rgba(0, 255, 136, 0.85))' }
                          : undefined
                      }
                    />
                  );
                })}
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  className="font-mono-num text-[30px] font-medium tracking-[0.04em] text-[#00ff88] leading-none"
                  style={{ textShadow: '0 0 18px rgba(0, 255, 136, 0.65)' }}
                >
                  {paddedProgress}
                </span>
                <span className="mt-2 font-mono-num text-[9px] uppercase tracking-[0.14em] text-[#34d399]/85">
                  66.000 partículas
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Top-left Logo */}
        <div
          className={`evo-splash-logo transition-opacity duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isReady ? 'opacity-90' : 'opacity-55'
          }`}
        >
          Evolution.
        </div>

        {/* Left Headline Block */}
        <div className="evo-splash-headline">
          <p className="mb-3 sm:mb-5 font-mono-num text-[9px] sm:text-[10px] uppercase leading-[1.6] tracking-[0.12em] text-[#34d399]">
            Seu ritual de evolução
          </p>
          <h1
            className="font-display text-[clamp(34px,8.8vw,42px)] sm:text-[clamp(32px,3.5vw,54px)] font-normal leading-[1.02] sm:leading-[1.08] tracking-[-0.045em] text-[#ecfff5]"
            style={{ textShadow: '0 0 28px rgba(0, 255, 136, 0.25)' }}
          >
            Menos ruído.
            <br />
            Mais disciplina.
          </h1>
        </div>

        {/* Right Supporting Tagline */}
        <p className="evo-splash-tagline font-normal">
          Cinco pilares integrados. Corpo, mente, hidratação, conteúdo e finanças em sintonia
          total.
        </p>

        {/* Primary Action Pill */}
        <button
          type="button"
          onClick={() => triggerExit(true)}
          className={`evo-splash-cta evo-splash-pill inline-flex items-center font-mono-num text-[12px] font-semibold leading-[1.5] tracking-[0.03em] cursor-pointer ${
            isReady || progress > 20 ? 'opacity-100' : 'opacity-85'
          }`}
        >
          <span>Entrar no Evolution</span>
          <span aria-hidden="true" className="ml-3">
            →
          </span>
        </button>

        {/* Bottom Centered Interaction Hint */}
        <p
          className={`evo-splash-hint font-mono-num transition-opacity duration-[900ms] delay-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className="evo-splash-hint-mouse">Mova o cursor. Sinta a sintonia.</span>
          <span className="evo-splash-hint-touch">Toque para mover a luz.</span>
        </p>
      </div>
    </div>
  );
}
