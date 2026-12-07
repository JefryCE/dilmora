import React, { useEffect, useState } from 'react';
import { BrandLogo } from './components/BrandLogo';
import { RouterProvider, useRouter, RoutePath } from './router';
import { HomePage } from './features/pages/HomePage';
import { HowItWorksPage } from './features/pages/HowItWorksPage';
import { SolutionsPage } from './features/pages/SolutionsPage';
import { PricingPage } from './features/pages/PricingPage';
import { ContactPage } from './features/pages/ContactPage';
import { WhatsAppLiveSimulator } from './features/whatsappSim/WhatsAppLiveSimulator';
import { RecruiterDashboard } from './features/dashboard/RecruiterDashboard';
import { FloatingQuickDock, ScrollProgressBeam } from './components/MotionEffects';
import { TrustGovernanceModal, GovernanceTab } from './components/TrustGovernanceModal';
import { Building2, PlayCircle, ShieldCheck, Menu, X, ArrowUpRight, Mail, MapPin, Lock } from 'lucide-react';

const MultiPageShell: React.FC = () => {
  const { path, query, navigate } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [governanceOpen, setGovernanceOpen] = useState(false);
  const [governanceTab, setGovernanceTab] = useState<GovernanceTab>('PRIVACY');

  const openGovernance = (tab: GovernanceTab = 'PRIVACY') => {
    setGovernanceTab(tab);
    setGovernanceOpen(true);
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks: Array<{ to: RoutePath; label: string }> = [
    { to: '/', label: 'Inicio' },
    { to: '/como-funciona', label: 'Cómo funciona' },
    { to: '/soluciones', label: 'Soluciones' },
    { to: '/planes', label: 'Planes y ROI' },
    { to: '/contacto', label: 'Contacto' }
  ];

  const candidateCode = query.get('code') || 'CAJA-LIMA01';

  const go = (to: string) => {
    setMobileMenuOpen(false);
    navigate(to);
  };

  // El Portal Empresas (/empresas) opera como una aplicación SaaS CRM de pantalla completa con barra lateral izquierda
  if (path === '/empresas') {
    return (
      <RecruiterDashboard
        onLaunchCandidateForCode={(code) => go(`/postular?code=${encodeURIComponent(code)}`)}
        onLaunchDemoForCode={(code) => go(`/demo?code=${encodeURIComponent(code)}`)}
        onBackToWebsite={() => go('/')}
      />
    );
  }

  // Vista Limpia Exclusiva para el Postulante Real (/postular?code=...) sin paneles comerciales ni distractores de RR. HH.
  if (path === '/postular') {
    return (
      <div className="min-h-screen flex flex-col bg-[#F1F5F9] text-[#0B192C]">
        <header className="bg-white border-b border-slate-200 px-4 py-3">
          <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
            <BrandLogo size="sm" darkText />
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#047857] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <Lock className="w-3 h-3" /> Canal Oficial de Selección
            </span>
          </div>
        </header>

        <main className="flex-1 px-3 sm:px-6 py-6 flex items-center justify-center">
          <WhatsAppLiveSimulator
            initialVacancyCode={candidateCode}
            candidateOnlyMode
            onOpenPrivacyCenter={() => openGovernance('PRIVACY')}
          />
        </main>

        <footer className="py-4 px-4 text-center text-[11px] text-slate-500 space-x-3">
          <span>Proceso 100% gratuito · Protegido por Ley N.° 29733</span>
          <span>·</span>
          <button
            type="button"
            onClick={() => openGovernance('PRIVACY')}
            className="font-semibold text-[#0B192C] hover:underline cursor-pointer"
          >
            Privacidad y Derechos ARCO
          </button>
        </footer>

        <TrustGovernanceModal
          open={governanceOpen}
          initialTab={governanceTab}
          onClose={() => setGovernanceOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0B192C]">
      <ScrollProgressBeam />

      {/* Header Sticky con Transformación Dinámica al Hacer Scroll */}
      <header
        className={`sticky top-0 z-40 transition-all duration-500 ${
          scrolled ? 'py-2 px-3 sm:px-6' : 'py-0 px-0 bg-white/90 backdrop-blur-xl border-b border-slate-200/80'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-4 transition-all duration-500 ${
            scrolled
              ? 'max-w-6xl h-[60px] px-4 sm:px-6 rounded-2xl bg-white/88 backdrop-blur-2xl border border-slate-200/90 shadow-[0_16px_42px_-12px_rgba(11,25,44,0.16)]'
              : 'max-w-7xl h-[76px] px-4 sm:px-8'
          }`}
        >
          <button
            type="button"
            onClick={() => go('/')}
            className="cursor-pointer text-left shrink-0"
          >
            <BrandLogo size={scrolled ? 'sm' : 'md'} darkText />
          </button>

          {/* Navegación Desktop con Píldora Activa y Microinteracción */}
          <nav
            aria-label="Menú principal"
            className="hidden lg:flex items-center gap-1 bg-slate-100/85 p-1 rounded-2xl border border-slate-200/70"
          >
            {navLinks.map((link) => {
              const active = path === link.to;
              return (
                <button
                  key={link.to}
                  type="button"
                  onClick={() => go(link.to)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#0B192C] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0B192C] hover:bg-white/60'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Acciones Principales Derecha */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => go('/empresas')}
              className={`group px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                path === '/empresas'
                  ? 'bg-[#0B192C] text-white shadow-xs'
                  : 'border border-slate-300/90 bg-white text-[#0B192C] hover:border-[#4F46E5]/50 hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-4 h-4 text-[#4F46E5] transition-transform group-hover:scale-110" />
              <span>Portal Empresas</span>
            </button>

            <button
              type="button"
              onClick={() => go('/demo')}
              className={`btn-shine group px-4 py-2.5 rounded-xl text-xs sm:text-sm font-display font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                path === '/demo'
                  ? 'bg-[#047857] text-white shadow-md'
                  : 'bg-[#00A878] hover:bg-[#047857] text-white shadow-md shadow-emerald-900/15'
              }`}
            >
              <PlayCircle className="w-4 h-4 transition-transform group-hover:scale-110" />
              <span>Probar Demo</span>
            </button>
          </div>

          {/* Botón Menú Móvil */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 bg-white cursor-pointer"
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 mx-3 rounded-2xl bg-white border border-slate-200 px-4 py-4 space-y-2 shadow-xl">
            {navLinks.map((link) => (
              <button
                key={link.to}
                type="button"
                onClick={() => go(link.to)}
                className={`block w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold ${
                  path === link.to ? 'bg-[#0B192C] text-white' : 'text-slate-600'
                }`}
              >
                {link.label}
              </button>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => go('/empresas')}
                className="py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-[#0B192C]"
              >
                Portal Empresas
              </button>
              <button
                type="button"
                onClick={() => go('/demo')}
                className="py-2.5 rounded-xl bg-[#00A878] text-xs font-bold text-white"
              >
                Probar Demo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Enrutador con Transición Suave de Entrada por Página */}
      <main key={path} className="flex-1 animate-page-enter">
        {path === '/' && <HomePage />}
        {path === '/como-funciona' && <HowItWorksPage />}
        {path === '/soluciones' && <SolutionsPage />}
        {path === '/planes' && <PricingPage />}
        {path === '/contacto' && <ContactPage />}
        {path === '/demo' && (
          <div className="px-4 sm:px-8 py-10">
            <WhatsAppLiveSimulator
              initialVacancyCode={candidateCode}
              onCompletedAndGoDashboard={() => go('/empresas')}
              onOpenCandidateView={(code) => go(`/postular?code=${encodeURIComponent(code)}`)}
              onOpenPrivacyCenter={() => openGovernance('PRIVACY')}
            />
          </div>
        )}
        {path === '/empresas' && (
          <div className="px-4 sm:px-8 py-10">
            <RecruiterDashboard
              onLaunchCandidateForCode={(code) => go(`/demo?code=${encodeURIComponent(code)}`)}
            />
          </div>
        )}
      </main>

      {/* Dock Flotante Ejecutivo */}
      <FloatingQuickDock currentPath={path} onNavigate={go} />

      {/* Footer Flagship de Startup Tecnológica Internacional */}
      <footer className="relative overflow-hidden bg-[#060E1A] text-slate-300 pb-20 md:pb-12">
        <div className="section-divider-glow w-full" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 12% 85%, rgba(0, 168, 120, 0.22) 0%, transparent 45%), radial-gradient(circle at 88% 15%, rgba(79, 70, 229, 0.2) 0%, transparent 45%)'
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-14 pb-10">
          {/* Franja Superior Ejecutiva */}
          <div className="flex flex-wrap items-center justify-between gap-6 pb-10 mb-10 border-b border-white/10">
            <div className="space-y-2 max-w-md">
              <BrandLogo size="lg" darkText={false} showSub />
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed pt-1">
                Agente de reclutamiento conversacional con IA para filtrar postulantes, evaluar criterio operativo, verificar documentos y agendar entrevistas desde un enlace único.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => go('/contacto')}
                className="btn-shine group px-5 py-3 rounded-xl bg-[#00A878] hover:bg-[#059669] text-white font-display font-bold text-xs uppercase tracking-wide inline-flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                Solicitar Piloto Corporativo
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <button
                type="button"
                onClick={() => go('/planes')}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-display font-bold text-xs uppercase tracking-wide transition cursor-pointer"
              >
                Simular ROI Anual
              </button>
            </div>
          </div>

          {/* Columnas del Footer */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
            <div className="space-y-3">
              <div className="font-display font-bold text-white text-sm tracking-tight">Plataforma</div>
              <ul className="space-y-2.5 text-slate-400">
                {[
                  { to: '/', label: 'Inicio' },
                  { to: '/como-funciona', label: 'Arquitectura y Flujo' },
                  { to: '/soluciones', label: 'Soluciones por Industria' },
                  { to: '/planes', label: 'Planes y Calculadora ROI' }
                ].map((item) => (
                  <li key={item.to}>
                    <button
                      type="button"
                      onClick={() => go(item.to)}
                      className="hover:text-emerald-300 hover:translate-x-1 transition-all inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-display font-bold text-white text-sm tracking-tight">Experiencia Interactiva</div>
              <ul className="space-y-2.5 text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => go('/demo')}
                    className="hover:text-emerald-300 hover:translate-x-1 transition-all cursor-pointer"
                  >
                    Asistente Conversacional IA en Vivo
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => go('/empresas')}
                    className="hover:text-emerald-300 hover:translate-x-1 transition-all cursor-pointer"
                  >
                    Portal de Selección RR. HH.
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => go('/contacto')}
                    className="hover:text-emerald-300 hover:translate-x-1 transition-all cursor-pointer"
                  >
                    Activar 15 Evaluaciones Gratis
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-display font-bold text-white text-sm tracking-tight">Sectores Clave</div>
              <ul className="space-y-2.5 text-slate-400">
                <li>Supermercados y Cadenas Retail</li>
                <li>Operadores Logísticos y Almacenes</li>
                <li>Franquicias Gastronómicas (QSR)</li>
                <li>Contact Centers y Consultoras RPO</li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-display font-bold text-white text-sm tracking-tight">Gobernanza y Contacto</div>
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
                <p className="text-slate-300 leading-relaxed flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                  <span>
                    Protección de Datos Personales (Ley N.° 29733), Inclusión Laboral (Ley N.° 29973) e IA con supervisión humana.
                  </span>
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openGovernance('PRIVACY')}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-emerald-300 transition cursor-pointer"
                  >
                    Aviso de Privacidad & DPA
                  </button>
                  <button
                    type="button"
                    onClick={() => openGovernance('ARCO')}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-indigo-200 transition cursor-pointer"
                  >
                    Derechos ARCO
                  </button>
                  <button
                    type="button"
                    onClick={() => openGovernance('SECURITY')}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Seguridad & IA Ética
                  </button>
                </div>
              </div>
              <div className="text-slate-400 space-y-1 pt-1">
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-emerald-400" /> contacto@dilora.ai · privacidad@dilora.ai
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" /> Lima, Perú · Operación Latam & España
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-500">
            <span>© {new Date().getFullYear()} DILORA. Todos los derechos reservados.</span>
            <span className="font-mono-code text-slate-400">DILORA · Conversational AI Recruiting</span>
          </div>
        </div>
      </footer>

      <TrustGovernanceModal
        open={governanceOpen}
        initialTab={governanceTab}
        onClose={() => setGovernanceOpen(false)}
      />
    </div>
  );
};

export const App: React.FC = () => (
  <RouterProvider>
    <MultiPageShell />
  </RouterProvider>
);
