import React, { useEffect, useRef, useState } from 'react';
import { Calculator, PlayCircle, Building2, Sparkles } from 'lucide-react';

/**
 * Tarjeta con Efecto Hover 3D, Profundidad Multicapa y Sombra Dinámica Direccional
 */
interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTiltDeg?: number;
}

export const Tilt3DCard: React.FC<Tilt3DCardProps> = ({
  children,
  className = '',
  maxTiltDeg = 5.5
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [styleState, setStyleState] = useState({
    transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0px)',
    boxShadow: '0 10px 30px -12px rgba(11, 25, 44, 0.09)',
    glareX: 50,
    glareY: 50,
    glareOpacity: 0
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    const rotY = (relX - 0.5) * maxTiltDeg * 2;
    const rotX = (0.5 - relY) * maxTiltDeg * 2;
    const shadowX = -(relX - 0.5) * 18;
    const shadowY = 18 - (relY - 0.5) * 12;

    setStyleState({
      transform: `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-5px)`,
      boxShadow: `${shadowX.toFixed(1)}px ${shadowY.toFixed(1)}px 42px -12px rgba(11, 25, 44, 0.2), 0 0 0 1px rgba(0, 168, 120, 0.22)`,
      glareX: Math.round(relX * 100),
      glareY: Math.round(relY * 100),
      glareOpacity: 0.16
    });
  };

  const handleMouseLeave = () => {
    setStyleState((prev) => ({
      ...prev,
      transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0px)',
      boxShadow: '0 10px 30px -12px rgba(11, 25, 44, 0.09)',
      glareOpacity: 0
    }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: styleState.transform,
        boxShadow: styleState.boxShadow,
        transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease',
        transformStyle: 'preserve-3d'
      }}
      className={`group relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: styleState.glareOpacity,
          background: `radial-gradient(circle 300px at ${styleState.glareX}% ${styleState.glareY}%, rgba(16,185,129,0.28), rgba(79,70,229,0.12) 45%, transparent 78%)`
        }}
      />
      {children}
    </div>
  );
};

/**
 * Scroll Reveal Elegante Multidireccional para Todas las Secciones
 */
interface ScrollRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  direction?: 'up' | 'left' | 'right' | 'scale';
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delayMs = 0,
  direction = 'up',
  className = ''
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    direction === 'left'
      ? 'translateX(-24px)'
      : direction === 'right'
      ? 'translateX(24px)'
      : direction === 'scale'
      ? 'scale(0.96)'
      : 'translateY(22px)';

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0,0,0) scale(1)' : hiddenTransform,
        transitionProperty: 'opacity, transform',
        transitionDuration: '680ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)'
      }}
      className={className}
    >
      {children}
    </div>
  );
};

/**
 * Fondo Ambiental con Iluminación Difusa y Nodos Flotantes Sutiles
 */
export const AmbientLightSectionBg: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  return (
    <div className="pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className={`animate-orb-slow absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl ${
          dark ? 'bg-emerald-500/14' : 'bg-emerald-400/12'
        }`}
      />
      <div
        style={{ animationDelay: '-4s' }}
        className={`animate-orb-slow absolute -bottom-28 -right-20 w-[420px] h-[420px] rounded-full blur-3xl ${
          dark ? 'bg-indigo-500/16' : 'bg-indigo-500/10'
        }`}
      />
    </div>
  );
};

/**
 * Video Ambiental HD de Fondo
 */
interface AmbientVideoBackdropProps {
  src: string;
  overlayClassName?: string;
}

export const AmbientVideoBackdrop: React.FC<AmbientVideoBackdropProps> = ({
  src,
  overlayClassName = 'bg-gradient-to-br from-[#060E1A]/92 via-[#0B192C]/82 to-[#1E1B4B]/88'
}) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="w-full h-full object-cover opacity-55 scale-105"
      >
        <source src={src} type="video/mp4" />
      </video>
      <div className={`absolute inset-0 ${overlayClassName}`} />
    </div>
  );
};

/**
 * Contador Numérico Animado
 */
interface AnimatedCounterProps {
  end: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  durationMs?: number;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  end,
  prefix = '',
  suffix = '',
  decimals = 0,
  durationMs = 1100
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [val, setVal] = useState<number>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / durationMs);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(end * eased);
            if (p < 1) raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
    };
  }, [end, durationMs]);

  return (
    <span ref={ref}>
      {prefix}
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
};

/**
 * Haz Láser Superior de Progreso de Lectura
 */
export const ScrollProgressBeam: React.FC = () => {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        setPct(0);
        return;
      }
      setPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 h-[2.5px] z-50 bg-transparent pointer-events-none">
      <div
        className="h-full bg-gradient-to-r from-[#10B981] via-[#38BDF8] to-[#6366F1] shadow-[0_0_12px_rgba(16,185,129,0.8)] transition-[width] duration-100"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};

/**
 * Dock Flotante Ejecutivo
 */
interface FloatingQuickDockProps {
  currentPath: string;
  onNavigate: (to: string) => void;
}

export const FloatingQuickDock: React.FC<FloatingQuickDockProps> = ({ currentPath, onNavigate }) => {
  if (currentPath === '/demo' || currentPath === '/empresas') return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 hidden md:flex items-center gap-1.5 px-2.5 py-2 rounded-2xl bg-[#060E1A]/90 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_rgba(6,14,26,0.55)] text-xs text-white">
      <span className="px-2.5 py-1 text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5 border-r border-white/10">
        <Sparkles className="w-3.5 h-3.5 text-[#34D399]" />
        Acceso directo
      </span>
      <button
        type="button"
        onClick={() => onNavigate('/demo')}
        className="px-3 py-1.5 rounded-xl hover:bg-white/10 font-semibold flex items-center gap-1.5 transition cursor-pointer"
      >
        <PlayCircle className="w-3.5 h-3.5 text-[#34D399]" />
        Simulador 3D
      </button>
      <button
        type="button"
        onClick={() => onNavigate('/planes')}
        className="px-3 py-1.5 rounded-xl hover:bg-white/10 font-semibold flex items-center gap-1.5 transition cursor-pointer"
      >
        <Calculator className="w-3.5 h-3.5 text-sky-300" />
        Calculadora ROI
      </button>
      <button
        type="button"
        onClick={() => onNavigate('/empresas')}
        className="btn-shine px-3.5 py-1.5 rounded-xl bg-[#00A878] hover:bg-[#059669] font-bold flex items-center gap-1.5 transition cursor-pointer"
      >
        <Building2 className="w-3.5 h-3.5" />
        Portal RR. HH.
      </button>
    </div>
  );
};
