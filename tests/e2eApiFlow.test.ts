import { describe, it, expect } from 'vitest';
import { createDualStore } from '../server/db/dualStore.js';
import { createApp } from '../server/index.js';
import {
  apiFetch,
  getDefaultScriptForTemplate,
  mergeSnapshotsMonotonic
} from '../src/shared/apiClient.js';
// @ts-ignore — Vercel Serverless Handler ESM
import vercelCloudHandler from '../api/index.js';
import http from 'node:http';

describe('DILORA AI — Flujo End-to-End API + Enlace Directo + Dashboard + Human Override + ARCO', () => {
  it('Completa el ciclo completo de un postulante y audita Ceguera de Modalidad y Supresión ARCO', async () => {
    const store = createDualStore(':memory:');
    const { app } = createApp(store);
    const server = app.listen(0);
    const address = server.address() as { port: number };
    const base = `http://127.0.0.1:${address.port}`;

    try {
      // 1. Obtener vacantes y enlaces compartibles por WhatsApp y Correo
      const vacRes = await fetch(`${base}/api/vacancies`).then((r) => r.json());
      expect(vacRes.ok).toBe(true);
      expect(vacRes.vacancies.length).toBeGreaterThanOrEqual(2);
      expect(vacRes.vacancies[0].applyUrl).toContain('/postular?code=');
      expect(vacRes.vacancies[0].demoUrl).toContain('/demo?code=');
      expect(vacRes.vacancies[0].whatsappShareText).toContain('/postular?code=');
      expect(vacRes.vacancies[0].emailShareBody).toContain('/postular?code=');

      // 2. Iniciar postulación en Modo Accesible Asistido
      const startRes = await fetch(`${base}/api/candidate/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vacancyCode: 'CAJA-LIMA01',
          fullName: 'Lucía Paredes',
          documentId: '71234568',
          phone: '+51988112233',
          districtZone: 'Lima Norte - Independencia',
          consentScope: 'SINGLE_VACANCY',
          modality: 'ACCESSIBLE_ASSISTED',
          conadisVoluntaryOptin: false,
          sourceUtm: 'TEST_E2E'
        })
      }).then((r) => r.json());

      expect(startRes.ok).toBe(true);
      expect(startRes.assignedBranch).toContain('Independencia');
      const token = startRes.sessionToken;

      // 3. Activar sesión humana (POST) y responder 3 testlets con IDs opacos
      const actRes = await fetch(`${base}/api/sessions/${token}/activate`, {
        method: 'POST',
        headers: { 'User-Agent': 'Mozilla/5.0 Chrome/131.0' }
      }).then((r) => r.json());
      expect(actRes.ok).toBe(true);

      for (const t of actRes.testlets) {
        const ch = await fetch(`${base}/api/sessions/${token}/choice`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ testletIndex: t.index, opaqueId: t.options[0].opaqueId })
        }).then((r) => r.json());
        expect(ch.ok).toBe(true);
      }

      // 4. Completar evaluación
      const compRes = await fetch(`${base}/api/sessions/${token}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rjpComfort: 5,
          confirmedTranscript: 'Atiendo con respeto, verifico el protocolo y aviso al encargado. Estoy embarazada.',
          sourceUtm: 'TEST_E2E'
        })
      }).then((r) => r.json());
      expect(compRes.ok).toBe(true);

      // 5. Verificar en Dashboard: Ceguera de Modalidad + Dato Sensible Enmascarado
      const dashRes = await fetch(`${base}/api/dashboard/candidates`).then((r) => r.json());
      const lucia = dashRes.candidates.find((c: any) => c.fullName === 'Lucía Paredes');
      expect(lucia).toBeDefined();
      expect('modality' in lucia).toBe(false); // Ceguera de Modalidad estricta
      expect(lucia.conadisOptInBadge).toBeNull();
      expect(lucia.sanitizedTranscript).not.toMatch(/embarazada/i);

      // 6. Registrar Supervisión Humana (Human Override EU AI Act Art. 14)
      const decRes = await fetch(`${base}/api/dashboard/human-decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentId: lucia.assessmentId,
          decision: 'CONVOCADO_ENTREVISTA',
          justification: 'Revisión humana conforme en entrevista preliminar'
        })
      }).then((r) => r.json());
      expect(decRes.ok).toBe(true);

      // 7. Ejecutar Supresión ARCO (Crypto-Shredding)
      const arcoRes = await fetch(`${base}/api/privacy/arco-delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateUuid: lucia.candidateUuid, reason: 'TEST_ARCO' })
      }).then((r) => r.json());
      expect(arcoRes.deletedPii).toBe(true);

      const dashAfter = await fetch(`${base}/api/dashboard/candidates`).then((r) => r.json());
      const purged = dashAfter.candidates.find((c: any) => c.assessmentId === lucia.assessmentId);
      expect(purged.isArcoAnonymized).toBe(true);
      expect(purged.fullName).toContain('Anonimizado');

      // 8. Verificar página multipágina /contacto -> endpoint real /api/leads
      const leadRes = await fetch(`${base}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: 'Supermercados Peruanos Demo S.A.',
          ruc: '20100070970',
          contactName: 'Andrea Gómez',
          workEmail: 'agomez@empresa.pe',
          whatsapp: '+51999111222',
          monthlyHires: '51 a 150 contrataciones/mes'
        })
      }).then((r) => r.json());
      expect(leadRes.ok).toBe(true);
      expect(leadRes.leadId).toContain('lead_');

      // 9. Verificar edición de Horario, Turno y Guion Conversacional IA en Express API
      const editExpress = await fetch(`${base}/api/vacancies/CAJA-LIMA01`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Cajero(a) Turno Tarde',
          roleTemplate: 'CAJA_ATENCION',
          shiftLabel: 'Turno Tarde Fijo (2:00 p.m. - 10:30 p.m.)',
          salaryBand: 'S/ 1,400 + Bono Caja',
          customScript: {
            case1Prompt: 'Caso Express Editado 1: Cliente solicita cambio de billete en hora punta.',
            case2Prompt: 'Caso Express Editado 2: Arqueo parcial con diferencia.',
            case3Prompt: 'Caso Express Editado 3: Atención prioritaria en mostrador.',
            openQuestion: 'Pregunta abierta Express editada.',
            interviewSlots: ['Miércoles · 9:00 a. m.']
          }
        })
      }).then((r) => r.json());
      expect(editExpress.ok).toBe(true);

      const vacAfterExpress = await fetch(`${base}/api/vacancies`).then((r) => r.json());
      const updatedExpressVac = vacAfterExpress.vacancies.find((v: any) => v.code === 'CAJA-LIMA01');
      expect(updatedExpressVac.shift_label).toBe('Turno Tarde Fijo (2:00 p.m. - 10:30 p.m.)');
      expect(updatedExpressVac.customScript.openQuestion).toBe('Pregunta abierta Express editada.');
    } finally {
      server.close();
      store.close();
    }
  });

  it('Opera al 100% en modo estático Vercel (sin backend Express) usando apiFetch', async () => {
    const vacs = await apiFetch('/api/vacancies').then((r) => r.json());
    expect(vacs.ok).toBe(true);
    expect(vacs.vacancies.length).toBeGreaterThanOrEqual(2);
    expect(vacs.vacancies[0].shift_label).toBeTruthy();
    expect(vacs.vacancies[0].applyUrl).toContain('/postular?code=');
    expect(getDefaultScriptForTemplate('ATENCION_QSR').case1Prompt).toContain('delivery');

    const start = await apiFetch('/api/candidate/start', {
      method: 'POST',
      body: JSON.stringify({
        vacancyCode: 'CAJA-LIMA01',
        fullName: 'Carmen Flores Vercel',
        documentId: '09845123',
        districtZone: 'Lima Norte - Independencia'
      })
    }).then((r) => r.json());
    expect(start.ok).toBe(true);
    expect(start.sessionToken).toContain('tok_');

    const act = await apiFetch(`/api/sessions/${start.sessionToken}/activate`, {
      method: 'POST'
    }).then((r) => r.json());
    expect(act.ok).toBe(true);
    expect(act.testlets.length).toBe(3);

    for (const t of act.testlets) {
      const ch = await apiFetch(`/api/sessions/${start.sessionToken}/choice`, {
        method: 'POST',
        body: JSON.stringify({ testletIndex: t.index, opaqueId: t.options[0].opaqueId })
      }).then((r) => r.json());
      expect(ch.ok).toBe(true);
    }

    const comp = await apiFetch(`/api/sessions/${start.sessionToken}/complete`, {
      method: 'POST',
      body: JSON.stringify({
        rjpComfort: 5,
        confirmedTranscript: 'Verifico con calma el protocolo y respeto al cliente.',
        interviewSlot: 'Mañana · 9:30 a. m.',
        docsReady: 'DNI vigente + Certiadulto'
      })
    }).then((r) => r.json());
    expect(comp.ok).toBe(true);

      const dash = await apiFetch('/api/dashboard/candidates').then((r) => r.json());
      expect(dash.candidates.some((c: any) => c.fullName === 'Carmen Flores Vercel')).toBe(true);

      // Verificar edición de Horario, Turno y Guion Conversacional IA en modo estático Vercel
      const editVac = await apiFetch('/api/vacancies/CAJA-LIMA01', {
        method: 'PUT',
        body: JSON.stringify({
          title: 'Cajero(a) Turno Mañana',
          roleTemplate: 'CAJA_ATENCION',
          shiftLabel: 'Turno Mañana Fijo (7:00 a.m. - 3:45 p.m.)',
          salaryBand: 'S/ 1,350 + Bono Caja',
          branches: [{ zone: 'Lima Norte - Independencia', name: 'Sede Norte', address: 'Av. Alfredo Mendiola 3698' }],
          customScript: {
            case1Prompt: 'Caso personalizado 1: Cliente reclama promoción vencida.',
            case2Prompt: 'Caso personalizado 2: Faltante en arqueo parcial.',
            case3Prompt: 'Caso personalizado 3: Fila rápida en horario escolar.',
            openQuestion: 'Pregunta abierta personalizada de prueba.',
            interviewSlots: ['Lunes · 8:30 a. m.', 'Martes · 10:00 a. m.']
          }
        })
      }).then((r) => r.json());
      expect(editVac.ok).toBe(true);
      expect(editVac.code).toBe('CAJA-LIMA01');

      const vacsAfter = await apiFetch('/api/vacancies').then((r) => r.json());
      const editedTarget = vacsAfter.vacancies.find((v: any) => v.code === 'CAJA-LIMA01');
      expect(editedTarget.shift_label).toBe('Turno Mañana Fijo (7:00 a.m. - 3:45 p.m.)');
      expect(editedTarget.customScript.openQuestion).toBe('Pregunta abierta personalizada de prueba.');

      const startEdited = await apiFetch('/api/candidate/start', {
        method: 'POST',
        body: JSON.stringify({
          vacancyCode: 'CAJA-LIMA01',
          fullName: 'Postulante Guion Editado',
          documentId: '44556677',
          districtZone: 'Lima Norte - Independencia'
        })
      }).then((r) => r.json());
      const actEdited = await apiFetch(`/api/sessions/${startEdited.sessionToken}/activate`, {
        method: 'POST'
      }).then((r) => r.json());
      expect(actEdited.testlets[0].scenarioPrompt).toContain('Caso personalizado 1');
  });

  it('Sincroniza postulaciones desde Celular hacia PC usando el Backend Cloud Serverless de Vercel (api/index.js)', async () => {
    const cloudServer = http.createServer((req, res) => vercelCloudHandler(req, res));
    await new Promise<void>((resolve) => cloudServer.listen(0, resolve));
    const addr = cloudServer.address() as { port: number };
    const cloudBase = `http://127.0.0.1:${addr.port}`;

    try {
      // 1. Postulante abre el enlace desde su CELULAR e inicia evaluación
      const startMob = await fetch(`${cloudBase}/api?__path=/api/candidate/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vacancyCode: 'CAJA-LIMA01',
          fullName: 'Postulante Real Desde Celular',
          documentId: '74889911',
          phone: '+51 987 111 222',
          districtZone: 'Callao / Ventanilla'
        })
      }).then((r) => r.json());
      expect(startMob.ok).toBe(true);
      expect(startMob.sessionToken).toContain('tok_v2.');

      const actMob = await fetch(
        `${cloudBase}/api?__path=/api/sessions/${encodeURIComponent(startMob.sessionToken)}/activate`,
        { method: 'POST' }
      ).then((r) => r.json());
      expect(actMob.ok).toBe(true);
      const chosenIds = actMob.testlets.map((t: any) => t.options[0].opaqueId);

      // Simular reinicio de instancia Serverless (cold-start) entre preguntas y envío final
      delete (globalThis as any).__DILORA_CLOUD_STATE__;

      const compMob = await fetch(
        `${cloudBase}/api?__path=/api/sessions/${encodeURIComponent(startMob.sessionToken)}/complete`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rjpComfort: 5,
            confirmedTranscript: 'Atiendo con calma, respeto el protocolo y aviso al encargado.',
            interviewSlot: 'Jueves · 11:00 a. m.',
            docsReady: 'DNI / CE vigente + Carné de Sanidad vigente',
            selectedOpaqueIds: chosenIds
          })
        }
      ).then((r) => r.json());
      expect(compMob.ok).toBe(true);

      // 2. Reclutador consulta desde su PC y ve de inmediato al postulante registrado desde el celular
      const pcDash = await fetch(`${cloudBase}/api?__path=/api/dashboard/candidates`).then((r) => r.json());
      expect(pcDash.ok).toBe(true);
      const savedFromPhone = pcDash.candidates.find(
        (c: any) => c.fullName === 'Postulante Real Desde Celular'
      );
      expect(savedFromPhone).toBeDefined();
      expect(savedFromPhone.overallFitScore).toBeGreaterThanOrEqual(90);
      expect(savedFromPhone.interviewSlot).toBe('Jueves · 11:00 a. m.');

      // 3. Simular alternancia entre Contenedor A (4+ candidatos) y Contenedor B recién iniciado (3 semillas)
      const snapContainerA = await fetch(`${cloudBase}/api?__path=/api/dashboard/snapshot`).then((r) => r.json());
      expect(snapContainerA.ok).toBe(true);
      expect(snapContainerA.candidates.some((c: any) => c.fullName === 'Postulante Real Desde Celular')).toBe(true);

      const staleContainerBSnapshot = {
        vacancies: snapContainerA.vacancies,
        candidates: snapContainerA.candidates.filter((c: any) => String(c.assessmentId).startsWith('ev_seed_')),
        auditLogs: []
      };

      // La fusión monotónica CRDT impide que el postulante desaparezca al tocar un contenedor rezagado
      const { merged, serverNeedsHeal } = mergeSnapshotsMonotonic(snapContainerA, staleContainerBSnapshot);
      expect(serverNeedsHeal).toBe(true);
      expect(merged.candidates.some((c: any) => c.fullName === 'Postulante Real Desde Celular')).toBe(true);
      expect(merged.candidates[0].fullName).toBe('Postulante Real Desde Celular');
    } finally {
      cloudServer.close();
    }
  });
});
