import React, { useState } from 'react';
import { Calculator, BarChart3, CheckCircle2 } from 'lucide-react';
import { BRAND } from '../../shared/brand.config';
import { useRouter } from '../../router';
import {
  AmbientLightSectionBg,
  AmbientVideoBackdrop,
  ScrollReveal,
  Tilt3DCard
} from '../../components/MotionEffects';

export const PricingPage: React.FC = () => {
  const { navigate } = useRouter();
  const [annualBilling, setAnnualBilling] = useState<boolean>(true);

  const [headcount, setHeadcount] = useState<number>(150);
  const [turnover90dPct, setTurnover90dPct] = useState<number>(45);
  const [monthlySalaryPen, setMonthlySalaryPen] = useState<number>(1350);

  const earlyExitsPerYear = Math.round(headcount * (turnover90dPct / 100));
  const replacementCostPerExitPen = Math.round(monthlySalaryPen * 1.45);
  const annualLossPen = earlyExitsPerYear * replacementCostPerExitPen;
  const estimatedSavedExits = Math.max(1, Math.round(earlyExitsPerYear * 0.35));
  const grossSavingsPen = estimatedSavedExits * replacementCostPerExitPen;
  const annualPlanCostPen = (annualBilling ? Math.round(1490 * 0.8) : 1490) * 12;
  const netAnnualRoiPen = Math.max(0, grossSavingsPen - annualPlanCostPen);

  return (
    <div className="relative overflow-hidden py-14 sm:py-20 space-y-20">
      <AmbientLightSectionBg />

      {/* Encabezado y Toggle Anual/Mensual */}
      <ScrollReveal className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-5">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#047857] bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-200">
          Planes Empresariales Transparentes
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#0B192C]">
          Inversión clara que se paga evitando{' '}
          <span className="bg-gradient-to-r from-[#00A878] to-[#4F46E5] bg-clip-text text-transparent">
            una sola renuncia al mes
          </span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg">
          Todos los planes incluyen enlaces únicos para enviar por WhatsApp o correo, filtro automático con IA, verificación documental y agendamiento de entrevistas.
        </p>

        <div className="inline-flex items-center gap-2 bg-white border border-slate-200 p-1.5 rounded-2xl shadow-xs">
          <button
            type="button"
            onClick={() => setAnnualBilling(false)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              !annualBilling ? 'bg-[#0B192C] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pago Mensual
          </button>
          <button
            type="button"
            onClick={() => setAnnualBilling(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              annualBilling ? 'bg-[#00A878] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Plan Anual (-20% Ahorro)
          </button>
        </div>
      </ScrollReveal>

      {/* Tarjetas de Planes con Tilt 3D */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 grid md:grid-cols-3 gap-7">
        {BRAND.plans.map((plan, idx) => {
          const usd = annualBilling ? Math.round(plan.priceUsd * 0.8) : plan.priceUsd;
          const pen = annualBilling ? Math.round(plan.pricePen * 0.8) : plan.pricePen;
          const isFeatured = 'featured' in plan && plan.featured;

          return (
            <ScrollReveal key={plan.id} delayMs={idx * 80}>
              <Tilt3DCard
                maxTiltDeg={5}
                className={`h-full rounded-3xl p-8 flex flex-col justify-between border ${
                  isFeatured
                    ? 'bg-[#0B192C] text-white border-[#00A878] shadow-2xl scale-[1.01]'
                    : 'bg-white text-[#0B192C] border-slate-200 shadow-sm'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-extrabold text-xl">{plan.name}</h2>
                    {isFeatured && (
                      <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#00A878] text-white">
                        Más Elegido
                      </span>
                    )}
                  </div>
                  <p className={`text-xs ${isFeatured ? 'text-slate-300' : 'text-slate-500'}`}>
                    {plan.target}
                  </p>
                  <div className="pt-2">
                    <span className="font-display font-extrabold text-4xl">USD ${usd}</span>
                    <span className="text-xs opacity-75"> / mes (S/ {pen} + IGV)</span>
                  </div>
                  <ul className="space-y-3 pt-4 text-xs sm:text-sm">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                      <span>Hasta <strong>{plan.includedAssessments} candidatos evaluados/mes</strong></span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                      <span>Pre-filtrado automático de turnos y cercanía de sede</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                      <span>Enlaces para WhatsApp/Correo, auto-agenda y Guía STAR</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                      <span>Modo Accesible inclusivo y gestión de datos personales</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/contacto')}
                  className={`btn-shine mt-8 w-full py-3.5 rounded-xl font-display font-bold text-xs uppercase tracking-wide transition cursor-pointer ${
                    isFeatured
                      ? 'bg-[#00A878] hover:bg-[#059669] text-white shadow-lg'
                      : 'bg-[#0B192C] hover:bg-slate-800 text-white'
                  }`}
                >
                  Solicitar Piloto de 15 Evaluaciones
                </button>
              </Tilt3DCard>
            </ScrollReveal>
          );
        })}
      </section>

      {/* Calculadora Financiera con Video Ambiental en el Panel de Resultados */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <ScrollReveal className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-12 shadow-sm grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4F46E5] bg-indigo-50 px-3 py-1 rounded-full">
              <Calculator className="w-3.5 h-3.5" />
              Calculadora de Retorno de Inversión
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B192C]">
              Estima el ahorro anual en tu propia planilla operativa
            </h2>

            <div className="space-y-5 pt-2">
              <div>
                <div className="flex justify-between text-xs sm:text-sm font-semibold mb-1.5">
                  <span>Contrataciones operativas anuales</span>
                  <span className="font-mono-code font-bold text-[#0B192C]">{headcount} personas</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={800}
                  step={10}
                  value={headcount}
                  onChange={(e) => setHeadcount(Number(e.target.value))}
                  className="w-full accent-[#00A878]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm font-semibold mb-1.5">
                  <span>Rotación antes de cumplir 90 días</span>
                  <span className="font-mono-code font-bold text-[#D97706]">{turnover90dPct}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={80}
                  step={5}
                  value={turnover90dPct}
                  onChange={(e) => setTurnover90dPct(Number(e.target.value))}
                  className="w-full accent-[#4F46E5]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm font-semibold mb-1.5">
                  <span>Sueldo bruto mensual promedio (S/)</span>
                  <span className="font-mono-code font-bold text-[#0B192C]">
                    S/ {monthlySalaryPen.toLocaleString('es-PE')}
                  </span>
                </div>
                <input
                  type="range"
                  min={1130}
                  max={2800}
                  step={50}
                  value={monthlySalaryPen}
                  onChange={(e) => setMonthlySalaryPen(Number(e.target.value))}
                  className="w-full accent-[#0B192C]"
                />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-[#0B192C] text-white p-7 sm:p-9 shadow-xl">
            <AmbientVideoBackdrop
              src="/videos/roi-pulse-ambient.mp4"
              overlayClassName="bg-gradient-to-br from-[#0B192C]/90 via-[#0B192C]/82 to-[#064E3B]/85"
            />
            <div className="relative z-10 space-y-5">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <div className="text-xs text-slate-300">Sobrecosto anual actual por bajas tempranas</div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-amber-400 mt-1">
                    S/ {annualLossPen.toLocaleString('es-PE')} / año
                  </div>
                </div>
                <BarChart3 className="w-8 h-8 text-amber-400/90" />
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="glass-panel-dark rounded-2xl p-4">
                  <div className="text-slate-300">Bajas tempranas actuales</div>
                  <div className="font-display font-bold text-xl mt-0.5">{earlyExitsPerYear} al año</div>
                </div>
                <div className="glass-panel-dark rounded-2xl p-4">
                  <div className="text-slate-300">Bajas evitables (-35%)</div>
                  <div className="font-display font-bold text-xl text-[#34D399] mt-0.5">
                    {estimatedSavedExits} retenidos
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-500/20 backdrop-blur-md border border-emerald-400/40 p-5">
                <div className="text-xs text-emerald-200 font-semibold">
                  Ahorro Neto Anual proyectado:
                </div>
                <div className="font-display font-extrabold text-3xl text-[#34D399] mt-1">
                  S/ {netAnnualRoiPen.toLocaleString('es-PE')}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
