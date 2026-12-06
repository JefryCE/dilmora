/**
 * Generador de Reportes Ejecutivos Imprimibles (A4 PDF) de Nivel Gerencial para DILORA CRM
 * Diseñado con gráficos vectoriales SVG inline y print-color-adjust: exact para nitidez total en Chrome/Edge PDF.
 */

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDecisionLabel(code: string): { label: string; bg: string; text: string; border: string } {
  switch (code) {
    case 'CONVOCADO_ENTREVISTA':
      return { label: 'Convocado a Entrevista', bg: '#ECFDF5', text: '#065F46', border: '#6EE7B7' };
    case 'CONTRATADO':
      return { label: 'Contratado', bg: '#EEF2FF', text: '#3730A3', border: '#A5B4FC' };
    case 'OVERRIDE_HUMANO_APROBADO':
      return { label: 'Aprobado por Revisión', bg: '#F0F9FF', text: '#075985', border: '#7DD3FC' };
    case 'NO_SELECCIONADO_HUMANO':
      return { label: 'No Seleccionado', bg: '#F8FAFC', text: '#475569', border: '#CBD5E1' };
    default:
      return { label: 'Pendiente de Revisión', bg: '#FFFBEB', text: '#92400E', border: '#FCD34D' };
  }
}

function formatBandPill(band: string, score: number): string {
  if (band === 'HIGH') {
    return `<span class="pill pill-high">● Fit Alto · ${score}%</span>`;
  }
  if (band === 'MEDIUM') {
    return `<span class="pill pill-med">◆ Fit Medio · ${score}%</span>`;
  }
  return `<span class="pill pill-obs">▲ Observación · ${score}%</span>`;
}

const DILORA_SVG_LOGO = `
<svg width="38" height="38" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <polygon points="60,12 104,37 60,62 16,37" fill="#10B981"/>
  <polygon points="16,37 60,62 60,108 16,83" fill="#1E3A5F"/>
  <polygon points="60,62 104,37 104,83 60,108" fill="#4F46E5"/>
  <path d="M40 42 V78 C58 78 76 70 76 58 C76 46 58 42 40 42 Z" stroke="#FFFFFF" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="82" cy="38" r="5.5" fill="#FFFFFF"/>
</svg>`;

export interface ExecutiveReportParams {
  candidates: any[];
  allCandidatesCount: number;
  highFitCount: number;
  mediumFitCount: number;
  observationCount: number;
  reviewedCount: number;
  scheduledCount: number;
  docsVerifiedCount: number;
  savedHours: string;
  savedPen: number;
  cohortMetrics: {
    avgOverall: number;
    avgNorms: number;
    avgAccuracy: number;
    avgPressure: number;
    avgBars: number;
    highFitPct: number;
  };
  branchHealth: Array<{ branch: string; total: number; highFit: number }>;
  auditLogs: any[];
  filterSummary?: string;
}

export function openExecutiveCohortPdfReport(
  params: ExecutiveReportParams,
  onBlockedPopup?: () => void
) {
  const w = window.open('', '_blank', 'width=1080,height=820');
  if (!w) {
    onBlockedPopup?.();
    return;
  }

  const {
    candidates,
    allCandidatesCount,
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
    filterSummary = 'Todos los candidatos activos'
  } = params;

  const now = new Date();
  const folio = `RPT-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;

  const barsSvg = [
    { label: 'Responsabilidad y Normas', val: cohortMetrics.avgNorms, color: '#00A878' },
    { label: 'Exactitud Operativa', val: cohortMetrics.avgAccuracy, color: '#4F46E5' },
    { label: 'Serenidad en Hora Punta', val: cohortMetrics.avgPressure, color: '#0EA5E9' },
    { label: 'Comunicación Estructurada', val: cohortMetrics.avgBars, color: '#10B981' }
  ]
    .map((b, i) => {
      const y = 14 + i * 32;
      const barW = Math.max(12, Math.round((b.val / 100) * 190));
      return `
        <text x="0" y="${y + 11}" fill="#334155" font-size="10.5" font-weight="600">${b.label}</text>
        <rect x="148" y="${y}" width="190" height="12" rx="6" fill="#E2E8F0" />
        <rect x="148" y="${y}" width="${barW}" height="12" rx="6" fill="${b.color}" />
        <text x="346" y="${y + 10.5}" fill="#0B192C" font-size="10.5" font-weight="800">${b.val}/100</text>
      `;
    })
    .join('');

  const branchRowsHtml = branchHealth
    .map(
      (b) => `
      <div class="branch-item">
        <div>
          <strong>${escapeHtml(b.branch)}</strong>
          <span>${b.total} evaluados en sede</span>
        </div>
        <div class="branch-badge">${b.highFit} Fit Alto</div>
      </div>`
    )
    .join('');

  const candidateRowsHtml = candidates
    .map((c, idx) => {
      const dec = formatDecisionLabel(c.humanDecision);
      return `
      <tr>
        <td class="col-num">${idx + 1}</td>
        <td>
          <div class="cand-name">${escapeHtml(c.fullName)}</div>
          <div class="cand-sub">${escapeHtml(c.phoneMasked)}</div>
          ${
            c.discrepancyFlag
              ? `<div class="flag-warn">▲ Validar discrepancia en entrevista</div>`
              : ''
          }
        </td>
        <td>
          <span class="vac-code">${escapeHtml(c.vacancyCode)}</span>
          <div class="cand-sub" style="margin-top:3px;font-weight:600;color:#1E293B;">${escapeHtml(
            c.assignedBranch
          )}</div>
        </td>
        <td>
          <div class="slot-text">${escapeHtml(c.interviewSlot || 'Por coordinar')}</div>
          <div class="docs-text">${escapeHtml(c.docsReady || 'DNI vigente')}</div>
        </td>
        <td>
          ${formatBandPill(c.fitBand, c.overallFitScore)}
          <div class="mini-metrics">
            <span>Normas: <b>${c.conscientiousnessScore}</b></span>
            <span>Exact.: <b>${c.attentionScore}</b></span>
            <span>Presión: <b>${c.pressureScore}</b></span>
            <span>Comun.: <b>${c.barsScore}</b></span>
          </div>
        </td>
        <td>
          <span class="status-badge" style="background:${dec.bg};color:${dec.text};border-color:${dec.border};">
            ${escapeHtml(dec.label)}
          </span>
          ${
            c.humanOverrideNote
              ? `<div class="note-quote">"${escapeHtml(c.humanOverrideNote)}"</div>`
              : `<div class="cand-sub">Código: #${escapeHtml(String(c.integrityHash || '').slice(0, 8))}</div>`
          }
        </td>
      </tr>`;
    })
    .join('');

  const recentLogsHtml = auditLogs
    .slice(0, 4)
    .map(
      (l) => `
      <div class="audit-row">
        <div>
          <strong>${escapeHtml(l.candidateName || 'Candidato')}</strong>
          <span class="vac-code">${escapeHtml(l.vacancyCode || '---')}</span>
          <span class="audit-action">${escapeHtml(l.action_type)}</span>
          <span class="audit-just">— "${escapeHtml(l.justification)}"</span>
        </div>
        <span class="audit-date">${new Date(l.created_at).toLocaleString('es-PE')}</span>
      </div>`
    )
    .join('');

  w.document.write(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Informe Gerencial DILORA · ${folio}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 11mm 12mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
      color: #0B192C;
      background: #FFFFFF;
      font-size: 11px;
      line-height: 1.4;
    }
    .page-wrap {
      max-width: 960px;
      margin: 0 auto;
    }
    /* Membrete Gerencial Oscuro */
    .header-banner {
      background: linear-gradient(135deg, #060E1A 0%, #0B192C 65%, #1E1B4B 100%);
      color: #FFFFFF;
      border-radius: 14px;
      padding: 18px 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      border-bottom: 4px solid #00A878;
    }
    .brand-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-tag {
      font-size: 9.5px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #34D399;
      font-weight: 700;
    }
    .report-title {
      font-size: 18px;
      font-weight: 800;
      margin: 2px 0;
      letter-spacing: -0.02em;
    }
    .company-sub {
      font-size: 11px;
      color: #CBD5E1;
    }
    .meta-box {
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 10px;
      padding: 9px 13px;
      text-align: right;
      font-size: 10px;
      color: #E2E8F0;
      min-width: 225px;
    }
    .meta-box div { margin-bottom: 2px; }
    .meta-folio {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #34D399;
      font-weight: 700;
      font-size: 10.5px;
    }

    /* Resumen Ejecutivo */
    .exec-summary {
      margin-top: 12px;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-left: 4px solid #00A878;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 11px;
      color: #334155;
    }
    .exec-summary strong { color: #0B192C; }

    /* 6 KPIs Ejecutivos */
    .kpi-grid {
      margin-top: 12px;
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 8px;
    }
    .kpi-card {
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      border-top: 3px solid #0B192C;
      border-radius: 10px;
      padding: 9px 10px;
    }
    .kpi-card.emerald { border-top-color: #00A878; }
    .kpi-card.indigo { border-top-color: #4F46E5; }
    .kpi-lbl {
      font-size: 9.5px;
      color: #64748B;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .kpi-val {
      font-size: 17px;
      font-weight: 800;
      color: #0B192C;
      margin: 3px 0 1px;
    }
    .kpi-foot {
      font-size: 9.5px;
      color: #047857;
      font-weight: 600;
    }

    /* Sección Analítica de 2 Columnas */
    .charts-row {
      margin-top: 12px;
      display: grid;
      grid-template-columns: 1.25fr 0.75fr;
      gap: 10px;
    }
    .panel-box {
      border: 1px solid #CBD5E1;
      border-radius: 12px;
      padding: 11px 14px;
      background: #FFFFFF;
    }
    .panel-title {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #0B192C;
      margin-bottom: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .panel-title span {
      font-size: 9.5px;
      color: #64748B;
      font-weight: 600;
      text-transform: none;
    }
    .branch-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 8px;
      border-radius: 8px;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      margin-bottom: 5px;
    }
    .branch-item strong { display: block; font-size: 10.5px; color: #0B192C; }
    .branch-item span { font-size: 9.5px; color: #64748B; }
    .branch-badge {
      background: #ECFDF5;
      color: #047857;
      border: 1px solid #A7F3D0;
      font-weight: 700;
      font-size: 9.5px;
      padding: 2px 7px;
      border-radius: 99px;
    }
    .band-summary {
      margin-top: 8px;
      padding-top: 7px;
      border-top: 1px dashed #CBD5E1;
      display: flex;
      justify-content: space-between;
      font-size: 9.5px;
      font-weight: 700;
    }

    /* Tabla Principal de Candidatos */
    .section-hdr {
      margin-top: 14px;
      margin-bottom: 6px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .section-hdr h2 {
      margin: 0;
      font-size: 13px;
      font-weight: 800;
      color: #0B192C;
    }
    .section-hdr span {
      font-size: 10px;
      color: #64748B;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10px;
      border: 1px solid #CBD5E1;
      border-radius: 10px;
      overflow: hidden;
    }
    thead tr {
      background: #0B192C;
      color: #FFFFFF;
    }
    th {
      padding: 8px 8px;
      text-align: left;
      font-size: 9.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    td {
      padding: 8px 8px;
      border-bottom: 1px solid #E2E8F0;
      vertical-align: top;
    }
    tbody tr:nth-child(even) {
      background: #F8FAFC;
    }
    tr { page-break-inside: avoid; }
    .col-num {
      width: 24px;
      text-align: center;
      font-weight: 700;
      color: #64748B;
    }
    .cand-name {
      font-weight: 800;
      font-size: 11px;
      color: #0B192C;
    }
    .cand-sub {
      font-size: 9.5px;
      color: #64748B;
    }
    .flag-warn {
      margin-top: 3px;
      display: inline-block;
      font-size: 9px;
      font-weight: 700;
      background: #FEF3C7;
      color: #92400E;
      padding: 1px 6px;
      border-radius: 4px;
    }
    .vac-code {
      display: inline-block;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 9.5px;
      font-weight: 700;
      background: #E2E8F0;
      color: #0B192C;
      padding: 1px 6px;
      border-radius: 4px;
    }
    .slot-text {
      font-weight: 700;
      color: #3730A3;
      font-size: 10px;
    }
    .docs-text {
      font-size: 9.5px;
      color: #047857;
      margin-top: 2px;
    }
    .pill {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 99px;
      font-weight: 800;
      font-size: 9.5px;
    }
    .pill-high { background: #D1FAE5; color: #065F46; border: 1px solid #6EE7B7; }
    .pill-med { background: #E0E7FF; color: #3730A3; border: 1px solid #A5B4FC; }
    .pill-obs { background: #FEF3C7; color: #92400E; border: 1px solid #FCD34D; }
    .mini-metrics {
      margin-top: 4px;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 2px 8px;
      font-size: 9px;
      color: #475569;
    }
    .status-badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 6px;
      border: 1px solid;
      font-weight: 700;
      font-size: 9.5px;
    }
    .note-quote {
      margin-top: 3px;
      font-size: 9px;
      font-style: italic;
      color: #334155;
    }

    /* Trazabilidad y Firmas */
    .audit-box {
      margin-top: 12px;
      border: 1px solid #CBD5E1;
      border-radius: 10px;
      padding: 9px 12px;
      background: #F8FAFC;
      page-break-inside: avoid;
    }
    .audit-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 4px 0;
      border-bottom: 1px solid #E2E8F0;
      font-size: 9.5px;
    }
    .audit-row:last-child { border-bottom: none; }
    .audit-action {
      font-family: ui-monospace, monospace;
      font-weight: 700;
      color: #047857;
      margin-left: 4px;
    }
    .audit-just { color: #475569; }
    .audit-date { color: #64748B; font-family: ui-monospace, monospace; font-size: 9px; }

    .signatures {
      margin-top: 22px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 48px;
      padding: 0 24px;
      page-break-inside: avoid;
    }
    .sig-line {
      border-top: 1px solid #64748B;
      padding-top: 6px;
      text-align: center;
      font-size: 10px;
      color: #334155;
    }
    .sig-line strong { display: block; color: #0B192C; }

    .footer-legal {
      margin-top: 14px;
      padding-top: 8px;
      border-top: 1px solid #E2E8F0;
      display: flex;
      justify-content: space-between;
      font-size: 8.8px;
      color: #64748B;
    }
  </style>
</head>
<body>
  <div class="page-wrap">
    <!-- MEMBRETE EJECUTIVO -->
    <div class="header-banner">
      <div class="brand-left">
        ${DILORA_SVG_LOGO}
        <div>
          <div class="brand-tag">DILORA AI · Conversational Talent Intelligence</div>
          <div class="report-title">Informe Gerencial de Selección Operativa</div>
          <div class="company-sub">Cadenas Retail & Logística Andina S.A.C. · RUC 20609841201</div>
        </div>
      </div>
      <div class="meta-box">
        <div class="meta-folio">${folio}</div>
        <div><strong>Emisión:</strong> ${now.toLocaleString('es-PE')}</div>
        <div><strong>Alcance:</strong> ${escapeHtml(filterSummary)}</div>
        <div><strong>Muestra:</strong> ${candidates.length} de ${allCandidatesCount} postulantes</div>
      </div>
    </div>

    <!-- SÍNTESIS EJECUTIVA -->
    <div class="exec-summary">
      <strong>Síntesis Gerencial:</strong> Sobre <strong>${allCandidatesCount} postulantes evaluados</strong> mediante entrevista conversacional IA, se identifican <strong>${highFitCount} finalistas de Ajuste Alto (${cohortMetrics.highFitPct}% de elegibilidad inmediata)</strong> con un índice conductual promedio de <strong>${cohortMetrics.avgOverall}/100</strong>. Actualmente existen <strong>${scheduledCount} entrevistas agendadas</strong> y un ahorro acumulado estimado de <strong>${savedHours} horas operativas (S/ ${savedPen.toLocaleString('es-PE')})</strong> en filtrado manual.
    </div>

    <!-- 6 KPIs GERENCIALES -->
    <div class="kpi-grid">
      <div class="kpi-card emerald">
        <div class="kpi-lbl">Finalistas Fit Alto</div>
        <div class="kpi-val">${highFitCount} <span style="font-size:11px;font-weight:500;color:#64748B;">/${allCandidatesCount}</span></div>
        <div class="kpi-foot">${cohortMetrics.highFitPct}% elegibilidad</div>
      </div>
      <div class="kpi-card indigo">
        <div class="kpi-lbl">Índice Cohorte</div>
        <div class="kpi-val">${cohortMetrics.avgOverall}%</div>
        <div class="kpi-foot">Promedio global</div>
      </div>
      <div class="kpi-card emerald">
        <div class="kpi-lbl">Citas Agendadas</div>
        <div class="kpi-val">${scheduledCount}</div>
        <div class="kpi-foot">Auto-agenda IA</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-lbl">Docs Verificados</div>
        <div class="kpi-val">${docsVerifiedCount}/${allCandidatesCount}</div>
        <div class="kpi-foot">DNI + Certiadulto</div>
      </div>
      <div class="kpi-card indigo">
        <div class="kpi-lbl">Auditoría RR. HH.</div>
        <div class="kpi-val">${reviewedCount}/${allCandidatesCount}</div>
        <div class="kpi-foot">Supervisión humana</div>
      </div>
      <div class="kpi-card emerald">
        <div class="kpi-lbl">Ahorro Estimado</div>
        <div class="kpi-val">S/ ${savedPen.toLocaleString('es-PE')}</div>
        <div class="kpi-foot">${savedHours} h ahorradas</div>
      </div>
    </div>

    <!-- PANELES GRÁFICOS VECTORIALES -->
    <div class="charts-row">
      <div class="panel-box">
        <div class="panel-title">
          Desempeño Promedio por Competencia Operativa
          <span>Escala estandarizada 0 – 100</span>
        </div>
        <svg viewBox="0 0 385 138" width="100%" height="132">
          ${barsSvg}
        </svg>
      </div>

      <div class="panel-box">
        <div class="panel-title">
          Cobertura por Sede
          <span>Distribución activa</span>
        </div>
        ${branchRowsHtml}
        <div class="band-summary">
          <span style="color:#065F46;">● Alto: ${highFitCount}</span>
          <span style="color:#3730A3;">◆ Medio: ${mediumFitCount}</span>
          <span style="color:#92400E;">▲ Obs.: ${observationCount}</span>
        </div>
      </div>
    </div>

    <!-- TABLA COMPARATIVA DE CANDIDATOS -->
    <div class="section-hdr">
      <h2>Matriz Consolidada de Candidatos Evaluados</h2>
      <span>Ordenado según criterios activos del CRM · ${candidates.length} registros</span>
    </div>
    <table>
      <thead>
        <tr>
          <th class="col-num">#</th>
          <th style="width:23%;">Postulante / Contacto</th>
          <th style="width:16%;">Vacante & Sede</th>
          <th style="width:20%;">Cita & Documentación</th>
          <th style="width:21%;">Ajuste & Competencias</th>
          <th style="width:17%;">Dictamen RR. HH.</th>
        </tr>
      </thead>
      <tbody>
        ${candidateRowsHtml}
      </tbody>
    </table>

    <!-- HISTORIAL DE AUDITORÍA RECIENTE -->
    ${
      recentLogsHtml
        ? `<div class="audit-box">
            <div class="panel-title" style="margin-bottom:4px;">
              Últimas Decisiones Registradas en Trazabilidad
              <span>Supervisión Humana Obligatoria</span>
            </div>
            ${recentLogsHtml}
          </div>`
        : ''
    }

    <!-- BLOQUE DE FIRMAS DE CONFORMIDAD -->
    <div class="signatures">
      <div class="sig-line">
        <strong>Jefatura de Selección y Gestión Humana</strong>
        Validación de terna y cumplimiento normativo
      </div>
      <div class="sig-line">
        <strong>Gerencia de Operaciones / Jefatura de Sede</strong>
        Conformidad de entrevistas y contratación
      </div>
    </div>

    <div class="footer-legal">
      <span>Documento confidencial generado por DILORA CRM · Cumple Ley N.° 29733 (Protección de Datos Personales) y Ley N.° 29973.</span>
      <span>Folio ${folio}</span>
    </div>
  </div>
</body>
</html>`);

  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
}

/**
 * Ficha Individual Imprimible de Entrevista Estructurada STAR (1 Página A4 para el Entrevistador)
 */
export function openCandidateDossierPdf(candidate: any, onBlockedPopup?: () => void) {
  const w = window.open('', '_blank', 'width=960,height=780');
  if (!w) {
    onBlockedPopup?.();
    return;
  }

  const dec = formatDecisionLabel(candidate.humanDecision);
  const starItems = Array.isArray(candidate.starQuestions)
    ? candidate.starQuestions.map((q: string) => `<li>${escapeHtml(q)}</li>`).join('')
    : '';

  w.document.write(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Ficha de Entrevista · ${escapeHtml(candidate.fullName)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; color: #0B192C; margin: 0; font-size: 11.5px; line-height: 1.45; }
    .hdr { background: #0B192C; color: #FFF; padding: 18px 22px; border-radius: 14px; display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #00A878; }
    .hdr h1 { margin: 2px 0; font-size: 19px; }
    .tag { color: #34D399; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
    .score-box { background: rgba(16,185,129,0.18); border: 1px solid #34D399; padding: 8px 14px; border-radius: 12px; text-align: center; }
    .score-box strong { display: block; font-size: 22px; color: #34D399; }
    .meta-grid { margin-top: 12px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .meta-card { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 10px; padding: 9px 12px; }
    .meta-card span { display: block; font-size: 9.5px; color: #64748B; text-transform: uppercase; font-weight: 700; }
    .meta-card strong { font-size: 11.5px; color: #0B192C; }
    .bars-grid { margin-top: 12px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .bar-card { border: 1px solid #E2E8F0; border-radius: 10px; padding: 9px 12px; }
    .box { margin-top: 12px; border: 1px solid #CBD5E1; border-radius: 12px; padding: 12px 15px; }
    .box h3 { margin: 0 0 6px; font-size: 12.5px; text-transform: uppercase; color: #0B192C; }
    .mirror { background: #EEF2FF; border: 1px solid #A5B4FC; color: #1E1B4B; padding: 10px 12px; border-radius: 9px; font-weight: 700; margin-bottom: 8px; }
    .notes-area { margin-top: 12px; border: 1px dashed #94A3B8; border-radius: 10px; height: 115px; padding: 10px 12px; color: #94A3B8; font-size: 10.5px; }
  </style>
</head>
<body>
  <div class="hdr">
    <div style="display:flex;align-items:center;gap:12px;">
      ${DILORA_SVG_LOGO}
      <div>
        <div class="tag">DILORA AI · Dossier Individual de Entrevista</div>
        <h1>${escapeHtml(candidate.fullName)}</h1>
        <div style="font-size:11px;color:#CBD5E1;">Vacante ${escapeHtml(candidate.vacancyCode)} · Tel: ${escapeHtml(candidate.phoneMasked)}</div>
      </div>
    </div>
    <div class="score-box">
      <span style="font-size:9.5px;text-transform:uppercase;color:#A7F3D0;">Ajuste Global</span>
      <strong>${candidate.overallFitScore}%</strong>
    </div>
  </div>

  <div class="meta-grid">
    <div class="meta-card"><span>Sede Asignada</span><strong>${escapeHtml(candidate.assignedBranch)}</strong></div>
    <div class="meta-card"><span>Cita Programada</span><strong style="color:#3730A3;">${escapeHtml(candidate.interviewSlot || 'Por coordinar')}</strong></div>
    <div class="meta-card"><span>Estado RR. HH.</span><strong style="color:${dec.text};">${escapeHtml(dec.label)}</strong></div>
  </div>

  <div class="meta-card" style="margin-top:8px;">
    <span>Documentación Declarada por el Postulante</span>
    <strong style="color:#047857;">${escapeHtml(candidate.docsReady || 'DNI vigente')}</strong>
  </div>

  <div class="bars-grid">
    ${[
      { l: 'Responsabilidad y Normas', v: candidate.conscientiousnessScore, c: '#00A878' },
      { l: 'Atención y Exactitud', v: candidate.attentionScore, c: '#4F46E5' },
      { l: 'Priorización Bajo Presión', v: candidate.pressureScore, c: '#0B192C' },
      { l: 'Comunicación Estructurada', v: candidate.barsScore, c: '#10B981' }
    ]
      .map(
        (b) => `
      <div class="bar-card">
        <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:4px;">
          <span>${b.l}</span><span>${b.v}/100</span>
        </div>
        <svg viewBox="0 0 240 10" width="100%" height="10">
          <rect x="0" y="0" width="240" height="8" rx="4" fill="#E2E8F0"/>
          <rect x="0" y="0" width="${Math.round((b.v / 100) * 240)}" height="8" rx="4" fill="${b.c}"/>
        </svg>
      </div>`
      )
      .join('')}
  </div>

  <div class="box">
    <h3>Guía Estructurada para Entrevista Presencial (STAR)</h3>
    <div class="mirror">${escapeHtml(candidate.mirrorQuestion)}</div>
    <ul style="margin:6px 0 0;padding-left:18px;">${starItems}</ul>
  </div>

  <div class="box" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
    <div>
      <h3>Respuesta Abierta Validada</h3>
      <p style="margin:0;color:#334155;font-style:italic;">"${escapeHtml(candidate.sanitizedTranscript)}"</p>
    </div>
    <div>
      <h3>Recomendación Primeros 30 Días</h3>
      <p style="margin:0;color:#065F46;">${escapeHtml(candidate.onboardingTip)}</p>
    </div>
  </div>

  <div class="notes-area">
    Apuntes del entrevistador / Observaciones presenciales:
  </div>
</body>
</html>`);

  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 250);
}
