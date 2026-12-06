import React, { useEffect, useRef } from 'react';

interface InteractiveHeroCanvasProps {
  variant?: 'HERO_HUB' | 'SOLUTIONS_MATRIX';
  className?: string;
}

/**
 * Red Neuronal Conversacional 2D de Alta Precisión (HTML5 Canvas ligero, 0 dependencias 3D)
 * Visualiza nodos de candidatos, enlaces activos y conexiones de matching inteligente en tiempo real.
 */
export const InteractiveHero3DCanvas: React.FC<InteractiveHeroCanvasProps> = ({
  variant = 'HERO_HUB',
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = canvas.clientWidth || 600;
    let height = canvas.clientHeight || 480;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas) return;
      width = canvas.clientWidth || 600;
      height = canvas.clientHeight || 480;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = variant === 'HERO_HUB' ? 28 : 20;
    const nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: i % 5 === 0 ? 4.2 : 2.5,
      emerald: i % 2 === 0
    }));

    let mouseX = width * 0.55;
    let mouseY = height * 0.5;

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('resize', resize);

    const draw = () => {
      rafId = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 16 || n.x > width - 16) n.vx *= -1;
        if (n.y < 16 || n.y > height - 16) n.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * 0.24;
            ctx.strokeStyle = n.emerald
              ? `rgba(52, 211, 153, ${alpha.toFixed(3)})`
              : `rgba(129, 140, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        const mdx = n.x - mouseX;
        const mdy = n.y - mouseY;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist < 170) {
          ctx.strokeStyle = `rgba(16, 185, 129, ${((1 - mDist / 170) * 0.35).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouseX, mouseY);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.emerald ? '#34D399' : '#818CF8';
        ctx.fill();
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', resize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
