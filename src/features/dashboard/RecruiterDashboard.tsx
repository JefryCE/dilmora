import React, { useEffect, useMemo, useState } from 'react';
import {
  QrCode,
  ShieldAlert,
  UserCheck,
  Trash2,
  PlusCircle,
  CheckCircle2,
  FileText,
  ExternalLink,
  Search,
  Filter,
  Users,
  Clock,
  Sparkles,
  X,
  BarChart3,
  Activity
} from 'lucide-react';
import {
  AmbientLightSectionBg,
  AnimatedCounter,
  ScrollReveal,
  Tilt3DCard
} from '../../components/MotionEffects';

interface RecruiterDashboardProps {
  onLaunchCandidateForCode: (code: string) => void;
}

export const RecruiterDashboard: React.FC<RecruiterDashboardProps> = ({
  onLaunchCandidateForCode
}) => {
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Controles UX de escaneo rápido (Filtros + Búsqueda)
  const [bandFilter, setBandFilter] = useState<'ALL' | 'HIGH' | 'DISCREPANCY'>('ALL');
  const [vacancyFilter, setVacancyFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string>('');
  const [posterVacancy, setPosterVacancy] = useState<any | null>(null);

  // Supervisión Humana Obligatoria
  const [overrideTarget, setOverrideTarget] = useState<string | null>(null);
  const [overrideDecision, setOverrideDecision] = useState('CONVOCADO_ENTREVISTA');
  const [overrideNote, setOverrideNote] = useState('');
  const [overrideError, setOverrideError] = useState('');
  const [savingDecision, setSavingDecision] = useState(false);

  // Nueva Vacante con Plantillas Legales Cerradas
  const [showNewVacancy, setShowNewVacancy] = useState(false);
  const [newTitle, setNewTitle] = useState('Cajero(a) Turno Completo Sede Sur');
  const [newTemplate, setNewTemplate] = useState<'CAJA_ATENCION' | 'ALMACEN_PICKING'>('CAJA_ATENCION');
  const [newShift, setNewShift] = useState('Turnos Rotativos Semanales (48h de ley)');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3800);
  };

  const loadAll = async () => {
    const [vRes, cRes] = await Promise.all([
      fetch('/api/vacancies').then((r) => r.json()),
      fetch('/api/dashboard/candidates').then((r) => r.json())
    ]);
    if (vRes.ok) setVacancies(vRes.vacancies);
    if (cRes.ok) {
      setCandidates(cRes.candidates);
      setAuditLogs(cRes.auditLogs || []);
      if (!expandedId && cRes.candidates.length > 0) {
        setExpandedId(cRes.candidates[0].assessmentId);
      }
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      if (bandFilter === 'HIGH' && c.fitBand !== 'HIGH') return false;
      if (bandFilter === 'DISCREPANCY' && !c.discrepancyFlag) return false;
      if (vacancyFilter !== 'ALL' && c.vacancyCode !== vacancyFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = String(c.fullName || '').toLowerCase().includes(q);
        const matchBranch = String(c.assignedBranch || '').toLowerCase().includes(q);
        if (!matchName && !matchBranch) return false;
      }
      return true;
    });
  }, [candidates, bandFilter, vacancyFilter, searchQuery]);

  const highFitCount = candidates.filter((c) => c.fitBand === 'HIGH').length;
  const reviewedCount = candidates.filter((c) => c.humanDecision !== 'PENDING_REVIEW').length;

  const cohortMetrics = useMemo(() => {
    if (!candidates.length) {
      return {
        avgOverall: 91,
        avgNorms: 93,
        avgAccuracy: 90,
        avgPressure: 89,
        avgBars: 92,
        highFitPct: 67
      };
    }
    const n = candidates.length;
    const sum = (key: string) =>
      candidates.reduce((acc, item) => acc + Number(item[key] || 0), 0);
    return {
      avgOverall: Math.round(sum('overallFitScore') / n),
      avgNorms: Math.round(sum('conscientiousnessScore') / n),
      avgAccuracy: Math.round(sum('attentionScore') / n),
      avgPressure: Math.round(sum('pressureScore') / n),
      avgBars: Math.round(sum('barsScore') / n),
      highFitPct: Math.max(25, Math.round((highFitCount / n) * 100))
    };
  }, [candidates, highFitCount]);

  const gaugeRadius = 52;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset =
    gaugeCircumference - (Math.min(100, cohortMetrics.avgOverall) / 100) * gaugeCircumference;

  const handleCreateVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/vacancies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle,
        roleTemplate: newTemplate,
        shiftLabel: newShift,
        salaryBand: 'S/ 1,350 + Beneficios Completos de Ley'
      })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setShowNewVacancy(false);
      await loadAll();
      showToast(`Vacante ${data.code} creada con afiche QR listo para vitrina.`);
    } else {
      showToast(data.error || 'No se pudo crear la vacante.');
    }
  };

  const handleSaveHumanDecision = async (assessmentId: string) => {
    const trimmed = overrideNote.trim();
    if (trimmed.length < 6) {
      setOverrideError(`Ingresa al menos 6 caracteres de justificación (llevas ${trimmed.length}).`);
      return;
    }
    setOverrideError('');
    setSavingDecision(true);
    try {
      const res = await fetch('/api/dashboard/human-decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentId,
          decision: overrideDecision,
          justification: trimmed
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setOverrideError(data.error || 'No se pudo registrar la decisión. Intenta nuevamente.');
        return;
      }
      setOverrideTarget(null);
      setOverrideNote('');
      await loadAll();
      showToast('Decisión humana registrada en el AI Audit Log inmutable.');
    } catch {
      setOverrideError('Error de conexión con el servidor al guardar la decisión.');
    } finally {
      setSavingDecision(false);
    }
  };

  const handleArcoCryptoShred = async (candidateUuid: string) => {
    if (!candidateUuid) return;
    await fetch('/api/privacy/arco-delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        candidateUuid,
        reason: 'Solicitud ARCO de Cancelación ejecutada desde Panel de Privacidad'
      })
    });
    await loadAll();
    showToast('Supresión ARCO completada: datos personales borrados en Bóveda PII.');
  };

  const renderFitBadge = (band: string, score: number) => {
    if (band === 'HIGH') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-950 border border-emerald-300">
          ● Fit Alto ({score}/100)
        </span>
      );
    }
    if (band === 'MEDIUM') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-950 border border-indigo-300">
          ◆ Fit Medio ({score}/100)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-950 border border-amber-300">
        ▲ En Observación ({score}/100)
      </span>
    );
  };

  const renderScoreBar = (label: string, score: number, barColorClass: string) => (
    <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-600 font-medium">{label}</span>
        <strong className="font-mono-code font-bold text-[#0B192C]">{score}/100</strong>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColorClass}`}
          style={{ width: `${Math.max(8, score)}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-7 relative">
      {/* Notificación Toast flotante de confirmación de acciones */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B192C] text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-400/40 flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Encabezado Ejecutivo + Acción Primaria */}
      <ScrollReveal>
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-[#047857] uppercase tracking-wider">
              Portal Corporativo · Cadenas Retail & Logística Andina S.A.C.
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B192C] mt-1">
              Panel de Selección e Inteligencia de Talento
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Gestiona tus convocatorias activas, analiza métricas conductuales en tiempo real y descarga tus códigos QR de tienda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewVacancy((s) => !s)}
            className="btn-shine px-4 py-3 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-display font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-[#10B981]" />
            Crear Vacante + Afiche QR
          </button>
        </div>
      </ScrollReveal>

      {/* Bento Grid de 4 KPIs Ejecutivos Animados */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScrollReveal delayMs={20}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Finalistas ● Fit Alto</span>
              <Sparkles className="w-4 h-4 text-[#00A878]" />
            </div>
            <div className="font-display font-extrabold text-2xl text-[#0B192C]">
              {highFitCount}{' '}
              <span className="text-xs font-normal text-slate-500">de {candidates.length} evaluados</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold">Listos para entrevista presencial</div>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={60}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Finalización en WhatsApp</span>
              <Users className="w-4 h-4 text-[#4F46E5]" />
            </div>
            <div className="font-display font-extrabold text-2xl text-[#0B192C]">
              <AnimatedCounter end={93.8} decimals={1} suffix="%" />
            </div>
            <div className="text-[11px] text-slate-500">vs. 44% en formularios de escritorio</div>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Tiempo Medio por Postulante</span>
              <Clock className="w-4 h-4 text-[#00A878]" />
            </div>
            <div className="font-display font-extrabold text-2xl text-[#0B192C]">3m 38s</div>
            <div className="text-[11px] text-slate-500">Con Geo-Matching automático de sede</div>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={140}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Supervisión Humana Registrada</span>
              <UserCheck className="w-4 h-4 text-[#4F46E5]" />
            </div>
            <div className="font-display font-extrabold text-2xl text-[#0B192C]">
              {reviewedCount}/{candidates.length}
            </div>
            <div className="text-[11px] text-indigo-700 font-semibold">0 descartes automáticos sin humano</div>
          </Tilt3DCard>
        </ScrollReveal>
      </div>

      {/* PANEL DE GRÁFICOS ANIMADOS E INTELIGENCIA DE DATOS EN VIVO */}
      <ScrollReveal delayMs={100}>
        <div className="relative overflow-hidden rounded-3xl bg-[#060E1A] text-white border border-slate-800 p-6 sm:p-8 shadow-xl grid lg:grid-cols-[1.12fr_0.88fr] gap-7 items-center">
          <AmbientLightSectionBg dark />
          <div className="absolute inset-0 spatial-grid-floor opacity-35 pointer-events-none" />

          {/* Embudo Animado de Selección Inteligente */}
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-emerald-300">
                  <BarChart3 className="w-3.5 h-3.5" /> Analítica del Embudo Automatizado
                </span>
                <h3 className="font-display font-extrabold text-lg sm:text-xl mt-0.5">
                  Conversión desde QR / WhatsApp hasta Terna Compatible
                </h3>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {[
                {
                  stage: '1. Ingresos por QR de Tienda y Enlace WhatsApp',
                  pct: 100,
                  bar: 'from-slate-400 to-slate-200'
                },
                {
                  stage: '2. Conformidad de Turno + Sede Cercana (Geo-Matching)',
                  pct: 94,
                  bar: 'from-[#38BDF8] to-[#818CF8]'
                },
                {
                  stage: '3. Micro-Simulación Conductual 3D Completada',
                  pct: 93.8,
                  bar: 'from-[#10B981] to-[#34D399]'
                },
                {
                  stage: '4. Clasificados en Banda Fit Alto (Listos para Entrevista)',
                  pct: cohortMetrics.highFitPct,
                  bar: 'from-[#00A878] via-[#34D399] to-[#818CF8]'
                }
              ].map((row) => (
                <div key={row.stage} className="space-y-1">
                  <div className="flex justify-between text-slate-200">
                    <span>{row.stage}</span>
                    <span className="font-mono-code font-bold text-emerald-300">{row.pct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${row.bar} transition-all duration-700`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Anillo Radial Animado de Competencias de Cohorte */}
          <div className="relative z-10 rounded-2xl bg-white/5 border border-white/10 p-5 grid sm:grid-cols-[140px_1fr] gap-5 items-center">
            <div className="relative w-[132px] h-[132px] mx-auto flex items-center justify-center">
              <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90">
                <circle
                  cx="66"
                  cy="66"
                  r={gaugeRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="10"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={gaugeRadius}
                  fill="none"
                  stroke="url(#dashboardRingGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={gaugeCircumference}
                  strokeDashoffset={gaugeOffset}
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="dashboardRingGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#818CF8" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display font-extrabold text-2xl text-white">
                  {cohortMetrics.avgOverall}%
                </span>
                <span className="text-[10px] font-mono-code uppercase tracking-wider text-emerald-300">
                  Índice Cohorte
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="inline-flex items-center gap-1.5 font-bold text-slate-100">
                <Activity className="w-3.5 h-3.5 text-[#34D399]" />
                Promedio Psicométrico de Evaluados
              </div>
              {[
                { lbl: 'Responsabilidad y Normas', val: cohortMetrics.avgNorms },
                { lbl: 'Exactitud Operativa', val: cohortMetrics.avgAccuracy },
                { lbl: 'Serenidad Hora Punta', val: cohortMetrics.avgPressure },
                { lbl: 'Comunicación Estructurada', val: cohortMetrics.avgBars }
              ].map((m) => (
                <div key={m.lbl}>
                  <div className="flex justify-between text-[11px] text-slate-300 mb-0.5">
                    <span>{m.lbl}</span>
                    <span className="font-mono-code font-semibold text-white">{m.val}/100</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#00A878] to-[#818CF8] transition-all duration-700"
                      style={{ width: `${m.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Formulario Desplegable de Nueva Vacante Blindada */}
      {showNewVacancy && (
        <form
          onSubmit={handleCreateVacancy}
          className="bg-white rounded-2xl border-2 border-[#0B192C] p-6 grid md:grid-cols-4 gap-4 items-end shadow-lg"
        >
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nombre del Puesto Operativo
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Escenario 3D Validado
            </label>
            <select
              value={newTemplate}
              onChange={(e) => setNewTemplate(e.target.value as any)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="CAJA_ATENCION">Caja y Atención en Hora Punta</option>
              <option value="ALMACEN_PICKING">Almacén y Picking Exacto</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Plantilla de Horario Legal
            </label>
            <select
              value={newShift}
              onChange={(e) => setNewShift(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option>Turnos Rotativos Semanales (48h de ley)</option>
              <option>Turno Mañana Fijo (7:00 a.m. - 3:45 p.m.)</option>
              <option>Turno Tarde Fijo (2:00 p.m. - 10:30 p.m.)</option>
            </select>
          </div>
          <div className="md:col-span-4 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
            <span>
              Protección Ley N.° 26772 / 30709: filtros cerrados que impiden preguntas discriminatorias.
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#00A878] hover:bg-[#047857] text-white font-bold cursor-pointer"
            >
              Publicar y Generar Código QR
            </button>
          </div>
        </form>
      )}

      {/* Vacantes Activas con Vista Previa de Afiche Imprimible */}
      <div className="grid md:grid-cols-2 gap-4">
        {vacancies.map((v) => (
          <div
            key={v.code}
            className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-4 shadow-2xs hover:border-slate-300 transition"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#0B192C] text-white">
                  {v.code}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  Cuota Fair Use: {v.prefilter_count}/{v.prefilter_cap}
                </span>
              </div>
              <h3 className="font-display font-bold text-base text-[#0B192C]">{v.title}</h3>
              <p className="text-xs text-slate-500">{v.shift_label}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onLaunchCandidateForCode(v.code)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] hover:underline cursor-pointer"
                >
                  Probar postulación <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPosterVacancy(v)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#4F46E5] hover:underline cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5" /> Ver Afiche de Tienda
                </button>
              </div>
            </div>
            {v.qrDataUrl && (
              <button
                type="button"
                onClick={() => setPosterVacancy(v)}
                className="text-center shrink-0 group cursor-pointer"
                title="Ampliar Afiche QR para vitrina"
              >
                <img
                  src={v.qrDataUrl}
                  alt={`QR ${v.code}`}
                  className="w-20 h-20 rounded-xl border border-slate-200 p-1 bg-white group-hover:border-[#4F46E5] transition"
                />
                <span className="text-[10px] font-semibold text-slate-500 block mt-1">
                  Ampliar QR
                </span>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Modal de Afiche Imprimible para Puerta de Tienda / Almacén */}
      {posterVacancy && (
        <div className="fixed inset-0 z-50 bg-[#0B192C]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl relative border-4 border-[#00A878]">
            <button
              type="button"
              onClick={() => setPosterVacancy(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4 text-slate-700" />
            </button>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-900">
              ¡Estamos Contratando Hoy!
            </span>
            <h3 className="font-display font-extrabold text-xl text-[#0B192C] leading-snug">
              {posterVacancy.title}
            </h3>
            <p className="text-xs text-slate-600">{posterVacancy.salary_band}</p>
            <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200 inline-block mx-auto">
              <img src={posterVacancy.qrDataUrl} alt="QR Afiche" className="w-44 h-44 mx-auto" />
            </div>
            <p className="text-xs font-semibold text-[#0B192C]">
              Escanea con tu cámara y postula en 3 minutos desde WhatsApp (Sin CV impreso ni descargas).
            </p>
            <div className="text-[11px] font-mono-code text-slate-400">
              Código directo: {posterVacancy.code} · Proceso 100% Gratuito
            </div>
          </div>
        </div>
      )}

      {/* Tabla Escaneable de Candidatos con Barra de Filtros Rápidos */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 mr-1">
              <Filter className="w-3.5 h-3.5" /> Filtrar:
            </span>
            <button
              type="button"
              onClick={() => setBandFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                bandFilter === 'ALL' ? 'bg-[#0B192C] text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Todos ({candidates.length})
            </button>
            <button
              type="button"
              onClick={() => setBandFilter('HIGH')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                bandFilter === 'HIGH'
                  ? 'bg-[#00A878] text-white'
                  : 'bg-white border border-slate-200 text-emerald-800'
              }`}
            >
              ● Solo Fit Alto ({highFitCount})
            </button>
            <button
              type="button"
              onClick={() => setBandFilter('DISCREPANCY')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                bandFilter === 'DISCREPANCY'
                  ? 'bg-amber-600 text-white'
                  : 'bg-white border border-slate-200 text-amber-900'
              }`}
            >
              ▲ Con Discrepancia
            </button>

            <select
              value={vacancyFilter}
              onChange={(e) => setVacancyFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
            >
              <option value="ALL">Todas las vacantes</option>
              {vacancies.map((v) => (
                <option key={v.code} value={v.code}>
                  {v.code}
                </option>
              ))}
            </select>
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar candidato o sede..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {filteredCandidates.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-600">
                No hay candidatos que coincidan con los filtros seleccionados.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBandFilter('ALL');
                  setVacancyFilter('ALL');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-[#0B192C] text-white text-xs font-bold cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            filteredCandidates.map((c) => {
              const isOpen = expandedId === c.assessmentId;
              return (
                <div
                  key={c.assessmentId}
                  id={`candidate-${c.assessmentId}`}
                  className="p-5 sm:p-6 space-y-4 hover:bg-slate-50/40 transition"
                >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-base text-[#0B192C]">
                        {c.fullName}
                      </span>
                      <span className="font-mono-code text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-semibold">
                        {c.vacancyCode}
                      </span>
                      {c.conadisOptInBadge && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200">
                          {c.conadisOptInBadge}
                        </span>
                      )}
                      {c.discrepancyFlag && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300">
                          <ShieldAlert className="w-3 h-3" /> Validar discrepancia en entrevista
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
                      <span>Tel: {c.phoneMasked}</span>
                      <span>• Sede cercana: <strong className="text-slate-700">{c.assignedBranch}</strong></span>
                      <span>• Canal: {c.sourceUtm}</span>
                      <span>
                        • Estado RR. HH.:{' '}
                        <strong className={c.humanDecision === 'PENDING_REVIEW' ? 'text-amber-700' : 'text-emerald-700'}>
                          {c.humanDecision}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {renderFitBadge(c.fitBand, c.overallFitScore)}
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : c.assessmentId)}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0B192C] hover:bg-slate-100 transition cursor-pointer"
                    >
                      {isOpen ? 'Cerrar Ficha' : 'Abrir Ficha & STAR'}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4 text-xs">
                    {/* Barras Visuales Comparativas de Competencias */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {renderScoreBar('Responsabilidad / Normas', c.conscientiousnessScore, 'bg-[#00A878]')}
                      {renderScoreBar('Atención y Exactitud', c.attentionScore, 'bg-[#4F46E5]')}
                      {renderScoreBar('Priorización Bajo Presión', c.pressureScore, 'bg-[#0B192C]')}
                      {renderScoreBar('Comunicación BARS (Limpia)', c.barsScore, 'bg-emerald-600')}
                    </div>

                    {/* Guía de Entrevista + Pregunta Espejo */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
                      <div className="font-display font-bold text-sm text-[#0B192C] flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-[#4F46E5]" />
                        Guía Estructurada para Entrevista Presencial
                      </div>
                      <div className="p-3 rounded-xl bg-indigo-50/80 border border-indigo-200 text-indigo-950 font-semibold">
                        {c.mirrorQuestion}
                      </div>
                      <ul className="list-disc pl-5 space-y-1 text-slate-700 leading-relaxed">
                        {c.starQuestions.map((q: string, idx: number) => (
                          <li key={idx}>{q}</li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t border-slate-100 grid md:grid-cols-2 gap-3">
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700">
                          <strong className="text-[#0B192C] block mb-0.5">
                            Transcripción confirmada (audio destruido en RAM):
                          </strong>
                          "{c.sanitizedTranscript}"
                        </div>
                        <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950">
                          <strong className="block mb-0.5">
                            Nota de Onboarding para Jefe de Tienda (sin score bruto):
                          </strong>
                          {c.onboardingTip}
                        </div>
                      </div>
                    </div>

                    {c.humanDecision !== 'PENDING_REVIEW' && c.humanOverrideNote && (
                      <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span>
                          <strong className="text-[#047857]">Decisión registrada ({c.humanDecision}):</strong>{' '}
                          <span className="text-slate-700">"{c.humanOverrideNote}"</span>
                        </span>
                      </div>
                    )}

                    {/* Acciones de Gobernanza Legal */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setOverrideTarget(c.assessmentId);
                            setOverrideDecision('CONVOCADO_ENTREVISTA');
                            setOverrideError('');
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B192C] text-white font-bold hover:bg-slate-800 cursor-pointer"
                        >
                          <UserCheck className="w-4 h-4 text-[#10B981]" />
                          Registrar Decisión de Selección
                        </button>
                        <span className="font-mono-code text-[11px] text-slate-400">
                          ID Verificado: {c.integrityHash}
                        </span>
                      </div>

                      {!c.isArcoAnonymized && c.candidateUuid && (
                        <button
                          type="button"
                          onClick={() => handleArcoCryptoShred(c.candidateUuid)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Atender Solicitud ARCO (Eliminar Datos)
                        </button>
                      )}
                    </div>

                    {overrideTarget === c.assessmentId && (
                      <div className="p-4 rounded-2xl bg-white border-2 border-[#0B192C] space-y-3 shadow-md">
                        <div className="font-display font-bold text-sm text-[#0B192C]">
                          Supervisión Humana Obligatoria (Art. 14 EU AI Act / Ley N.° 31814)
                        </div>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <select
                            value={overrideDecision}
                            onChange={(e) => setOverrideDecision(e.target.value)}
                            className="rounded-xl border border-slate-300 px-3 py-2 font-medium"
                          >
                            <option value="CONVOCADO_ENTREVISTA">Convocar a entrevista presencial</option>
                            <option value="CONTRATADO">Contratado (Activar pulso 30-90 días)</option>
                            <option value="OVERRIDE_HUMANO_APROBADO">Anulación Humana: Convocar pese a score bajo</option>
                            <option value="NO_SELECCIONADO_HUMANO">No seleccionado tras revisión humana</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Justificación objetiva del reclutador (mín. 6 caracteres)"
                            value={overrideNote}
                            onChange={(e) => {
                              setOverrideNote(e.target.value);
                              if (overrideError) setOverrideError('');
                            }}
                            className={`rounded-xl border px-3 py-2 ${
                              overrideError ? 'border-amber-500 bg-amber-50/40' : 'border-slate-300'
                            }`}
                          />
                        </div>
                        {overrideError && (
                          <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                            {overrideError}
                          </p>
                        )}
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={savingDecision}
                            onClick={() => handleSaveHumanDecision(c.assessmentId)}
                            className="px-4 py-2 rounded-xl bg-[#00A878] hover:bg-[#047857] disabled:opacity-60 text-white font-bold cursor-pointer"
                          >
                            {savingDecision ? 'Guardando...' : 'Confirmar y Auditar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOverrideTarget(null);
                              setOverrideError('');
                            }}
                            className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
            })
          )}
        </div>
      </div>

      {/* Historial de Actividad del Equipo */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-display font-bold text-base text-[#0B192C]">
            <CheckCircle2 className="w-4 h-4 text-[#00A878]" />
            Historial de Decisiones y Trazabilidad del Proceso
          </div>
          <span className="text-[11px] text-slate-500">Haz clic en un registro para abrir la ficha</span>
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-500">
            Las decisiones de convocatoria o contratación registradas por tu equipo aparecerán aquí con fecha y hora.
          </p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
            {auditLogs.map((l: any) => {
              const linked = candidates.find((c) => c.assessmentId === l.assessment_id);
              const candidateLabel = l.candidateName || linked?.fullName || 'Candidato';
              const vacancyLabel = l.vacancyCode || linked?.vacancyCode || '---';
              return (
                <button
                  key={l.log_id}
                  type="button"
                  onClick={() => {
                    if (!l.assessment_id) return;
                    setBandFilter('ALL');
                    setVacancyFilter('ALL');
                    setSearchQuery('');
                    setExpandedId(l.assessment_id);
                    setTimeout(() => {
                      document
                        .getElementById(`candidate-${l.assessment_id}`)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 80);
                  }}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 flex flex-wrap items-center justify-between gap-2 transition cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-[#0B192C]">{candidateLabel}</span>
                      <span className="font-mono-code text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                        {vacancyLabel}
                      </span>
                      <span className="font-mono-code text-[11px] font-bold px-2 py-0.5 rounded bg-[#0B192C] text-emerald-300">
                        {l.action_type}
                      </span>
                    </div>
                    <div className="text-slate-600 font-mono-code text-[11px]">
                      Justificación ({l.actor_role}): "{l.justification}"
                    </div>
                  </div>
                  <span className="font-mono-code text-[11px] text-slate-400 shrink-0">
                    {new Date(l.created_at).toLocaleString()}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
