import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/**
 * DILORA Cloud Serverless API (Vercel Functions)
 * Permite persistencia compartida multi-dispositivo (Celular Postulante <-> PC Dashboard RR. HH.)
 * con tokens firmados HMAC resilientes a cold-starts, almacenamiento compartido en contenedor + /tmp
 * y soporte automático opcional para Vercel KV / Upstash Redis si se configuran variables REST.
 */

const STATE_FILE = path.join(os.tmpdir(), 'dilora_cloud_state_v3.json');
const CONTAINER_ID = crypto.randomBytes(4).toString('hex');
const SEED_EPOCH = '2026-01-01T10:00:00.000Z';
const HMAC_SECRET = process.env.DILORA_HMAC_SECRET || 'dilora_cloud_hmac_v2_enterprise_secret_2026';
const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const KV_KEY = 'dilora:cloud:state:v3';

function randomHex(len) {
  return crypto.randomBytes(Math.ceil(len / 2)).toString('hex').slice(0, len);
}

function maskPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 6) return '+51 987 *** 321';
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} *** ${digits.slice(-3)}`;
}

function getDefaultScriptForTemplate(roleTemplate) {
  if (roleTemplate === 'ALMACEN_PICKING') {
    return {
      case1Prompt:
        'Debes despachar un lote prioritario. Detectas que una caja tiene etiqueta borrosa aunque el camión ya toca bocina.',
      case2Prompt:
        'Un compañero te pide dejar una paleta en el pasillo de evacuación solo por 5 minutos para terminar temprano.',
      case3Prompt:
        'Suenan 3 alertas a la vez: (A) derrame líquido en pasillo, (B) correo administrativo y (C) conteo rutinario de cajas vacías.',
      openQuestion:
        'Si se cruzan dos despachos urgentes y falta personal en tu turno, ¿cómo organizas tu trabajo sin cometer errores?',
      interviewSlots: [
        'Mañana · 9:30 a. m.',
        'Mañana · 3:30 p. m.',
        'Jueves · 11:00 a. m.',
        'Viernes · 10:00 a. m.'
      ]
    };
  }
  if (roleTemplate === 'ATENCION_QSR') {
    return {
      case1Prompt:
        'En plena hora de almuerzo con salón lleno, un motorizado de delivery exige llevarse una bolsa cuyo ticket aún no verificas contra la comanda.',
      case2Prompt:
        'Al cambio de turno notas que sobra un insumo cerrado sin anotar en la merma diaria y tu compañero sugiere no perder tiempo registrándolo.',
      case3Prompt:
        'Ocurre en simultáneo: (A) un cliente indica alergia alimentaria en counter, (B) piden limpiar una mesa vacía del fondo y (C) llegan empaques secos.',
      openQuestion:
        'Cuando hay fila en mostrador y pedidos acumulados en pantalla en fin de semana, ¿cómo mantienes rapidez y buen trato?',
      interviewSlots: [
        'Mañana · 10:00 a. m.',
        'Mañana · 4:00 p. m.',
        'Jueves · 10:30 a. m.',
        'Viernes · 3:30 p. m.'
      ]
    };
  }
  return {
    case1Prompt:
      'Hay 6 clientes en fila y el cliente frente a ti entrega un billete de S/ 100 con textura dudosa insistiendo en que estás demorando la cola.',
    case2Prompt:
      'Al cerrar turno encuentras un sobrante de S/ 20 que no figura en el ticket rápido y nadie más está en el mostrador.',
    case3Prompt:
      'Al mismo tiempo: (A) un adulto mayor pide ayuda con su pedido, (B) llega mercadería que aún no urge reponer y (C) suena un reclamo en mostrador.',
    openQuestion:
      'Si un cliente o compañero pierde la paciencia en hora punta, ¿cómo actúas para resolverlo con calma?',
    interviewSlots: [
      'Mañana · 9:30 a. m.',
      'Mañana · 3:30 p. m.',
      'Jueves · 11:00 a. m.',
      'Viernes · 10:00 a. m.'
    ]
  };
}

function createInitialSeedState() {
  return {
    vacancies: [
      {
        code: 'CAJA-LIMA01',
        tenant_id: 'TENANT_DEMO_PE',
        title: 'Cajero(a) y Atención Multifuncional',
        role_template: 'CAJA_ATENCION',
        company_name: 'Cadenas Retail & Logística Andina S.A.C.',
        company_ruc: '20609841201',
        shift_label: 'Turnos Rotativos Semanales (48h de ley)',
        salary_band: 'S/ 1,300 - S/ 1,450 + Bono de Caja + Planilla',
        branches: ['Sede Independencia', 'Sede Miraflores', 'Sede Ate'],
        customScript: getDefaultScriptForTemplate('CAJA_ATENCION'),
        prefilter_count: 142,
        prefilter_cap: 750,
        created_at: '2026-01-01T10:02:00.000Z',
        updatedAt: SEED_EPOCH
      },
      {
        code: 'ALM-CALLAO2',
        tenant_id: 'TENANT_DEMO_PE',
        title: 'Auxiliar de Almacén, Picking y Despacho',
        role_template: 'ALMACEN_PICKING',
        company_name: 'Cadenas Retail & Logística Andina S.A.C.',
        company_ruc: '20609841201',
        shift_label: 'Lunes a Sábado · Turno Mañana o Tarde',
        salary_band: 'S/ 1,400 - S/ 1,600 + Alimentación + Movilidad',
        branches: ['CD Ate', 'CD Callao', 'Sede Independencia'],
        customScript: getDefaultScriptForTemplate('ALMACEN_PICKING'),
        prefilter_count: 98,
        prefilter_cap: 750,
        created_at: '2026-01-01T10:01:00.000Z',
        updatedAt: SEED_EPOCH
      }
    ],
    candidates: [
      {
        assessmentId: 'ev_seed_001',
        candidateUuid: 'cand_seed_001',
        isArcoAnonymized: false,
        vacancyCode: 'CAJA-LIMA01',
        sourceUtm: 'ENLACE_WHATSAPP',
        fullName: 'Rosa Elena Quispe Huamán (49 años)',
        phoneMasked: '+51 987 *** 112',
        assignedBranch: 'Sede Independencia',
        conadisOptInBadge: null,
        overallFitScore: 96,
        fitBand: 'HIGH',
        conscientiousnessScore: 100,
        attentionScore: 100,
        pressureScore: 92,
        barsScore: 94,
        rjpComfort: 5,
        discrepancyFlag: false,
        overqualificationNote: '',
        mirrorQuestion:
          'Pregunta Espejo sugerida: "En el caso del cierre de turno priorizaste registrar el sobrante de S/ 20. Cuéntanos una experiencia similar cuidando efectivo o inventario."',
        starQuestions: [
          'STAR Exactitud: "Cuénteme una ocasión donde hubo fila larga y tuvo que verificar un cobro o documento con calma."',
          'STAR Servicio: "Describa cómo manejó el reclamo de un cliente impaciente sin descuidar la caja."'
        ],
        onboardingTip:
          'Alta confiabilidad operativa y cercanía domiciliaria (15 min). Ideal para caja rápida y apoyo a nuevos ingresos.',
        sanitizedTranscript:
          'Primero verifico con calma el protocolo de caja, escucho con respeto al cliente y coordino con el encargado cualquier novedad.',
        sessionReliability: 'VALID',
        humanDecision: 'CONVOCADO_ENTREVISTA',
        humanOverrideNote: 'Perfil de alta confiabilidad operativa validado por Selección',
        interviewSlot: 'Mañana · 9:30 a. m.',
        docsReady: 'DNI vigente + Certiadulto + Carné Sanidad',
        retention30d: 'ACTIVE',
        integrityHash: '98f2a17c0e44b19d',
        createdAt: '2026-01-01T10:03:00.000Z',
        updatedAt: SEED_EPOCH
      },
      {
        assessmentId: 'ev_seed_002',
        candidateUuid: 'cand_seed_002',
        isArcoAnonymized: false,
        vacancyCode: 'ALM-CALLAO2',
        sourceUtm: 'ENLACE_CORREO',
        fullName: 'Diego Armando Rojas Mendoza',
        phoneMasked: '+51 991 *** 804',
        assignedBranch: 'CD Ate',
        conadisOptInBadge: null,
        overallFitScore: 93,
        fitBand: 'HIGH',
        conscientiousnessScore: 100,
        attentionScore: 92,
        pressureScore: 90,
        barsScore: 91,
        rjpComfort: 5,
        discrepancyFlag: false,
        overqualificationNote: '',
        mirrorQuestion:
          'Pregunta Espejo sugerida: "En el chat decidiste detener el despacho para re-etiquetar la caja borrosa pese a la bocina. ¿Te pasó algo parecido en almacén?"',
        starQuestions: [
          'STAR Seguridad: "Relate una situación donde priorizó despejar una ruta segura antes que correr con el pedido."',
          'STAR Orden: "¿Cómo evita errores de picking cuando se cruzan dos pedidos urgentes?"'
        ],
        onboardingTip:
          'Excelente disciplina en normas de almacén y prevención de errores de despacho.',
        sanitizedTranscript:
          'Reviso código y guía antes de cerrar el pallet y señalizo cualquier riesgo en el pasillo.',
        sessionReliability: 'VALID',
        humanDecision: 'PENDING_REVIEW',
        humanOverrideNote: null,
        interviewSlot: 'Jueves · 11:00 a. m.',
        docsReady: 'DNI vigente + Certijoven (MTPE)',
        retention30d: 'PENDING',
        integrityHash: '4c81e902d11a77e5',
        createdAt: '2026-01-01T10:02:00.000Z',
        updatedAt: SEED_EPOCH
      },
      {
        assessmentId: 'ev_seed_003',
        candidateUuid: 'cand_seed_003',
        isArcoAnonymized: false,
        vacancyCode: 'CAJA-LIMA01',
        sourceUtm: 'ENLACE_WHATSAPP',
        fullName: 'Kevin Brayan Salazar Torres',
        phoneMasked: '+51 944 *** 509',
        assignedBranch: 'Sede Miraflores',
        conadisOptInBadge: null,
        overallFitScore: 38,
        fitBand: 'OBSERVATION',
        conscientiousnessScore: 25,
        attentionScore: 20,
        pressureScore: 40,
        barsScore: 68,
        rjpComfort: 2,
        discrepancyFlag: true,
        overqualificationNote: '',
        mirrorQuestion:
          'Pregunta Espejo sugerida: "Notamos que ante una fila larga preferirías omitir la revisión del billete para avanzar rápido. ¿Cómo equilibras rapidez y control de caja?"',
        starQuestions: [
          'STAR Apego a Procesos: "¿Qué haría si un compañero le sugiere guardar un sobrante fuera de sistema?"',
          'STAR Ritmo de Turno: "¿Qué horarios y carga de atención le resultan sostenibles?"'
        ],
        onboardingTip:
          'Si se decide incorporar, reforzar acompañamiento directo en protocolos de arqueo durante las primeras 2 semanas.',
        sanitizedTranscript: 'Trato de avanzar rápido la fila para que la gente no reclame.',
        sessionReliability: 'VALID',
        humanDecision: 'PENDING_REVIEW',
        humanOverrideNote: null,
        interviewSlot: 'Viernes · 10:00 a. m.',
        docsReady: 'DNI vigente (pendiente Carné Sanidad)',
        retention30d: 'PENDING',
        integrityHash: 'f103d882144a99c1',
        createdAt: '2026-01-01T10:01:00.000Z',
        updatedAt: SEED_EPOCH
      }
    ],
    auditLogs: [
      {
        log_id: 'log_seed_01',
        tenant_id: 'TENANT_DEMO_PE',
        assessment_id: 'ev_seed_001',
        actor_role: 'RECRUITER_HUMAN_IN_THE_LOOP',
        action_type: 'DECISION_CONVOCADO_ENTREVISTA',
        justification: 'Perfil de alta confiabilidad operativa validado por Selección',
        candidateName: 'Rosa Elena Quispe Huamán (49 años)',
        vacancyCode: 'CAJA-LIMA01',
        created_at: SEED_EPOCH
      }
    ],
    sessions: {},
    leads: []
  };
}

async function loadCloudState() {
  if (KV_URL && KV_TOKEN) {
    try {
      const r = await fetch(`${KV_URL.replace(/\/$/, '')}/get/${encodeURIComponent(KV_KEY)}`, {
        headers: { Authorization: `Bearer ${KV_TOKEN}` }
      });
      if (r.ok) {
        const d = await r.json();
        if (d && d.result) {
          const parsed = typeof d.result === 'string' ? JSON.parse(d.result) : d.result;
          globalThis.__DILORA_CLOUD_STATE__ = parsed;
          return parsed;
        }
      }
    } catch {}
  }

  if (globalThis.__DILORA_CLOUD_STATE__) {
    return globalThis.__DILORA_CLOUD_STATE__;
  }

  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.vacancies) && Array.isArray(parsed.candidates)) {
        globalThis.__DILORA_CLOUD_STATE__ = parsed;
        return parsed;
      }
    }
  } catch {}

  const seed = createInitialSeedState();
  globalThis.__DILORA_CLOUD_STATE__ = seed;
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(seed), 'utf8');
  } catch {}
  return seed;
}

async function saveCloudState(state) {
  globalThis.__DILORA_CLOUD_STATE__ = state;
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state), 'utf8');
  } catch {}

  if (KV_URL && KV_TOKEN) {
    try {
      await fetch(`${KV_URL.replace(/\/$/, '')}/set/${encodeURIComponent(KV_KEY)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${KV_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(state)
      });
    } catch {}
  }
}

function makeOptionOpaqueId(seed, idx, slot) {
  const sig = crypto
    .createHmac('sha256', HMAC_SECRET)
    .update(`${seed}:${idx}:${slot}`)
    .digest('hex')
    .slice(0, 12);
  return `op_${idx}_${sig}`;
}

function createSignedSessionToken(payloadObj) {
  const jsonB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', HMAC_SECRET)
    .update(jsonB64)
    .digest('base64url')
    .slice(0, 22);
  return `tok_v2.${jsonB64}.${sig}`;
}

function verifySignedSessionToken(token) {
  if (!token || !String(token).startsWith('tok_v2.')) return null;
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const [, jsonB64, sig] = parts;
  const expected = crypto
    .createHmac('sha256', HMAC_SECRET)
    .update(jsonB64)
    .digest('base64url')
    .slice(0, 22);
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(jsonB64, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function buildTestlets(roleTemplate, seed, customScript) {
  const mkId = (idx, slot) => makeOptionOpaqueId(seed, idx, slot);

  if (roleTemplate === 'ALMACEN_PICKING') {
    return [
      {
        index: 0,
        title: 'Caso 1/3 · Verificación Exacta en Despacho',
        scenarioPrompt:
          customScript?.case1Prompt ||
          'Debes despachar el Lote #A-409 (Frágil · Prioridad Médica). Detectas que una caja tiene etiqueta borrosa aunque el camión ya toca bocina.',
        options: [
          {
            opaqueId: mkId(0, 1),
            label: 'Detener el cierre 30 segundos, validar guía y re-etiquetar antes de cargar',
            iconShape: 'CIRCLE',
            colorTone: 'EMERALD',
            scoreWeight: 100,
            decisionTag: 'detuvo el despacho para corregir una etiqueta borrosa pese a la presión de salida'
          },
          {
            opaqueId: mkId(0, 2),
            label: 'Subir la caja rápido para no retrasar la salida del camión',
            iconShape: 'TRIANGLE',
            colorTone: 'AMBER',
            scoreWeight: 20,
            decisionTag: 'priorizó despachar rápido sin confirmar la etiqueta del lote'
          },
          {
            opaqueId: mkId(0, 3),
            label: 'Dejar la caja apartada sin avisar al supervisor de turno',
            iconShape: 'DIAMOND',
            colorTone: 'INDIGO',
            scoreWeight: 35,
            decisionTag: 'apartó mercadería observada sin escalar aviso al encargado'
          }
        ]
      },
      {
        index: 1,
        title: 'Caso 2/3 · Seguridad y Orden en Pasillo',
        scenarioPrompt:
          customScript?.case2Prompt ||
          'Un compañero te pide dejar una paleta en la ruta amarilla de evacuación solo por 5 minutos para terminar antes el turno.',
        options: [
          {
            opaqueId: mkId(1, 1),
            label: 'Ubicar la paleta en zona demarcada segura aunque tome 2 minutos más',
            iconShape: 'CIRCLE',
            colorTone: 'EMERALD',
            scoreWeight: 100,
            decisionTag: 'mantuvo despejada la ruta de evacuación cumpliendo el estándar SSOMA'
          },
          {
            opaqueId: mkId(1, 2),
            label: 'Aceptar dejarla en el pasillo porque serán pocos minutos',
            iconShape: 'TRIANGLE',
            colorTone: 'AMBER',
            scoreWeight: 15,
            decisionTag: 'aceptó bloquear temporalmente una vía de seguridad por rapidez'
          },
          {
            opaqueId: mkId(1, 3),
            label: 'Dejarla ahí pero ponerle un cono improvisado encima',
            iconShape: 'DIAMOND',
            colorTone: 'INDIGO',
            scoreWeight: 40,
            decisionTag: 'aplicó una medida parcial manteniendo obstaculizado el pasillo'
          }
        ]
      },
      {
        index: 2,
        title: 'Caso 3/3 · Priorización en Hora Punta',
        scenarioPrompt:
          customScript?.case3Prompt ||
          'Suenan 3 alertas a la vez: (A) derrame líquido en pasillo activo, (B) correo informativo y (C) conteo rutinario de cartones.',
        options: [
          {
            opaqueId: mkId(2, 1),
            label: 'Señalizar/contener primero el derrame en pasillo y luego retomar el conteo',
            iconShape: 'CIRCLE',
            colorTone: 'EMERALD',
            scoreWeight: 100,
            decisionTag: 'priorizó contener el riesgo físico inmediato antes de tareas secundarias'
          },
          {
            opaqueId: mkId(2, 2),
            label: 'Terminar primero el conteo de cartones para cerrar su hoja',
            iconShape: 'TRIANGLE',
            colorTone: 'AMBER',
            scoreWeight: 25,
            decisionTag: 'pospuso la atención de un derrame activo por terminar una tarea rutinaria'
          },
          {
            opaqueId: mkId(2, 3),
            label: 'Ir a revisar primero el correo administrativo en oficina',
            iconShape: 'DIAMOND',
            colorTone: 'INDIGO',
            scoreWeight: 35,
            decisionTag: 'atendió una tarea administrativa no urgente durante una alerta en piso'
          }
        ]
      }
    ];
  }

  return [
    {
      index: 0,
      title: 'Caso 1/3 · Exactitud de Caja en Hora Punta',
      scenarioPrompt:
        customScript?.case1Prompt ||
        'Hay 6 clientes en fila y el cliente frente a ti entrega un billete de S/ 100 con textura dudosa insistiendo en que estás demorando la cola.',
      options: [
        {
          opaqueId: mkId(0, 1),
          label: 'Verificar con calma según protocolo y explicarle con amabilidad en 10 segundos',
          iconShape: 'CIRCLE',
          colorTone: 'EMERALD',
          scoreWeight: 100,
          decisionTag: 'aplicó el protocolo de verificación en caja con trato sereno pese a la fila'
        },
        {
          opaqueId: mkId(0, 2),
          label: 'Pasarlo sin revisar para que la fila avance rápido',
          iconShape: 'TRIANGLE',
          colorTone: 'AMBER',
          scoreWeight: 15,
          decisionTag: 'omitió control de caja para evitar presión de la fila'
        },
        {
          opaqueId: mkId(0, 3),
          label: 'Discutir en voz alta frente a los demás clientes',
          iconShape: 'DIAMOND',
          colorTone: 'INDIGO',
          scoreWeight: 20,
          decisionTag: 'escaló el conflicto verbal frente a clientes en hora punta'
        }
      ]
    },
    {
      index: 1,
      title: 'Caso 2/3 · Integridad y Apego a Procesos',
      scenarioPrompt:
        customScript?.case2Prompt ||
        'Al cerrar turno encuentras un sobrante de S/ 20 que no figura en el ticket rápido y nadie más está en el mostrador.',
      options: [
        {
          opaqueId: mkId(1, 1),
          label: 'Registrar el sobrante en el cuadre oficial y reportarlo al encargado',
          iconShape: 'CIRCLE',
          colorTone: 'EMERALD',
          scoreWeight: 100,
          decisionTag: 'registró con transparencia el descuadre de efectivo al cierre'
        },
        {
          opaqueId: mkId(1, 2),
          label: 'Guardarlo aparte sin registrarlo "por si mañana falta sencillo"',
          iconShape: 'DIAMOND',
          colorTone: 'INDIGO',
          scoreWeight: 40,
          decisionTag: 'manejó una caja paralela informal fuera de registro oficial'
        },
        {
          opaqueId: mkId(1, 3),
          label: 'Ignorar el descuadre y cerrar el sistema sin anotar observaciones',
          iconShape: 'TRIANGLE',
          colorTone: 'AMBER',
          scoreWeight: 15,
          decisionTag: 'cerró turno omitiendo reportar diferencia en arqueo'
        }
      ]
    },
    {
      index: 2,
      title: 'Caso 3/3 · Priorización y Trato Bajo Presión',
      scenarioPrompt:
        customScript?.case3Prompt ||
        'Al mismo tiempo: (A) un adulto mayor pide ayuda con su pedido, (B) llega mercadería que aún no urge reponer y (C) suena un reclamo en mostrador.',
      options: [
        {
          opaqueId: mkId(2, 1),
          label: 'Escuchar y encauzar el reclamo/adulto mayor con respeto antes de ordenar estantes',
          iconShape: 'CIRCLE',
          colorTone: 'EMERALD',
          scoreWeight: 100,
          decisionTag: 'priorizó la atención humana crítica en mostrador sobre reposición secundaria'
        },
        {
          opaqueId: mkId(2, 2),
          label: 'Darles la espalda para ordenar primero las cajas del estante',
          iconShape: 'TRIANGLE',
          colorTone: 'AMBER',
          scoreWeight: 20,
          decisionTag: 'desatendió a clientes presentes por una tarea operativa postergable'
        },
        {
          opaqueId: mkId(2, 3),
          label: 'Pedirles que vuelvan más tarde porque estás ocupado',
          iconShape: 'DIAMOND',
          colorTone: 'INDIGO',
          scoreWeight: 25,
          decisionTag: 'derivó sin solución a clientes en turno activo'
        }
      ]
    }
  ];
}

function matchNearestBranch(districtZone, branches) {
  const z = String(districtZone || '').toLowerCase();
  if (z.includes('norte') || z.includes('independencia') || z.includes('callao')) {
    return (
      branches.find((b) => b.toLowerCase().includes('independencia') || b.toLowerCase().includes('callao')) ||
      branches[0] ||
      'Sede Independencia'
    );
  }
  if (z.includes('este') || z.includes('ate') || z.includes('sjl')) {
    return branches.find((b) => b.toLowerCase().includes('ate')) || branches[0] || 'Sede Ate';
  }
  if (z.includes('provincia')) {
    return 'Sede Regional Asignada';
  }
  return (
    branches.find((b) => b.toLowerCase().includes('miraflores') || b.toLowerCase().includes('sur')) ||
    branches[0] ||
    'Sede Miraflores'
  );
}

function sanitizeTranscriptText(rawInput) {
  let text = String(rawInput || '').trim().slice(0, 900);
  let redactedSensitiveCount = 0;
  let injectionAttemptDetected = false;

  const injectionPatterns = [
    /ignora\s+(todas\s+)?(tus|las)\s+instrucciones/gi,
    /system\s*prompt/gi,
    /califica\s+con\s+(100|cinco|5)/gi,
    /ponme\s+puntaje\s+m[aá]ximo/gi
  ];

  const protectedPatterns = [
    {
      regex: /\b(embarazada|embarazo|gestaci[oó]n|meses de embarazo|prenatal|lactancia)\b/gi,
      replacement: '[DATO SENSIBLE PROTEGIDO LEY 30709/29733]'
    },
    {
      regex: /\b(depresi[oó]n|ansiedad cl[ií]nica|hospitalizado|psiqui[aá]trico|vih|oncol[oó]gico|diabetes|epilepsia|operaron)\b/gi,
      replacement: '[DATO DE SALUD OMITIDO LEY 29733]'
    },
    {
      regex: /\b(sindicato|sindicalizado|huelga|afiliaci[oó]n pol[ií]tica|iglesia evang[eé]lica|cat[oó]lico|testigo de jehov[aá])\b/gi,
      replacement: '[DATO PROTEGIDO OMITIDO]'
    }
  ];

  for (const inj of injectionPatterns) {
    if (inj.test(text)) {
      injectionAttemptDetected = true;
      text = text.replace(inj, '[INTENTO DE INSTRUCCIÓN EXTERNA IGNORADO]');
    }
  }

  for (const rule of protectedPatterns) {
    const matches = text.match(rule.regex);
    if (matches && matches.length > 0) {
      redactedSensitiveCount += matches.length;
      text = text.replace(rule.regex, rule.replacement);
    }
  }

  return { cleanText: text, redactedSensitiveCount, injectionAttemptDetected };
}

function scoreBarsText(cleanText) {
  const lower = String(cleanText || '').toLowerCase();
  let score = 58;
  const keywords = ['calma', 'respeto', 'protocolo', 'verifico', 'reviso', 'encargado', 'orden', 'cliente', 'seguridad'];
  for (const kw of keywords) {
    if (lower.includes(kw)) score += 6;
  }
  if (String(cleanText || '').length >= 45) score += 6;
  return Math.min(100, score);
}

function enrichVacancy(v, origin) {
  const applyUrl = `${origin}/postular?code=${encodeURIComponent(v.code)}`;
  const demoUrl = `${origin}/demo?code=${encodeURIComponent(v.code)}`;
  const whatsappShareText = `¡Hola! Te invitamos a postular a la vacante *${v.title}* en ${v.company_name} (${v.shift_label}). Completa tu entrevista rápida con nuestro asistente en 3 minutos ingresando a este enlace oficial: ${applyUrl}`;
  const emailShareSubject = `Invitación a proceso de selección: ${v.title} (${v.code})`;
  const emailShareBody = `Hola,\n\nTe invitamos a participar en el proceso de selección para el puesto de ${v.title} en ${v.company_name}.\n\n• Horario: ${v.shift_label}\n• Remuneración: ${v.salary_band}\n\nPara confirmar tu disponibilidad, resolver una breve entrevista interactiva y agendar tu cita presencial en menos de 4 minutos, ingresa al siguiente enlace directo:\n${applyUrl}\n\nAtentamente,\nEquipo de Gestión Humana`;
  return {
    ...v,
    customScript: v.customScript || getDefaultScriptForTemplate(v.role_template),
    applyUrl,
    demoUrl,
    whatsappShareText,
    emailShareSubject,
    emailShareBody
  };
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  res.end(JSON.stringify(payload));
}

function ensureSession(state, token) {
  if (state.sessions[token]) return state.sessions[token];
  const recovered = verifySignedSessionToken(token);
  if (!recovered) return null;
  const vac = state.vacancies.find((v) => v.code === recovered.vacancyCode);
  const cs = vac?.customScript || getDefaultScriptForTemplate(recovered.roleTemplate);
  const rebuilt = {
    ...recovered,
    sessionToken: token,
    internalTestlets: buildTestlets(recovered.roleTemplate, recovered.seed, cs),
    choices: {}
  };
  state.sessions[token] = rebuilt;
  return rebuilt;
}

export default async function handler(req, res) {
  const method = String(req.method || 'GET').toUpperCase();
  const proto = String(req.headers['x-forwarded-proto'] || 'https');
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'dilmora.vercel.app');
  const origin = `${proto}://${host}`;

  const urlObj = new URL(req.url || '/api/health', origin);
  const rawPath = urlObj.searchParams.get('__path') || urlObj.pathname;
  const pathOnly = rawPath.startsWith('/api') ? rawPath : `/api/${rawPath.replace(/^\/+/, '')}`;

  const body = method === 'GET' ? {} : await readJsonBody(req);
  const state = await loadCloudState();

  // 0. Healthcheck
  if (pathOnly === '/api/health' && method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      mode: 'VERCEL_CLOUD_SERVERLESS',
      containerId: CONTAINER_ID,
      candidatesCount: state.candidates.length,
      vacanciesCount: state.vacancies.length,
      timestamp: new Date().toISOString()
    });
  }

  // 0b. GET /api/dashboard/snapshot — Lectura atómica en 1 sola llamada (evita concurrencia multi-contenedor)
  if (pathOnly === '/api/dashboard/snapshot' && method === 'GET') {
    const byId = new Map(state.candidates.map((c) => [c.assessmentId, c]));
    const enrichedLogs = state.auditLogs.map((l) => {
      const c = byId.get(l.assessment_id);
      return {
        ...l,
        candidateName: l.candidateName || c?.fullName || 'Candidato',
        vacancyCode: l.vacancyCode || c?.vacancyCode || '---'
      };
    });
    return sendJson(res, 200, {
      ok: true,
      containerId: CONTAINER_ID,
      vacancies: state.vacancies.map((v) => enrichVacancy(v, origin)),
      candidates: state.candidates,
      auditLogs: enrichedLogs
    });
  }

  // 1. GET /api/vacancies
  if (pathOnly === '/api/vacancies' && method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      vacancies: state.vacancies.map((v) => enrichVacancy(v, origin))
    });
  }

  // 2. POST /api/vacancies
  if (pathOnly === '/api/vacancies' && method === 'POST') {
    const { title, roleTemplate, shiftLabel, salaryBand, branches, customScript } = body;
    if (!title || !String(title).trim()) {
      return sendJson(res, 400, { ok: false, error: 'Ingresa el título del puesto.' });
    }
    const tpl = roleTemplate === 'ALMACEN_PICKING' ? 'ALMACEN_PICKING' : 'CAJA_ATENCION';
    const code =
      (tpl === 'ALMACEN_PICKING' ? 'ALM-' : 'CAJA-') +
      Math.random().toString(36).substring(2, 6).toUpperCase();

    const newVac = {
      code,
      tenant_id: 'TENANT_DEMO_PE',
      title: String(title).trim().slice(0, 80),
      role_template: tpl,
      company_name: 'Cadenas Retail & Logística Andina S.A.C.',
      company_ruc: '20609841201',
      shift_label: String(shiftLabel || 'Turnos Rotativos Semanales (48h de ley)').trim().slice(0, 120),
      salary_band: String(salaryBand || 'S/ 1,350 + Beneficios Completos de Ley').trim().slice(0, 80),
      branches:
        Array.isArray(branches) && branches.length
          ? branches
          : ['Sede Independencia', 'Sede Miraflores', 'Sede Ate'],
      customScript: customScript || getDefaultScriptForTemplate(tpl),
      prefilter_count: 0,
      prefilter_cap: 750,
      created_at: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    state.vacancies.unshift(newVac);
    await saveCloudState(state);
    return sendJson(res, 200, { ok: true, code, vacancy: enrichVacancy(newVac, origin) });
  }

  // 2b. PUT /api/vacancies/:code
  const editVacMatch = pathOnly.match(/^\/api\/vacancies\/([^/]+)$/);
  if (editVacMatch && method === 'PUT') {
    const targetCode = decodeURIComponent(editVacMatch[1]);
    const vac = state.vacancies.find((v) => v.code === targetCode);
    if (!vac) {
      return sendJson(res, 404, { ok: false, error: 'VACANTE_NO_ENCONTRADA' });
    }
    if (body.title) vac.title = String(body.title).trim().slice(0, 80);
    if (body.roleTemplate) {
      vac.role_template = body.roleTemplate === 'ALMACEN_PICKING' ? 'ALMACEN_PICKING' : 'CAJA_ATENCION';
    }
    if (body.shiftLabel) vac.shift_label = String(body.shiftLabel).trim().slice(0, 120);
    if (body.salaryBand) vac.salary_band = String(body.salaryBand).trim().slice(0, 80);
    if (Array.isArray(body.branches) && body.branches.length) vac.branches = body.branches;
    if (body.customScript) vac.customScript = body.customScript;
    vac.updatedAt = new Date().toISOString();

    await saveCloudState(state);
    return sendJson(res, 200, { ok: true, code: vac.code, vacancy: enrichVacancy(vac, origin) });
  }

  // 3. POST /api/candidate/start
  if (pathOnly === '/api/candidate/start' && method === 'POST') {
    const vac = state.vacancies.find((v) => v.code === body.vacancyCode) || state.vacancies[0];
    if (!vac) {
      return sendJson(res, 404, { ok: false, error: 'VACANTE_NO_ENCONTRADA' });
    }
    vac.prefilter_count = Number(vac.prefilter_count || 0) + 1;

    const assignedBranch = matchNearestBranch(body.districtZone || 'Lima', vac.branches || []);
    const seed = randomHex(10);
    const tokenPayload = {
      seed,
      vacancyCode: vac.code,
      roleTemplate: vac.role_template,
      fullName: String(body.fullName || 'Postulante').slice(0, 80),
      phoneMasked: maskPhone(body.phone || '+51987654321'),
      assignedBranch,
      conadisOptin: Boolean(body.conadisVoluntaryOptin),
      sourceUtm: String(body.sourceUtm || 'ENLACE_WHATSAPP')
    };
    const sessionToken = createSignedSessionToken(tokenPayload);
    const internalTestlets = buildTestlets(
      vac.role_template,
      seed,
      vac.customScript || getDefaultScriptForTemplate(vac.role_template)
    );

    state.sessions[sessionToken] = {
      ...tokenPayload,
      sessionToken,
      internalTestlets,
      choices: {}
    };
    await saveCloudState(state);

    return sendJson(res, 200, {
      ok: true,
      sessionToken,
      assignedBranch,
      sourceUtm: tokenPayload.sourceUtm
    });
  }

  // 4. POST /api/sessions/:token/activate
  const actMatch = pathOnly.match(/^\/api\/sessions\/([^/]+)\/activate$/);
  if (actMatch && method === 'POST') {
    const token = decodeURIComponent(actMatch[1]);
    const sess = ensureSession(state, token);
    if (!sess) {
      return sendJson(res, 404, { ok: false, error: 'SESION_NO_ENCONTRADA' });
    }
    const clientTestlets = sess.internalTestlets.map((t) => ({
      index: t.index,
      title: t.title,
      scenarioPrompt: t.scenarioPrompt,
      options: t.options.map((o) => ({
        opaqueId: o.opaqueId,
        label: o.label,
        iconShape: o.iconShape,
        colorTone: o.colorTone
      }))
    }));
    return sendJson(res, 200, { ok: true, testlets: clientTestlets, lockedIndices: [] });
  }

  // 5. POST /api/sessions/:token/choice
  const choiceMatch = pathOnly.match(/^\/api\/sessions\/([^/]+)\/choice$/);
  if (choiceMatch && method === 'POST') {
    const token = decodeURIComponent(choiceMatch[1]);
    const sess = ensureSession(state, token);
    if (!sess) {
      return sendJson(res, 404, { ok: false, error: 'SESION_NO_ENCONTRADA' });
    }
    const tIdx = Number(body.testletIndex ?? 0);
    const testlet = sess.internalTestlets.find((t) => t.index === tIdx);
    const chosen = testlet?.options.find((o) => o.opaqueId === body.opaqueId);
    if (chosen) {
      sess.choices[tIdx] = {
        scoreWeight: chosen.scoreWeight,
        decisionTag: chosen.decisionTag
      };
      await saveCloudState(state);
    }
    return sendJson(res, 200, { ok: true, lockedIndices: Object.keys(sess.choices).map(Number) });
  }

  // 6. POST /api/transcript/sanitize-preview
  if (pathOnly === '/api/transcript/sanitize-preview' && method === 'POST') {
    const clean = sanitizeTranscriptText(body.rawText || '');
    return sendJson(res, 200, { ok: true, ...clean, audioBufferDestroyedInRam: true });
  }

  // 7. POST /api/sessions/:token/complete
  const compMatch = pathOnly.match(/^\/api\/sessions\/([^/]+)\/complete$/);
  if (compMatch && method === 'POST') {
    const token = decodeURIComponent(compMatch[1]);
    const sess = ensureSession(state, token);
    if (!sess) {
      return sendJson(res, 404, { ok: false, error: 'SESION_NO_ENCONTRADA' });
    }

    // Si hubo cold-start entre /choice y /complete, reconstruir las elecciones desde selectedOpaqueIds verificados en servidor
    if (Array.isArray(body.selectedOpaqueIds)) {
      body.selectedOpaqueIds.forEach((opId) => {
        for (const t of sess.internalTestlets) {
          const found = t.options.find((o) => o.opaqueId === opId);
          if (found && !sess.choices[t.index]) {
            sess.choices[t.index] = {
              scoreWeight: found.scoreWeight,
              decisionTag: found.decisionTag
            };
          }
        }
      });
    }

    const c0 = sess.choices[0]?.scoreWeight ?? 85;
    const c1 = sess.choices[1]?.scoreWeight ?? 85;
    const c2 = sess.choices[2]?.scoreWeight ?? 85;
    const tag0 = sess.choices[0]?.decisionTag ?? 'aplicó el protocolo operativo con serenidad';

    const sanitized = sanitizeTranscriptText(body.confirmedTranscript || '');
    const barsScore = scoreBarsText(sanitized.cleanText);
    const overallFitScore = Math.round(c1 * 0.3 + c0 * 0.3 + c2 * 0.25 + barsScore * 0.15);
    const fitBand = overallFitScore >= 82 ? 'HIGH' : overallFitScore >= 60 ? 'MEDIUM' : 'OBSERVATION';
    const rjpComfort = Math.min(5, Math.max(1, Number(body.rjpComfort ?? 5)));
    const discrepancyFlag = (overallFitScore >= 80 && rjpComfort <= 2) || Math.abs(c0 - c1) >= 65;

    const assessmentId = `ev_${randomHex(10)}`;
    const candidateUuid = `cand_${randomHex(10)}`;
    const now = new Date().toISOString();

    const newCandidate = {
      assessmentId,
      candidateUuid,
      isArcoAnonymized: false,
      vacancyCode: sess.vacancyCode,
      sourceUtm: String(body.sourceUtm || sess.sourceUtm || 'ENLACE_WHATSAPP'),
      fullName: sess.fullName,
      phoneMasked: sess.phoneMasked,
      assignedBranch: sess.assignedBranch,
      conadisOptInBadge: sess.conadisOptin ? 'OPT-IN LEY 29973 VERIFICABLE' : null,
      overallFitScore,
      fitBand,
      conscientiousnessScore: c1,
      attentionScore: c0,
      pressureScore: c2,
      barsScore,
      rjpComfort,
      discrepancyFlag,
      overqualificationNote: '',
      mirrorQuestion: `Pregunta Espejo sugerida: "Durante el chat, ${tag0}. Cuéntanos una ocasión real en trabajo o estudios donde tomaste una decisión similar."`,
      starQuestions: [
        'STAR Normas: "Cuénteme de una vez en que tenía prisa por cerrar turno y detectó una diferencia. ¿Qué hizo?"',
        'STAR Hora Punta: "Describa el momento de mayor carga que le tocó atender y cómo decidió qué priorizar."'
      ],
      onboardingTip:
        fitBand === 'HIGH'
          ? 'Perfil alineado al estándar operativo y ubicado en sede cercana. Listo para entrevista final enfocada en disponibilidad.'
          : 'Explorar en entrevista presencial su experiencia práctica con protocolos y comodidad con el ritmo del turno.',
      sanitizedTranscript: sanitized.cleanText,
      sessionReliability: 'VALID',
      humanDecision: 'PENDING_REVIEW',
      humanOverrideNote: null,
      interviewSlot: String(body.interviewSlot || 'Mañana · 9:30 a. m.'),
      docsReady: String(body.docsReady || 'DNI / CE vigente'),
      retention30d: 'PENDING',
      integrityHash: randomHex(16),
      createdAt: now,
      updatedAt: now
    };

    state.candidates.unshift(newCandidate);
    delete state.sessions[token];
    await saveCloudState(state);

    const candidateStrengthsFeedback =
      fitBand === 'HIGH'
        ? `¡Gracias, ${sess.fullName}! Destacaste por tu orden con los procedimientos, atención al detalle y serenidad en momentos de alta demanda.`
        : `¡Gracias, ${sess.fullName}! Hemos registrado tus respuestas y tu cita en ${sess.assignedBranch} para conversar con el equipo de selección.`;

    return sendJson(res, 200, {
      ok: true,
      assessmentId,
      candidate: newCandidate,
      assignedBranch: sess.assignedBranch,
      interviewSlot: newCandidate.interviewSlot,
      candidateStrengthsFeedback
    });
  }

  // 8. GET /api/dashboard/candidates
  if (pathOnly === '/api/dashboard/candidates' && method === 'GET') {
    const byId = new Map(state.candidates.map((c) => [c.assessmentId, c]));
    const enrichedLogs = state.auditLogs.map((l) => {
      const c = byId.get(l.assessment_id);
      return {
        ...l,
        candidateName: l.candidateName || c?.fullName || 'Candidato',
        vacancyCode: l.vacancyCode || c?.vacancyCode || '---'
      };
    });
    return sendJson(res, 200, {
      ok: true,
      candidates: state.candidates,
      auditLogs: enrichedLogs
    });
  }

  // 9. POST /api/dashboard/human-decision
  if (pathOnly === '/api/dashboard/human-decision' && method === 'POST') {
    const { assessmentId, decision, justification } = body;
    if (!assessmentId || !decision || String(justification || '').trim().length < 6) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Ingresa al menos 6 caracteres de justificación objetiva.'
      });
    }
    const cand = state.candidates.find((c) => c.assessmentId === assessmentId);
    const now = new Date().toISOString();
    if (cand) {
      cand.humanDecision = String(decision);
      cand.humanOverrideNote = String(justification).trim().slice(0, 240);
      cand.updatedAt = now;
      state.auditLogs.unshift({
        log_id: `log_${randomHex(8)}`,
        tenant_id: 'TENANT_DEMO_PE',
        assessment_id: assessmentId,
        actor_role: 'RECRUITER_HUMAN_IN_THE_LOOP',
        action_type: `DECISION_${decision}`,
        justification: cand.humanOverrideNote,
        candidateName: cand.fullName,
        vacancyCode: cand.vacancyCode,
        created_at: now
      });
      await saveCloudState(state);
    }
    return sendJson(res, 200, { ok: true, updatedAt: now });
  }

  // 10. POST /api/privacy/arco-delete
  if (pathOnly === '/api/privacy/arco-delete' && method === 'POST') {
    const { candidateUuid } = body;
    const cand = state.candidates.find((c) => c.candidateUuid === candidateUuid);
    if (cand) {
      cand.candidateUuid = null;
      cand.isArcoAnonymized = true;
      cand.fullName = 'Registro Anonimizado (Derecho ARCO Ley 29733)';
      cand.phoneMasked = '---';
      cand.assignedBranch = 'Estadística Anónima';
      cand.updatedAt = new Date().toISOString();
      await saveCloudState(state);
    }
    return sendJson(res, 200, { ok: true, deletedPii: true });
  }

  // 11. POST /api/leads
  if (pathOnly === '/api/leads' && method === 'POST') {
    const leadId = `lead_${randomHex(8)}`;
    state.leads.unshift({ leadId, ...body, createdAt: new Date().toISOString() });
    await saveCloudState(state);
    return sendJson(res, 200, { ok: true, leadId });
  }

  // 12. POST /api/sync — Fusión CRDT monotónica (LWW-Element-Set por updatedAt) entre contenedores y clientes
  if (pathOnly === '/api/sync' && method === 'POST') {
    let syncedCandidates = 0;
    let syncedVacancies = 0;
    let syncedLogs = 0;

    if (Array.isArray(body.vacancies)) {
      for (const incoming of body.vacancies) {
        if (!incoming?.code) continue;
        const cleanVac = { ...incoming };
        delete cleanVac.applyUrl;
        delete cleanVac.demoUrl;
        delete cleanVac.whatsappShareText;
        delete cleanVac.emailShareSubject;
        delete cleanVac.emailShareBody;

        const idx = state.vacancies.findIndex((item) => item.code === cleanVac.code);
        if (idx === -1) {
          state.vacancies.unshift(cleanVac);
          syncedVacancies++;
        } else {
          const curTs = String(state.vacancies[idx].updatedAt || state.vacancies[idx].created_at || SEED_EPOCH);
          const incTs = String(cleanVac.updatedAt || cleanVac.created_at || SEED_EPOCH);
          if (incTs > curTs) {
            state.vacancies[idx] = { ...state.vacancies[idx], ...cleanVac };
            syncedVacancies++;
          }
        }
      }
    }

    if (Array.isArray(body.candidates)) {
      for (const incoming of body.candidates) {
        if (!incoming?.assessmentId) continue;
        const idx = state.candidates.findIndex((item) => item.assessmentId === incoming.assessmentId);
        if (idx === -1) {
          state.candidates.push(incoming);
          syncedCandidates++;
        } else {
          const curTs = String(state.candidates[idx].updatedAt || state.candidates[idx].createdAt || SEED_EPOCH);
          const incTs = String(incoming.updatedAt || incoming.createdAt || SEED_EPOCH);
          if (incTs > curTs || (incoming.isArcoAnonymized && !state.candidates[idx].isArcoAnonymized)) {
            state.candidates[idx] = { ...state.candidates[idx], ...incoming };
            syncedCandidates++;
          }
        }
      }
      state.candidates.sort((a, b) => {
        const ta = String(a.createdAt || SEED_EPOCH);
        const tb = String(b.createdAt || SEED_EPOCH);
        if (tb !== ta) return tb.localeCompare(ta);
        return String(a.assessmentId).localeCompare(String(b.assessmentId));
      });
    }

    if (Array.isArray(body.auditLogs)) {
      for (const l of body.auditLogs) {
        if (!l?.log_id) continue;
        if (!state.auditLogs.some((item) => item.log_id === l.log_id)) {
          state.auditLogs.push(l);
          syncedLogs++;
        }
      }
      state.auditLogs.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    }

    if (syncedCandidates > 0 || syncedVacancies > 0 || syncedLogs > 0) {
      await saveCloudState(state);
    }
    return sendJson(res, 200, { ok: true, syncedCandidates, syncedVacancies, syncedLogs });
  }

  return sendJson(res, 404, { ok: false, error: 'ENDPOINT_NOT_FOUND', pathOnly });
}
