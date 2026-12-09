import { useEffect, useRef } from 'react';

interface PetalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  pitch: number;
  yaw: number;
  vpitch: number;
  vyaw: number;
  alpha: number;
  color: string;
  glow: string;
}

const PETAL_PALETTE = [
  { color: '#be123c', glow: 'rgba(190, 18, 60, 0.35)' },
  { color: '#e11d48', glow: 'rgba(225, 29, 72, 0.42)' },
  { color: '#fb7185', glow: 'rgba(251, 113, 133, 0.38)' },
  { color: '#9f1239', glow: 'rgba(159, 18, 57, 0.32)' },
  { color: '#f43f5e', glow: 'rgba(244, 63, 94, 0.35)' },
  { color: '#d97706', glow: 'rgba(217, 119, 6, 0.24)' },
];

export function FloatingBackdrop() {
  const layerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--mx', nx.toFixed(3));
        el.style.setProperty('--my', ny.toFixed(3));
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 768;
    const count = isMobile ? 34 : 64;

    const makePetal = (burst = false): PetalParticle => {
      const pal = PETAL_PALETTE[Math.floor(Math.random() * PETAL_PALETTE.length)];
      if (burst) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.9 + Math.random() * 2.6;
        return {
          x: width * 0.5 + (Math.random() - 0.5) * 90,
          y: Math.min(height * 0.42, 320) + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          size: 5 + Math.random() * 8.5,
          pitch: Math.random() * Math.PI * 2,
          yaw: Math.random() * Math.PI * 2,
          vpitch: (Math.random() - 0.5) * 0.045,
          vyaw: (Math.random() - 0.5) * 0.055,
          alpha: 0.45 + Math.random() * 0.5,
          color: pal.color,
          glow: pal.glow,
        };
      }
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.35) * 0.65,
        vy: -0.3 - Math.random() * 0.75,
        size: 4 + Math.random() * 7.5,
        pitch: Math.random() * Math.PI * 2,
        yaw: Math.random() * Math.PI * 2,
        vpitch: (Math.random() - 0.5) * 0.04,
        vyaw: (Math.random() - 0.5) * 0.05,
        alpha: 0.25 + Math.random() * 0.55,
        color: pal.color,
        glow: pal.glow,
      };
    };

    const petals: PetalParticle[] = Array.from({ length: count }, (_, idx) =>
      makePetal(idx < Math.floor(count * 0.4))
    );

    let scrollWind = 0;
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollWind = Math.max(-3.5, Math.min(3.5, scrollWind - dy * 0.03));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      scrollWind *= 0.94;

      for (const p of petals) {
        p.pitch += p.vpitch;
        p.yaw += p.vyaw;
        p.x += p.vx + Math.sin(p.pitch) * 0.35;
        p.y += p.vy + scrollWind;

        if (p.y < -30) {
          p.y = height + 24;
          p.x = Math.random() * width;
        } else if (p.y > height + 35) {
          p.y = -24;
          p.x = Math.random() * width;
        }
        if (p.x < -30) p.x = width + 24;
        if (p.x > width + 30) p.x = -24;

        const tiltScaleX = Math.max(0.22, Math.abs(Math.cos(p.pitch)));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.yaw);
        ctx.scale(tiltScaleX, 1);
        ctx.globalAlpha = p.alpha;
        ctx.shadowColor = p.glow;
        ctx.shadowBlur = 12;
        ctx.fillStyle = p.color;

        // Tapered curved rose petal / kinetic shard geometry
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.72, -p.size * 0.35, p.size * 0.65, p.size * 0.6, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.65, p.size * 0.6, -p.size * 0.72, -p.size * 0.35, 0, -p.size);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ '--mx': '0', '--my': '0' } as React.CSSProperties}
    >
      {/* Subtle Rose Architectural Grid on White */}
      <div className="mass-grid-bg absolute inset-0 opacity-85" />

      {/* Diagonal Studio Light Sweeps */}
      <div className="animate-beam-sweep absolute -top-24 left-1/4 h-[140vh] w-56 bg-gradient-to-b from-transparent via-rose-400/12 to-transparent blur-2xl" />
      <div
        className="animate-beam-sweep absolute -top-24 right-1/4 h-[140vh] w-40 bg-gradient-to-b from-transparent via-amber-300/10 to-transparent blur-2xl"
        style={{ animationDelay: '-4.5s' }}
      />

      {/* Parallax Soft Rose & Blush Atmospheric Blooms */}
      <div
        className="animate-orb-drift absolute -top-28 -left-24 h-[28rem] w-[28rem] rounded-full bg-rose-300/20 blur-[125px] sm:h-[32rem] sm:w-[32rem]"
        style={{
          transform: 'translate3d(calc(var(--mx) * -26px), calc(var(--my) * -20px), 0)',
        }}
      />
      <div
        className="animate-orb-drift absolute top-1/3 -right-28 h-[28rem] w-[28rem] rounded-full bg-pink-200/25 blur-[130px] sm:h-[32rem] sm:w-[32rem]"
        style={{
          animationDelay: '-5s',
          transform: 'translate3d(calc(var(--mx) * 28px), calc(var(--my) * 22px), 0)',
        }}
      />
      <div
        className="animate-orb-drift absolute -bottom-16 left-1/3 h-[24rem] w-[24rem] rounded-full bg-amber-200/15 blur-[120px] sm:h-[26rem] sm:w-[26rem]"
        style={{
          animationDelay: '-9s',
          transform: 'translate3d(calc(var(--mx) * -18px), calc(var(--my) * 24px), 0)',
        }}
      />

      {/* Crisp Rose Orbital Halo */}
      <div
        className="absolute top-20 left-1/2 -translate-x-1/2 opacity-40"
        style={{
          transform:
            'translate3d(calc(-50% + var(--mx) * 16px), calc(var(--my) * 16px), 0)',
        }}
      >
        <div className="animate-orbit-slow h-[26rem] w-[26rem] rounded-full border border-dashed border-rose-400/35 shadow-[0_0_50px_rgba(244,63,94,0.10)] sm:h-[46rem] sm:w-[46rem]" />
      </div>

      {/* 3D Floating Rose Petals & Shards Canvas (Desktop + Mobile responsive) */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
