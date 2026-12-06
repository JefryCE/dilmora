import { describe, it, expect } from 'vitest';
import { createDualStore } from '../server/db/dualStore.js';
import { createApp } from '../server/index.js';
import { apiFetch } from '../src/shared/apiClient.js';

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
      expect(vacRes.vacancies[0].applyUrl).toContain('/demo?code=');
      expect(vacRes.vacancies[0].whatsappShareText).toContain('http');
      expect(vacRes.vacancies[0].emailShareBody).toContain('http');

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
  });
});
