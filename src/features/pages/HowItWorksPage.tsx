import React, { useState } from 'react';
import {
  Link2,
  Smartphone,
  UserCheck,
  MapPin,
  HelpCircle,
  ArrowRight,
  ChevronDown,
  Building2,
  ShieldCheck,
  Database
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
    short: '1. Enlace Directo',
    icon: Link2,
    title: 'Envío de enlace único por WhatsApp, correo o portales de empleo',
    candidateView:
      'El postulante recibe el enlace por WhatsApp o correo electrónico, lo abre desde su celular o computadora e inicia la conversación al instante sin descargar apps ni crear contraseñas.',
    hrView:
      'Tu equipo crea la vacante en 1 minuto y obtiene un enlace listo para compartir con plantillas pre-redactadas para WhatsApp y correo corporativo.'
  },
  {
    num: '02',
    short: '2. Geo-Matching',
    icon: MapPin,
    title: 'Pre-filtrado horario y asignación al local más cercano',
    candidateView:
      'En segundos confirma su disponibilidad de turno y selecciona su zona de residencia, quedando ubicado automáticamente en la sucursal más próxima a su hogar.',
    hrView:
      'El asistente IA descarta sin esfuerzo manual a quienes no cuentan con disponibilidad horaria y previene la deserción causada por traslados excesivos.'
  },
  {
    num: '03',
    short: '3. Entrevista IA',
    icon: Smartphone,
    title: 'Casos cotidianos del puesto, documentos y agendamiento en chat',
    candidateView:
      'Responde en lenguaje sencillo 3 situaciones reales de tienda o almacén, confirma sus documentos vigentes y elige el horario disponible para su entrevista presencial.',
    hrView:
      'El motor conversacional evalúa responsabilidad, exactitud, manejo de horas punta y entrega la cita ya agendada junto al estado documental.'
  },
  {
    num: '04',
    short: '4. Decisión RR. HH.',
    icon: UserCheck,
    title: 'Terna lista, agenda confirmada y Guía de Entrevista STAR',
    candidateView:
      'Recibe confirmación inmediata de su cita y un resumen constructivo de sus fortalezas, mejorando la experiencia con tu marca empleadora.',
    hrView:
      'Tu reclutador entrevista solo a candidatos filtrados y puntuales, con preguntas específicas basadas en sus respuestas y reportes descargables en Excel o PDF.'
  }
];

const FAQS = [
  {
    q: '¿Los candidatos mayores de 45 años o con celulares económicos pueden completarlo sin dificultad?',
    a: 'Sí. Al no usar gráficos pesados ni descargas, el enlace abre al instante como un chat guiado con botones claros en cualquier teléfono o computadora.'
  },
  {
    q: '¿Cómo envía mi equipo de selección la evaluación a los postulantes?',
    a: 'Cada vacante genera un enlace único con botones de un clic para copiarlo, enviarlo directo por WhatsApp o abrir tu correo con la invitación ya redactada.'
  },
  {
    q: '¿Cómo impiden que las respuestas se copien como pasa con los tests tradicionales?',
    a: 'Cada sesión rota variantes dinámicas de casos reales del puesto e incluye una Pregunta Espejo personalizada para validar su criterio en la entrevista presencial.'
  },
  {
    q: '¿Cumple con la Ley de Protección de Datos Personales (Ley N.° 29733) y leyes de inclusión?',
    a: 'Al 100%. Recoge autorización informada con plazo diferenciado, separa los datos identificatorios en una bóveda cifrada AES-256, neutraliza datos sensibles en texto abierto y permite atender solicitudes ARCO en un clic.'
  },
  {
    q: '¿Tengo que pagar recargos por mensajes de WhatsApp API o pedir permisos complejos a TI?',
    a: 'No. DILORA funciona mediante enlaces inteligentes directos que abren en cualquier navegador móvil (< 250 KB de consumo) sin cobros por conversación de Meta ni instalaciones locales. En producción corporativa soporta SSO y roles RBAC por sede.'
  },
  {
    q: '¿Se integra con mi ATS o sistema de planillas actual (Buk, Rankmi, SAP, Rex+, Excel)?',
    a: 'Sí. Desde el Plan Starter exportas bases limpias en CSV/Excel UTF-8 y PDFs ejecutivos, y en los planes Growth y Corporate habilitamos Webhooks y API REST bidireccional hacia tu HRIS/ATS.'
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

      {/* RESPALDO CIENTÍFICO PSICOMÉTRICO + ECOSISTEMA HRIS/ATS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 grid lg:grid-cols-2 gap-6">
        <ScrollReveal>
          <div className="h-full bg-white rounded-3xl border border-slate-200 p-7 space-y-3.5 shadow-2xs">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#047857] bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" /> Rigor Científico · Cero Alucinaciones IA
            </span>
            <h3 className="font-display font-extrabold text-xl text-[#0B192C]">
              Metodología SJT + RJP + BARS + Entrevista Estructurada STAR
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              No usamos chatbots improvisados que inventan preguntas. Combinamos los cuatro predictores con mayor validez en Psicología Organizacional: <strong>Juicio Situacional (SJT)</strong> con IDs opacos anti-copia, <strong>Vista Previa Realista del Puesto (RJP)</strong>, rúbrica conductual <strong>BARS</strong> con sanitización de datos sensibles y <strong>Pregunta Espejo STAR</strong> para el jefe de tienda.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={80}>
          <div className="h-full bg-[#0B192C] text-white rounded-3xl border border-slate-800 p-7 space-y-4 shadow-lg">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-200 bg-white/10 border border-white/15 px-3 py-1 rounded-full">
              <Database className="w-3.5 h-3.5 text-emerald-300" /> Interoperabilidad Enterprise & Zero-IT
            </span>
            <h3 className="font-display font-extrabold text-xl">
              Conecta tus candidatos filtrados con tu ecosistema de RR. HH.
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Arranca en minutos sin integrar servidores locales y sincroniza finalistas con las plataformas líderes en Perú y Latinoamérica:
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
              {[
                'Excel / CSV UTF-8',
                'Buk',
                'Rankmi',
                'SAP SuccessFactors',
                'Rex+',
                'Workday',
                'API REST & Webhooks'
              ].map((sys) => (
                <span
                  key={sys}
                  className="px-3 py-1.5 rounded-xl bg-white/8 border border-white/15 text-emerald-200"
                >
                  {sys}
                </span>
              ))}
            </div>
          </div>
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
            Probar Asistente IA Ahora
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </ScrollReveal>
      </section>
    </div>
  );
};
