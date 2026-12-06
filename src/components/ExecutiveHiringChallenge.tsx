import React, { useState } from 'react';
import { ScanSearch, FileText, CheckCircle2, AlertTriangle, ArrowRight, RotateCcw } from 'lucide-react';
import { AmbientLightSectionBg, ScrollReveal } from './MotionEffects';

/**
 * Imán Interactivo de Retención ("Dwell Time Magnet") en la Portada:
 * Reto Ejecutivo de 15 Segundos — Dos CVs idénticos vs. Evaluación Conversacional IA
 */
export const ExecutiveHiringChallenge: React.FC<{ onLaunchFullDemo: () => void }> = ({
  onLaunchFullDemo
}) => {
  const [pickedByCv, setPickedByCv] = useState<'A' | 'B' | null>(null);
  const [xrayActive, setXrayActive] = useState(false);

  const chooseCandidate = (choice: 'A' | 'B') => {
    setPickedByCv(choice);
    setXrayActive(true);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-20">
      <ScrollReveal>
        <div className="relative overflow-hidden rounded-[32px] bg-[#060E1A] text-white border border-slate-800 p-7 sm:p-12 shadow-2xl">
          <AmbientLightSectionBg dark />
          <div className="absolute inset-0 spatial-grid-floor opacity-45 pointer-events-none" />

        <div className="relative z-10 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 px-3.5 py-1 rounded-full">
                <ScanSearch className="w-4 h-4" />
                Micro-Reto Interactivo para Líderes (15 Segundos)
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl">
                Dos CVs idénticos para tu tienda. ¿A quién contratarías hoy?
              </h2>
              <p className="text-sm text-slate-300">
                Haz clic en uno de los dos postulantes guiándote por su currículum tradicional y activa el análisis conversacional IA para descubrir qué ocurrió al Día 90.
              </p>
            </div>

            {xrayActive && (
              <button
                type="button"
                onClick={() => {
                  setPickedByCv(null);
                  setXrayActive(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar reto
              </button>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* CANDIDATO A (CV brillante, baja permanencia conductual) */}
            <div
              className={`rounded-3xl p-6 transition-all border-2 ${
                xrayActive
                  ? 'bg-amber-950/25 border-amber-500/60'
                  : 'bg-white/5 hover:bg-white/10 border-white/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center font-display font-extrabold text-base text-indigo-200">
                    CA
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg">Postulante A · 26 años</h3>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" /> CV impecable de 2 páginas
                    </span>
                  </div>
                </div>
                {pickedByCv === 'A' && (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/15 text-white">
                    Tu elección por CV
                  </span>
                )}
              </div>

              <ul className="space-y-2 text-xs sm:text-sm text-slate-300 bg-black/25 p-4 rounded-2xl border border-white/10">
                <li>• <strong>Experiencia en CV:</strong> 2 años en cadenas comerciales reconocidas.</li>
                <li>• <strong>Estudios:</strong> Administración técnica concluida.</li>
                <li>• <strong>Declaración en entrevista:</strong> "Trabajo excelente bajo presión".</li>
              </ul>

              {!xrayActive ? (
                <button
                  type="button"
                  onClick={() => chooseCandidate('A')}
                  className="mt-5 w-full py-3.5 rounded-xl bg-white text-[#0B192C] hover:bg-emerald-300 font-display font-bold text-xs uppercase tracking-wide transition cursor-pointer"
                >
                  Contratar al Postulante A
                </button>
              ) : (
                <div className="mt-5 p-4 rounded-2xl bg-amber-500/15 border border-amber-400/40 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-amber-300 text-sm">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" /> Realidad DILORA: Fit 38%
                    </span>
                    <span>Abandonó el Día 19</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">
                    En la evaluación conversacional omitió controles de caja ante la prisa, marcó baja afinidad con turnos rotativos (1/5) y vivía a 2h 20m del local. <strong>Pérdida real: S/ 1,950.</strong>
                  </p>
                </div>
              )}
            </div>

            {/* CANDIDATO B (CV sencillo, altísima solidez conductual) */}
            <div
              className={`rounded-3xl p-6 transition-all border-2 ${
                xrayActive
                  ? 'bg-emerald-950/30 border-[#10B981]'
                  : 'bg-white/5 hover:bg-white/10 border-white/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center font-display font-extrabold text-base text-emerald-200">
                    CB
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg">Postulante B · 44 años</h3>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" /> CV simple sin formato corporativo
                    </span>
                  </div>
                </div>
                {pickedByCv === 'B' && (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#00A878] text-white">
                    Tu elección por CV
                  </span>
                )}
              </div>

              <ul className="space-y-2 text-xs sm:text-sm text-slate-300 bg-black/25 p-4 rounded-2xl border border-white/10">
                <li>• <strong>Experiencia en CV:</strong> Atención en comercio independiente barrial.</li>
                <li>• <strong>Estudios:</strong> Secundaria completa.</li>
                <li>• <strong>Nota habitual:</strong> Suele quedar descartado en filtros automáticos de CV.</li>
              </ul>

              {!xrayActive ? (
                <button
                  type="button"
                  onClick={() => chooseCandidate('B')}
                  className="mt-5 w-full py-3.5 rounded-xl bg-white text-[#0B192C] hover:bg-emerald-300 font-display font-bold text-xs uppercase tracking-wide transition cursor-pointer"
                >
                  Contratar al Postulante B
                </button>
              ) : (
                <div className="mt-5 p-4 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-[#34D399] text-sm">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Realidad DILORA: Fit 95%
                    </span>
                    <span>Activo +12 meses</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">
                    Verificó cada billete/etiqueta bajo presión, reportó el sobrante de caja, vive a 15 minutos de la tienda y marcó afinidad 5/5 con el ritmo del puesto. <strong>0 descuadres de caja.</strong>
                  </p>
                </div>
              )}
            </div>
          </div>

          {xrayActive && (
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white/5 border border-white/15 rounded-2xl p-5">
              <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
                {pickedByCv === 'A'
                  ? 'El 78% de reclutadores elige al Postulante A por su CV y sufre la renuncia semanas después. DILORA revela la conducta real en 4 minutos antes de firmar contrato.'
                  : '¡Buen ojo! Con DILORA detectas este talento oculto de forma sistemática entre cientos de postulantes en minutos.'}
              </p>
            <button
              type="button"
              onClick={onLaunchFullDemo}
              className="group btn-shine px-5 py-3 rounded-xl bg-[#00A878] hover:bg-[#059669] text-white font-display font-bold text-xs uppercase tracking-wide flex items-center gap-2 cursor-pointer"
            >
              Probar Simulador Completo Ahora
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        )}
      </div>
      </div>
      </ScrollReveal>
    </section>
  );
};
