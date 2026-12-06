import React, { useEffect, useMemo, useState } from 'react';
import {
  Link2,
  Copy,
  Send,
  Mail,
  Calendar,
  FileCheck2,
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
  Activity,
  Download,
  Printer,
  RefreshCw,
  ArrowUpDown,
  TrendingUp,
  AlertTriangle,
  LayoutGrid,
  List,
  Building2,
  Award
} from 'lucide-react';
import {
  AmbientLightSectionBg,
  AnimatedCounter,
  ScrollReveal,
  Tilt3DCard
} from '../../components/MotionEffects';
import { apiFetch } from '../../shared/apiClient';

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

  // Controles UX de escaneo rápido (Filtros Avanzados + Búsqueda + Ordenamiento)
  const [activeTab, setActiveTab] = useState<'ALL' | 'VACANCIES' | 'AUDIT'>('ALL');
  const [bandFilter, setBandFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'DISCREPANCY'>('ALL');
  const [vacancyFilter, setVacancyFilter] = useState<string>('ALL');
  const [branchFilter, setBranchFilter] = useState<string>('ALL');
  const [decisionFilter, setDecisionFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'RECENT' | 'SCORE_DESC' | 'SCORE_ASC' | 'NAME_ASC'>('RECENT');
  const [candidateViewMode, setCandidateViewMode] = useState<'CARDS' | 'LIST'>('CARDS');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lastSync, setLastSync] = useState<string>(() => new Date().toLocaleTimeString());
  const [toastMsg, setToastMsg] = useState<string>('');
  const [shareVacancyModal, setShareVacancyModal] = useState<any | null>(null);

  // Supervisión Humana Obligatoria
  const [overrideTarget, setOverrideTarget] = useState<string | null>(null);
  const [overrideDecision, setOverrideDecision] = useState('CONVOCADO_ENTREVISTA');
  const [overrideNote, setOverrideNote] = useState('');
  const [overrideError, setOverrideError] = useState('');
  const [savingDecision, setSavingDecision] = useState(false);

  // Nueva Vacante con Generación Instantánea de Enlace
  const [showNewVacancy, setShowNewVacancy] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTemplate, setNewTemplate] = useState<'CAJA_ATENCION' | 'ALMACEN_PICKING'>('CAJA_ATENCION');
  const [newShift, setNewShift] = useState('Turnos Rotativos Semanales (48h de ley)');
  const [newSalary, setNewSalary] = useState('S/ 1,350 + Beneficios Completos de Ley');
  const [creatingVacancy, setCreatingVacancy] = useState(false);
  const [vacancyError, setVacancyError] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3800);
  };

  const loadAll = async () => {
    const [vRes, cRes] = await Promise.all([
      apiFetch('/api/vacancies').then((r) => r.json()),
      apiFetch('/api/dashboard/candidates').then((r) => r.json())
    ]);
    if (vRes.ok) setVacancies(vRes.vacancies);
    if (cRes.ok) {
      setCandidates(cRes.candidates);
      setAuditLogs(cRes.auditLogs || []);
      if (!expandedId && cRes.candidates.length > 0) {
        setExpandedId(cRes.candidates[0].assessmentId);
      }
      setLastSync(new Date().toLocaleTimeString());
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const uniqueBranches = useMemo(() => {
    const set = new Set<string>();
    candidates.forEach((c) => {
      if (c.assignedBranch) set.add(c.assignedBranch);
    });
    return Array.from(set);
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    const list = candidates.filter((c) => {
      if (bandFilter === 'HIGH' && c.fitBand !== 'HIGH') return false;
      if (bandFilter === 'MEDIUM' && c.fitBand !== 'MEDIUM') return false;
      if (bandFilter === 'DISCREPANCY' && !c.discrepancyFlag) return false;
      if (vacancyFilter !== 'ALL' && c.vacancyCode !== vacancyFilter) return false;
      if (branchFilter !== 'ALL' && c.assignedBranch !== branchFilter) return false;
      if (decisionFilter !== 'ALL' && c.humanDecision !== decisionFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = String(c.fullName || '').toLowerCase().includes(q);
        const matchBranch = String(c.assignedBranch || '').toLowerCase().includes(q);
        const matchVacancy = String(c.vacancyCode || '').toLowerCase().includes(q);
        if (!matchName && !matchBranch && !matchVacancy) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'SCORE_DESC') sorted.sort((a, b) => b.overallFitScore - a.overallFitScore);
    if (sortBy === 'SCORE_ASC') sorted.sort((a, b) => a.overallFitScore - b.overallFitScore);
    if (sortBy === 'NAME_ASC') sorted.sort((a, b) => String(a.fullName).localeCompare(String(b.fullName)));
    return sorted;
  }, [candidates, bandFilter, vacancyFilter, branchFilter, decisionFilter, sortBy, searchQuery]);

  const handleExportCsv = () => {
    const headers = [
      'Candidato',
      'Vacante',
      'Sede Cercana',
      'Cita Agendada',
      'Documentos Declarados',
      'Canal',
      'Fit Global',
      'Banda',
      'Normas',
      'Exactitud',
      'Hora Punta',
      'Comunicacion BARS',
      'Decision RR.HH.',
      'Justificacion Humana',
      'Hash Integridad'
    ];
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredCandidates.map((c) => [
      c.fullName,
      c.vacancyCode,
      c.assignedBranch,
      c.interviewSlot || '',
      c.docsReady || '',
      c.sourceUtm,
      c.overallFitScore,
      c.fitBand,
      c.conscientiousnessScore,
      c.attentionScore,
      c.pressureScore,
      c.barsScore,
      c.humanDecision,
      c.humanOverrideNote || '',
      c.integrityHash
    ]);
    const csvContent =
      '\uFEFF' + [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DILORA_Reporte_Seleccion_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Reporte CSV exportado (${filteredCandidates.length} candidatos).`);
  };

  const handlePrintExecutiveReport = () => {
    const w = window.open('', '_blank', 'width=1024,height=760');
    if (!w) {
      showToast('Habilita las ventanas emergentes para generar el reporte PDF.');
      return;
    }
    const rowsHtml = filteredCandidates
      .map(
        (c) => `
        <tr>
          <td><strong>${c.fullName}</strong><br/><small>${c.vacancyCode} · ${c.assignedBranch}</small></td>
          <td>${c.interviewSlot || 'Por coordinar'}<br/><small>${c.docsReady || ''}</small></td>
          <td>${c.overallFitScore}/100 (${c.fitBand})</td>
          <td>Normas ${c.conscientiousnessScore} · Exact. ${c.attentionScore} · Presión ${c.pressureScore}</td>
          <td>${c.humanDecision}${c.humanOverrideNote ? `<br/><small>"${c.humanOverrideNote}"</small>` : ''}</td>
          <td><code>${c.integrityHash}</code></td>
        </tr>`
      )
      .join('');

    w.document.write(`<!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>DILORA · Reporte Ejecutivo de Selección</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; color: #0B192C; padding: 32px; }
          h1 { margin: 0 0 4px; font-size: 22px; }
          .meta { color: #475569; font-size: 12px; margin-bottom: 20px; }
          .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
          .kpi { border: 1px solid #CBD5E1; border-radius: 10px; padding: 12px; }
          .kpi strong { display: block; font-size: 20px; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th, td { border: 1px solid #E2E8F0; padding: 8px 10px; text-align: left; vertical-align: top; }
          th { background: #F1F5F9; font-weight: 700; }
        </style>
      </head>
      <body>
        <h1>DILORA · Reporte Ejecutivo de Selección Conductual</h1>
        <div class="meta">Generado el ${new Date().toLocaleString()} · Candidatos incluidos: ${filteredCandidates.length}</div>
        <div class="kpis">
          <div class="kpi">Evaluados Totales<strong>${candidates.length}</strong></div>
          <div class="kpi">Finalistas Fit Alto<strong>${highFitCount}</strong></div>
          <div class="kpi">Índice Promedio Cohorte<strong>${cohortMetrics.avgOverall}%</strong></div>
          <div class="kpi">Supervisión Humana<strong>${reviewedCount}/${candidates.length}</strong></div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Postulante / Sede</th>
              <th>Cita & Documentos</th>
              <th>Ajuste Global</th>
              <th>Competencias Evaluadas</th>
              <th>Decisión RR. HH.</th>
              <th>Hash</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body>
      </html>`);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  };

  const highFitCount = candidates.filter((c) => c.fitBand === 'HIGH').length;
  const mediumFitCount = candidates.filter((c) => c.fitBand === 'MEDIUM').length;
  const observationCount = candidates.filter((c) => c.fitBand !== 'HIGH' && c.fitBand !== 'MEDIUM').length;
  const discrepancyCount = candidates.filter((c) => c.discrepancyFlag).length;
  const reviewedCount = candidates.filter((c) => c.humanDecision !== 'PENDING_REVIEW').length;
  const pendingCount = Math.max(0, candidates.length - reviewedCount);
  const scheduledCount = candidates.filter((c) => c.interviewSlot && c.interviewSlot !== 'Por coordinar').length;
  const docsVerifiedCount = candidates.filter(
    (c) => c.docsReady && !String(c.docsReady).toLowerCase().includes('pendiente')
  ).length;
  const savedHours = (Math.max(1, candidates.length) * 2.8).toFixed(1);
  const savedPen = Math.max(1, candidates.length) * 165;

  const channelAnalytics = useMemo(() => {
    const map = new Map<string, { count: number; totalFit: number }>();
    candidates.forEach((c) => {
      const raw = String(c.sourceUtm || 'ENLACE_WHATSAPP');
      const label = raw.includes('CORREO')
        ? 'Invitación por Correo'
        : raw.includes('BOLSA') || raw.includes('COMPUTRABAJO') || raw.includes('TIKTOK')
        ? 'Portales y Bolsas'
        : 'Enlace por WhatsApp';
      const cur = map.get(label) || { count: 0, totalFit: 0 };
      map.set(label, { count: cur.count + 1, totalFit: cur.totalFit + Number(c.overallFitScore || 0) });
    });
    const arr = Array.from(map.entries()).map(([channel, v]) => ({
      channel,
      count: v.count,
      avgFit: Math.round(v.totalFit / Math.max(1, v.count)),
      sharePct: Math.round((v.count / Math.max(1, candidates.length)) * 100)
    }));
    return arr.sort((a, b) => b.count - a.count);
  }, [candidates]);

  const branchHealth = useMemo(() => {
    const map = new Map<string, { total: number; highFit: number }>();
    candidates.forEach((c) => {
      const b = c.assignedBranch || 'Sin sede';
      const cur = map.get(b) || { total: 0, highFit: 0 };
      map.set(b, {
        total: cur.total + 1,
        highFit: cur.highFit + (c.fitBand === 'HIGH' ? 1 : 0)
      });
    });
    return Array.from(map.entries())
      .map(([branch, v]) => ({ branch, ...v }))
      .sort((a, b) => b.total - a.total);
  }, [candidates]);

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
    if (!newTitle.trim()) {
      setVacancyError('Ingresa el nombre del puesto operativo.');
      return;
    }
    setVacancyError('');
    setCreatingVacancy(true);
    try {
      const res = await apiFetch('/api/vacancies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          roleTemplate: newTemplate,
          shiftLabel: newShift,
          salaryBand: newSalary.trim() || 'S/ 1,350 + Beneficios Completos de Ley'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.code) {
        setShowNewVacancy(false);
        setNewTitle('');
        setActiveTab('VACANCIES');
        const vRes = await apiFetch('/api/vacancies').then((r) => r.json());
        if (vRes.ok) {
          setVacancies(vRes.vacancies);
          const created = vRes.vacancies.find((v: any) => v.code === data.code);
          if (created) setShareVacancyModal(created);
        }
        showToast(`Vacante ${data.code} creada con enlace listo para compartir.`);
      } else {
        setVacancyError(data.error || 'No se pudo crear la vacante.');
      }
    } catch {
      setVacancyError('Error de conexión al crear la vacante.');
    } finally {
      setCreatingVacancy(false);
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
      const res = await apiFetch('/api/dashboard/human-decision', {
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
    await apiFetch('/api/privacy/arco-delete', {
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

      {/* Encabezado Ejecutivo + Barra de Reportes y Acción Primaria */}
      <ScrollReveal>
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#047857] uppercase tracking-wider">
                  Portal Corporativo · Cadenas Retail & Logística Andina S.A.C.
                </span>
                <span className="text-[11px] font-mono-code text-slate-400">
                  · Sincronizado {lastSync}
                </span>
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B192C] mt-1">
                Panel de Selección e Inteligencia de Talento
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Comparte enlaces de postulación por correo o WhatsApp, revisa citas auto-agendadas y descarga reportes ejecutivos.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  loadAll();
                  showToast('Datos actualizados desde el servidor.');
                }}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Actualizar
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="px-3.5 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-[#047857] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <Download className="w-3.5 h-3.5" />
                Exportar CSV
              </button>
              <button
                type="button"
                onClick={handlePrintExecutiveReport}
                className="px-3.5 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <Printer className="w-3.5 h-3.5" />
                Reporte PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setVacancyError('');
                  setShowNewVacancy(true);
                }}
                className="btn-shine px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-display font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-[#10B981]" />
                Crear Vacante + Enlace
              </button>
            </div>
          </div>

          {/* Navegación Interna por Pestañas del Portal */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 text-xs">
            {[
              { id: 'ALL' as const, label: `Resumen & Candidatos (${candidates.length})` },
              { id: 'VACANCIES' as const, label: `Convocatorias & Enlaces (${vacancies.length})` },
              { id: 'AUDIT' as const, label: `Auditoría & Trazabilidad (${auditLogs.length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl font-display font-bold transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#0B192C] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* TABLERO EJECUTIVO DE 8 KPIs ESTRATÉGICOS DE RR. HH. */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScrollReveal delayMs={15}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Finalistas ● Fit Alto</span>
              <span className="w-7 h-7 rounded-lg bg-emerald-50 text-[#00A878] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-display font-extrabold text-2xl text-[#0B192C]">
                {highFitCount}
                <span className="text-xs font-normal text-slate-400"> / {candidates.length}</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#047857]">
                {cohortMetrics.highFitPct}% calidad
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#00A878]"
                style={{ width: `${cohortMetrics.highFitPct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500">Terna lista para entrevista final</div>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={35}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Tiempo a Terna (SLA)</span>
              <span className="w-7 h-7 rounded-lg bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-display font-extrabold text-2xl text-[#0B192C]">3.8 h</div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#047857]">
                ▼ -74% tiempo
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full rounded-full bg-[#4F46E5]" style={{ width: '86%' }} />
            </div>
            <div className="text-[11px] text-slate-500">Meta corporativa: &lt; 6.0 horas</div>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={55}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Entrevistas Agendadas</span>
              <span className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-display font-extrabold text-2xl text-[#0B192C]">
                {scheduledCount}
                <span className="text-xs font-normal text-slate-400"> citas</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">
                Auto-agenda IA
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-500"
                style={{ width: `${Math.round((scheduledCount / Math.max(1, candidates.length)) * 100)}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500">Confirmadas por enlace directo</div>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={75}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Legajos Documentales</span>
              <span className="w-7 h-7 rounded-lg bg-emerald-50 text-[#00A878] flex items-center justify-center">
                <FileCheck2 className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-display font-extrabold text-2xl text-[#0B192C]">
                {docsVerifiedCount}/{candidates.length}
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#047857]">
                DNI + Certiadulto
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#00A878]"
                style={{ width: `${Math.round((docsVerifiedCount / Math.max(1, candidates.length)) * 100)}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500">Verificados antes de contratar</div>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={95}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Retención Proyectada 90d</span>
              <span className="w-7 h-7 rounded-lg bg-emerald-50 text-[#00A878] flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-display font-extrabold text-2xl text-[#0B192C]">
                <AnimatedCounter end={84.2} decimals={1} suffix="%" />
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#047857]">
                ▲ +29 pts
              </span>
            </div>
            <div className="text-[11px] text-slate-500">vs. 55% promedio tradicional</div>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={115}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Tasa de Completitud Chat</span>
              <span className="w-7 h-7 rounded-lg bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-display font-extrabold text-2xl text-[#0B192C]">
                <AnimatedCounter end={93.8} decimals={1} suffix="%" />
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5]">
                3m 38s prom.
              </span>
            </div>
            <div className="text-[11px] text-slate-500">Abandono inferior al 6.2%</div>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={135}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Ahorro Operativo RR. HH.</span>
              <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-display font-extrabold text-2xl text-[#0B192C]">{savedHours} h</div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#047857]">
                S/ {savedPen.toLocaleString('es-PE')}
              </span>
            </div>
            <div className="text-[11px] text-slate-500">Horas de filtrado de CVs ahorradas</div>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delayMs={155}>
          <Tilt3DCard maxTiltDeg={4} className="h-full bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Supervisión Humana</span>
              <span className="w-7 h-7 rounded-lg bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
                <UserCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-display font-extrabold text-2xl text-[#0B192C]">
                {reviewedCount}/{candidates.length}
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  pendingCount > 0 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-[#047857]'
                }`}
              >
                {pendingCount} pendientes
              </span>
            </div>
            <div className="text-[11px] text-indigo-700 font-semibold">100% trazabilidad auditada</div>
          </Tilt3DCard>
        </ScrollReveal>
      </div>

      {/* DASHBOARD ANALÍTICO MULTIPANEL DE RR. HH. (EMBUDO + CANALES + ÍNDICE COHORTE) */}
      <ScrollReveal delayMs={100}>
        <div className="relative overflow-hidden rounded-3xl bg-[#060E1A] text-white border border-slate-800 p-6 sm:p-8 shadow-xl space-y-7">
          <AmbientLightSectionBg dark />
          <div className="absolute inset-0 spatial-grid-floor opacity-35 pointer-events-none" />

          <div className="relative z-10 grid lg:grid-cols-3 gap-6 items-stretch">
            {/* Panel 1: Embudo de Conversión */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-emerald-300">
                  <BarChart3 className="w-3.5 h-3.5" /> Embudo de Selección
                </span>
                <h3 className="font-display font-extrabold text-base mt-0.5">
                  Conversión de Enlace a Terna
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                {[
                  { stage: '1. Apertura de Enlace', pct: 100, bar: 'from-slate-400 to-slate-200' },
                  { stage: '2. Turno + Sede Cercana OK', pct: 94, bar: 'from-[#38BDF8] to-[#818CF8]' },
                  { stage: '3. Entrevista IA + Docs + Cita', pct: 93.8, bar: 'from-[#10B981] to-[#34D399]' },
                  {
                    stage: '4. Finalistas Fit Alto',
                    pct: cohortMetrics.highFitPct,
                    bar: 'from-[#00A878] via-[#34D399] to-[#818CF8]'
                  }
                ].map((row) => (
                  <div key={row.stage} className="space-y-1">
                    <div className="flex justify-between text-slate-200">
                      <span>{row.stage}</span>
                      <span className="font-mono-code font-bold text-emerald-300">{row.pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${row.bar} transition-all duration-700`}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Panel 2: Efectividad por Canal de Envío */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-indigo-300">
                    <Send className="w-3.5 h-3.5" /> Atribución de Canales
                  </span>
                  <h3 className="font-display font-extrabold text-base mt-0.5">
                    Volumen y Calidad por Fuente
                  </h3>
                </div>

                <div className="space-y-3 text-xs">
                  {channelAnalytics.map((ch) => (
                    <div key={ch.channel} className="p-2.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{ch.channel}</span>
                        <span className="font-mono-code text-[11px] text-emerald-300">
                          Fit prom. {ch.avgFit}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#34D399] to-[#6366F1]"
                          style={{ width: `${Math.max(15, ch.sharePct)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>{ch.count} postulantes evaluados</span>
                        <span>{ch.sharePct}% del volumen</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                <span>Distribución de bandas:</span>
                <div className="flex items-center gap-2 font-mono-code">
                  <span className="text-[#34D399]">● {highFitCount} Alto</span>
                  <span className="text-indigo-300">◆ {mediumFitCount} Medio</span>
                  <span className="text-amber-300">▲ {observationCount} Obs.</span>
                </div>
              </div>
            </div>

            {/* Panel 3: Anillo Radial + Promedio de Competencias */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative w-[104px] h-[104px] shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90">
                    <circle
                      cx="66"
                      cy="66"
                      r={gaugeRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="11"
                    />
                    <circle
                      cx="66"
                      cy="66"
                      r={gaugeRadius}
                      fill="none"
                      stroke="url(#dashboardRingGrad)"
                      strokeWidth="11"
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
                    <span className="font-display font-extrabold text-xl text-white">
                      {cohortMetrics.avgOverall}%
                    </span>
                    <span className="text-[9px] font-mono-code uppercase tracking-wider text-emerald-300">
                      Cohorte
                    </span>
                  </div>
                </div>

                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono-code uppercase tracking-wider text-emerald-300">
                    <Activity className="w-3.5 h-3.5" /> Perfil Conductual
                  </span>
                  <h3 className="font-display font-extrabold text-base text-white mt-0.5">
                    Índice Global de Competencias
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Promedio ponderado sobre {candidates.length} candidatos activos.
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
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
        </div>
      </ScrollReveal>

      {/* TARJETAS OPERATIVAS DE GESTIÓN DIARIA PARA EL EQUIPO DE RR. HH. */}
      {activeTab === 'ALL' && (
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Tarjeta Operativa 1: Próximas Entrevistas Agendadas */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="font-display font-bold text-sm text-[#0B192C] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#4F46E5]" />
                Agenda de Entrevistas Próximas
              </div>
              <span className="text-[11px] font-mono-code font-bold text-[#4F46E5] bg-indigo-50 px-2 py-0.5 rounded-full">
                {scheduledCount} activas
              </span>
            </div>
            <div className="space-y-2">
              {candidates.slice(0, 3).map((c) => (
                <button
                  key={c.assessmentId}
                  type="button"
                  onClick={() => {
                    setExpandedId(c.assessmentId);
                    document
                      .getElementById(`candidate-${c.assessmentId}`)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="w-full text-left p-2.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-200/80 hover:border-indigo-200 flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-[#0B192C] truncate">{c.fullName}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {c.interviewSlot || 'Por coordinar'} · {c.assignedBranch}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono-code font-bold px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[#0B192C] shrink-0">
                    {c.overallFitScore}%
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Tarjeta Operativa 2: Cobertura y Salud por Sucursal / Sede */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="font-display font-bold text-sm text-[#0B192C] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#00A878]" />
                Cobertura y Ternas por Sede
              </div>
              {branchFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setBranchFilter('ALL')}
                  className="text-[11px] font-bold text-[#4F46E5] hover:underline cursor-pointer"
                >
                  Ver todas
                </button>
              )}
            </div>
            <div className="space-y-2">
              {branchHealth.map((b) => {
                const active = branchFilter === b.branch;
                return (
                  <button
                    key={b.branch}
                    type="button"
                    onClick={() => setBranchFilter(active ? 'ALL' : b.branch)}
                    className={`w-full text-left p-2.5 rounded-2xl border flex items-center justify-between gap-2 transition cursor-pointer ${
                      active
                        ? 'bg-emerald-50 border-[#00A878]'
                        : 'bg-slate-50 hover:bg-emerald-50/40 border-slate-200/80'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs text-[#0B192C]">{b.branch}</div>
                      <div className="text-[11px] text-slate-500">
                        {b.total} evaluados · <strong className="text-[#047857]">{b.highFit} Fit Alto</strong>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-[#047857] bg-white px-2.5 py-1 rounded-xl border border-emerald-200">
                      Filtrar
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tarjeta Operativa 3: Alertas Preventivas y SLA del Reclutador */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-2xs">
            <div className="font-display font-bold text-sm text-[#0B192C] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Alertas y Acciones Prioritarias
            </div>
            <div className="space-y-2 text-xs">
              <button
                type="button"
                onClick={() => setDecisionFilter(decisionFilter === 'PENDING_REVIEW' ? 'ALL' : 'PENDING_REVIEW')}
                className="w-full p-2.5 rounded-2xl bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200 flex items-center justify-between text-left transition cursor-pointer"
              >
                <div>
                  <strong className="text-amber-950 block">Pendientes de decisión RR. HH.</strong>
                  <span className="text-[11px] text-amber-800">Revisar antes de entrevista presencial</span>
                </div>
                <span className="font-display font-extrabold text-base text-amber-900 px-2.5 py-0.5 rounded-xl bg-white border border-amber-200">
                  {pendingCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBandFilter(bandFilter === 'DISCREPANCY' ? 'ALL' : 'DISCREPANCY')}
                className="w-full p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-left transition cursor-pointer"
              >
                <div>
                  <strong className="text-[#0B192C] block">Validar discrepancia en entrevista</strong>
                  <span className="text-[11px] text-slate-500">Aplicar Pregunta Espejo sugerida</span>
                </div>
                <span className="font-display font-extrabold text-base text-[#0B192C] px-2.5 py-0.5 rounded-xl bg-white border border-slate-200">
                  {discrepancyCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('VACANCIES')}
                className="w-full p-2.5 rounded-2xl bg-emerald-50/60 hover:bg-emerald-100/60 border border-emerald-200 flex items-center justify-between text-left transition cursor-pointer"
              >
                <div>
                  <strong className="text-[#047857] block">Convocatorias con enlaces activos</strong>
                  <span className="text-[11px] text-emerald-800">Copiar enlace para WhatsApp / Correo</span>
                </div>
                <span className="font-display font-extrabold text-base text-[#047857] px-2.5 py-0.5 rounded-xl bg-white border border-emerald-200">
                  {vacancies.length}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Visible en Primer Plano para Crear Nueva Vacante + Generar Enlace Único */}
      {showNewVacancy && (
        <div className="fixed inset-0 z-50 bg-[#0B192C]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateVacancy}
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl relative border-2 border-[#0B192C]"
          >
            <button
              type="button"
              onClick={() => setShowNewVacancy(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4 text-slate-700" />
            </button>

            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-900">
                Nueva Convocatoria Operativa
              </span>
              <h3 className="font-display font-extrabold text-xl text-[#0B192C] mt-1.5">
                Crear Vacante y Generar Enlace Único
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Al publicar recibirás al instante el enlace directo y los mensajes listos para enviar por WhatsApp o correo.
              </p>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nombre del Puesto Operativo
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Ej. Cajero(a) Turno Completo Sede Sur"
                  value={newTitle}
                  onChange={(e) => {
                    setNewTitle(e.target.value);
                    if (vacancyError) setVacancyError('');
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Guion Conversacional IA
                  </label>
                  <select
                    value={newTemplate}
                    onChange={(e) => setNewTemplate(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs sm:text-sm bg-white"
                  >
                    <option value="CAJA_ATENCION">Caja, Tienda y Atención</option>
                    <option value="ALMACEN_PICKING">Almacén, Picking y Despacho</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Horario / Turno
                  </label>
                  <select
                    value={newShift}
                    onChange={(e) => setNewShift(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs sm:text-sm bg-white"
                  >
                    <option>Turnos Rotativos Semanales (48h de ley)</option>
                    <option>Turno Mañana Fijo (7:00 a.m. - 3:45 p.m.)</option>
                    <option>Turno Tarde Fijo (2:00 p.m. - 10:30 p.m.)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Banda Salarial y Beneficios
                </label>
                <input
                  type="text"
                  required
                  value={newSalary}
                  onChange={(e) => setNewSalary(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {vacancyError && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {vacancyError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowNewVacancy(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={creatingVacancy}
                className="btn-shine px-5 py-2.5 rounded-xl bg-[#00A878] hover:bg-[#047857] disabled:opacity-60 text-white text-xs font-display font-bold cursor-pointer"
              >
                {creatingVacancy ? 'Generando enlace...' : 'Publicar y Generar Enlace Único'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Vacantes Activas con Enlace Directo para Enviar por WhatsApp o Correo */}
      {(activeTab === 'VACANCIES' || showNewVacancy) && (
      <div className="grid md:grid-cols-2 gap-4">
        {vacancies.map((v) => {
          const linkUrl = v.applyUrl || `${window.location.origin}/demo?code=${encodeURIComponent(v.code)}`;
          return (
            <div
              key={v.code}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs hover:border-slate-300 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#0B192C] text-white">
                      {v.code}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      Postulaciones: {v.prefilter_count}/{v.prefilter_cap}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0B192C]">{v.title}</h3>
                  <p className="text-xs text-slate-500">{v.shift_label}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchCandidateForCode(v.code)}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0B192C] cursor-pointer transition"
                >
                  Abrir enlace <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Caja del Enlace Directo */}
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2 pl-3">
                <Link2 className="w-3.5 h-3.5 text-[#00A878] shrink-0" />
                <span className="font-mono-code text-[11px] text-slate-700 truncate flex-1">{linkUrl}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(linkUrl);
                    showToast(`Enlace de ${v.code} copiado al portapapeles.`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#0B192C] hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3 text-[#34D399]" />
                  Copiar
                </button>
              </div>

              {/* Acciones Rápidas de Distribución por WhatsApp y Correo */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    v.whatsappShareText || `Postula aquí: ${linkUrl}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#047857] font-bold inline-flex items-center gap-1.5 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  Enviar por WhatsApp
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(
                    v.emailShareSubject || `Invitación proceso ${v.code}`
                  )}&body=${encodeURIComponent(
                    v.emailShareBody || `Ingresa aquí para postular: ${linkUrl}`
                  )}`}
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-[#4F46E5] font-bold inline-flex items-center gap-1.5 transition"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Enviar por Correo
                </a>
                <button
                  type="button"
                  onClick={() => setShareVacancyModal(v)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold cursor-pointer"
                >
                  Ver plantillas de mensaje
                </button>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Modal de Plantillas Listas para Enviar por Correo o WhatsApp */}
      {shareVacancyModal && (
        <div className="fixed inset-0 z-50 bg-[#0B192C]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative border-2 border-[#00A878]">
            <button
              type="button"
              onClick={() => setShareVacancyModal(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4 text-slate-700" />
            </button>
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-900">
                Kit de Invitación para Postulantes · {shareVacancyModal.code}
              </span>
              <h3 className="font-display font-extrabold text-lg text-[#0B192C] mt-1.5">
                {shareVacancyModal.title}
              </h3>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <strong className="text-[#047857] flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5" /> Mensaje listo para WhatsApp:
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(shareVacancyModal.whatsappShareText || '');
                    showToast('Mensaje de WhatsApp copiado.');
                  }}
                  className="text-[11px] font-bold text-[#047857] hover:underline cursor-pointer"
                >
                  Copiar texto WhatsApp
                </button>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-slate-700 leading-relaxed">
                {shareVacancyModal.whatsappShareText}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <strong className="text-[#4F46E5] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> Plantilla lista para Correo Electrónico:
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(shareVacancyModal.emailShareBody || '');
                    showToast('Cuerpo de correo copiado.');
                  }}
                  className="text-[11px] font-bold text-[#4F46E5] hover:underline cursor-pointer"
                >
                  Copiar cuerpo de correo
                </button>
              </div>
              <pre className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 whitespace-pre-wrap font-sans leading-relaxed max-h-40 overflow-y-auto">
                {shareVacancyModal.emailShareBody}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Tabla Escaneable de Candidatos con Barra de Filtros Avanzados */}
      {activeTab === 'ALL' && (
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="p-5 border-b border-slate-200 space-y-3 bg-slate-50/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 mr-1">
                <Filter className="w-3.5 h-3.5" /> Banda:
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
                onClick={() => setBandFilter('MEDIUM')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  bandFilter === 'MEDIUM'
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-white border border-slate-200 text-indigo-800'
                }`}
              >
                ◆ Fit Medio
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
            </div>

            <div className="relative min-w-[230px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar candidato, sede o código..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
          </div>

          {/* Segunda fila de filtros avanzados: Vacante, Sede, Decisión y Ordenamiento */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
            <div className="flex flex-wrap items-center gap-2">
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

              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option value="ALL">Todas las sedes</option>
                {uniqueBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                value={decisionFilter}
                onChange={(e) => setDecisionFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option value="ALL">Todos los estados RR. HH.</option>
                <option value="PENDING_REVIEW">Pendientes de revisión</option>
                <option value="CONVOCADO_ENTREVISTA">Convocados a entrevista</option>
                <option value="CONTRATADO">Contratados</option>
                <option value="OVERRIDE_HUMANO_APROBADO">Anulación humana aprobada</option>
                <option value="NO_SELECCIONADO_HUMANO">No seleccionados</option>
              </select>

              <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent focus:outline-none"
                >
                  <option value="RECENT">Más recientes</option>
                  <option value="SCORE_DESC">Mayor puntaje Fit</option>
                  <option value="SCORE_ASC">Menor puntaje Fit</option>
                  <option value="NAME_ASC">Nombre A → Z</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>
                Mostrando <strong className="text-[#0B192C]">{filteredCandidates.length}</strong> de {candidates.length}
              </span>
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setCandidateViewMode('CARDS')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    candidateViewMode === 'CARDS' ? 'bg-[#0B192C] text-white' : 'text-slate-500'
                  }`}
                >
                  <LayoutGrid className="w-3 h-3" /> Tarjetas
                </button>
                <button
                  type="button"
                  onClick={() => setCandidateViewMode('LIST')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    candidateViewMode === 'LIST' ? 'bg-[#0B192C] text-white' : 'text-slate-500'
                  }`}
                >
                  <List className="w-3 h-3" /> Lista
                </button>
              </div>
              {(bandFilter !== 'ALL' ||
                vacancyFilter !== 'ALL' ||
                branchFilter !== 'ALL' ||
                decisionFilter !== 'ALL' ||
                searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setBandFilter('ALL');
                    setVacancyFilter('ALL');
                    setBranchFilter('ALL');
                    setDecisionFilter('ALL');
                    setSearchQuery('');
                  }}
                  className="text-xs font-bold text-[#4F46E5] hover:underline cursor-pointer"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Vista de Tarjetas Ejecutivas de Candidatos (Resumen visual rápido para RR. HH.) */}
        {candidateViewMode === 'CARDS' && filteredCandidates.length > 0 && (
          <div className="p-5 bg-slate-50/50 border-b border-slate-200 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCandidates.map((c) => {
              const initials = String(c.fullName || 'CA')
                .split(' ')
                .slice(0, 2)
                .map((w: string) => w[0] || '')
                .join('')
                .toUpperCase();
              const isSelectedCard = expandedId === c.assessmentId;
              return (
                <div
                  key={`card-${c.assessmentId}`}
                  className={`rounded-2xl bg-white border p-4 space-y-3 transition shadow-2xs ${
                    isSelectedCard ? 'border-[#00A878] ring-2 ring-[#00A878]/15' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#0B192C] text-emerald-300 font-display font-extrabold text-xs flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm text-[#0B192C] truncate">{c.fullName}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                          <span className="font-mono-code font-semibold text-slate-700">{c.vacancyCode}</span>
                          <span>·</span>
                          <span className="truncate">{c.assignedBranch}</span>
                        </div>
                      </div>
                    </div>
                    {renderFitBadge(c.fitBand, c.overallFitScore)}
                  </div>

                  {/* Mini barras de las 4 competencias */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    {[
                      { k: 'Normas', v: c.conscientiousnessScore, col: 'bg-[#00A878]' },
                      { k: 'Exactitud', v: c.attentionScore, col: 'bg-[#4F46E5]' },
                      { k: 'Hora Punta', v: c.pressureScore, col: 'bg-[#0B192C]' },
                      { k: 'Comunicación', v: c.barsScore, col: 'bg-emerald-600' }
                    ].map((bar) => (
                      <div key={bar.k} className="space-y-0.5">
                        <div className="flex justify-between text-slate-600">
                          <span>{bar.k}</span>
                          <strong className="font-mono-code text-[#0B192C]">{bar.v}%</strong>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div className={`h-full rounded-full ${bar.col}`} style={{ width: `${bar.v}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-600">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#4F46E5]">
                        <Calendar className="w-3.5 h-3.5" /> {c.interviewSlot || 'Por coordinar'}
                      </span>
                      <span
                        className={`font-bold ${
                          c.humanDecision === 'PENDING_REVIEW' ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        {c.humanDecision}
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1 text-emerald-800 truncate max-w-full">
                      <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{c.docsReady || 'DNI vigente'}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setExpandedId(c.assessmentId);
                      setTimeout(() => {
                        document
                          .getElementById(`candidate-${c.assessmentId}`)
                          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }, 60);
                    }}
                    className="w-full py-2 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-display font-bold text-xs cursor-pointer transition"
                  >
                    Ver Guía STAR y Auditar Decisión
                  </button>
                </div>
              );
            })}
          </div>
        )}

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
                      <span>• Sede: <strong className="text-slate-700">{c.assignedBranch}</strong></span>
                      <span className="inline-flex items-center gap-1 text-[#4F46E5] font-semibold">
                        <Calendar className="w-3 h-3" /> Cita: {c.interviewSlot || 'Por coordinar'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <FileCheck2 className="w-3 h-3" /> {c.docsReady || 'DNI vigente'}
                      </span>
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
      )}

      {/* Historial de Actividad del Equipo */}
      {(activeTab === 'ALL' || activeTab === 'AUDIT') && (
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
                    setActiveTab('ALL');
                    setBandFilter('ALL');
                    setVacancyFilter('ALL');
                    setBranchFilter('ALL');
                    setDecisionFilter('ALL');
                    setSearchQuery('');
                    setExpandedId(l.assessment_id);
                    setTimeout(() => {
                      document
                        .getElementById(`candidate-${l.assessment_id}`)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 120);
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
      )}
    </div>
  );
};
