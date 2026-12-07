import React from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  TrendingDown
} from 'lucide-react';
import { BRAND } from '../../shared/brand.config';
import { useRouter } from '../../router';
import { InteractiveHero3DCanvas } from '../../components/InteractiveHero3DCanvas';
import {
  AmbientLightSectionBg,
  AmbientVideoBackdrop,
  AnimatedCounter,
  ScrollReveal,
  Tilt3DCard
} from '../../components/MotionEffects';
import { PsychometricRadarCard } from '../../components/PsychometricRadarCard';
import { ExecutiveHiringChallenge } from '../../components/ExecutiveHiringChallenge';
import { AITalentMatchingPipeline } from '../../components/AITalentMatchingPipeline';

export const HomePage: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <div className="relative">
      {/* HERO ESPACIAL ORGANIZACIONAL CON CONSTELACIÓN NEURONAL 3D Y RADAR PSICOMÉTRICO */}
      <section className="relative overflow-hidden bg-[#060E1A] text-white px-4 sm:px-8 py-18 sm:py-26">
        <AmbientVideoBackdrop
          src="/videos/hero-spatial-aurora.mp4"
          overlayClassName="bg-gradient-to-br from-[#060E1A]/92 via-[#0B192C]/80 to-[#1E1B4B]/86"
        />
        <AmbientLightSectionBg dark />
        <div className="absolute inset-0 spatial-grid-floor opacity-65 pointer-events-none" />

        <InteractiveHero3DCanvas
          variant="HERO_HUB"
          className="hidden lg:block absolute -right-20 top-0 w-[62%] h-full opacity-85"
        />

        <div className="relative z-10 max-w-7xl mx-auto grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center">
          <ScrollReveal className="space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-emerald-300 shadow-lg">
              <Award className="w-3.5 h-3.5 text-[#34D399]" />
              <span>Reclutamiento Conversacional con IA para Gestión Humana</span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[54px] leading-[1.06] tracking-tight">
              Contrata personal operativo que{' '}
              <span className="animate-gradient-text bg-gradient-to-r from-[#34D399] via-[#38BDF8] to-[#818CF8] bg-clip-text text-transparent">
                sí permanece en tu empresa.
              </span>
            </h1>

            <p className="text-slate-200/95 text-base sm:text-lg leading-relaxed max-w-2xl">
              Envía un <strong>enlace único por WhatsApp, correo o bolsas de empleo</strong> y deja que nuestro asistente de IA filtre disponibilidad horaria, evalúe casos reales del puesto, verifique documentos y agende entrevistas en <strong>menos de 4 minutos</strong>.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => navigate('/demo')}
                className="group btn-shine px-6 py-4 rounded-xl bg-[#00A878] hover:bg-[#059669] text-white font-display font-bold text-sm shadow-xl shadow-emerald-950/40 flex items-center gap-2 transition cursor-pointer"
              >
                Probar Asistente IA en Vivo
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/contacto')}
                className="group px-6 py-4 rounded-xl glass-panel-dark hover:bg-white/15 text-white font-display font-bold text-sm flex items-center gap-2 transition cursor-pointer"
              >
                <Building2 className="w-4 h-4 text-emerald-300 transition-transform duration-200 group-hover:scale-110" />
                Solicitar Piloto Gratuito
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/15 text-xs sm:text-sm">
              <div>
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                  <AnimatedCounter end={35} prefix="-" suffix="%" />
                </div>
                <div className="text-slate-300/85 mt-0.5">Bajas en primeros 90 días</div>
              </div>
              <div>
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#34D399]">
                  <AnimatedCounter end={93.8} decimals={1} suffix="%" />
                </div>
                <div className="text-slate-300/85 mt-0.5">Completitud en WhatsApp</div>
              </div>
              <div>
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-indigo-300">
                  <AnimatedCounter end={70} suffix="%" />
                </div>
                <div className="text-slate-300/85 mt-0.5">Ahorro en horas de filtrado</div>
              </div>
            </div>
            <p className="text-[11px] text-slate-400/90 leading-relaxed">
              * Indicadores proyectados sobre benchmarks de selección estructurada (SJT + Vista Previa Realista + geo-cercanía) en operaciones de Retail, Logística y QSR en Latam. Validación directa en tu piloto gratuito.
            </p>
          </ScrollReveal>

          {/* Consola Interactiva de Perfiles + Radar Pentagonal SVG */}
          <ScrollReveal delayMs={120} direction="scale">
            <PsychometricRadarCard onTryLive={() => navigate('/demo')} />
          </ScrollReveal>
        </div>
      </section>

      {/* BANDA DE INDUSTRIAS */}
      <section className="bg-white border-b border-slate-200 py-6 px-4 sm:px-8">
        <ScrollReveal className="max-w-7xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <span>Especialistas en alta rotación operativa:</span>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-slate-700">
            {[
              'Supermercados & Retail',
              'Operadores Logísticos',
              'Franquicias Gastronómicas',
              'Contact Centers',
              'Consultoras RPO'
            ].map((sector) => (
              <span
                key={sector}
                className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200/80 hover:border-emerald-300 hover:text-[#047857] transition-colors"
              >
                {sector}
              </span>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* VISUALIZACIÓN ANIMADA DE SELECCIÓN INTELIGENTE Y MATCHING DE CANDIDATOS */}
      <section className="relative overflow-hidden py-20 px-4 sm:px-8">
        <AmbientLightSectionBg />
        <div className="relative z-10 max-w-7xl mx-auto">
          <ScrollReveal>
            <AITalentMatchingPipeline />
          </ScrollReveal>
        </div>
      </section>

      <div className="max-w-6xl mx-auto section-divider-glow" />

      {/* IMÁN INTERACTIVO DE RETENCIÓN: RETO EJECUTIVO DE 15 SEGUNDOS */}
      <ExecutiveHiringChallenge onLaunchFullDemo={() => navigate('/demo')} />

      <div className="max-w-6xl mx-auto section-divider-glow mb-20" />

      {/* TARJETAS 3D DE IMPACTO ORGANIZACIONAL CON PROFUNDIDAD Y SOMBRAS DINÁMICAS */}
      <section className="relative overflow-hidden pb-20">
        <AmbientLightSectionBg />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
          <ScrollReveal className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#047857] bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-200">
              Resultados Medibles desde el Primer Mes
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0B192C]">
              Por qué los equipos de Gestión Humana migran a {BRAND.name}
            </h2>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-7">
            <ScrollReveal delayMs={40}>
              <Tilt3DCard className="h-full bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200/90 p-8 space-y-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#00A878] border border-emerald-200/60 flex items-center justify-center shadow-inner transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  <TrendingDown className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#0B192C]">Menos bajas tempranas</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Identifica antes de contratar quién respeta procedimientos bajo presión y quién se siente cómodo con el ritmo real del puesto, evitando renuncias en las primeras semanas.
                </p>
              </Tilt3DCard>
            </ScrollReveal>

            <ScrollReveal delayMs={120}>
              <Tilt3DCard className="h-full bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200/90 p-8 space-y-3.5">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#4F46E5] border border-indigo-200/60 flex items-center justify-center shadow-inner transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#0B192C]">Cobertura de vacantes en horas</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Tus reclutadores dejan de revisar CVs manualmente y reciben una terna filtrada por disponibilidad horaria, cercanía geográfica y ajuste conductual.
                </p>
              </Tilt3DCard>
            </ScrollReveal>

            <ScrollReveal delayMs={200}>
              <Tilt3DCard className="h-full bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200/90 p-8 space-y-3.5">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#0B192C] border border-slate-200 flex items-center justify-center shadow-inner transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#0B192C]">Mejor marca empleadora</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Los candidatos agradecen un proceso ágil, moderno y respetuoso desde su propio celular, recibiendo un resumen positivo de sus fortalezas al concluir.
                </p>
              </Tilt3DCard>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* COMPARATIVA ANTES VS DESPUÉS CON REVEAL DIRECCIONAL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-20 grid md:grid-cols-2 gap-7">
        <ScrollReveal direction="left">
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-100">
              <XCircle className="w-3.5 h-3.5" /> Proceso Operativo Tradicional
            </span>
            <h3 className="font-display font-bold text-2xl text-[#0B192C]">
              Lo que encarece tu reclutamiento hoy
            </h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <span className="text-red-500 font-bold">✕</span>
                <span>Formularios extensos de escritorio donde más del 50% de operarios abandona.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-red-500 font-bold">✕</span>
                <span>Pruebas psicotécnicas clásicas con respuestas filtradas en redes sociales.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-red-500 font-bold">✕</span>
                <span>Asignación a locales lejanos al hogar que detona deserción en el primer mes.</span>
              </li>
            </ul>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={100} direction="right">
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-gradient-to-br from-emerald-50/90 via-white to-indigo-50/40 rounded-3xl border-2 border-[#00A878] p-8 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857] bg-white px-3 py-1 rounded-full border border-emerald-200 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5" /> Estándar {BRAND.name}
            </span>
            <h3 className="font-display font-bold text-2xl text-[#0B192C]">
              Selección moderna basada en evidencia
            </h3>
            <ul className="space-y-3 text-sm text-slate-800">
              <li className="flex items-start gap-2.5">
                <span className="text-[#00A878] font-bold">✓</span>
                <span>Entrevista conversacional con IA en 3 a 4 minutos desde un enlace enviado por WhatsApp o correo.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#00A878] font-bold">✓</span>
                <span>Casos situacionales dinámicos, verificación documental y auto-agendamiento de citas 24/7.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#00A878] font-bold">✓</span>
                <span>Ubicación automática en tu sede más cercana + guía STAR lista para el entrevistador, sin pedir foto ni CV extenso.</span>
              </li>
            </ul>
          </Tilt3DCard>
        </ScrollReveal>
      </section>

      {/* BANNER CINEMATOGRÁFICO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-24">
        <ScrollReveal direction="scale">
          <div className="relative overflow-hidden rounded-3xl bg-[#060E1A] text-white p-8 sm:p-14 shadow-2xl border border-slate-800">
            <AmbientVideoBackdrop
              src="/videos/enterprise-matrix-flow.mp4"
              overlayClassName="bg-gradient-to-r from-[#060E1A]/92 via-[#0B192C]/82 to-[#312E81]/84"
            />
            <AmbientLightSectionBg dark />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
                  Explora el impacto en tu industria y calcula tu ahorro anual
                </h2>
                <p className="text-sm text-slate-200/90 leading-relaxed">
                  Inspecciona las curvas reales de retención a 90 días por sector o simula tu retorno financiero en segundos.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/soluciones')}
                  className="px-5 py-3.5 rounded-xl glass-panel-dark hover:bg-white/15 font-display font-bold text-sm transition cursor-pointer"
                >
                  Configurador por Industria
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/planes')}
                  className="group btn-shine px-6 py-3.5 rounded-xl bg-[#00A878] hover:bg-[#059669] font-display font-bold text-sm flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  Calcular Ahorro y Ver Planes
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
