import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmp: number;
  driftSpeed: number;
  phase: number;
  baseAlpha: number;
  color: string;
}

const COLORS = [
  '0, 255, 136',   // #00FF88
  '52, 211, 153',  // #34D399
  '16, 185, 129',  // #10B981
];

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const particleCount = Math.min(54, Math.max(24, Math.floor((width * height) / 28000)));
    const particles: Particle[] = [];

    const createParticle = (randomY: boolean): Particle => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 16 + Math.random() * 40,
      radius: 1.1 + Math.random() * 2.8,
      speedY: 12 + Math.random() * 28,
      driftAmp: 12 + Math.random() * 26,
      driftSpeed: 0.35 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      baseAlpha: 0.16 + Math.random() * 0.44,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    });

    for (let i = 0; i < particleCount; i++) {
      particles.push(createParticle(true));
    }

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.y -= p.speedY * dt;
          if (p.y < -24) {
            particles[i] = createParticle(false);
            continue;
          }
        }

        const driftX = prefersReducedMotion
          ? 0
          : Math.sin(t * p.driftSpeed + p.phase) * p.driftAmp;
        const drawX = p.x + driftX;

        // Soft vertical fade near top and bottom edges
        const edgeFade =
          p.y > height - 90
            ? Math.max(0, (height - p.y) / 90)
            : p.y < 110
              ? Math.max(0, p.y / 110)
              : 1;
        const twinkle = prefersReducedMotion
          ? 1
          : 0.72 + Math.sin(t * 1.6 + p.phase * 2) * 0.28;
        const alpha = p.baseAlpha * edgeFade * twinkle;

        const glowRadius = p.radius * 4.4;
        const grad = ctx.createRadialGradient(drawX, p.y, 0, drawX, p.y, glowRadius);
        grad.addColorStop(0, `rgba(${p.color}, ${alpha})`);
        grad.addColorStop(0.35, `rgba(${p.color}, ${alpha * 0.42})`);
        grad.addColorStop(1, `rgba(${p.color}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drawX, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp glowing core
        ctx.fillStyle = `rgba(220, 255, 240, ${alpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(drawX, p.y, p.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
