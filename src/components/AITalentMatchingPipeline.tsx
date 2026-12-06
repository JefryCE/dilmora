import React, { useEffect, useState } from 'react';
import { Send, Mail, Cpu, MapPin, CalendarCheck, Sparkles } from 'lucide-react';

/**
 * Visualización Animada del Agente Conversacional DILORA (Inspirado en Emi Labs + Evaluación Situacional)
 * Muestra cómo un enlace enviado por WhatsApp o Correo se convierte en candidatos evaluados y con entrevista agendada.
 */
export const AITalentMatchingPipeline: React.FC = () => {
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);

  const matches = [
    {
      candidate: 'Postulante #408 · Enlace WhatsApp',
      competency: 'Exactitud Caja 98% · DNI + Sanidad OK',
      branch: 'Sede Independencia · Cita 9:30 a. m.',
      fit: '96% Match'
    },
    {
      candidate: 'Postulante #409 · Enlace por Correo',
      competency: 'Picking Seguro 95% · Certiadulto OK',
      branch: 'CD Ate · Cita Jueves 11:00 a. m.',
      fit: '94% Match'
    },
    {
      candidate: 'Postulante #410 · Bolsa de Empleo',
      competency: 'Serenidad Hora Punta 97% · Turno OK',
      branch: 'Tienda Miraflores · Cita 4:00 p. m.',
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
              <Sparkles className="w-3.5 h-3.5" /> Automatización Conversacional End-to-End
            </span>
            <h3 className="font-display font-extrabold text-xl sm:text-2xl mt-1">
              Envías un enlace único; nuestra IA filtra, evalúa documentos y agenda entrevistas 24/7
            </h3>
          </div>
          <span className="text-xs font-mono-code px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300">
            Tiempo medio por candidato: &lt; 4 min
          </span>
        </div>

        <div className="grid lg:grid-cols-[1fr_90px_1.15fr_90px_1fr] items-center gap-4">
          {/* Columna 1: Envío de Enlace Directo */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              1. Envío de Enlace Directo
            </div>
            {[
              { icon: Send, label: 'Enlace enviado por WhatsApp', stat: '94% apertura' },
              { icon: Mail, label: 'Invitación por Correo / Portales', stat: 'Sin descargas' }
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

          {/* Columna 2: Agente Conversacional DILORA AI */}
          <div className="relative rounded-3xl bg-gradient-to-b from-[#0F2442] to-[#0B192C] border border-emerald-400/35 p-5 text-center space-y-3 shadow-[0_0_50px_rgba(0,168,120,0.18)]">
            <div className="w-12 h-12 rounded-2xl bg-[#00A878]/20 border border-[#34D399]/50 flex items-center justify-center mx-auto">
              <Cpu className="w-6 h-6 text-[#34D399]" />
            </div>
            <div>
              <div className="font-display font-extrabold text-base text-white">
                Agente Conversacional DILORA AI
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Filtro de turnos + Sede cercana + Casos situacionales + Check documental + Agenda
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1 text-[10px] font-mono-code">
              <span className="px-2 py-0.5 rounded bg-white/10 text-emerald-200">Criterio Real</span>
              <span className="px-2 py-0.5 rounded bg-white/10 text-indigo-200">Documentos</span>
              <span className="px-2 py-0.5 rounded bg-white/10 text-sky-200">Auto-Agenda</span>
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

          {/* Columna 3: Candidato Evaluado y Agendado */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              3. Evaluado y Entrevista Agendada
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
                <CalendarCheck className="w-4 h-4 text-[#34D399]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
