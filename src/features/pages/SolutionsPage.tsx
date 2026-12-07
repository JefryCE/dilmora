import React, { useState } from 'react';
import {
  Store,
  PackageCheck,
  Headphones,
  Utensils,
  Briefcase,
  ShieldCheck,
  Scale,
  Smartphone,
  ArrowRight,
  Activity
} from 'lucide-react';
import { useRouter } from '../../router';
import { InteractiveHero3DCanvas } from '../../components/InteractiveHero3DCanvas';
import {
  AmbientLightSectionBg,
  AmbientVideoBackdrop,
  ScrollReveal,
  Tilt3DCard
} from '../../components/MotionEffects';

const INDUSTRIES = [
  {
    id: 'retail',
    icon: Store,
    short: 'Supermercados & Retail',
    sector: 'Supermercados, Tiendas por Departamento y Retail',
    roles: 'Cajeros(as), reponedores, asesores de piso y prevención',
    pain: 'Descuadres de caja, trato tenso frente a filas largas y deserción en el primer mes.',
    impact: 'Evalúa integridad en arqueo, serenidad bajo presión en mostrador y exactitud numérica práctica.',
    tradCurve: [100, 74, 59, 51], // Retención tradicional Día 1, 30, 60, 90
    diloraCurve: [100, 92, 86, 82],
    kpiHighlight: '-91% en diferencias críticas de arqueo de caja'
  },
  {
    id: 'logistica',
    icon: PackageCheck,
    short: 'Logística & Almacenes',
    sector: 'Operadores Logísticos y Centros de Distribución',
    roles: 'Auxiliares de almacén, picking/packing, despacho e inventarios',
    pain: 'Errores costosos en preparación de pedidos, incidentes en pasillos por prisa y ausentismo temprano.',
    impact: 'Mide verificación rigurosa de etiquetas con reloj en contra y respeto irrestricto a rutas seguras.',
    tradCurve: [100, 78, 63, 55],
    diloraCurve: [100, 94, 88, 85],
    kpiHighlight: '-42% en errores de despacho y reprocesos de picking'
  },
  {
    id: 'qsr',
    icon: Utensils,
    short: 'Gastronomía & QSR',
    sector: 'Franquicias Gastronómicas, Cafeterías y QSR',
    roles: 'Equipo multifuncional de counter, cocina, despacho delivery y salón',
    pain: 'Abandono abrupto en la primera quincena al chocar con la intensidad de fines de semana.',
    impact: 'Integra Vista Previa Realista del ritmo de hora punta y asignación al local más próximo al domicilio.',
    tradCurve: [100, 66, 51, 42],
    diloraCurve: [100, 89, 81, 76],
    kpiHighlight: '+34 puntos porcentuales de retención al Día 90'
  },
  {
    id: 'bpo',
    icon: Headphones,
    short: 'Contact Centers',
    sector: 'Centros de Atención al Cliente, Soporte y Ventas',
    roles: 'Asesores telefónicos, retención, omnicanalidad y cobranza',
    pain: 'Deserción masiva durante la capacitación pagada y desgaste rápido ante clientes difíciles.',
    impact: 'Evalúa resolución simultánea y comunicación empática estructurada sin sesgos por timbre de voz.',
    tradCurve: [100, 70, 56, 48],
    diloraCurve: [100, 90, 84, 79],
    kpiHighlight: 'Ahorro directo en aulas de inducción que no desertan'
  },
  {
    id: 'rpo',
    icon: Briefcase,
    short: 'Consultoras RPO',
    sector: 'Consultoras de Selección Masiva y Outsourcing',
    roles: 'Procesos masivos multi-cliente para industria, comercio y servicios',
    pain: 'Erosión del margen comercial al tener que reponer gratis personal que renuncia en periodo de garantía.',
    impact: 'Entrega ternas auditables en horas y reduce drásticamente las activaciones de garantía de reposición.',
    tradCurve: [100, 75, 62, 54],
    diloraCurve: [100, 93, 88, 84],
    kpiHighlight: '2.8x más vacantes cerradas por analista a la semana'
  }
];

export const SolutionsPage: React.FC = () => {
  const { navigate } = useRouter();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = INDUSTRIES[selectedIdx];
  const ActiveIcon = active.icon;

  // Coordenadas SVG para curva comparativa Día 1 -> 30 -> 60 -> 90
  const mapCurvePoints = (vals: number[]) =>
    vals
      .map((v, i) => {
        const x = 45 + i * 135;
        const y = 175 - ((v - 30) / 70) * 140;
        return `${x},${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="space-y-20 pb-24 relative">
      {/* HERO ESPACIAL 3D */}
      <section className="relative overflow-hidden bg-[#060E1A] text-white px-4 sm:px-8 py-20 sm:py-24">
        <AmbientVideoBackdrop
          src="/videos/enterprise-matrix-flow.mp4"
          overlayClassName="bg-gradient-to-br from-[#060E1A]/92 via-[#0B192C]/80 to-[#1E1B4B]/88"
        />
        <AmbientLightSectionBg dark />
        <div className="absolute inset-0 spatial-grid-floor opacity-50 pointer-events-none" />
        <InteractiveHero3DCanvas
          variant="SOLUTIONS_MATRIX"
          className="hidden md:block absolute right-0 top-0 w-[48%] h-full opacity-85"
        />
        <div className="relative z-10 max-w-6xl mx-auto">
          <ScrollReveal className="max-w-2xl space-y-4">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-300 bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-1 rounded-full">
              Arquitectura Sectorial Interactiva
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl leading-tight">
              Explora cómo estabilizamos tu operación en los{' '}
              <span className="animate-gradient-text bg-gradient-to-r from-[#34D399] via-[#38BDF8] to-[#818CF8] bg-clip-text text-transparent">
                primeros 90 días
              </span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Selecciona tu industria abajo para inspeccionar su curva de permanencia proyectada y los comportamientos críticos que medimos.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* CONFIGURADOR INTERACTIVO DE INDUSTRIA + CURVA DE SUPERVIVENCIA A 90 DÍAS */}
      <section className="relative overflow-hidden py-2">
        <AmbientLightSectionBg />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
          <ScrollReveal>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {INDUSTRIES.map((ind, idx) => {
                const Icon = ind.icon;
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`group px-4 py-3 rounded-2xl text-xs sm:text-sm font-display font-bold inline-flex items-center gap-2 border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B192C] text-white border-[#00A878] shadow-lg scale-[1.02]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:-translate-y-0.5'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                        isSelected ? 'text-[#34D399]' : 'text-slate-400'
                      }`}
                    />
                    <span>{ind.short}</span>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Consola Dinámica del Sector Seleccionado */}
          <ScrollReveal delayMs={80}>
            <div className="relative overflow-hidden rounded-[32px] bg-[#060E1A] text-white p-7 sm:p-11 shadow-2xl border border-slate-800 grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
              <AmbientLightSectionBg dark />
              <div className="relative z-10 space-y-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-13 h-13 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
                    <ActiveIcon className="w-6 h-6 text-[#34D399]" />
                  </div>
                  <div>
                    <h2 className="font-display font-extrabold text-2xl text-white">{active.sector}</h2>
                    <p className="text-xs font-semibold text-emerald-300 mt-0.5">Puestos clave: {active.roles}</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <strong className="text-amber-300 block">Fuga tradicional detectada:</strong>
                    <p className="text-slate-300 leading-relaxed">{active.pain}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 space-y-1">
                    <strong className="text-[#34D399] block">Intervención DILORA:</strong>
                    <p className="text-slate-100 leading-relaxed">{active.impact}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-indigo-200 bg-indigo-500/20 border border-indigo-400/30 px-3.5 py-2 rounded-xl">
                    <Activity className="w-4 h-4 text-indigo-300" />
                    {active.kpiHighlight}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/demo')}
                    className="group btn-shine px-5 py-3 rounded-xl bg-[#00A878] hover:bg-[#059669] text-white font-display font-bold text-xs uppercase tracking-wide flex items-center gap-2 cursor-pointer"
                  >
                    Probar Escenario en Vivo
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              {/* Gráfico Futurista SVG: Curva de Permanencia Día 1 -> Día 90 */}
              <div className="relative z-10 bg-[#071120]/90 backdrop-blur-md rounded-3xl p-6 border border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-display font-bold text-white">
                    Curva de Permanencia de Cohorte (Día 1 → Día 90)
                  </span>
                  <div className="flex items-center gap-4 text-[11px]">
                    <span className="flex items-center gap-1.5 text-[#34D399] font-semibold">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" /> Con DILORA ({active.diloraCurve[3]}%)
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Selección Clásica ({active.tradCurve[3]}%)
                    </span>
                  </div>
                </div>

                <svg viewBox="0 0 480 205" className="w-full overflow-visible">
                  <defs>
                    <linearGradient id="diloraAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {[35, 80, 125, 175].map((y, idx) => (
                    <line
                      key={idx}
                      x1="35"
                      y1={y}
                      x2="460"
                      y2={y}
                      stroke="rgba(148,163,184,0.14)"
                      strokeDasharray="4 4"
                    />
                  ))}

                  {/* Sombra luminosa bajo curva DILORA */}
                  <polygon
                    points={`45,175 ${mapCurvePoints(active.diloraCurve)} 450,175`}
                    fill="url(#diloraAreaGrad)"
                    className="transition-all duration-500"
                  />

                  {/* Curva Tradicional (Ámbar) */}
                  <polyline
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="2.8"
                    strokeDasharray="6 4"
                    points={mapCurvePoints(active.tradCurve)}
                    className="transition-all duration-500"
                  />

                  {/* Curva DILORA (Esmeralda brillante + flujo sutil) */}
                  <polyline
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="3.8"
                    points={mapCurvePoints(active.diloraCurve)}
                    className="transition-all duration-500"
                  />
                  <polyline
                    fill="none"
                    stroke="#A7F3D0"
                    strokeWidth="2"
                    points={mapCurvePoints(active.diloraCurve)}
                    className="animate-dash-flow opacity-75"
                  />

                  {['Ingreso Día 1', 'Día 30', 'Día 60', 'Día 90'].map((lbl, i) => {
                    const x = 45 + i * 135;
                    const yKin = 175 - ((active.diloraCurve[i] - 30) / 70) * 140;
                    const yTrad = 175 - ((active.tradCurve[i] - 30) / 70) * 140;
                    return (
                      <g key={lbl}>
                        <circle cx={x} cy={yTrad} r="4.5" fill="#F59E0B" />
                        <circle cx={x} cy={yKin} r="5.5" fill="#34D399" />
                        <text x={x} y={yKin - 11} textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">
                          {active.diloraCurve[i]}%
                        </text>
                        <text x={x} y="198" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="600">
                          {lbl}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <p className="text-[11px] text-slate-400 leading-relaxed pt-1 border-t border-white/10">
                  * Curvas comparativas estimadas sobre benchmarks de rotación operativa en Latam (Retail, 3PL, QSR y BPO), incluyendo campañas estacionales masivas. Se audita directamente contra tu propia cohorte durante el piloto.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <div className="max-w-6xl mx-auto section-divider-glow" />

      {/* Garantías Corporativas con Tilt 3D y ScrollReveal */}
      <section className="bg-white border-y border-slate-200 py-16 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-7">
          <ScrollReveal delayMs={40}>
            <Tilt3DCard maxTiltDeg={4.5} className="h-full p-7 rounded-3xl bg-[#F8FAFC] border border-slate-200 space-y-2.5">
              <ShieldCheck className="w-7 h-7 text-[#00A878] transition-transform duration-300 group-hover:scale-110" />
              <h3 className="font-display font-bold text-lg text-[#0B192C]">Privacidad y Datos Protegidos</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Separación estricta entre datos de contacto y métricas estadísticas, facilitando auditorías corporativas y solicitudes ARCO.
              </p>
            </Tilt3DCard>
          </ScrollReveal>
          <ScrollReveal delayMs={120}>
            <Tilt3DCard maxTiltDeg={4.5} className="h-full p-7 rounded-3xl bg-[#F8FAFC] border border-slate-200 space-y-2.5">
              <Scale className="w-7 h-7 text-[#4F46E5] transition-transform duration-300 group-hover:scale-110" />
              <h3 className="font-display font-bold text-lg text-[#0B192C]">Inclusión y Cero Sesgos</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Evaluación estandarizada sin sesgo por edad, género ni gama de teléfono, con modo accesible integrado conforme a la Ley N.° 29973.
              </p>
            </Tilt3DCard>
          </ScrollReveal>
          <ScrollReveal delayMs={200}>
            <Tilt3DCard maxTiltDeg={4.5} className="h-full p-7 rounded-3xl bg-[#F8FAFC] border border-slate-200 space-y-2.5">
              <Smartphone className="w-7 h-7 text-[#0B192C] transition-transform duration-300 group-hover:scale-110" />
              <h3 className="font-display font-bold text-lg text-[#0B192C]">Despliegue en Minutos</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Plantillas listas para los cargos operativos de mayor volumen en Perú y Latinoamérica, listas para enviar mediante enlace directo por WhatsApp o correo.
              </p>
            </Tilt3DCard>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};
