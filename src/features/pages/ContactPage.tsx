import React, { useEffect, useState } from 'react';
import { CheckCircle2, Building2, Mail, Phone, ShieldCheck, Clock } from 'lucide-react';
import {
  AmbientLightSectionBg,
  AmbientVideoBackdrop,
  ScrollReveal,
  Tilt3DCard
} from '../../components/MotionEffects';
import { apiFetch } from '../../shared/apiClient';
import { useRouter } from '../../router';

export const ContactPage: React.FC = () => {
  const { query } = useRouter();
  const [companyName, setCompanyName] = useState('');
  const [ruc, setRuc] = useState('');
  const [contactName, setContactName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [monthlyHires, setMonthlyHires] = useState('15 a 50 contrataciones/mes');
  const [selectedPlanTag, setSelectedPlanTag] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const planParam = query.get('plan');
    if (planParam === 'STARTER') {
      setSelectedPlanTag('Plan Starter');
      setMonthlyHires('Hasta 15 contrataciones/mes');
    } else if (planParam === 'GROWTH') {
      setSelectedPlanTag('Plan Growth');
      setMonthlyHires('15 a 50 contrataciones/mes');
    } else if (planParam === 'CORPORATE_RPO') {
      setSelectedPlanTag('Plan Corporate / RPO');
      setMonthlyHires('Más de 150 contrataciones/mes (Corporativo / RPO)');
    }
  }, [query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          ruc,
          contactName,
          workEmail,
          whatsapp,
          monthlyHires
        })
      });
      if (res.ok) {
        setSubmitted(true);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-8 bg-[#060E1A] text-white min-h-[calc(100vh-140px)] flex items-center">
      <AmbientVideoBackdrop
        src="/videos/enterprise-matrix-flow.mp4"
        overlayClassName="bg-gradient-to-br from-[#060E1A]/92 via-[#0B192C]/84 to-[#1E1B4B]/90"
      />
      <AmbientLightSectionBg dark />
      <div className="absolute inset-0 spatial-grid-floor opacity-50 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-[0.95fr_1.05fr] gap-12 items-center w-full">
        <ScrollReveal direction="left" className="space-y-6">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-white/10 backdrop-blur-md border border-white/20 px-3.5 py-1 rounded-full inline-block">
            Atención Comercial Empresas
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl leading-tight">
            Activa un piloto gratuito de{' '}
            <span className="animate-gradient-text bg-gradient-to-r from-[#34D399] via-[#38BDF8] to-[#818CF8] bg-clip-text text-transparent">
              15 evaluaciones
            </span>{' '}
            en una vacante real
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Configuramos junto a tu equipo una convocatoria activa en menos de 24 horas para que compruebes en tu propia operación la rapidez de filtrado y el ajuste conductual de los finalistas.
          </p>

          <div className="space-y-4 pt-2 text-sm text-slate-200">
            <div className="flex items-start gap-3">
              <Building2 className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block">Incluye acompañamiento especializado</strong>
                <span className="text-slate-300">Calibración inicial del perfil del puesto junto a nuestros especialistas.</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block">Sin compromiso de permanencia</strong>
                <span className="text-slate-300">No solicitamos tarjeta de crédito para habilitar tu prueba piloto corporativa.</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block">Puesta en marcha en 3 pasos (&lt; 24 horas)</strong>
                <span className="text-slate-300">
                  1) Breve sesión de 15 min · 2) Configuramos tu turno, sedes y guion · 3) Envías el enlace y recibes citados.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2 text-xs text-slate-400">
              <Mail className="w-4 h-4" /> contacto@dilora.ai
              <span>•</span>
              <Phone className="w-4 h-4" /> +51 987 000 340
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <Tilt3DCard maxTiltDeg={4} className="glass-card-light text-[#0B192C] rounded-3xl p-7 sm:p-9">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#00A878] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="font-display font-extrabold text-2xl text-[#0B192C]">
                  ¡Solicitud de Piloto Registrada!
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Hemos recibido los datos de <strong>{companyName}</strong>. Un especialista se pondrá en contacto hoy mismo a <strong>{workEmail}</strong> para habilitar sus primeras 15 evaluaciones.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                  <h2 className="font-display font-bold text-xl text-[#0B192C]">
                    Solicitar Demostración y Piloto Corporativo
                  </h2>
                  {selectedPlanTag && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-[#047857]">
                      Interés: {selectedPlanTag}
                    </span>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Empresa / Razón Social</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Supermercados del Sur S.A.C."
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">RUC / Identificación Fiscal</label>
                    <input
                      type="text"
                      required
                      placeholder="20600000001"
                      value={ruc}
                      onChange={(e) => setRuc(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Tu nombre y cargo</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Andrea Gómez · Jefa de Selección"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Correo corporativo</label>
                    <input
                      type="email"
                      required
                      placeholder="agomez@empresa.com.pe"
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Teléfono / WhatsApp</label>
                    <input
                      type="tel"
                      required
                      placeholder="+51 999 888 777"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Volumen mensual de ingresos</label>
                    <select
                      value={monthlyHires}
                      onChange={(e) => setMonthlyHires(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5"
                    >
                      <option>Hasta 15 contrataciones/mes</option>
                      <option>15 a 50 contrataciones/mes</option>
                      <option>51 a 150 contrataciones/mes</option>
                      <option>Más de 150 contrataciones/mes (Corporativo / RPO)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn-shine w-full py-4 rounded-xl bg-[#00A878] hover:bg-[#047857] text-white font-display font-bold text-sm uppercase tracking-wide shadow-lg transition cursor-pointer mt-2"
                >
                  {saving ? 'Enviando solicitud...' : 'Agendar Demo y Activar Piloto Gratis'}
                </button>
                <p className="text-[11px] text-slate-500 text-center leading-relaxed pt-1">
                  Respuesta en menos de 4 horas hábiles. Tus datos corporativos se tratan exclusivamente para coordinar el piloto conforme a la Ley N.° 29733.
                </p>
              </form>
            )}
          </Tilt3DCard>
        </ScrollReveal>
      </div>
    </div>
  );
};
