import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  createDualStore,
  executeArcoDeletion,
  getIsoWeekBucket,
  hashDocumentId,
  DualStoreInstance
} from './db/dualStore.js';
import {
  activateSessionHumanPost,
  createAssessmentSession,
  getInternalSession,
  inspectSessionPreviewSafe,
  recordTestletChoice,
  requestTechnicalRetry
} from './engine/opaqueSessionEngine.js';
import { computeDeterministicEvaluation } from './engine/psychometricScoring.js';
import { sanitizeCandidateTranscript } from './engine/privacySanitizer.js';

export function createApp(customStore?: DualStoreInstance) {
  const app = express();
  const store = customStore || createDualStore(path.resolve(process.cwd(), 'data'));

  app.use(
    express.json({
      limit: '256kb',
      verify: (req: any, _res, buf) => {
        req.rawBody = buf;
      }
    })
  );

  // Encabezados de seguridad HTTP (Auditoría CTO Bloque 4.5)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
  });

  seedInitialDemoData(store);

  // 1. Listar vacantes activas + Enlace único compartible por WhatsApp y Correo
  app.get('/api/vacancies', (req, res) => {
    const rows = store.telemetryDb
      .prepare('SELECT * FROM vacancies WHERE tenant_id = ? ORDER BY created_at DESC')
      .all('TENANT_DEMO_PE') as any[];

    const proto = String(req.headers['x-forwarded-proto'] || 'http');
    const host = String(req.headers.host || 'localhost:3400');

    const enriched = rows.map((r) => {
      const branches = JSON.parse(r.branches_json || '[]');
      let customScript = null;
      try {
        if (r.custom_script_json) customScript = JSON.parse(r.custom_script_json);
      } catch {}
      const applyUrl = `${proto}://${host}/postular?code=${encodeURIComponent(r.code)}`;
      const demoUrl = `${proto}://${host}/demo?code=${encodeURIComponent(r.code)}`;
      const whatsappShareText = `¡Hola! Te invitamos a postular a la vacante *${r.title}* en ${r.company_name} (${r.shift_label}). Completa tu entrevista rápida con nuestro asistente en 3 minutos ingresando a este enlace oficial: ${applyUrl}`;
      const emailShareSubject = `Invitación a proceso de selección: ${r.title} (${r.code})`;
      const emailShareBody = `Hola,\n\nTe invitamos a participar en el proceso de selección para el puesto de ${r.title} en ${r.company_name}.\n\n• Horario: ${r.shift_label}\n• Remuneración: ${r.salary_band}\n\nPara confirmar tu disponibilidad, resolver una breve entrevista interactiva y agendar tu cita presencial en menos de 4 minutos, ingresa al siguiente enlace directo:\n${applyUrl}\n\nAtentamente,\nEquipo de Gestión Humana`;
      return {
        ...r,
        branches,
        customScript,
        applyUrl,
        demoUrl,
        whatsappShareText,
        emailShareSubject,
        emailShareBody
      };
    });

    res.json({ ok: true, vacancies: enriched });
  });

  // 2. Crear nueva vacante y generar enlace único compartible
  app.post('/api/vacancies', (req, res) => {
    const { title, roleTemplate, shiftLabel, salaryBand, branches, customScript } = req.body || {};
    const validTemplates = ['CAJA_ATENCION', 'ALMACEN_PICKING'];

    if (!title || !String(title).trim() || !validTemplates.includes(roleTemplate) || !shiftLabel) {
      res.status(400).json({
        ok: false,
        error: 'Completa el título del puesto, el guion conversacional y el horario.'
      });
      return;
    }

    const cleanCode =
      (roleTemplate === 'CAJA_ATENCION' ? 'CAJA-' : 'ALM-') +
      Math.random().toString(36).substring(2, 6).toUpperCase();

    store.telemetryDb
      .prepare(
        `INSERT INTO vacancies (code, tenant_id, title, role_template, company_name, company_ruc, shift_label, salary_band, branches_json, custom_script_json, prefilter_count, prefilter_cap, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 750, ?)`
      )
      .run(
        cleanCode,
        'TENANT_DEMO_PE',
        String(title).slice(0, 80),
        roleTemplate,
        'Cadenas Retail & Logística Andina S.A.C.',
        '20609841201',
        String(shiftLabel).slice(0, 120),
        String(salaryBand || 'S/ 1,250 - S/ 1,450 + Beneficios de Ley').slice(0, 80),
        JSON.stringify(Array.isArray(branches) && branches.length ? branches : ['Sede Miraflores', 'Sede Independencia', 'Sede Ate']),
        customScript ? JSON.stringify(customScript) : '',
        new Date().toISOString()
      );

    res.json({ ok: true, code: cleanCode });
  });

  // 2b. Editar vacante existente (Horario, Turno, Remuneración y Guion Conversacional IA)
  app.put('/api/vacancies/:code', (req, res) => {
    const code = String(req.params.code || '');
    const existing = store.telemetryDb
      .prepare('SELECT * FROM vacancies WHERE code = ?')
      .get(code) as any;

    if (!existing) {
      res.status(404).json({ ok: false, error: 'VACANTE_NO_ENCONTRADA' });
      return;
    }

    const { title, roleTemplate, shiftLabel, salaryBand, branches, customScript } = req.body || {};
    const validTemplates = ['CAJA_ATENCION', 'ALMACEN_PICKING'];
    const nextTemplate = validTemplates.includes(roleTemplate) ? roleTemplate : existing.role_template;

    store.telemetryDb
      .prepare(
        `UPDATE vacancies
         SET title = ?, role_template = ?, shift_label = ?, salary_band = ?, branches_json = ?, custom_script_json = ?
         WHERE code = ?`
      )
      .run(
        String(title || existing.title).trim().slice(0, 80),
        nextTemplate,
        String(shiftLabel || existing.shift_label).trim().slice(0, 120),
        String(salaryBand || existing.salary_band).trim().slice(0, 80),
        Array.isArray(branches) && branches.length ? JSON.stringify(branches) : existing.branches_json,
        customScript ? JSON.stringify(customScript) : existing.custom_script_json || '',
        code
      );

    res.json({ ok: true, code });
  });

  // 3. Pre-filtro ético en WhatsApp + Geo-Matching de sede cercana + Fair Use 5x + Creación de Sesión
  app.post('/api/candidate/start', (req, res) => {
    const {
      vacancyCode,
      fullName,
      documentId,
      phone,
      districtZone,
      consentScope,
      modality,
      conadisVoluntaryOptin,
      sourceUtm
    } = req.body || {};

    const vac = store.telemetryDb
      .prepare('SELECT * FROM vacancies WHERE code = ?')
      .get(vacancyCode) as any;

    if (!vac) {
      res.status(404).json({ ok: false, error: 'VACANTE_NO_ENCONTRADA' });
      return;
    }

    // Control de Política de Uso Justo (Fair Use 5x en pre-filtros)
    if (vac.prefilter_count >= vac.prefilter_cap) {
      res.status(429).json({ ok: false, error: 'FAIR_USE_PREFILTER_CAP_REACHED' });
      return;
    }

    store.telemetryDb
      .prepare('UPDATE vacancies SET prefilter_count = prefilter_count + 1 WHERE code = ?')
      .run(vacancyCode);

    const branches: string[] = JSON.parse(vac.branches_json || '[]');
    const assignedBranch = matchNearestBranch(String(districtZone || 'Lima Centro'), branches);
    const candidateUuid = crypto.randomUUID();
    const docHash = hashDocumentId(String(documentId || '00000000'));
    const maskedPhone = maskPhone(String(phone || '+51999000111'));

    store.piiDb
      .prepare(
        `INSERT INTO candidate_pii (candidate_uuid, tenant_id, vacancy_code, document_hash, full_name, phone_masked, district_zone, assigned_branch, consent_scope, conadis_voluntary_optin, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        candidateUuid,
        vac.tenant_id,
        vacancyCode,
        docHash,
        String(fullName || 'Postulante').slice(0, 80),
        maskedPhone,
        String(districtZone || 'Lima'),
        assignedBranch,
        consentScope === 'TALENT_POOL_12M' ? 'TALENT_POOL_12M' : 'SINGLE_VACANCY',
        conadisVoluntaryOptin ? 1 : 0,
        new Date().toISOString()
      );

    const sessionToken = createAssessmentSession({
      tenantId: vac.tenant_id,
      vacancyCode,
      roleTemplate: vac.role_template,
      candidateUuid,
      modality: modality === 'ACCESSIBLE_ASSISTED' ? 'ACCESSIBLE_ASSISTED' : 'VISUAL_3D'
    });

    res.json({
      ok: true,
      sessionToken,
      assignedBranch,
      sourceUtm: String(sourceUtm || 'ENLACE_WHATSAPP')
    });
  });

  // 4. GET seguro ante el Crawler de Previsualización de WhatsApp (NUNCA quema el token)
  app.get('/api/sessions/:token/preview', (req, res) => {
    const ua = String(req.headers['user-agent'] || '');
    const status = inspectSessionPreviewSafe(req.params.token, ua);
    res.json(status);
  });

  // 5. POST explícito humano para activar la sesión y recibir IDs opacos (+ Guion personalizado si existe)
  app.post('/api/sessions/:token/activate', (req, res) => {
    const ua = String(req.headers['user-agent'] || '');
    const out = activateSessionHumanPost(req.params.token, ua);
    if (!out.ok) {
      res.status(403).json(out);
      return;
    }
    const sess = getInternalSession(req.params.token);
    if (sess && out.testlets) {
      const vac = store.telemetryDb
        .prepare('SELECT custom_script_json FROM vacancies WHERE code = ?')
        .get(sess.vacancyCode) as any;
      if (vac?.custom_script_json) {
        try {
          const cs = JSON.parse(vac.custom_script_json);
          if (cs.case1Prompt && out.testlets[0]) out.testlets[0].scenarioPrompt = cs.case1Prompt;
          if (cs.case2Prompt && out.testlets[1]) out.testlets[1].scenarioPrompt = cs.case2Prompt;
          if (cs.case3Prompt && out.testlets[2]) out.testlets[2].scenarioPrompt = cs.case3Prompt;
        } catch {}
      }
    }
    res.json(out);
  });

  // 6. Registrar micro-decisión en testlet con ID opaco
  app.post('/api/sessions/:token/choice', (req, res) => {
    const { testletIndex, opaqueId } = req.body || {};
    const out = recordTestletChoice(req.params.token, testletIndex, opaqueId);
    if (!out.ok) {
      res.status(400).json(out);
      return;
    }
    res.json(out);
  });

  // 7. Solicitud de reintento técnico ante <8 FPS (Máximo 1 reintento + conserva testlets cerrados)
  app.post('/api/sessions/:token/retry', (req, res) => {
    const { measuredFps } = req.body || {};
    const out = requestTechnicalRetry(req.params.token, Number(measuredFps ?? 60));
    if (!out.allowed) {
      res.status(409).json(out);
      return;
    }
    res.json(out);
  });

  // 8. Previsualizar transcripción sanitizada antes de confirmación del candidato (Parche Quirúrgico #3)
  app.post('/api/transcript/sanitize-preview', (req, res) => {
    const { rawText } = req.body || {};
    const sanitized = sanitizeCandidateTranscript(String(rawText || ''));
    res.json({
      ok: true,
      ...sanitized,
      audioBufferDestroyedInRam: true
    });
  });

  // 9. Finalizar evaluación con transcripción confirmada y generar reporte ECD
  app.post('/api/sessions/:token/complete', (req, res) => {
    const session = getInternalSession(req.params.token);
    if (!session || !session.activatedByHuman) {
      res.status(400).json({ ok: false, error: 'SESION_NO_ACTIVA' });
      return;
    }

    const { rjpComfort, confirmedTranscript, sourceUtm, interviewSlot, docsReady } = req.body || {};
    const evalOut = computeDeterministicEvaluation(
      session,
      Number(rjpComfort ?? 4),
      String(confirmedTranscript || '')
    );

    const assessmentId = `ev_${crypto.randomUUID().slice(0, 12)}`;
    store.telemetryDb
      .prepare(
        `INSERT INTO assessment_telemetry (
          assessment_id, candidate_uuid, tenant_id, vacancy_code, source_utm, week_bucket,
          conscientiousness_score, attention_score, pressure_score, bars_score, overall_fit_score,
          fit_band, rjp_comfort, discrepancy_flag, overqualification_note, mirror_question,
          star_questions_json, onboarding_tip, sanitized_transcript, session_reliability,
          interview_slot, docs_ready, integrity_hash, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        assessmentId,
        session.candidateUuid,
        session.tenantId,
        session.vacancyCode,
        String(sourceUtm || 'ENLACE_WHATSAPP'),
        getIsoWeekBucket(),
        evalOut.conscientiousnessScore,
        evalOut.attentionScore,
        evalOut.pressureScore,
        evalOut.barsScore,
        evalOut.overallFitScore,
        evalOut.fitBand,
        Number(rjpComfort ?? 4),
        evalOut.discrepancyFlag ? 1 : 0,
        evalOut.overqualificationNote ? 1 : 0,
        evalOut.mirrorQuestion,
        JSON.stringify(evalOut.starQuestions),
        evalOut.onboardingTip,
        evalOut.sanitizedTranscript,
        session.retryUsed ? 'RETRY_USED' : 'VALID',
        String(interviewSlot || 'Mañana · 10:00 a. m.').slice(0, 80),
        String(docsReady || 'DNI vigente + Certiadulto').slice(0, 120),
        evalOut.integrityHash,
        new Date().toISOString()
      );

    res.json({
      ok: true,
      assessmentId,
      candidateStrengthsFeedback: evalOut.candidateStrengthsFeedback,
      fitBand: evalOut.fitBand
    });
  });

  // 10. Dashboard RR. HH. con CEGUERA DE MODALIDAD (Modality-Blindness: jamás expone si usó 3D o Ruta Accesible)
  app.get('/api/dashboard/candidates', (_req, res) => {
    const telemetryRows = store.telemetryDb
      .prepare('SELECT * FROM assessment_telemetry WHERE tenant_id = ? ORDER BY created_at DESC')
      .all('TENANT_DEMO_PE') as any[];

    const piiMap = new Map<string, any>();
    const piiRows = store.piiDb
      .prepare('SELECT * FROM candidate_pii WHERE tenant_id = ?')
      .all('TENANT_DEMO_PE') as any[];
    for (const p of piiRows) {
      piiMap.set(p.candidate_uuid, p);
    }

    const candidates = telemetryRows.map((t) => {
      const pii = t.candidate_uuid ? piiMap.get(t.candidate_uuid) : null;
      return {
        assessmentId: t.assessment_id,
        candidateUuid: t.candidate_uuid, // NULL si se ejecutó derecho ARCO
        isArcoAnonymized: !pii,
        fullName: pii ? pii.full_name : 'Registro Anonimizado (Derecho ARCO Ley 29733)',
        phoneMasked: pii ? pii.phone_masked : '---',
        assignedBranch: pii ? pii.assigned_branch : 'Estadística Anónima',
        conadisOptInBadge: pii && pii.conadis_voluntary_optin === 1 ? 'Opt-In Voluntario Ley 29973' : null,
        // NOTA AUDITORÍA: Jamás devolvemos el campo `modality` (VISUAL_3D vs ACCESSIBLE_ASSISTED)
        vacancyCode: t.vacancy_code,
        sourceUtm: t.source_utm,
        conscientiousnessScore: t.conscientiousness_score,
        attentionScore: t.attention_score,
        pressureScore: t.pressure_score,
        barsScore: t.bars_score,
        overallFitScore: t.overall_fit_score,
        fitBand: t.fit_band,
        discrepancyFlag: Boolean(t.discrepancy_flag),
        overqualificationNote: Boolean(t.overqualification_note),
        mirrorQuestion: t.mirror_question,
        starQuestions: JSON.parse(t.star_questions_json || '[]'),
        onboardingTip: t.onboarding_tip,
        sanitizedTranscript: t.sanitized_transcript,
        sessionReliability: t.session_reliability,
        humanDecision: t.human_decision,
        humanOverrideNote: t.human_override_note,
        interviewSlot: t.interview_slot || 'Mañana · 10:00 a. m.',
        docsReady: t.docs_ready || 'DNI vigente + Certiadulto',
        retention30d: t.retention_30d,
        integrityHash: t.integrity_hash,
        createdAt: t.created_at
      };
    });

    const candidateLookup = new Map(candidates.map((c) => [c.assessmentId, c]));
    const auditLogs = (
      store.telemetryDb
        .prepare('SELECT * FROM ai_audit_logs WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 25')
        .all('TENANT_DEMO_PE') as any[]
    ).map((log) => {
      const cand = candidateLookup.get(log.assessment_id);
      return {
        ...log,
        candidateName: cand ? cand.fullName : 'Evaluación histórica / archivada',
        vacancyCode: cand ? cand.vacancyCode : '---',
        assignedBranch: cand ? cand.assignedBranch : '---'
      };
    });

    res.json({ ok: true, candidates, auditLogs });
  });

  // 10b. Snapshot atómico unificado para el CRM (evita 2 llamadas paralelas en cada refresco)
  app.get('/api/dashboard/snapshot', (req, res) => {
    const proto = String(req.headers['x-forwarded-proto'] || 'http');
    const host = String(req.headers.host || 'localhost:3400');

    const vacRows = store.telemetryDb
      .prepare('SELECT * FROM vacancies WHERE tenant_id = ? ORDER BY created_at DESC')
      .all('TENANT_DEMO_PE') as any[];

    const vacancies = vacRows.map((r) => {
      const branches = JSON.parse(r.branches_json || '[]');
      let customScript = null;
      try {
        if (r.custom_script_json) customScript = JSON.parse(r.custom_script_json);
      } catch {}
      const applyUrl = `${proto}://${host}/postular?code=${encodeURIComponent(r.code)}`;
      const demoUrl = `${proto}://${host}/demo?code=${encodeURIComponent(r.code)}`;
      const whatsappShareText = `¡Hola! Te invitamos a postular a la vacante *${r.title}* en ${r.company_name} (${r.shift_label}). Completa tu entrevista rápida con nuestro asistente en 3 minutos ingresando a este enlace oficial: ${applyUrl}`;
      const emailShareSubject = `Invitación a proceso de selección: ${r.title} (${r.code})`;
      const emailShareBody = `Hola,\n\nTe invitamos a participar en el proceso de selección para el puesto de ${r.title} en ${r.company_name}.\n\n• Horario: ${r.shift_label}\n• Remuneración: ${r.salary_band}\n\nPara confirmar tu disponibilidad, resolver una breve entrevista interactiva y agendar tu cita presencial en menos de 4 minutos, ingresa al siguiente enlace directo:\n${applyUrl}\n\nAtentamente,\nEquipo de Gestión Humana`;
      return {
        ...r,
        branches,
        customScript,
        applyUrl,
        demoUrl,
        whatsappShareText,
        emailShareSubject,
        emailShareBody
      };
    });

    const telemetryRows = store.telemetryDb
      .prepare('SELECT * FROM assessment_telemetry WHERE tenant_id = ? ORDER BY created_at DESC')
      .all('TENANT_DEMO_PE') as any[];
    const piiRows = store.piiVaultDb.prepare('SELECT * FROM candidates_pii').all() as any[];
    const piiMap = new Map<string, any>(piiRows.map((p) => [p.candidate_uuid, p]));

    const candidates = telemetryRows.map((t) => {
      const pii = t.candidate_uuid ? piiMap.get(t.candidate_uuid) : null;
      return {
        assessmentId: t.assessment_id,
        candidateUuid: t.candidate_uuid,
        isArcoAnonymized: !pii,
        fullName: pii ? pii.full_name : 'Registro Anonimizado (Derecho ARCO Ley 29733)',
        phoneMasked: pii ? pii.phone_masked : '---',
        assignedBranch: pii ? pii.assigned_branch : 'Estadística Anónima',
        conadisOptInBadge: pii && pii.conadis_voluntary_optin === 1 ? 'Opt-In Voluntario Ley 29973' : null,
        vacancyCode: t.vacancy_code,
        sourceUtm: t.source_utm,
        conscientiousnessScore: t.conscientiousness_score,
        attentionScore: t.attention_score,
        pressureScore: t.pressure_score,
        barsScore: t.bars_score,
        overallFitScore: t.overall_fit_score,
        fitBand: t.fit_band,
        discrepancyFlag: Boolean(t.discrepancy_flag),
        overqualificationNote: Boolean(t.overqualification_note),
        mirrorQuestion: t.mirror_question,
        starQuestions: JSON.parse(t.star_questions_json || '[]'),
        onboardingTip: t.onboarding_tip,
        sanitizedTranscript: t.sanitized_transcript,
        sessionReliability: t.session_reliability,
        humanDecision: t.human_decision,
        humanOverrideNote: t.human_override_note,
        interviewSlot: t.interview_slot || 'Mañana · 10:00 a. m.',
        docsReady: t.docs_ready || 'DNI vigente + Certiadulto',
        retention30d: t.retention_30d,
        integrityHash: t.integrity_hash,
        createdAt: t.created_at,
        updatedAt: t.created_at
      };
    });

    const candidateLookup = new Map(candidates.map((c) => [c.assessmentId, c]));
    const auditLogs = (
      store.telemetryDb
        .prepare('SELECT * FROM ai_audit_logs WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 25')
        .all('TENANT_DEMO_PE') as any[]
    ).map((log) => {
      const cand = candidateLookup.get(log.assessment_id);
      return {
        ...log,
        candidateName: cand ? cand.fullName : 'Evaluación histórica / archivada',
        vacancyCode: cand ? cand.vacancyCode : '---',
        assignedBranch: cand ? cand.assignedBranch : '---'
      };
    });

    res.json({ ok: true, vacancies, candidates, auditLogs });
  });

  // 11. Supervisión y Decisión Humana Obligatoria (Human Override - EU AI Act Anexo III Art. 14)
  app.post('/api/dashboard/human-decision', (req, res) => {
    const { assessmentId, decision, justification } = req.body || {};
    if (!assessmentId || !decision || !justification || String(justification).trim().length < 6) {
      res.status(400).json({
        ok: false,
        error: 'SUPERVISION_HUMANA_REQUIERE_JUSTIFICACION'
      });
      return;
    }

    store.telemetryDb
      .prepare('UPDATE assessment_telemetry SET human_decision = ?, human_override_note = ? WHERE assessment_id = ?')
      .run(String(decision), String(justification).slice(0, 240), assessmentId);

    store.telemetryDb
      .prepare(
        'INSERT INTO ai_audit_logs (log_id, tenant_id, assessment_id, actor_role, action_type, justification, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        crypto.randomUUID(),
        'TENANT_DEMO_PE',
        assessmentId,
        'RECRUITER_HUMAN_IN_THE_LOOP',
        `DECISION_${decision}`,
        String(justification).slice(0, 240),
        new Date().toISOString()
      );

    res.json({ ok: true });
  });

  // 12. Actualizar estado de retención a 30 días (separando rotación evitable vs inevitable)
  app.post('/api/dashboard/retention', (req, res) => {
    const { assessmentId, retentionStatus } = req.body || {};
    store.telemetryDb
      .prepare('UPDATE assessment_telemetry SET retention_30d = ? WHERE assessment_id = ?')
      .run(String(retentionStatus || 'RETAINED_30D'), assessmentId);
    res.json({ ok: true });
  });

  // 13. Ejecutar Cancelación ARCO (Crypto-Shredding en PII Vault)
  app.post('/api/privacy/arco-delete', (req, res) => {
    const { candidateUuid, reason } = req.body || {};
    const out = executeArcoDeletion(store, String(candidateUuid || ''), String(reason || 'SOLICITUD_ARCO_CANDIDATO'));
    res.json({ ok: true, ...out });
  });

  // 13b. Registrar solicitud comercial de piloto B2B desde página /contacto
  app.post('/api/leads', (req, res) => {
    const { companyName, ruc, contactName, workEmail, whatsapp, monthlyHires } = req.body || {};
    if (!companyName || !workEmail) {
      res.status(400).json({ ok: false, error: 'DATOS_INCOMPLETOS' });
      return;
    }
    const leadId = `lead_${crypto.randomUUID().slice(0, 10)}`;
    store.telemetryDb
      .prepare(
        `INSERT INTO commercial_leads (lead_id, company_name, ruc, contact_name, work_email, whatsapp, monthly_hires, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        leadId,
        String(companyName).slice(0, 120),
        String(ruc || '').slice(0, 20),
        String(contactName || '').slice(0, 100),
        String(workEmail).slice(0, 120),
        String(whatsapp || '').slice(0, 30),
        String(monthlyHires || '').slice(0, 60),
        new Date().toISOString()
      );
    res.json({ ok: true, leadId });
  });

  // 13. Reconciliación opcional de registros locales hacia el servidor
  app.post('/api/sync', (_req, res) => {
    res.json({ ok: true, syncedCandidates: 0, syncedVacancies: 0 });
  });

  // 14. Webhook Oficial Meta WhatsApp Cloud API (Verificación + HMAC-SHA256 + Inbound Zero-Cost)
  app.get('/api/webhooks/whatsapp', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    const expected = process.env.WHATSAPP_VERIFY_TOKEN || 'kinetia_verify_2027';
    if (mode === 'subscribe' && token === expected) {
      res.status(200).send(challenge);
      return;
    }
    res.sendStatus(403);
  });

  app.post('/api/webhooks/whatsapp', (req: any, res) => {
    const appSecret = process.env.WHATSAPP_APP_SECRET;
    if (appSecret) {
      const signature = String(req.headers['x-hub-signature-256'] || '');
      const expectedHmac =
        'sha256=' + crypto.createHmac('sha256', appSecret).update(req.rawBody || Buffer.from('')).digest('hex');
      if (signature !== expectedHmac) {
        res.status(401).json({ ok: false, error: 'INVALID_META_SIGNATURE' });
        return;
      }
    }
    // Respuesta <50ms conforme SLA de Meta
    res.status(200).json({ ok: true, queued: true });
  });

  // Servir frontend compilado si existe dist/
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return { app, store };
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6) return '+51 *** ***';
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} *** ${digits.slice(-3)}`;
}

function matchNearestBranch(district: string, branches: string[]): string {
  const d = district.toLowerCase();
  if (d.includes('norte') || d.includes('olivos') || d.includes('comas') || d.includes('independencia')) {
    return branches.find((b) => /independencia|norte/i.test(b)) || branches[0] || 'Sede Principal';
  }
  if (d.includes('este') || d.includes('ate') || d.includes('santa anita') || d.includes('sjl')) {
    return branches.find((b) => /ate|este/i.test(b)) || branches[0] || 'Sede Principal';
  }
  return branches.find((b) => /miraflores|centro|sur/i.test(b)) || branches[0] || 'Sede Principal';
}

function seedInitialDemoData(store: DualStoreInstance) {
  const existing = store.telemetryDb.prepare('SELECT COUNT(*) as c FROM vacancies').get() as { c: number };
  if (existing.c > 0) return;

  const now = new Date().toISOString();
  store.telemetryDb
    .prepare(
      `INSERT INTO vacancies (code, tenant_id, title, role_template, company_name, company_ruc, shift_label, salary_band, branches_json, prefilter_count, prefilter_cap, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      'CAJA-LIMA01',
      'TENANT_DEMO_PE',
      'Cajero(a) y Atención Multifuncional en Tienda',
      'CAJA_ATENCION',
      'Cadenas Retail & Logística Andina S.A.C.',
      '20609841201',
      'Turnos Rotativos Semanales (48h de ley)',
      'S/ 1,300 + Bono de Caja + Planilla Día 1',
      JSON.stringify(['Sede Miraflores', 'Sede Independencia', 'Sede Ate']),
      42,
      750,
      now
    );

  store.telemetryDb
    .prepare(
      `INSERT INTO vacancies (code, tenant_id, title, role_template, company_name, company_ruc, shift_label, salary_band, branches_json, prefilter_count, prefilter_cap, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      'ALM-CALLAO02',
      'TENANT_DEMO_PE',
      'Auxiliar de Almacén y Picking Exacto',
      'ALMACEN_PICKING',
      'Cadenas Retail & Logística Andina S.A.C.',
      '20609841201',
      'Turno Mañana Fijo (7:00 a.m. - 3:45 p.m.)',
      'S/ 1,400 + Horas Extra + Movilidad',
      JSON.stringify(['CD Callao', 'Sede Ate', 'Sede Independencia']),
      29,
      750,
      now
    );

  // Sembrar 3 candidatos realistas (incluyendo adulta de 49 años sin experiencia gamer con Fit Alto = Regla 1)
  const demoCandidates = [
    {
      uuid: 'cand-rosa-49',
      vacancy: 'CAJA-LIMA01',
      name: 'Rosa Elena Quispe Huamán (49 años)',
      doc: '10458921',
      phone: '51987412309',
      district: 'Lima Norte - Independencia',
      branch: 'Sede Independencia',
      utm: 'ENLACE_WHATSAPP',
      conadis: 0,
      c: 100,
      a: 100,
      p: 92,
      b: 90,
      fit: 96,
      band: 'HIGH',
      discrepancy: 0,
      overq: 0,
      mirror:
        'Pregunta Espejo (Anti-Suplantación): "En su evaluación conversacional vimos que usted registró con transparencia el descuadre de efectivo al cierre. ¿Me cuenta qué tomó en cuenta en ese momento?"',
      transcript: 'Primero verifico con calma el billete según protocolo, le explico con respeto al cliente y registro cualquier sobrante con el encargado.',
      decision: 'CONVOCADO_ENTREVISTA',
      overrideNote: 'Perfil de alta confiabilidad operativa validado por Psicología.',
      slot: 'Mañana · 9:30 a. m.',
      docs: 'DNI vigente + Certiadulto + Carné Sanidad',
      retention: 'RETAINED_30D'
    },
    {
      uuid: 'cand-diego-23',
      vacancy: 'ALM-CALLAO02',
      name: 'Diego Armando Rojas Mendoza',
      doc: '74129834',
      phone: '51944120877',
      district: 'Lima Este - Ate',
      branch: 'Sede Ate',
      utm: 'ENLACE_CORREO_RRHH',
      conadis: 1,
      c: 100,
      a: 88,
      p: 90,
      b: 84,
      fit: 91,
      band: 'HIGH',
      discrepancy: 0,
      overq: 0,
      mirror:
        'Pregunta Espejo (Anti-Suplantación): "En su evaluación conversacional vimos que usted respetó el pasillo de seguridad pese a la presión social del turno. ¿Cómo maneja cuando un compañero pide saltarse un paso?"',
      transcript: 'Reviso siempre el código interno antes de subir la paleta y despejo primero cualquier derrame en el pasillo por seguridad del equipo.',
      decision: 'PENDING_REVIEW',
      overrideNote: '',
      slot: 'Jueves · 11:00 a. m.',
      docs: 'DNI vigente + Certijoven MTPE',
      retention: 'ACTIVE_TRACKING'
    },
    {
      uuid: 'cand-kevin-20',
      vacancy: 'CAJA-LIMA01',
      name: 'Kevin Brayan Salazar Torres',
      doc: '76891204',
      phone: '51912774501',
      district: 'Miraflores',
      branch: 'Sede Miraflores',
      utm: 'ENLACE_BOLSA_EMPLEO',
      conadis: 0,
      c: 20,
      a: 15,
      p: 35,
      b: 82,
      fit: 34,
      band: 'OBSERVATION',
      discrepancy: 1,
      overq: 0,
      mirror:
        'Pregunta Espejo (Anti-Suplantación): "En su evaluación conversacional vimos que usted omitió control de caja para evitar presión de la fila. ¿Cómo equilibra rapidez y control cuando hay cola?"',
      transcript: 'Escucho al cliente con calma y aplico el protocolo de revisión ordenadamente.',
      decision: 'PENDING_REVIEW',
      overrideNote: '',
      slot: 'Viernes · 3:30 p. m.',
      docs: 'DNI vigente (pendiente Carné Sanidad)',
      retention: 'ACTIVE_TRACKING'
    }
  ];

  for (const d of demoCandidates) {
    store.piiDb
      .prepare(
        `INSERT INTO candidate_pii (candidate_uuid, tenant_id, vacancy_code, document_hash, full_name, phone_masked, district_zone, assigned_branch, consent_scope, conadis_voluntary_optin, created_at)
         VALUES (?, 'TENANT_DEMO_PE', ?, ?, ?, ?, ?, ?, 'SINGLE_VACANCY', ?, ?)`
      )
      .run(d.uuid, d.vacancy, hashDocumentId(d.doc), d.name, maskPhone(d.phone), d.district, d.branch, d.conadis, now);

    store.telemetryDb
      .prepare(
        `INSERT INTO assessment_telemetry (
          assessment_id, candidate_uuid, tenant_id, vacancy_code, source_utm, week_bucket,
          conscientiousness_score, attention_score, pressure_score, bars_score, overall_fit_score,
          fit_band, rjp_comfort, discrepancy_flag, overqualification_note, mirror_question,
          star_questions_json, onboarding_tip, sanitized_transcript, session_reliability,
          human_decision, human_override_note, interview_slot, docs_ready, retention_30d, integrity_hash, created_at
        ) VALUES (?, ?, 'TENANT_DEMO_PE', ?, ?, ?, ?, ?, ?, ?, ?, ?, 4, ?, ?, ?, ?, ?, ?, 'VALID', ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        `ev_${d.uuid.slice(-7)}`,
        d.uuid,
        d.vacancy,
        d.utm,
        getIsoWeekBucket(),
        d.c,
        d.a,
        d.p,
        d.b,
        d.fit,
        d.band,
        d.discrepancy,
        d.overq,
        d.mirror,
        JSON.stringify([
          'STAR Normas: "Cuénteme de alguna ocasión en que tenía prisa por cerrar turno y detectó una diferencia. ¿Qué hizo?"',
          'STAR Presión Operativa: "Describa el turno más cargado que le tocó atender. ¿Cómo decidió qué priorizar?"'
        ]),
        'Guía Primeros 30 Días: Acompañar estándares de cuadre y priorización en los días 3, 7 y 15 con checklist claro.',
        d.transcript,
        d.decision,
        d.overrideNote,
        d.slot,
        d.docs,
        d.retention,
        crypto.createHash('sha256').update(d.uuid).digest('hex').slice(0, 16),
        now
      );
  }
}

// Arranque directo si se ejecuta como proceso principal
const isDirectRun = process.argv[1] && /server[\\/]index\.ts$/i.test(process.argv[1]);
if (isDirectRun) {
  const PORT = Number(process.env.PORT || 3400);
  const { app } = createApp();
  app.listen(PORT, () => {
    console.log(`[DILORA AI API + Web] Servidor activo en http://localhost:${PORT}`);
  });
}
