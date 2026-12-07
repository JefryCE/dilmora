import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Award,
  LayoutDashboard,
  Columns3,
  ShieldCheck,
  ArrowLeft,
  Menu,
  ChevronRight,
  Pencil,
  SlidersHorizontal
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { AmbientLightSectionBg, AnimatedCounter } from '../../components/MotionEffects';
import {
  apiFetch,
  fetchDashboardSnapshot,
  getDefaultScriptForTemplate,
  syncBrowserCacheToCloud
} from '../../shared/apiClient';
import { openCandidateDossierPdf, openExecutiveCohortPdfReport } from '../../shared/pdfReportBuilder';

interface RecruiterDashboardProps {
  onLaunchCandidateForCode: (code: string) => void;
  onLaunchDemoForCode?: (code: string) => void;
  onBackToWebsite?: () => void;
}

type CrmSection = 'DASHBOARD' | 'PIPELINE' | 'CANDIDATES' | 'VACANCIES' | 'INTERVIEWS' | 'REPORTS';

export const RecruiterDashboard: React.FC<RecruiterDashboardProps> = ({
  onLaunchCandidateForCode,
  onLaunchDemoForCode,
  onBackToWebsite
}) => {
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Navegación lateral estilo CRM
  const [crmSection, setCrmSection] = useState<CrmSection>('DASHBOARD');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Drawer lateral de Ficha Completa del Candidato
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);

  // Filtros Avanzados, Ordenamiento y Vista
  const [bandFilter, setBandFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'DISCREPANCY'>('ALL');
  const [vacancyFilter, setVacancyFilter] = useState<string>('ALL');
  const [branchFilter, setBranchFilter] = useState<string>('ALL');
  const [decisionFilter, setDecisionFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'RECENT' | 'SCORE_DESC' | 'SCORE_ASC' | 'NAME_ASC'>('RECENT');
  const [candidateViewMode, setCandidateViewMode] = useState<'CARDS' | 'TABLE'>('TABLE');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lastSync, setLastSync] = useState<string>(() => new Date().toLocaleTimeString());
  const [toastMsg, setToastMsg] = useState<string>('');
  const [shareVacancyModal, setShareVacancyModal] = useState<any | null>(null);

  // Supervisión Humana Obligatoria
  const [overrideDecision, setOverrideDecision] = useState('CONVOCADO_ENTREVISTA');
  const [overrideNote, setOverrideNote] = useState('');
  const [overrideError, setOverrideError] = useState('');
  const [savingDecision, setSavingDecision] = useState(false);

  // Modal de Crear / Editar Vacante, Horario, Turno y Guion IA
  const [showNewVacancy, setShowNewVacancy] = useState(false);
  const [editingVacancyCode, setEditingVacancyCode] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newTemplate, setNewTemplate] = useState<'CAJA_ATENCION' | 'ALMACEN_PICKING'>('CAJA_ATENCION');
  const [newShift, setNewShift] = useState('Turnos Rotativos Semanales (48h de ley)');
  const [newSalary, setNewSalary] = useState('S/ 1,350 + Beneficios Completos de Ley');
  const [scriptCase1, setScriptCase1] = useState(() => getDefaultScriptForTemplate('CAJA_ATENCION').case1Prompt);
  const [scriptCase2, setScriptCase2] = useState(() => getDefaultScriptForTemplate('CAJA_ATENCION').case2Prompt);
  const [scriptCase3, setScriptCase3] = useState(() => getDefaultScriptForTemplate('CAJA_ATENCION').case3Prompt);
  const [scriptOpenQ, setScriptOpenQ] = useState(() => getDefaultScriptForTemplate('CAJA_ATENCION').openQuestion);
  const [slotsText, setSlotsText] = useState(() =>
    getDefaultScriptForTemplate('CAJA_ATENCION').interviewSlots.join(', ')
  );
  const [creatingVacancy, setCreatingVacancy] = useState(false);
  const [vacancyError, setVacancyError] = useState('');

  const openCreateVacancyModal = () => {
    const def = getDefaultScriptForTemplate('CAJA_ATENCION');
    setEditingVacancyCode(null);
    setNewTitle('');
    setNewTemplate('CAJA_ATENCION');
    setNewShift('Turnos Rotativos Semanales (48h de ley)');
    setNewSalary('S/ 1,350 + Beneficios Completos de Ley');
    setScriptCase1(def.case1Prompt);
    setScriptCase2(def.case2Prompt);
    setScriptCase3(def.case3Prompt);
    setScriptOpenQ(def.openQuestion);
    setSlotsText(def.interviewSlots.join(', '));
    setVacancyError('');
    setShowNewVacancy(true);
  };

  const openEditVacancyModal = (vac: any) => {
    const tpl = vac.role_template === 'ALMACEN_PICKING' ? 'ALMACEN_PICKING' : 'CAJA_ATENCION';
    const def = getDefaultScriptForTemplate(tpl);
    const cs = vac.customScript || def;
    setEditingVacancyCode(vac.code);
    setNewTitle(vac.title || '');
    setNewTemplate(tpl);
    setNewShift(vac.shift_label || 'Turnos Rotativos Semanales (48h de ley)');
    setNewSalary(vac.salary_band || 'S/ 1,350 + Beneficios Completos de Ley');
    setScriptCase1(cs.case1Prompt || def.case1Prompt);
    setScriptCase2(cs.case2Prompt || def.case2Prompt);
    setScriptCase3(cs.case3Prompt || def.case3Prompt);
    setScriptOpenQ(cs.openQuestion || def.openQuestion);
    setSlotsText(
      Array.isArray(cs.interviewSlots) && cs.interviewSlots.length
        ? cs.interviewSlots.join(', ')
        : def.interviewSlots.join(', ')
    );
    setVacancyError('');
    setShowNewVacancy(true);
  };

  const handleTemplateSelectChange = (tpl: 'CAJA_ATENCION' | 'ALMACEN_PICKING' | 'ATENCION_QSR') => {
    setNewTemplate(tpl === 'ALMACEN_PICKING' ? 'ALMACEN_PICKING' : 'CAJA_ATENCION');
    const def = getDefaultScriptForTemplate(tpl);
    setScriptCase1(def.case1Prompt);
    setScriptCase2(def.case2Prompt);
    setScriptCase3(def.case3Prompt);
    setScriptOpenQ(def.openQuestion);
    setSlotsText(def.interviewSlots.join(', '));
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3800);
  };

  const loadInFlightRef = useRef(false);

  const loadAll = async () => {
    if (loadInFlightRef.current) return;
    loadInFlightRef.current = true;
    try {
      const snap = await fetchDashboardSnapshot();
      if (snap.ok) {
        setVacancies(snap.vacancies);
        setCandidates(snap.candidates);
        setAuditLogs(snap.auditLogs || []);
        setLastSync(new Date().toLocaleTimeString());
      }
    } catch {
      // Mantener último estado sincronizado ante micro-cortes de red
    } finally {
      loadInFlightRef.current = false;
    }
  };

  useEffect(() => {
    syncBrowserCacheToCloud().finally(() => {
      loadAll();
    });
    const pollId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadAll();
      }
    }, 6000);
    const onFocus = () => loadAll();
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(pollId);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.assessmentId === selectedCandidateId) || null,
    [candidates, selectedCandidateId]
  );

  const openCandidateDrawer = (assessmentId: string) => {
    const c = candidates.find((item) => item.assessmentId === assessmentId);
    setSelectedCandidateId(assessmentId);
    setOverrideDecision(
      c && c.humanDecision !== 'PENDING_REVIEW' ? c.humanDecision : 'CONVOCADO_ENTREVISTA'
    );
    setOverrideNote('');
    setOverrideError('');
  };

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

  // Métricas Calculadas del CRM
  const highFitCount = candidates.filter((c) => c.fitBand === 'HIGH').length;
  const mediumFitCount = candidates.filter((c) => c.fitBand === 'MEDIUM').length;
  const observationCount = candidates.filter((c) => c.fitBand !== 'HIGH' && c.fitBand !== 'MEDIUM').length;
  const discrepancyCount = candidates.filter((c) => c.discrepancyFlag).length;
  const reviewedCount = candidates.filter((c) => c.humanDecision !== 'PENDING_REVIEW').length;
  const pendingCount = Math.max(0, candidates.length - reviewedCount);
  const scheduledCount = candidates.filter(
    (c) => c.interviewSlot && c.interviewSlot !== 'Por coordinar'
  ).length;
  const docsVerifiedCount = candidates.filter(
    (c) => c.docsReady && !String(c.docsReady).toLowerCase().includes('pendiente')
  ).length;
  const savedHours = (Math.max(1, candidates.length) * 2.8).toFixed(1);
  const savedPen = Math.max(1, candidates.length) * 165;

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
    return Array.from(map.entries())
      .map(([channel, v]) => ({
        channel,
        count: v.count,
        avgFit: Math.round(v.totalFit / Math.max(1, v.count)),
        sharePct: Math.round((v.count / Math.max(1, candidates.length)) * 100)
      }))
      .sort((a, b) => b.count - a.count);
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

  const gaugeRadius = 52;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset =
    gaugeCircumference - (Math.min(100, cohortMetrics.avgOverall) / 100) * gaugeCircumference;

  // Exportaciones Reales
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
    a.download = `DILORA_CRM_Candidatos_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Base CSV descargada (${filteredCandidates.length} registros).`);
  };

  const handlePrintExecutiveReport = () => {
    const scopeParts: string[] = [];
    if (vacancyFilter !== 'ALL') scopeParts.push(`Vacante ${vacancyFilter}`);
    if (branchFilter !== 'ALL') scopeParts.push(branchFilter);
    if (bandFilter !== 'ALL') scopeParts.push(`Banda ${bandFilter}`);
    const filterSummary = scopeParts.length ? scopeParts.join(' · ') : 'Cohorte activa completa';

    openExecutiveCohortPdfReport(
      {
        candidates: filteredCandidates,
        allCandidatesCount: candidates.length,
        highFitCount,
        mediumFitCount,
        observationCount,
        reviewedCount,
        scheduledCount,
        docsVerifiedCount,
        savedHours,
        savedPen,
        cohortMetrics,
        branchHealth,
        auditLogs,
        filterSummary
      },
      () => showToast('Habilita las ventanas emergentes para generar el reporte PDF.')
    );
  };

  // Acciones de Negocio
  const handleCreateVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setVacancyError('Ingresa el nombre del puesto operativo.');
      return;
    }
    if (!newShift.trim()) {
      setVacancyError('Ingresa el horario o turno del puesto.');
      return;
    }
    setVacancyError('');
    setCreatingVacancy(true);

    const parsedSlots = slotsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const customScriptPayload = {
      case1Prompt: scriptCase1.trim(),
      case2Prompt: scriptCase2.trim(),
      case3Prompt: scriptCase3.trim(),
      openQuestion: scriptOpenQ.trim(),
      interviewSlots: parsedSlots.length ? parsedSlots : ['Mañana · 9:30 a. m.', 'Jueves · 11:00 a. m.']
    };

    try {
      const endpoint = editingVacancyCode
        ? `/api/vacancies/${encodeURIComponent(editingVacancyCode)}`
        : '/api/vacancies';
      const method = editingVacancyCode ? 'PUT' : 'POST';

      const res = await apiFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          roleTemplate: newTemplate,
          shiftLabel: newShift.trim(),
          salaryBand: newSalary.trim() || 'S/ 1,350 + Beneficios Completos de Ley',
          customScript: customScriptPayload
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.code) {
        const wasEditing = Boolean(editingVacancyCode);
        setShowNewVacancy(false);
        setEditingVacancyCode(null);
        setCrmSection('VACANCIES');
        const vRes = await apiFetch('/api/vacancies').then((r) => r.json());
        if (vRes.ok) {
          setVacancies(vRes.vacancies);
          if (!wasEditing) {
            const created = vRes.vacancies.find((v: any) => v.code === data.code);
            if (created) setShareVacancyModal(created);
          }
        }
        showToast(
          wasEditing
            ? `Horario, turno y guion de ${data.code} actualizados correctamente.`
            : `Vacante ${data.code} creada con enlace listo para compartir.`
        );
      } else {
        setVacancyError(data.error || 'No se pudo guardar la vacante.');
      }
    } catch {
      setVacancyError('Error de conexión al guardar la vacante.');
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
        setOverrideError(data.error || 'No se pudo registrar la decisión.');
        return;
      }
      setOverrideNote('');
      await loadAll();
      showToast('Decisión humana registrada en el historial de auditoría.');
    } catch {
      setOverrideError('Error de conexión al guardar la decisión.');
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
        reason: 'Solicitud ARCO de Cancelación ejecutada desde CRM de Privacidad'
      })
    });
    await loadAll();
    showToast('Supresión ARCO completada: datos personales anonimizados.');
  };

  const renderFitBadge = (band: string, score: number) => {
    if (band === 'HIGH') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-950 border border-emerald-300">
          ● Fit Alto ({score}%)
        </span>
      );
    }
    if (band === 'MEDIUM') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-950 border border-indigo-300">
          ◆ Fit Medio ({score}%)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-950 border border-amber-300">
        ▲ Observación ({score}%)
      </span>
    );
  };

  const renderScoreBar = (label: string, score: number, barColorClass: string) => (
    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-600 font-medium">{label}</span>
        <strong className="font-mono-code font-bold text-[#0B192C]">{score}/100</strong>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColorClass}`}
          style={{ width: `${Math.max(8, score)}%` }}
        />
      </div>
    </div>
  );

  const sidebarItems: Array<{
    id: CrmSection;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string | number;
  }> = [
    { id: 'DASHBOARD', label: 'Dashboard General', icon: LayoutDashboard },
    { id: 'PIPELINE', label: 'Pipeline Kanban', icon: Columns3, badge: pendingCount > 0 ? `${pendingCount} pend.` : undefined },
    { id: 'CANDIDATES', label: 'Candidatos', icon: Users, badge: candidates.length },
    { id: 'VACANCIES', label: 'Convocatorias y Enlaces', icon: Link2, badge: vacancies.length },
    { id: 'INTERVIEWS', label: 'Agenda de Entrevistas', icon: Calendar, badge: scheduledCount },
    { id: 'REPORTS', label: 'Reportes y Auditoría', icon: ShieldCheck, badge: auditLogs.length }
  ];

  const sectionMeta: Record<CrmSection, { title: string; subtitle: string }> = {
    DASHBOARD: {
      title: 'Dashboard Ejecutivo de Selección',
      subtitle: 'Indicadores clave en tiempo real, conversión de enlaces, canales y alertas operativas.'
    },
    PIPELINE: {
      title: 'Pipeline CRM de Selección',
      subtitle: 'Tablero visual de etapas desde revisión pendiente hasta contratación.'
    },
    CANDIDATES: {
      title: 'Directorio y Evaluación de Candidatos',
      subtitle: 'Filtra, compara puntajes conductuales, abre guías STAR y registra decisiones.'
    },
    VACANCIES: {
      title: 'Convocatorias Activas y Enlaces Directos',
      subtitle: 'Crea puestos en 1 minuto y comparte enlaces únicos por WhatsApp o correo electrónico.'
    },
    INTERVIEWS: {
      title: 'Agenda de Entrevistas Auto-Programadas',
      subtitle: 'Horarios reservados por los candidatos, sedes asignadas y estado documental.'
    },
    REPORTS: {
      title: 'Centro de Reportes, Exportación y Auditoría',
      subtitle: 'Descarga sábanas Excel/CSV, reportes ejecutivos PDF y trazabilidad de decisiones.'
    }
  };

  const pipelineColumns = [
    {
      id: 'PENDING',
      title: 'Por Revisar RR. HH.',
      accent: 'border-amber-400 bg-amber-50/50',
      badgeBg: 'bg-amber-100 text-amber-900',
      items: candidates.filter((c) => c.humanDecision === 'PENDING_REVIEW')
    },
    {
      id: 'INTERVIEW',
      title: 'Convocados a Entrevista',
      accent: 'border-[#00A878] bg-emerald-50/40',
      badgeBg: 'bg-emerald-100 text-emerald-900',
      items: candidates.filter(
        (c) =>
          c.humanDecision === 'CONVOCADO_ENTREVISTA' ||
          c.humanDecision === 'OVERRIDE_HUMANO_APROBADO'
      )
    },
    {
      id: 'HIRED',
      title: 'Contratados',
      accent: 'border-[#4F46E5] bg-indigo-50/40',
      badgeBg: 'bg-indigo-100 text-indigo-900',
      items: candidates.filter((c) => c.humanDecision === 'CONTRATADO')
    },
    {
      id: 'REJECTED',
      title: 'No Seleccionados',
      accent: 'border-slate-300 bg-slate-50',
      badgeBg: 'bg-slate-200 text-slate-700',
      items: candidates.filter((c) => c.humanDecision === 'NO_SELECCIONADO_HUMANO')
    }
  ];

  const selectSection = (sec: CrmSection) => {
    setCrmSection(sec);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F1F5F9] text-[#0B192C]">
      {/* Notificación Toast Flotante */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B192C] text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-400/40 flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Overlay Móvil de Barra Lateral */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* FRANJA LATERAL IZQUIERDA ESTILO CRM (SIDEBAR) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-68 shrink-0 bg-[#060E1A] text-slate-300 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          {/* Cabecera Marca + Selector de Cuenta Corporativa */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <BrandLogo size="md" darkText={false} />
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <div className="text-[10px] font-mono-code uppercase tracking-wider text-emerald-300">
                Workspace Empresarial
              </div>
              <div className="font-display font-bold text-xs text-white truncate">
                Cadenas Retail & Logística Andina
              </div>
              <div className="text-[11px] text-slate-400">RUC 20609841201 · Plan Growth</div>
            </div>
          </div>

          {/* Menú de Módulos del CRM */}
          <div className="space-y-1">
            <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Módulos de Gestión RR. HH.
            </div>
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = crmSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#00A878] text-white shadow-md shadow-emerald-950/40'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        active ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Resumen Rápido de Cuota en Sidebar */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#0F2442] to-[#0B192C] border border-white/10 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-300 font-semibold">Evaluaciones del mes</span>
              <span className="font-mono-code text-emerald-300 font-bold">{candidates.length} / 500</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#34D399]"
                style={{ width: `${Math.min(100, Math.max(6, (candidates.length / 500) * 100))}%` }}
              />
            </div>
            <button
              type="button"
              onClick={openCreateVacancyModal}
              className="w-full mt-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-display font-bold text-[11px] flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#34D399]" />
              Nueva Vacante + Enlace
            </button>
          </div>
        </div>

        {/* Pie de Sidebar: Usuario Activo + Volver a la Web */}
        <div className="p-4 border-t border-white/10 space-y-2.5 bg-[#040A12]">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-display font-extrabold text-xs flex items-center justify-center shrink-0">
              GH
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">Gestión Humana</div>
              <div className="text-[10px] text-slate-400 truncate">Administrador de Selección</div>
            </div>
          </div>

          {onBackToWebsite && (
            <button
              type="button"
              onClick={onBackToWebsite}
              className="w-full px-3 py-2 rounded-xl border border-white/10 hover:bg-white/8 text-xs font-semibold text-slate-300 hover:text-white flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver al Sitio Web
            </button>
          )}
        </div>
      </aside>

      {/* ÁREA PRINCIPAL DE TRABAJO DEL CRM */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar Superior Fija del CRM */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 bg-white cursor-pointer"
              aria-label="Abrir menú CRM"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                <span>Portal CRM</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#047857] font-bold">
                  {sidebarItems.find((i) => i.id === crmSection)?.label}
                </span>
                <span className="hidden sm:inline text-slate-300">·</span>
                <span className="hidden sm:inline font-mono-code text-[10px] text-slate-400">
                  Sincronizado {lastSync}
                </span>
                <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[10px] font-bold text-[#4F46E5] ml-1">
                  Entorno Demo · Producción con SSO & RBAC
                </span>
              </div>
              <h1 className="font-display font-extrabold text-lg sm:text-xl text-[#0B192C] truncate">
                {sectionMeta[crmSection].title}
              </h1>
            </div>
          </div>

          {/* Buscador Rápido + Acciones Globales CRM */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative hidden md:block w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar postulante o sede..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (crmSection !== 'CANDIDATES') setCrmSection('CANDIDATES');
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-2 text-xs"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                loadAll();
                showToast('CRM actualizado en tiempo real.');
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Actualizar</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-[#047857] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            <button
              type="button"
              onClick={handlePrintExecutiveReport}
              className="px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PDF</span>
            </button>

            <button
              type="button"
              onClick={openCreateVacancyModal}
              className="btn-shine px-4 py-2 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-display font-bold text-xs inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-[#10B981]" />
              <span>Crear Vacante + Enlace</span>
            </button>
          </div>
        </header>

        {/* Barra Rápida de Módulos para Móvil y Tablet (< 1024px) */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = crmSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCrmSection(item.id)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-[#0B192C] text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* CONTENIDO DINÁMICO SEGÚN PÁGINA DEL CRM SELECCIONADA EN LA BARRA IZQUIERDA */}
        <div className="p-4 sm:p-7 space-y-6 flex-1 overflow-y-auto">
          {/* ===================================================================== */}
          {/* PÁGINA 1: DASHBOARD GENERAL EJECUTIVO                                 */}
          {/* ===================================================================== */}
          {crmSection === 'DASHBOARD' && (
            <div className="space-y-6">
              {/* 8 Tarjetas KPI Estratégicas */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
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
                    <div className="h-full rounded-full bg-[#00A878]" style={{ width: `${cohortMetrics.highFitPct}%` }} />
                  </div>
                  <div className="text-[11px] text-slate-500">Terna lista para entrevista final</div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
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
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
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
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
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
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                    <span>Retención Proyectada 90d</span>
                    <TrendingUp className="w-4 h-4 text-[#00A878]" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <div className="font-display font-extrabold text-2xl text-[#0B192C]">
                      <AnimatedCounter end={84.2} decimals={1} suffix="%" />
                    </div>
                    <span className="text-[11px] font-bold text-[#047857]">▲ +29 pts</span>
                  </div>
                  <div className="text-[11px] text-slate-500">vs. 55% promedio tradicional</div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                    <span>Tasa de Completitud Chat</span>
                    <Users className="w-4 h-4 text-[#4F46E5]" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <div className="font-display font-extrabold text-2xl text-[#0B192C]">
                      <AnimatedCounter end={93.8} decimals={1} suffix="%" />
                    </div>
                    <span className="text-[11px] font-bold text-[#4F46E5]">3m 38s prom.</span>
                  </div>
                  <div className="text-[11px] text-slate-500">Abandono inferior al 6.2%</div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                    <span>Ahorro Operativo RR. HH.</span>
                    <Award className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <div className="font-display font-extrabold text-2xl text-[#0B192C]">{savedHours} h</div>
                    <span className="text-[11px] font-bold text-[#047857]">
                      S/ {savedPen.toLocaleString('es-PE')}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">Horas de filtrado de CVs ahorradas</div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                    <span>Supervisión Humana</span>
                    <UserCheck className="w-4 h-4 text-[#4F46E5]" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <div className="font-display font-extrabold text-2xl text-[#0B192C]">
                      {reviewedCount}/{candidates.length}
                    </div>
                    <span className="text-[11px] font-bold text-amber-700">{pendingCount} pend.</span>
                  </div>
                  <div className="text-[11px] text-indigo-700 font-semibold">100% trazabilidad auditada</div>
                </div>
              </div>

              {/* 3 Paneles Visuales de Inteligencia de Selección */}
              <div className="relative overflow-hidden rounded-3xl bg-[#060E1A] text-white border border-slate-800 p-6 shadow-xl">
                <AmbientLightSectionBg dark />
                <div className="relative z-10 grid lg:grid-cols-3 gap-6 items-stretch">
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
                        { stage: '4. Finalistas Fit Alto', pct: cohortMetrics.highFitPct, bar: 'from-[#00A878] to-[#818CF8]' }
                      ].map((row) => (
                        <div key={row.stage} className="space-y-1">
                          <div className="flex justify-between text-slate-200">
                            <span>{row.stage}</span>
                            <span className="font-mono-code font-bold text-emerald-300">{row.pct}%</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                            <div className={`h-full rounded-full bg-gradient-to-r ${row.bar}`} style={{ width: `${row.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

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
                      <div className="space-y-2.5 text-xs">
                        {channelAnalytics.map((ch) => (
                          <div key={ch.channel} className="p-2.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-white">{ch.channel}</span>
                              <span className="font-mono-code text-[11px] text-emerald-300">Fit {ch.avgFit}%</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                              <div className="h-full rounded-full bg-gradient-to-r from-[#34D399] to-[#6366F1]" style={{ width: `${Math.max(15, ch.sharePct)}%` }} />
                            </div>
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span>{ch.count} postulantes</span>
                              <span>{ch.sharePct}% del total</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                      <span>Bandas:</span>
                      <div className="flex items-center gap-2 font-mono-code">
                        <span className="text-[#34D399]">● {highFitCount}</span>
                        <span className="text-indigo-300">◆ {mediumFitCount}</span>
                        <span className="text-amber-300">▲ {observationCount}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="relative w-[96px] h-[96px] shrink-0 flex items-center justify-center">
                        <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90">
                          <circle cx="66" cy="66" r={gaugeRadius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="11" />
                          <circle
                            cx="66"
                            cy="66"
                            r={gaugeRadius}
                            fill="none"
                            stroke="#34D399"
                            strokeWidth="11"
                            strokeLinecap="round"
                            strokeDasharray={gaugeCircumference}
                            strokeDashoffset={gaugeOffset}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="font-display font-extrabold text-lg text-white">{cohortMetrics.avgOverall}%</span>
                          <span className="text-[9px] font-mono-code uppercase text-emerald-300">Cohorte</span>
                        </div>
                      </div>
                      <div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono-code uppercase text-emerald-300">
                          <Activity className="w-3.5 h-3.5" /> Perfil Conductual
                        </span>
                        <h3 className="font-display font-extrabold text-base text-white mt-0.5">
                          Índice de Competencias
                        </h3>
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
                            <div className="h-full rounded-full bg-gradient-to-r from-[#00A878] to-[#818CF8]" style={{ width: `${m.val}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Tarjetas Operativas de Acción Diaria (Conectadas a los Módulos CRM) */}
              <div className="grid lg:grid-cols-3 gap-4">
                <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-sm text-[#0B192C] flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#4F46E5]" />
                      Próximas Entrevistas
                    </span>
                    <button
                      type="button"
                      onClick={() => setCrmSection('INTERVIEWS')}
                      className="text-xs font-bold text-[#4F46E5] hover:underline cursor-pointer"
                    >
                      Ver agenda →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {candidates.slice(0, 5).map((c) => (
                      <button
                        key={c.assessmentId}
                        type="button"
                        onClick={() => openCandidateDrawer(c.assessmentId)}
                        className="w-full text-left p-2.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-200/80 flex items-center justify-between gap-2 transition cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-[#0B192C] truncate">{c.fullName}</div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {c.interviewSlot || 'Por coordinar'} · {c.assignedBranch}
                          </div>
                        </div>
                        <span className="text-[11px] font-mono-code font-bold px-2 py-0.5 rounded-lg bg-white border border-slate-200 shrink-0">
                          {c.overallFitScore}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-sm text-[#0B192C] flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#00A878]" />
                      Cobertura por Sede
                    </span>
                    <button
                      type="button"
                      onClick={() => setCrmSection('CANDIDATES')}
                      className="text-xs font-bold text-[#047857] hover:underline cursor-pointer"
                    >
                      Directorio →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {branchHealth.map((b) => (
                      <button
                        key={b.branch}
                        type="button"
                        onClick={() => {
                          setBranchFilter(b.branch);
                          setCrmSection('CANDIDATES');
                        }}
                        className="w-full text-left p-2.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200/80 flex items-center justify-between gap-2 transition cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-xs text-[#0B192C]">{b.branch}</div>
                          <div className="text-[11px] text-slate-500">
                            {b.total} evaluados · <strong className="text-[#047857]">{b.highFit} Fit Alto</strong>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-[#047857]">Ver sede →</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-2xs">
                  <span className="font-display font-bold text-sm text-[#0B192C] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    Bandeja de Tareas RR. HH.
                  </span>
                  <div className="space-y-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setCrmSection('PIPELINE')}
                      className="w-full p-2.5 rounded-2xl bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200 flex items-center justify-between text-left transition cursor-pointer"
                    >
                      <div>
                        <strong className="text-amber-950 block">Candidatos por revisar</strong>
                        <span className="text-[11px] text-amber-800">Mover en el Pipeline Kanban</span>
                      </div>
                      <span className="font-display font-extrabold text-base text-amber-900 px-2.5 py-0.5 rounded-xl bg-white border border-amber-200">
                        {pendingCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setBandFilter('DISCREPANCY');
                        setCrmSection('CANDIDATES');
                      }}
                      className="w-full p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-left transition cursor-pointer"
                    >
                      <div>
                        <strong className="text-[#0B192C] block">Alertas de discrepancia</strong>
                        <span className="text-[11px] text-slate-500">Validar con Pregunta Espejo</span>
                      </div>
                      <span className="font-display font-extrabold text-base text-[#0B192C] px-2.5 py-0.5 rounded-xl bg-white border border-slate-200">
                        {discrepancyCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCrmSection('VACANCIES')}
                      className="w-full p-2.5 rounded-2xl bg-emerald-50/60 hover:bg-emerald-100/60 border border-emerald-200 flex items-center justify-between text-left transition cursor-pointer"
                    >
                      <div>
                        <strong className="text-[#047857] block">Enlaces activos de vacantes</strong>
                        <span className="text-[11px] text-emerald-800">Compartir por WhatsApp o Correo</span>
                      </div>
                      <span className="font-display font-extrabold text-base text-[#047857] px-2.5 py-0.5 rounded-xl bg-white border border-emerald-200">
                        {vacancies.length}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================================================================== */}
          {/* PÁGINA 2: PIPELINE KANBAN CRM                                         */}
          {/* ===================================================================== */}
          {crmSection === 'PIPELINE' && (
            <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
              {pipelineColumns.map((col) => (
                <div
                  key={col.id}
                  className={`rounded-3xl border-t-4 border border-slate-200 p-4 space-y-3 min-h-[480px] ${col.accent}`}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                    <h3 className="font-display font-extrabold text-sm text-[#0B192C]">{col.title}</h3>
                    <span className={`text-xs font-mono-code font-bold px-2.5 py-0.5 rounded-full ${col.badgeBg}`}>
                      {col.items.length}
                    </span>
                  </div>

                  {col.items.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400">
                      Sin candidatos en esta etapa
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {col.items.map((c) => (
                        <div
                          key={c.assessmentId}
                          onClick={() => openCandidateDrawer(c.assessmentId)}
                          className="bg-white rounded-2xl border border-slate-200 hover:border-[#00A878] p-3.5 space-y-2.5 shadow-2xs transition cursor-pointer"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-display font-bold text-xs text-[#0B192C] leading-snug">
                              {c.fullName}
                            </div>
                            <span className="font-mono-code text-[11px] font-bold text-[#047857] bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                              {c.overallFitScore}%
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 text-[10px]">
                            <span className="px-2 py-0.5 rounded bg-slate-100 font-mono-code font-semibold text-slate-700">
                              {c.vacancyCode}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                              {c.assignedBranch}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                            <div className="flex items-center gap-1 text-[#4F46E5] font-semibold">
                              <Calendar className="w-3 h-3" /> {c.interviewSlot || 'Por coordinar'}
                            </div>
                            <div className="truncate text-[10px] text-slate-500">{c.docsReady}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ===================================================================== */}
          {/* PÁGINA 3: DIRECTORIO DE CANDIDATOS CRM                                */}
          {/* ===================================================================== */}
          {crmSection === 'CANDIDATES' && (
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs">
              {/* Barra de Filtros CRM */}
              <div className="p-5 border-b border-slate-200 space-y-3 bg-slate-50/70">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 mr-1">
                      <Filter className="w-3.5 h-3.5" /> Banda:
                    </span>
                    {[
                      { id: 'ALL' as const, label: `Todos (${candidates.length})`, cls: 'bg-[#0B192C] text-white' },
                      { id: 'HIGH' as const, label: `● Fit Alto (${highFitCount})`, cls: 'bg-[#00A878] text-white' },
                      { id: 'MEDIUM' as const, label: '◆ Fit Medio', cls: 'bg-[#4F46E5] text-white' },
                      { id: 'DISCREPANCY' as const, label: '▲ Discrepancia', cls: 'bg-amber-600 text-white' }
                    ].map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBandFilter(b.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                          bandFilter === b.id ? b.cls : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setCandidateViewMode('TABLE')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                          candidateViewMode === 'TABLE' ? 'bg-[#0B192C] text-white' : 'text-slate-500'
                        }`}
                      >
                        <List className="w-3 h-3" /> Tabla CRM
                      </button>
                      <button
                        type="button"
                        onClick={() => setCandidateViewMode('CARDS')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                          candidateViewMode === 'CARDS' ? 'bg-[#0B192C] text-white' : 'text-slate-500'
                        }`}
                      >
                        <LayoutGrid className="w-3 h-3" /> Tarjetas
                      </button>
                    </div>
                  </div>
                </div>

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
                      Mostrando <strong className="text-[#0B192C]">{filteredCandidates.length}</strong> de{' '}
                      {candidates.length}
                    </span>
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

              {filteredCandidates.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <p className="text-sm font-semibold text-slate-600">
                    No hay candidatos que coincidan con los filtros seleccionados.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setBandFilter('ALL');
                      setVacancyFilter('ALL');
                      setBranchFilter('ALL');
                      setDecisionFilter('ALL');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#0B192C] text-white text-xs font-bold cursor-pointer"
                  >
                    Restablecer filtros
                  </button>
                </div>
              ) : candidateViewMode === 'CARDS' ? (
                <div className="p-5 grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredCandidates.map((c) => {
                    const initials = String(c.fullName || 'CA')
                      .split(' ')
                      .slice(0, 2)
                      .map((w: string) => w[0] || '')
                      .join('')
                      .toUpperCase();
                    return (
                      <div
                        key={c.assessmentId}
                        className="rounded-2xl bg-white border border-slate-200 hover:border-[#00A878] p-4 space-y-3 shadow-2xs transition"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-[#0B192C] text-emerald-300 font-display font-extrabold text-xs flex items-center justify-center shrink-0">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <div className="font-display font-bold text-sm text-[#0B192C] truncate">
                                {c.fullName}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {c.vacancyCode} · {c.assignedBranch}
                              </div>
                            </div>
                          </div>
                          {renderFitBadge(c.fitBand, c.overallFitScore)}
                        </div>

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

                        <div className="text-[11px] text-slate-600 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#4F46E5]">{c.interviewSlot}</span>
                            <span className="font-bold">{c.humanDecision}</span>
                          </div>
                          <div className="truncate text-emerald-800">{c.docsReady}</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => openCandidateDrawer(c.assessmentId)}
                          className="w-full py-2 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-display font-bold text-xs cursor-pointer"
                        >
                          Abrir Ficha Completa & STAR
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100/80 text-slate-600 border-b border-slate-200 font-display uppercase text-[11px]">
                        <th className="py-3.5 px-4">Postulante</th>
                        <th className="py-3.5 px-4">Vacante / Sede</th>
                        <th className="py-3.5 px-4">Cita & Documentos</th>
                        <th className="py-3.5 px-4">Ajuste Global</th>
                        <th className="py-3.5 px-4">Estado RR. HH.</th>
                        <th className="py-3.5 px-4 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredCandidates.map((c) => (
                        <tr key={c.assessmentId} className="hover:bg-slate-50/70 transition">
                          <td className="py-3.5 px-4">
                            <div className="font-display font-bold text-sm text-[#0B192C]">{c.fullName}</div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                              <span>{c.phoneMasked}</span>
                              {c.discrepancyFlag && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                                  ▲ Discrepancia
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-mono-code font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              {c.vacancyCode}
                            </span>
                            <div className="text-slate-600 font-medium mt-1">{c.assignedBranch}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-[#4F46E5] flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" /> {c.interviewSlot || 'Por coordinar'}
                            </div>
                            <div className="text-[11px] text-emerald-800 mt-0.5">{c.docsReady}</div>
                          </td>
                          <td className="py-3.5 px-4">{renderFitBadge(c.fitBand, c.overallFitScore)}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block font-bold px-2.5 py-1 rounded-lg text-[11px] ${
                                c.humanDecision === 'PENDING_REVIEW'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-emerald-50 text-[#047857] border border-emerald-200'
                              }`}
                            >
                              {c.humanDecision}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => openCandidateDrawer(c.assessmentId)}
                              className="px-3.5 py-2 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                            >
                              Abrir Ficha
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ===================================================================== */}
          {/* PÁGINA 4: CONVOCATORIAS Y ENLACES DIRECTOS                            */}
          {/* ===================================================================== */}
          {crmSection === 'VACANCIES' && (
            <div className="grid md:grid-cols-2 gap-4">
              {vacancies.map((v) => {
                const linkUrl =
                  v.applyUrl || `${window.location.origin}/postular?code=${encodeURIComponent(v.code)}`;
                const candidateCountForVac = candidates.filter((c) => c.vacancyCode === v.code).length;
                return (
                  <div
                    key={v.code}
                    className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs hover:border-slate-300 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#0B192C] text-white">
                            {v.code}
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                            {candidateCountForVac} evaluados en CRM
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-[#0B192C]">{v.title}</h3>
                        <p className="text-xs text-slate-500">
                          {v.shift_label} · {v.salary_band}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditVacancyModal(v)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-bold text-amber-900 cursor-pointer transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Editar Horario y Guion
                        </button>
                        <button
                          type="button"
                          onClick={() => onLaunchCandidateForCode(v.code)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0B192C] cursor-pointer transition"
                        >
                          Vista Postulante <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                        {onLaunchDemoForCode && (
                          <button
                            type="button"
                            onClick={() => onLaunchDemoForCode(v.code)}
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-600 cursor-pointer transition"
                          >
                            Simulador
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-2.5 pl-3.5">
                      <Link2 className="w-4 h-4 text-[#00A878] shrink-0" />
                      <span className="font-mono-code text-xs text-slate-700 truncate flex-1">{linkUrl}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(linkUrl);
                          showToast(`Enlace de ${v.code} copiado.`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-[#34D399]" />
                        Copiar
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          v.whatsappShareText || `Postula aquí: ${linkUrl}`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#047857] font-bold inline-flex items-center gap-1.5 transition"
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
                        className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-[#4F46E5] font-bold inline-flex items-center gap-1.5 transition"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Enviar por Correo
                      </a>
                      <button
                        type="button"
                        onClick={() => setShareVacancyModal(v)}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold cursor-pointer"
                      >
                        Plantillas de mensaje
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ===================================================================== */}
          {/* PÁGINA 5: AGENDA DE ENTREVISTAS AUTO-PROGRAMADAS                      */}
          {/* ===================================================================== */}
          {crmSection === 'INTERVIEWS' && (
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs">
              <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
                <div>
                  <h2 className="font-display font-bold text-base text-[#0B192C]">
                    Calendario de Citas Reservadas por Postulantes
                  </h2>
                  <p className="text-xs text-slate-500">
                    Revisa la documentación declarada y abre la guía STAR antes de iniciar cada entrevista presencial.
                  </p>
                </div>
                <span className="text-xs font-mono-code font-bold px-3 py-1.5 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-200">
                  {scheduledCount} entrevistas programadas
                </span>
              </div>

              <div className="divide-y divide-slate-200">
                {candidates.map((c) => (
                  <div
                    key={c.assessmentId}
                    className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/60 transition"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="px-3 py-2 rounded-2xl bg-indigo-50 border border-indigo-200 text-[#4F46E5] text-center min-w-[135px]">
                        <Calendar className="w-4 h-4 mx-auto mb-0.5" />
                        <div className="font-display font-bold text-xs">{c.interviewSlot || 'Por coordinar'}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-bold text-sm text-[#0B192C]">{c.fullName}</span>
                          <span className="font-mono-code text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                            {c.vacancyCode}
                          </span>
                          {renderFitBadge(c.fitBand, c.overallFitScore)}
                        </div>
                        <div className="text-xs text-slate-600">
                          Sede asignada: <strong>{c.assignedBranch}</strong> · Tel: {c.phoneMasked}
                        </div>
                        <div className="text-xs text-emerald-800 flex items-center gap-1">
                          <FileCheck2 className="w-3.5 h-3.5 text-[#00A878]" />
                          Documentos: {c.docsReady || 'DNI vigente'}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openCandidateDrawer(c.assessmentId)}
                      className="px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-display font-bold text-xs cursor-pointer"
                    >
                      Preparar Entrevista (Guía STAR)
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ===================================================================== */}
          {/* PÁGINA 6: REPORTES, EXPORTACIÓN Y AUDITORÍA                           */}
          {/* ===================================================================== */}
          {crmSection === 'REPORTS' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-2xs">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#00A878] flex items-center justify-center">
                    <Download className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#0B192C]">
                    Sábana Completa de Candidatos (CSV / Excel)
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Exporta todos los candidatos evaluados con puntajes desagregados, sede asignada, horario de cita, documentos declarados, decisión RR. HH. y hash de verificación.
                  </p>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-5 py-2.5 rounded-xl bg-[#00A878] hover:bg-[#047857] text-white font-display font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Descargar Archivo CSV para Excel
                  </button>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-2xs">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
                    <Printer className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#0B192C]">
                    Informe Ejecutivo Imprimible (PDF)
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Genera un resumen gerencial listo para presentar a Jefatura de Tienda o Gerencia General con KPIs consolidados y tabla comparativa de finalistas.
                  </p>
                  <button
                    type="button"
                    onClick={handlePrintExecutiveReport}
                    className="px-5 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-display font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Generar Reporte Ejecutivo PDF
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-display font-bold text-base text-[#0B192C]">
                    <ShieldCheck className="w-5 h-5 text-[#00A878]" />
                    Historial Inmutable de Decisiones y Trazabilidad
                  </div>
                  <span className="text-xs text-slate-500">Haz clic en un registro para abrir la ficha</span>
                </div>

                {auditLogs.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Las decisiones registradas por tu equipo aparecerán aquí con nombre del candidato, vacante, fecha y hora.
                  </p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {auditLogs.map((l: any) => {
                      const linked = candidates.find((c) => c.assessmentId === l.assessment_id);
                      const candidateLabel = l.candidateName || linked?.fullName || 'Candidato';
                      const vacancyLabel = l.vacancyCode || linked?.vacancyCode || '---';
                      return (
                        <button
                          key={l.log_id}
                          type="button"
                          onClick={() => l.assessment_id && openCandidateDrawer(l.assessment_id)}
                          className="w-full text-left p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 flex flex-wrap items-center justify-between gap-2 transition cursor-pointer"
                        >
                          <div className="space-y-1">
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
                          <span className="font-mono-code text-[11px] text-slate-400">
                            {new Date(l.created_at).toLocaleString()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* DRAWER LATERAL DERECHO: FICHA COMPLETA CRM DEL CANDIDATO              */}
      {/* ===================================================================== */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-[#0B192C]/60 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-2xl bg-white h-full overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl border-l border-slate-200">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code text-xs font-bold px-2.5 py-0.5 rounded bg-[#0B192C] text-white">
                    {selectedCandidate.vacancyCode}
                  </span>
                  {renderFitBadge(selectedCandidate.fitBand, selectedCandidate.overallFitScore)}
                  {selectedCandidate.conadisOptInBadge && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200">
                      {selectedCandidate.conadisOptInBadge}
                    </span>
                  )}
                </div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0B192C]">
                  {selectedCandidate.fullName}
                </h2>
                <div className="text-xs text-slate-500 flex flex-wrap gap-3">
                  <span>Tel: {selectedCandidate.phoneMasked}</span>
                  <span>• Sede: <strong className="text-slate-700">{selectedCandidate.assignedBranch}</strong></span>
                  <span>• Cita: <strong className="text-[#4F46E5]">{selectedCandidate.interviewSlot}</strong></span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    openCandidateDossierPdf(selectedCandidate, () =>
                      showToast('Habilita las ventanas emergentes para imprimir la ficha.')
                    )
                  }
                  className="px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Ficha PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCandidateId(null)}
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Estado Documental y Alerta Discrepancia */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                <FileCheck2 className="w-4 h-4 text-[#00A878]" />
                Documentos declarados: <strong>{selectedCandidate.docsReady || 'DNI vigente'}</strong>
              </span>
              {selectedCandidate.discrepancyFlag && (
                <span className="inline-flex items-center gap-1 font-bold text-amber-900 bg-amber-100 px-2.5 py-1 rounded-full">
                  <ShieldAlert className="w-3.5 h-3.5" /> Validar discrepancia en entrevista
                </span>
              )}
            </div>

            {/* 4 Competencias Evaluadas */}
            <div className="grid sm:grid-cols-2 gap-3">
              {renderScoreBar('Responsabilidad / Normas', selectedCandidate.conscientiousnessScore, 'bg-[#00A878]')}
              {renderScoreBar('Atención y Exactitud', selectedCandidate.attentionScore, 'bg-[#4F46E5]')}
              {renderScoreBar('Priorización Bajo Presión', selectedCandidate.pressureScore, 'bg-[#0B192C]')}
              {renderScoreBar('Comunicación BARS (Limpia)', selectedCandidate.barsScore, 'bg-emerald-600')}
            </div>

            {/* Guía de Entrevista + Pregunta Espejo */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
              <div className="font-display font-bold text-sm text-[#0B192C] flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#4F46E5]" />
                Guía Estructurada para Entrevista Presencial
              </div>
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-950 font-semibold leading-relaxed">
                {selectedCandidate.mirrorQuestion}
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-700 leading-relaxed">
                {selectedCandidate.starQuestions.map((q: string, idx: number) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
              <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                <div className="p-3 rounded-xl bg-white border border-slate-200 text-slate-700">
                  <strong className="text-[#0B192C] block mb-1">Respuesta abierta validada:</strong>
                  "{selectedCandidate.sanitizedTranscript}"
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950">
                  <strong className="block mb-1">Recomendación Primeros 30 Días:</strong>
                  {selectedCandidate.onboardingTip}
                </div>
              </div>
            </div>

            {/* Registro de Decisión Humana (CRM Stage Update + Audit) */}
            <div className="p-5 rounded-2xl bg-white border-2 border-[#0B192C] space-y-3 shadow-xs text-xs">
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm text-[#0B192C]">
                  Actualizar Etapa CRM y Registrar Decisión Humana
                </span>
                <span className="font-mono-code text-[11px] text-slate-400">
                  Hash: {selectedCandidate.integrityHash}
                </span>
              </div>

              {selectedCandidate.humanDecision !== 'PENDING_REVIEW' && selectedCandidate.humanOverrideNote && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                  <strong>Última decisión ({selectedCandidate.humanDecision}):</strong> "{selectedCandidate.humanOverrideNote}"
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <select
                  value={overrideDecision}
                  onChange={(e) => setOverrideDecision(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 font-semibold"
                >
                  <option value="CONVOCADO_ENTREVISTA">Convocar a entrevista presencial</option>
                  <option value="CONTRATADO">Contratado (Mover a Contratados)</option>
                  <option value="OVERRIDE_HUMANO_APROBADO">Anulación Humana: Convocar pese a score bajo</option>
                  <option value="NO_SELECCIONADO_HUMANO">No seleccionado tras revisión humana</option>
                </select>
                <input
                  type="text"
                  placeholder="Justificación objetiva (mín. 6 caracteres)"
                  value={overrideNote}
                  onChange={(e) => {
                    setOverrideNote(e.target.value);
                    if (overrideError) setOverrideError('');
                  }}
                  className={`rounded-xl border px-3 py-2.5 ${
                    overrideError ? 'border-amber-500 bg-amber-50/40' : 'border-slate-300'
                  }`}
                />
              </div>

              {overrideError && (
                <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  {overrideError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={savingDecision}
                  onClick={() => handleSaveHumanDecision(selectedCandidate.assessmentId)}
                  className="px-5 py-2.5 rounded-xl bg-[#00A878] hover:bg-[#047857] disabled:opacity-60 text-white font-display font-bold cursor-pointer"
                >
                  {savingDecision ? 'Guardando...' : 'Confirmar y Auditar'}
                </button>

                {!selectedCandidate.isArcoAnonymized && selectedCandidate.candidateUuid && (
                  <button
                    type="button"
                    onClick={() => handleArcoCryptoShred(selectedCandidate.candidateUuid)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Solicitud ARCO (Eliminar PII)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA CREAR O EDITAR VACANTE, HORARIO, TURNO Y GUION CONVERSACIONAL IA */}
      {showNewVacancy && (
        <div className="fixed inset-0 z-50 bg-[#0B192C]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateVacancy}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-7 space-y-4 shadow-2xl relative border-2 border-[#0B192C]"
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
                {editingVacancyCode ? `Editando Convocatoria · ${editingVacancyCode}` : 'Nueva Convocatoria Operativa'}
              </span>
              <h3 className="font-display font-extrabold text-xl text-[#0B192C] mt-1.5">
                {editingVacancyCode
                  ? 'Editar Puesto, Horario, Turno y Guion IA'
                  : 'Configurar Vacante, Horario y Guion Conversacional'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Personaliza libremente el horario/turno, la remuneración, los bloques de entrevista y las preguntas que hará el asistente IA.
              </p>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nombre del Puesto Operativo
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Cajero(a) Turno Completo Sede Sur"
                    value={newTitle}
                    onChange={(e) => {
                      setNewTitle(e.target.value);
                      if (vacancyError) setVacancyError('');
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm"
                  />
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
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* HORARIO Y TURNO 100% EDITABLE + ATAJOS RÁPIDOS */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-[#0B192C]">
                  Horario y Turno de Trabajo (escribe libremente o usa una plantilla rápida)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Lunes a Sábado de 8:00 a.m. a 5:00 p.m. (Descanso Domingos)"
                  value={newShift}
                  onChange={(e) => setNewShift(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium"
                />
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {[
                    'Turnos Rotativos Semanales (48h de ley)',
                    'Turno Mañana Fijo (7:00 a.m. - 3:45 p.m.)',
                    'Turno Tarde Fijo (2:00 p.m. - 10:30 p.m.)',
                    'Part-Time (23h semanales · Tarde/Noche)',
                    'Lunes a Viernes (8:30 a.m. - 6:00 p.m.)'
                  ].map((presetShift) => (
                    <button
                      key={presetShift}
                      type="button"
                      onClick={() => setNewShift(presetShift)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                        newShift === presetShift
                          ? 'bg-[#0B192C] text-white border-[#0B192C]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {presetShift}
                    </button>
                  ))}
                </div>
              </div>

              {/* HORARIOS DISPONIBLES PARA AUTO-AGENDAR ENTREVISTA */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Bloques horarios para entrevista presencial (separados por coma)
                </label>
                <input
                  type="text"
                  value={slotsText}
                  onChange={(e) => setSlotsText(e.target.value)}
                  placeholder="Mañana · 9:30 a. m., Mañana · 3:30 p. m., Jueves · 11:00 a. m."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              {/* EDITOR COMPLETO DEL GUION CONVERSACIONAL IA */}
              <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200/90 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-[#0B192C] flex items-center gap-1.5">
                    <SlidersHorizontal className="w-4 h-4 text-[#00A878]" />
                    Editor del Guion Conversacional IA
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-slate-500 font-semibold">Cargar plantilla base:</span>
                    <button
                      type="button"
                      onClick={() => handleTemplateSelectChange('CAJA_ATENCION')}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                        newTemplate === 'CAJA_ATENCION'
                          ? 'bg-[#0B192C] text-white border-[#0B192C]'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Caja y Tienda
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTemplateSelectChange('ALMACEN_PICKING')}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                        newTemplate === 'ALMACEN_PICKING'
                          ? 'bg-[#0B192C] text-white border-[#0B192C]'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Almacén y Picking
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTemplateSelectChange('ATENCION_QSR')}
                      className="px-2.5 py-1 rounded-lg border border-emerald-300 bg-white hover:bg-emerald-50 text-[11px] font-bold text-[#047857] cursor-pointer"
                    >
                      Atención / QSR / Counter
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 bg-white/80 rounded-xl px-3 py-2 border border-emerald-200/70">
                  <strong>Guía de coherencia psicométrica (SJT):</strong> Al adaptar el enunciado a tu operación, mantén el foco conductual de cada caso (<em>1: Exactitud bajo prisa · 2: Integridad y registro · 3: Priorización ante simultaneidad</em>).
                </p>

                <div className="space-y-2.5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Caso 1 del Chat (Exactitud y Verificación)
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={scriptCase1}
                      onChange={(e) => setScriptCase1(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Caso 2 del Chat (Normas e Integridad)
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={scriptCase2}
                      onChange={(e) => setScriptCase2(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Caso 3 del Chat (Priorización en Hora Punta)
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={scriptCase3}
                      onChange={(e) => setScriptCase3(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Pregunta Abierta Final para el Postulante
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={scriptOpenQ}
                      onChange={(e) => setScriptOpenQ(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>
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
                onClick={() => {
                  setShowNewVacancy(false);
                  setEditingVacancyCode(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={creatingVacancy}
                className="btn-shine px-5 py-2.5 rounded-xl bg-[#00A878] hover:bg-[#047857] disabled:opacity-60 text-white text-xs font-display font-bold cursor-pointer"
              >
                {creatingVacancy
                  ? 'Guardando...'
                  : editingVacancyCode
                  ? 'Guardar Cambios en Vacante y Guion'
                  : 'Publicar y Generar Enlace Único'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL DE PLANTILLAS DE INVITACIÓN PARA WHATSAPP Y CORREO */}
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
    </div>
  );
};
