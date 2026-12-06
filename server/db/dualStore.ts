import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export interface DualStoreInstance {
  piiDb: DatabaseSync;
  telemetryDb: DatabaseSync;
  close: () => void;
}

export function createDualStore(dataDir?: string): DualStoreInstance {
  const isMemory = !dataDir || dataDir === ':memory:';
  let piiPath = ':memory:';
  let telPath = ':memory:';

  if (!isMemory) {
    fs.mkdirSync(dataDir, { recursive: true });
    piiPath = path.join(dataDir, 'pii_vault.sqlite');
    telPath = path.join(dataDir, 'telemetry_store.sqlite');
  }

  const piiDb = new DatabaseSync(piiPath);
  const telemetryDb = new DatabaseSync(telPath);

  // Base 1: Bóveda de Datos Personales (PII) - Ley N.° 29733
  piiDb.exec(`
    CREATE TABLE IF NOT EXISTS candidate_pii (
      candidate_uuid TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      vacancy_code TEXT NOT NULL,
      document_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      phone_masked TEXT NOT NULL,
      district_zone TEXT NOT NULL,
      assigned_branch TEXT NOT NULL,
      consent_scope TEXT CHECK(consent_scope IN ('SINGLE_VACANCY', 'TALENT_POOL_12M')) NOT NULL,
      conadis_voluntary_optin INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS arco_tombstones (
      document_hash TEXT PRIMARY KEY,
      deleted_at TEXT NOT NULL,
      request_reason TEXT NOT NULL
    );
  `);

  // Base 2: Almacén Anónimo de Telemetría Conductual y Auditoría EU AI Act
  telemetryDb.exec(`
    CREATE TABLE IF NOT EXISTS vacancies (
      code TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      title TEXT NOT NULL,
      role_template TEXT CHECK(role_template IN ('CAJA_ATENCION', 'ALMACEN_PICKING')) NOT NULL,
      company_name TEXT NOT NULL,
      company_ruc TEXT NOT NULL,
      shift_label TEXT NOT NULL,
      salary_band TEXT NOT NULL,
      branches_json TEXT NOT NULL,
      custom_script_json TEXT DEFAULT '',
      prefilter_count INTEGER DEFAULT 0,
      prefilter_cap INTEGER DEFAULT 750,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS assessment_telemetry (
      assessment_id TEXT PRIMARY KEY,
      candidate_uuid TEXT,
      tenant_id TEXT NOT NULL,
      vacancy_code TEXT NOT NULL,
      source_utm TEXT NOT NULL,
      week_bucket TEXT NOT NULL,
      conscientiousness_score INTEGER NOT NULL,
      attention_score INTEGER NOT NULL,
      pressure_score INTEGER NOT NULL,
      bars_score INTEGER NOT NULL,
      overall_fit_score INTEGER NOT NULL,
      fit_band TEXT CHECK(fit_band IN ('HIGH', 'MEDIUM', 'OBSERVATION')) NOT NULL,
      rjp_comfort INTEGER NOT NULL,
      discrepancy_flag INTEGER DEFAULT 0,
      overqualification_note INTEGER DEFAULT 0,
      mirror_question TEXT NOT NULL,
      star_questions_json TEXT NOT NULL,
      onboarding_tip TEXT NOT NULL,
      sanitized_transcript TEXT NOT NULL,
      session_reliability TEXT CHECK(session_reliability IN ('VALID', 'RETRY_USED')) NOT NULL,
      human_decision TEXT DEFAULT 'PENDING_REVIEW',
      human_override_note TEXT DEFAULT '',
      interview_slot TEXT DEFAULT '',
      docs_ready TEXT DEFAULT '',
      retention_30d TEXT DEFAULT 'ACTIVE_TRACKING',
      integrity_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_audit_logs (
      log_id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      assessment_id TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action_type TEXT NOT NULL,
      justification TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS commercial_leads (
      lead_id TEXT PRIMARY KEY,
      company_name TEXT NOT NULL,
      ruc TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      work_email TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      monthly_hires TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  try {
    telemetryDb.exec("ALTER TABLE vacancies ADD COLUMN custom_script_json TEXT DEFAULT ''");
  } catch {}
  try {
    telemetryDb.exec("ALTER TABLE assessment_telemetry ADD COLUMN interview_slot TEXT DEFAULT ''");
  } catch {}
  try {
    telemetryDb.exec("ALTER TABLE assessment_telemetry ADD COLUMN docs_ready TEXT DEFAULT ''");
  } catch {}

  return {
    piiDb,
    telemetryDb,
    close: () => {
      piiDb.close();
      telemetryDb.close();
    }
  };
}

export function hashDocumentId(doc: string): string {
  return crypto.createHash('sha256').update(`kinetia_salt_v2:${doc.trim()}`).digest('hex');
}

export function getIsoWeekBucket(date = new Date()): string {
  const year = date.getUTCFullYear();
  const start = new Date(Date.UTC(year, 0, 1));
  const diffDays = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const week = Math.ceil((diffDays + start.getUTCDay() + 1) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/**
 * Ejecuta Cancelación ARCO mediante Crypto-Shredding / Supresión Física en PII Vault
 * y rompe el vínculo con el Almacén Estadístico Anónimo (Ley N.° 29733 + RGPD).
 */
export function executeArcoDeletion(
  store: DualStoreInstance,
  candidateUuid: string,
  reason = 'SOLICITUD_CANCELACION_ARCO_TITULAR'
): { deletedPii: boolean; anonymizedTelemetry: boolean } {
  const row = store.piiDb
    .prepare('SELECT document_hash, tenant_id FROM candidate_pii WHERE candidate_uuid = ?')
    .get(candidateUuid) as { document_hash: string; tenant_id: string } | undefined;

  if (!row) {
    return { deletedPii: false, anonymizedTelemetry: false };
  }

  const now = new Date().toISOString();
  store.piiDb
    .prepare('INSERT OR REPLACE INTO arco_tombstones (document_hash, deleted_at, request_reason) VALUES (?, ?, ?)')
    .run(row.document_hash, now, reason);

  const delRes = store.piiDb.prepare('DELETE FROM candidate_pii WHERE candidate_uuid = ?').run(candidateUuid);

  const anonRes = store.telemetryDb
    .prepare(
      `UPDATE assessment_telemetry
       SET candidate_uuid = NULL,
           sanitized_transcript = '[SUPRIMIDO POR DERECHO ARCO - SOLO TELEMETRÍA ESTADÍSTICA ANÓNIMA]'
       WHERE candidate_uuid = ?`
    )
    .run(candidateUuid);

  store.telemetryDb
    .prepare(
      'INSERT INTO ai_audit_logs (log_id, tenant_id, assessment_id, actor_role, action_type, justification, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(crypto.randomUUID(), row.tenant_id, 'ARCO_PURGE', 'DPO_SYSTEM', 'ARCO_CRYPTO_SHREDDING', reason, now);

  return {
    deletedPii: Number(delRes.changes) > 0,
    anonymizedTelemetry: Number(anonRes.changes) > 0
  };
}
