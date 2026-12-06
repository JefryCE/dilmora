import React, { useEffect, useState } from 'react';
import { QrCode, Smartphone, Cpu, MapPin, CheckCircle2, Sparkles } from 'lucide-react';

/**
 * Visualización Animada de Selección Inteligente, Evaluación Conductual y Matching de Candidatos
 * Comunica visualmente en segundos cómo DILORA filtra, evalúa en 3D y asigna al mejor talento por sede.
 */
export const AITalentMatchingPipeline: React.FC = () => {
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);

  const matches = [
    {
      candidate: 'Postulante #408 · QR Vitrina',
      competency: 'Exactitud Caja 98% · Normas 100%',
      branch: 'Sede Independencia (a 12 min)',
      fit: '96% Match'
    },
    {
      candidate: 'Postulante #409 · Bolsa Empleo',
      competency: 'Picking Seguro 95% · Priorización 92%',
      branch: 'Centro Distribución Ate (a 15 min)',
      fit: '94% Match'
    },
    {
      candidate: 'Postulante #410 · Enlace WhatsApp',
      competency: 'Serenidad Hora Punta 97% · Trato 94%',
      branch: 'Tienda Miraflores (a 10 min)',
      fit: '95% Match'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveMatchIdx((prev) => (prev + 1) % matches.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const current = matches[activeMatchIdx];

  return (
    <div className="relative rounded-[32px] bg-[#060E1A] text-white border border-slate-800/90 p-6 sm:p-10 overflow-hidden shadow-2xl">
      <div className="absolute inset-0 spatial-grid-floor opacity-40 pointer-events-none" />

      <div className="relative z-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" /> Arquitectura de Matching Automatizado
            </span>
            <h3 className="font-display font-extrabold text-xl sm:text-2xl mt-1">
              De postulaciones dispersas a ternas compatibles en tiempo real
            </h3>
          </div>
          <span className="text-xs font-mono-code px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300">
            Tiempo medio de procesamiento: &lt; 4 min
          </span>
        </div>

        {/* Diagrama Vivo de 3 Nodos Conectados por Flujos Luminosos */}
        <div className="grid lg:grid-cols-[1fr_90px_1.15fr_90px_1fr] items-center gap-4">
          {/* Columna 1: Fuentes de Entrada */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              1. Ingreso Multicanal
            </div>
            {[
              { icon: QrCode, label: 'Código QR en Tienda', stat: 'Cero fricción' },
              { icon: Smartphone, label: 'Enlace Directo WhatsApp', stat: '93.8% completitud' }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-[#34D399]" />
                    </div>
                    <span className="text-xs font-semibold text-slate-100">{item.label}</span>
                  </div>
                  <span className="text-[11px] font-mono-code text-emerald-300">{item.stat}</span>
                </div>
              );
            })}
          </div>

          {/* Conector Animado SVG 1 */}
          <div className="hidden lg:flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 90 40" className="w-full h-10">
              <line x1="0" y1="20" x2="90" y2="20" stroke="rgba(52,211,153,0.22)" strokeWidth="2" />
              <line
                x1="0"
                y1="20"
                x2="90"
                y2="20"
                stroke="#34D399"
                strokeWidth="2.5"
                className="animate-dash-flow"
              />
            </svg>
          </div>

          {/* Columna 2: Núcleo DILORA IA + Simulación 3D */}
          <div className="relative rounded-3xl bg-gradient-to-b from-[#0F2442] to-[#0B192C] border border-emerald-400/35 p-5 text-center space-y-3 shadow-[0_0_50px_rgba(0,168,120,0.18)]">
            <div className="w-12 h-12 rounded-2xl bg-[#00A878]/20 border border-[#34D399]/50 flex items-center justify-center mx-auto">
              <Cpu className="w-6 h-6 text-[#34D399]" />
            </div>
            <div>
              <div className="font-display font-extrabold text-base text-white">
                Motor DILORA AI & 3D
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Simulación conductual vertical + Asignación geográfica + Guía STAR
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1 text-[10px] font-mono-code">
              <span className="px-2 py-0.5 rounded bg-white/10 text-emerald-200">Responsabilidad</span>
              <span className="px-2 py-0.5 rounded bg-white/10 text-indigo-200">Exactitud</span>
              <span className="px-2 py-0.5 rounded bg-white/10 text-sky-200">Hora Punta</span>
            </div>
          </div>

          {/* Conector Animado SVG 2 */}
          <div className="hidden lg:flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 90 40" className="w-full h-10">
              <line x1="0" y1="20" x2="90" y2="20" stroke="rgba(129,140,248,0.22)" strokeWidth="2" />
              <line
                x1="0"
                y1="20"
                x2="90"
                y2="20"
                stroke="#818CF8"
                strokeWidth="2.5"
                className="animate-dash-flow"
              />
            </svg>
          </div>

          {/* Columna 3: Tarjeta Dinámica de Matching en Tiempo Real */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              3. Matching Inteligente por Sede
            </div>
            <div className="rounded-2xl bg-emerald-500/12 border border-emerald-400/40 p-4 space-y-2 transition-all duration-500">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{current.candidate}</span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#00A878] text-white">
                  {current.fit}
                </span>
              </div>
              <p className="text-[11px] text-emerald-200 font-medium">{current.competency}</p>
              <div className="flex items-center justify-between pt-1.5 border-t border-white/10 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#34D399]" />
                  {current.branch}
                </span>
                <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
