import React, { useState } from 'react';
import {
  QrCode,
  Smartphone,
  UserCheck,
  MapPin,
  HelpCircle,
  ArrowRight,
  ChevronDown,
  Building2
} from 'lucide-react';
import { useRouter } from '../../router';
import {
  AmbientLightSectionBg,
  AmbientVideoBackdrop,
  ScrollReveal,
  Tilt3DCard
} from '../../components/MotionEffects';
import { AITalentMatchingPipeline } from '../../components/AITalentMatchingPipeline';

const DUAL_STEPS = [
  {
    num: '01',
    short: '1. Captación QR',
    icon: QrCode,
    title: 'Activación instantánea en vitrina y bolsas de empleo',
    candidateView:
      'El postulante pasa frente a tu tienda o ve tu anuncio en internet, escanea el código QR con su cámara y se abre su WhatsApp listo para postular sin crear cuentas ni contraseñas.',
    hrView:
      'Tu equipo crea la vacante en 2 minutos, descarga el afiche PDF con código QR único por local y visualiza en tiempo real qué canal atrae candidatos con mayor retención.'
  },
  {
    num: '02',
    short: '2. Geo-Matching',
    icon: MapPin,
    title: 'Pre-filtrado horario y asignación al local más cercano',
    candidateView:
      'En 60 segundos confirma su conformidad con el turno y selecciona su zona de residencia, quedando ubicado automáticamente en la tienda más próxima a su hogar.',
    hrView:
      'Se descartan sin esfuerzo manual quienes no disponen del horario requerido y se reduce de raíz la deserción temprana causada por viajes de más de 2 horas.'
  },
  {
    num: '03',
    short: '3. Simulación 3D',
    icon: Smartphone,
    title: 'Casos cotidianos del puesto en 3D de un solo toque',
    candidateView:
      'Realiza 3 toques de práctica sin reloj y resuelve 3 micro-situaciones realistas de caja o almacén en formato vertical, recibiendo al final un resumen positivo de sus fortalezas.',
    hrView:
      'El motor psicométrico cuantifica objetivamente responsabilidad, exactitud al detalle, serenidad en horas punta y afinidad realista con el ritmo del trabajo.'
  },
  {
    num: '04',
    short: '4. Decisión RR. HH.',
    icon: UserCheck,
    title: 'Terna lista y Guía de Entrevista Estructurada',
    candidateView:
      'Recibe notificación oportuna en su mismo chat cuando avanza a entrevista presencial, eliminando la incertidumbre de los procesos tradicionales.',
    hrView:
      'Tu reclutador entrevista solo al top compatible, contando con preguntas específicas sobre las decisiones que tomó ese postulante en la simulación y consejos para sus primeros 30 días.'
  }
];

const FAQS = [
  {
    q: '¿Los candidatos mayores de 45 años o con celulares económicos pueden completarlo sin dificultad?',
    a: 'Sí. La interfaz carga en menos de 2 segundos en formato vertical, utiliza botones amplios de un solo toque sin controles de videojuegos e incluye una calibración inicial sin límite de tiempo.'
  },
  {
    q: '¿Necesitamos integrar servidores con nuestro departamento de TI para arrancar?',
    a: 'No. Puedes operar desde el primer día desde tu navegador web con enlaces directos y códigos QR. Cuando desees conectar SAP, Buk o Rankmi, disponemos de API y exportación directa a Excel.'
  },
  {
    q: '¿Cómo impiden que las respuestas se filtren en redes sociales como pasa con los tests clásicos?',
    a: 'Cada sesión genera combinaciones dinámicas en servidor e incorpora una pregunta personalizada para validar en entrevista presencial qué razonamiento aplicó el candidato.'
  },
  {
    q: '¿Cumple con la Ley de Protección de Datos Personales (Ley N.° 29733) y leyes de inclusión?',
    a: 'Al 100%. Recoge autorización informada, separa los datos identificatorios en una bóveda cifrada, ofrece Modo Accesible equivalente y permite atender solicitudes ARCO en un clic.'
  }
];

export const HowItWorksPage: React.FC = () => {
  const { navigate } = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const current = DUAL_STEPS[activeStep];
  const StepIcon = current.icon;

  return (
    <div className="space-y-20 pb-24 relative">
      {/* HERO CINEMÁTICO */}
      <section className="relative overflow-hidden bg-[#060E1A] text-white px-4 sm:px-8 py-20 text-center">
        <AmbientVideoBackdrop
          src="/videos/hero-spatial-aurora.mp4"
          overlayClassName="bg-gradient-to-b from-[#060E1A]/92 via-[#0B192C]/84 to-[#060E1A]/95"
        />
        <AmbientLightSectionBg dark />
        <div className="absolute inset-0 spatial-grid-floor opacity-50 pointer-events-none" />
        <ScrollReveal className="relative z-10 max-w-4xl mx-auto space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-300 bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-1 rounded-full">
            Sincronización Candidato ↔ Gestión Humana
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl">
            Explora qué ocurre en cada etapa a{' '}
            <span className="animate-gradient-text bg-gradient-to-r from-[#34D399] via-[#38BDF8] to-[#818CF8] bg-clip-text text-transparent">
              ambos lados de la pantalla
            </span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-3xl mx-auto">
            Haz clic en cada fase del proceso para comparar en simultáneo la simplicidad móvil que vive el postulante y la inteligencia organizacional que recibe tu empresa.
          </p>
        </ScrollReveal>
      </section>

      {/* CONSOLA INTERACTIVA DE DOBLE PERSPECTIVA */}
      <section className="relative overflow-hidden py-4">
        <AmbientLightSectionBg />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 space-y-7">
          <ScrollReveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {DUAL_STEPS.map((s, idx) => {
                const Icon = s.icon;
                const isSelected = idx === activeStep;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`group p-4 rounded-2xl border text-left transition-all duration-250 cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B192C] text-white border-[#00A878] shadow-xl -translate-y-0.5'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <Icon
                        className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                          isSelected ? 'text-[#34D399]' : 'text-slate-400'
                        }`}
                      />
                      <span className="font-mono-code text-[11px] opacity-65">ETAPA {s.num}</span>
                    </div>
                    <div className="font-display font-bold text-sm">{s.short}</div>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Visor Sincronizado Dual */}
          <ScrollReveal delayMs={80}>
            <div className="rounded-[32px] bg-white/95 backdrop-blur-md border border-slate-200 p-7 sm:p-10 shadow-lg space-y-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#0B192C] text-white flex items-center justify-center shadow-md">
                    <StepIcon className="w-6 h-6 text-[#34D399]" />
                  </div>
                  <div>
                    <span className="text-xs font-mono-code font-bold text-[#4F46E5]">
                      FASE OPERATIVA {current.num} DE 04
                    </span>
                    <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0B192C]">
                      {current.title}
                    </h2>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={activeStep === 0}
                    onClick={() => setActiveStep((p) => Math.max(0, p - 1))}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 hover:border-slate-300 text-xs font-bold disabled:opacity-40 transition cursor-pointer"
                  >
                    ← Anterior
                  </button>
                  <button
                    type="button"
                    disabled={activeStep === DUAL_STEPS.length - 1}
                    onClick={() => setActiveStep((p) => Math.min(DUAL_STEPS.length - 1, p + 1))}
                    className="px-3.5 py-2 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-40 transition cursor-pointer"
                  >
                    Siguiente →
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <Tilt3DCard
                  maxTiltDeg={3.5}
                  className="rounded-2xl bg-emerald-50/75 border-2 border-[#00A878]/40 p-6 space-y-2.5"
                >
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#047857]">
                    <Smartphone className="w-4 h-4" /> Vista del Postulante (WhatsApp)
                  </div>
                  <p className="text-sm sm:text-base text-slate-800 leading-relaxed">{current.candidateView}</p>
                </Tilt3DCard>

                <Tilt3DCard
                  maxTiltDeg={3.5}
                  className="rounded-2xl bg-[#0B192C] text-white p-6 space-y-2.5 border border-slate-800"
                >
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
                    <Building2 className="w-4 h-4" /> Vista de tu Equipo RR. HH.
                  </div>
                  <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{current.hrView}</p>
                </Tilt3DCard>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <div className="max-w-6xl mx-auto section-divider-glow" />

      {/* ARQUITECTURA DE FLUJO EN VIVO */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8">
        <ScrollReveal>
          <AITalentMatchingPipeline />
        </ScrollReveal>
      </section>

      <div className="max-w-6xl mx-auto section-divider-glow" />

      {/* ACORDEÓN INTERACTIVO DE PREGUNTAS FRECUENTES */}
      <section className="max-w-4xl mx-auto px-4 sm:px-8 space-y-7">
        <ScrollReveal className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
            <HelpCircle className="w-4 h-4" /> Preguntas Frecuentes Ejecutivas
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B192C]">
            Todo lo que tu equipo de Selección y TI necesita confirmar
          </h2>
        </ScrollReveal>

        <div className="space-y-3">
          {FAQS.map((f, i) => {
            const isOpen = openFaq === i;
            return (
              <ScrollReveal key={i} delayMs={i * 50}>
                <div
                  className={`bg-white rounded-2xl border overflow-hidden transition-all ${
                    isOpen ? 'border-[#00A878]/60 shadow-md' : 'border-slate-200 shadow-2xs hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-[#0B192C] hover:bg-slate-50/70 transition cursor-pointer"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#00A878]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {f.a}
                    </div>
                  )}
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        <ScrollReveal className="text-center pt-4">
          <button
            type="button"
            onClick={() => navigate('/demo')}
            className="group btn-shine px-7 py-4 rounded-xl bg-[#00A878] hover:bg-[#047857] text-white font-display font-bold text-sm inline-flex items-center gap-2 shadow-lg cursor-pointer"
          >
            Probar Simulación en Vivo Ahora
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </ScrollReveal>
      </section>
    </div>
  );
};
