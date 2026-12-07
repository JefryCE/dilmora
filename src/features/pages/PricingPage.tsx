import React, { useState } from 'react';
import { Calculator, BarChart3, CheckCircle2, ShieldCheck, Zap, Clock, Users, Building2 } from 'lucide-react';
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

  // Selección automática del plan óptimo según volumen anual de contrataciones
  const recommendedPlan =
    headcount <= 180
      ? BRAND.plans[0]
      : headcount <= 520
      ? BRAND.plans[1]
      : BRAND.plans[2];

  const earlyExitsPerYear = Math.max(2, Math.round(headcount * (turnover90dPct / 100)));
  const replacementCostPerExitPen = Math.round(monthlySalaryPen * 1.45);
  const annualLossPen = earlyExitsPerYear * replacementCostPerExitPen;
  const estimatedSavedExits = Math.max(1, Math.round(earlyExitsPerYear * 0.35));
  const grossSavingsPen = estimatedSavedExits * replacementCostPerExitPen;

  const monthlyPlanPen = annualBilling
    ? Math.round(recommendedPlan.pricePen * 0.8)
    : recommendedPlan.pricePen;
  const annualPlanCostPen = monthlyPlanPen * 12;
  const netAnnualRoiPen = Math.max(0, grossSavingsPen - annualPlanCostPen);
  const roiMultiplier = Math.max(1.1, grossSavingsPen / Math.max(1, annualPlanCostPen)).toFixed(1);
  const paybackDays = Math.max(7, Math.min(180, Math.round((annualPlanCostPen / Math.max(1, grossSavingsPen)) * 365)));
  const savedHrHoursYear = Math.round(headcount * 3.2);

  return (
    <div className="relative overflow-hidden py-14 sm:py-20 space-y-20">
      <AmbientLightSectionBg />

      {/* Encabezado y Toggle Anual/Mensual */}
      <ScrollReveal className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-5">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#047857] bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-200">
          Planes Empresariales Transparentes · $0 Recargos por Mensaje WhatsApp
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#0B192C]">
          Inversión clara que se paga evitando{' '}
          <span className="bg-gradient-to-r from-[#00A878] to-[#4F46E5] bg-clip-text text-transparent">
            una sola renuncia al mes
          </span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg">
          Sin costos variables ocultos por conversación de WhatsApp API. Facturación corporativa local (RUC + IGV) o internacional en USD.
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

      {/* Tarjetas de Planes Diferenciados */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 grid lg:grid-cols-3 gap-7">
        {BRAND.plans.map((plan, idx) => {
          const usd = annualBilling ? Math.round(plan.priceUsd * 0.8) : plan.priceUsd;
          const pen = annualBilling ? Math.round(plan.pricePen * 0.8) : plan.pricePen;
          const isFeatured = 'featured' in plan && plan.featured;

          return (
            <ScrollReveal key={plan.id} delayMs={idx * 80}>
              <Tilt3DCard
                maxTiltDeg={4}
                className={`h-full rounded-3xl p-8 flex flex-col justify-between border ${
                  isFeatured
                    ? 'bg-[#0B192C] text-white border-[#00A878] shadow-2xl scale-[1.01]'
                    : 'bg-white text-[#0B192C] border-slate-200 shadow-sm'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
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

                  <div className="pt-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display font-extrabold text-4xl">USD ${usd}</span>
                      <span className="text-xs opacity-75">/ mes</span>
                    </div>
                    <div className={`text-xs mt-0.5 ${isFeatured ? 'text-emerald-300' : 'text-slate-500'}`}>
                      Equivalente local: <strong>S/ {pen.toLocaleString('es-PE')} + IGV</strong> · (~{plan.unitCostPen} por evaluado)
                    </div>
                  </div>

                  {/* Capacidad técnica diferenciada */}
                  <div
                    className={`rounded-2xl p-3.5 space-y-1.5 text-xs border ${
                      isFeatured
                        ? 'bg-white/6 border-white/12 text-slate-200'
                        : 'bg-slate-50 border-slate-200/80 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold">
                      <Zap className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span>{plan.includedAssessments.toLocaleString('es-PE')} evaluaciones IA / mes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>{plan.usersIncluded}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{plan.branchesIncluded}</span>
                    </div>
                  </div>

                  <ul className="space-y-2.5 pt-2 text-xs">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className={`pt-2 text-[11px] font-semibold ${isFeatured ? 'text-slate-400' : 'text-slate-500'}`}>
                    SLA: {plan.slaLabel}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/contacto?plan=${encodeURIComponent(plan.id)}&hires=${headcount}`)}
                  className={`btn-shine mt-7 w-full py-3.5 rounded-xl font-display font-bold text-xs uppercase tracking-wide transition cursor-pointer ${
                    isFeatured
                      ? 'bg-[#00A878] hover:bg-[#059669] text-white shadow-lg'
                      : 'bg-[#0B192C] hover:bg-slate-800 text-white'
                  }`}
                >
                  Activar Piloto · {plan.name}
                </button>
              </Tilt3DCard>
            </ScrollReveal>
          );
        })}
      </section>

      {/* Franja Comparativa Ejecutiva frente a Alternativas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <ScrollReveal className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
                Comparativa de Mercado HRTech
              </span>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0B192C] mt-0.5">
                Por qué DILORA supera tanto al filtro manual como a chatbots básicos
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
              <ShieldCheck className="w-4 h-4" /> Sin recargos por API de Meta
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 pr-4 font-bold">Capacidad Operativa</th>
                  <th className="py-3 px-4 font-bold">Selección Tradicional / Formularios</th>
                  <th className="py-3 px-4 font-bold">Chatbots Básicos (Preguntas Sí/No)</th>
                  <th className="py-3 pl-4 font-bold text-[#047857]">Estándar DILORA AI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#0B192C]">Evaluación real del puesto</td>
                  <td className="py-3 px-4">Tests estáticos filtrados en redes</td>
                  <td className="py-3 px-4">Solo preguntas cerradas de filtro</td>
                  <td className="py-3 pl-4 font-bold text-[#0B192C]">3 Casos Situacionales (SJT) + RJP + BARS</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#0B192C]">Costo oculto por mensaje WhatsApp</td>
                  <td className="py-3 px-4">Horas manuales del reclutador</td>
                  <td className="py-3 px-4">Cobro extra USD $0.05–$0.09 / sesión</td>
                  <td className="py-3 pl-4 font-bold text-[#047857]">$0 recargo · Enlace directo universal</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#0B192C]">Entrevista presencial</td>
                  <td className="py-3 px-4">Improvisada por cada jefe de tienda</td>
                  <td className="py-3 px-4">Solo agenda hora sin guía conductual</td>
                  <td className="py-3 pl-4 font-bold text-[#0B192C]">Auto-agenda + Guía STAR y Pregunta Espejo</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#0B192C]">Privacidad y Auditoría IA</td>
                  <td className="py-3 px-4">CVs con fotos y datos sensibles sueltos</td>
                  <td className="py-3 px-4">Riesgo de descarte opaco sin trazabilidad</td>
                  <td className="py-3 pl-4 font-bold text-[#0B192C]">Sanitizador Ley 29733 + Hash SHA-256 + ARCO</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ScrollReveal>
      </section>

      {/* Calculadora Financiera Auto-Calibrada */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <ScrollReveal className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-12 shadow-sm grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4F46E5] bg-indigo-50 px-3 py-1 rounded-full">
              <Calculator className="w-3.5 h-3.5" />
              Calculadora Financiera para RR. HH. y Finanzas (CFO)
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B192C]">
              Estima el ahorro anual y periodo de recuperación en tu planilla
            </h2>

            <div className="space-y-5 pt-2">
              <div>
                <div className="flex justify-between text-xs sm:text-sm font-semibold mb-1.5">
                  <span>Contrataciones operativas anuales</span>
                  <span className="font-mono-code font-bold text-[#0B192C]">{headcount} ingresos/año</span>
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
                <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                  <span>30/año (Mediana)</span>
                  <span>Plan sugerido: <strong className="text-[#047857]">{recommendedPlan.name}</strong></span>
                  <span>800/año (Corporativo)</span>
                </div>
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

              <p className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-200/80">
                <strong>Nota metodológica financiera:</strong> Costo directo e indirecto de reposición estimado en <code>1.45x</code> remuneración mensual (convocatoria, exámenes/uniforme, curva de aprendizaje e impacto en horas extras) y reducción proyectada del <code>35%</code> en bajas tempranas combinando SJT + RJP + cercanía de sede.
              </p>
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

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="glass-panel-dark rounded-2xl p-3.5">
                  <div className="text-slate-300 text-[11px]">Bajas evitadas</div>
                  <div className="font-display font-bold text-lg text-[#34D399] mt-0.5">
                    {estimatedSavedExits} / año
                  </div>
                </div>
                <div className="glass-panel-dark rounded-2xl p-3.5">
                  <div className="text-slate-300 text-[11px]">Múltiplo ROI</div>
                  <div className="font-display font-bold text-lg text-white mt-0.5">{roiMultiplier}x</div>
                </div>
                <div className="glass-panel-dark rounded-2xl p-3.5">
                  <div className="text-slate-300 text-[11px]">Recuperación</div>
                  <div className="font-display font-bold text-lg text-indigo-300 mt-0.5">~{paybackDays} días</div>
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-500/20 backdrop-blur-md border border-emerald-400/40 p-5 space-y-2">
                <div className="flex items-center justify-between text-xs text-emerald-200 font-semibold">
                  <span>Ahorro Neto Anual (descontando {recommendedPlan.name}):</span>
                  <span className="inline-flex items-center gap-1 text-[11px]">
                    <Clock className="w-3.5 h-3.5" /> +{savedHrHoursYear} h RR. HH. libres
                  </span>
                </div>
                <div className="font-display font-extrabold text-3xl text-[#34D399]">
                  S/ {netAnnualRoiPen.toLocaleString('es-PE')}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(`/contacto?plan=${encodeURIComponent(recommendedPlan.id)}&hires=${headcount}`)
                }
                className="btn-shine w-full py-3.5 rounded-xl bg-[#00A878] hover:bg-[#059669] text-white font-display font-bold text-xs uppercase tracking-wide cursor-pointer"
              >
                Validar este Ahorro con un Piloto de 15 Evaluaciones
              </button>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
