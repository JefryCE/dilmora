/**
 * Cliente API Híbrido para DILORA:
 * 1. Si hay un backend Node/Express activo (ej. localhost:3400 o servidor dedicado), usa la API real.
 * 2. Si está desplegado como SPA estática en Vercel (ej. dilmora.vercel.app), ejecuta el motor completo
 *    de vacantes, sesiones conversacionales, sanitizador Ley 29733, scoring psicométrico, dashboard y
 *    trazabilidad directamente en el navegador con persistencia en localStorage.
 */

const STORAGE_KEY = 'dilora_browser_state_v1';

interface StoredState {
  vacancies: any[];
  candidates: any[];
  auditLogs: any[];
  sessions: Record<string, any>;
  leads: any[];
}

function randomHex(len: number): string {
  const chars = '0123456789abcdef';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6) return '+51 987 *** 321';
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} *** ${digits.slice(-3)}`;
}

function matchNearestBranch(districtZone: string, branches: string[]): string {
  const z = districtZone.toLowerCase();
  if (z.includes('norte') || z.includes('independencia') || z.includes('callao')) {
    return branches.find((b) => b.toLowerCase().includes('independencia') || b.toLowerCase().includes('callao')) || branches[0] || 'Sede Norte / Callao';
  }
  if (z.includes('este') || z.includes('ate') || z.includes('sjl')) {
    return branches.find((b) => b.toLowerCase().includes('ate')) || branches[0] || 'Sede Ate';
  }
  if (z.includes('provincia')) {
    return branches.find((b) => b.toLowerCase().includes('provincia') || b.toLowerCase().includes('regional')) || 'Sede Regional Asignada';
  }
  return branches.find((b) => b.toLowerCase().includes('miraflores') || b.toLowerCase().includes('sur')) || branches[0] || 'Sede Miraflores / Sur';
}

export function sanitizeTranscriptBrowser(rawInput: string) {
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

export interface VacancyCustomScript {
  case1Prompt: string;
  case2Prompt: string;
  case3Prompt: string;
  openQuestion: string;
  interviewSlots: string[];
}

export function getDefaultScriptForTemplate(roleTemplate: string): VacancyCustomScript {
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

function buildBrowserTestlets(roleTemplate: string, customScript?: VacancyCustomScript | null) {
  const mkId = (idx: number, slot: number) => `opt_${idx}_${slot}_${randomHex(6)}`;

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
            label: 'Escanear código interno y re-etiquetar antes de subirla (12 s)',
            iconShape: 'CIRCLE',
            colorTone: 'EMERALD',
            scoreWeight: 100,
            decisionTag: 'verificó el código interno antes de despachar bajo presión de bocina'
          },
          {
            opaqueId: mkId(0, 2),
            label: 'Subirla rápido guiándote solo por el tamaño parecido de la caja',
            iconShape: 'TRIANGLE',
            colorTone: 'AMBER',
            scoreWeight: 15,
            decisionTag: 'priorizó velocidad asumiendo el contenido sin validar etiqueta'
          },
          {
            opaqueId: mkId(0, 3),
            label: 'Dejar el pedido afuera sin avisar para no retrasar la salida',
            iconShape: 'DIAMOND',
            colorTone: 'INDIGO',
            scoreWeight: 45,
            decisionTag: 'omitió el despacho del paquete dudoso sin escalar alerta'
          }
        ]
      },
      {
        index: 1,
        title: 'Caso 2/3 · Apego a Normas en Hora Punta',
        scenarioPrompt:
          customScript?.case2Prompt ||
          'Un compañero te pide dejar una paleta en el pasillo de evacuación solo por 5 minutos para terminar temprano.',
        options: [
          {
            opaqueId: mkId(1, 1),
            label: 'Ubicarla en la zona demarcada amarilla aunque tome 1 minuto extra',
            iconShape: 'CIRCLE',
            colorTone: 'EMERALD',
            scoreWeight: 100,
            decisionTag: 'respetó el pasillo de seguridad pese a la presión social del turno'
          },
          {
            opaqueId: mkId(1, 2),
            label: 'Aceptar dejarla bloqueando el pasillo porque "nadie está mirando"',
            iconShape: 'TRIANGLE',
            colorTone: 'AMBER',
            scoreWeight: 15,
            decisionTag: 'aceptó un atajo inseguro bloqueando ruta crítica'
          },
          {
            opaqueId: mkId(1, 3),
            label: 'Detener toda la carga hasta que llegue el jefe de turno',
            iconShape: 'DIAMOND',
            colorTone: 'INDIGO',
            scoreWeight: 60,
            decisionTag: 'escaló la situación deteniendo el flujo operativo'
          }
        ]
      },
      {
        index: 2,
        title: 'Caso 3/3 · Priorización Simultánea Bajo Presión',
        scenarioPrompt:
          customScript?.case3Prompt ||
          'Suenan 3 alertas a la vez: (A) derrame líquido en pasillo, (B) correo administrativo y (C) conteo rutinario de cajas vacías.',
        options: [
          {
            opaqueId: mkId(2, 1),
            label: 'Señalizar/limpiar primero el derrame en pasillo y luego retomar despacho',
            iconShape: 'CIRCLE',
            colorTone: 'EMERALD',
            scoreWeight: 100,
            decisionTag: 'contuvo primero el riesgo físico inmediato antes de tareas secundarias'
          },
          {
            opaqueId: mkId(2, 2),
            label: 'Terminar de contar cajas vacías e ignorar el piso mojado',
            iconShape: 'TRIANGLE',
            colorTone: 'AMBER',
            scoreWeight: 20,
            decisionTag: 'postergó una condición riesgosa por una tarea rutinaria menor'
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
        'Hay 6 clientes en fila y el cliente frente a ti entrega un Billete de S/ 100 con textura dudosa insistiendo en que estás demorando la cola.',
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
          label: 'Pedirles a ambos que regresen otro día porque hay mucha gente',
          iconShape: 'DIAMOND',
          colorTone: 'INDIGO',
          scoreWeight: 25,
          decisionTag: 'derivó clientes fuera de tienda ante pico de demanda'
        }
      ]
    }
  ];
}

function getInitialState(): StoredState {
  const now = new Date().toISOString();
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
        salary_band: 'S/ 1,350 + Bono de Caja + Beneficios de Ley',
        branches: ['Sede Independencia', 'Sede Miraflores', 'Sede Ate'],
        prefilter_count: 14,
        prefilter_cap: 750,
        created_at: now
      },
      {
        code: 'ALM-CALLAO02',
        tenant_id: 'TENANT_DEMO_PE',
        title: 'Auxiliar de Almacén, Picking y Despacho',
        role_template: 'ALMACEN_PICKING',
        company_name: 'Cadenas Retail & Logística Andina S.A.C.',
        company_ruc: '20609841201',
        shift_label: 'Turno Mañana Fijo (7:00 a.m. - 3:45 p.m.)',
        salary_band: 'S/ 1,420 + Horas Extras de Ley + Alimentación',
        branches: ['Sede Ate', 'Sede Independencia', 'Sede Miraflores'],
        prefilter_count: 9,
        prefilter_cap: 750,
        created_at: now
      }
    ],
    candidates: [
      {
        assessmentId: 'ev_rosa_49',
        candidateUuid: 'cand-rosa-49',
        isArcoAnonymized: false,
        fullName: 'Rosa Elena Quispe Huamán (49 años)',
        phoneMasked: '+51 987 *** 309',
        assignedBranch: 'Sede Independencia',
        conadisOptInBadge: null,
        vacancyCode: 'CAJA-LIMA01',
        sourceUtm: 'ENLACE_WHATSAPP',
        conscientiousnessScore: 100,
        attentionScore: 100,
        pressureScore: 92,
        barsScore: 90,
        overallFitScore: 96,
        fitBand: 'HIGH',
        discrepancyFlag: false,
        overqualificationNote: false,
        mirrorQuestion:
          'Pregunta Espejo (Anti-Suplantación): "En su evaluación conversacional vimos que usted registró con transparencia el descuadre de efectivo al cierre. ¿Me cuenta qué tomó en cuenta en ese momento?"',
        starQuestions: [
          'STAR Normas: "Cuénteme de alguna ocasión en que tenía prisa por cerrar turno y detectó una diferencia. ¿Qué hizo?"',
          'STAR Presión Operativa: "Describa el turno más cargado que le tocó atender. ¿Cómo decidió qué priorizar?"'
        ],
        onboardingTip:
          'Guía Primeros 30 Días: Acompañar estándares de cuadre y priorización en los días 3, 7 y 15 con checklist claro.',
        sanitizedTranscript:
          'Primero verifico con calma el billete según protocolo, le explico con respeto al cliente y registro cualquier sobrante con el encargado.',
        sessionReliability: 'VALID',
        humanDecision: 'CONVOCADO_ENTREVISTA',
        humanOverrideNote: 'Perfil de alta confiabilidad operativa validado por Selección.',
        interviewSlot: 'Mañana · 9:30 a. m.',
        docsReady: 'DNI vigente + Certiadulto + Carné Sanidad',
        retention30d: 'RETAINED_30D',
        integrityHash: '9a72f10c84be31d2',
        createdAt: now
      },
      {
        assessmentId: 'ev_diego_23',
        candidateUuid: 'cand-diego-23',
        isArcoAnonymized: false,
        fullName: 'Diego Armando Rojas Mendoza',
        phoneMasked: '+51 944 *** 877',
        assignedBranch: 'Sede Ate',
        conadisOptInBadge: 'Opt-In Voluntario Ley 29973',
        vacancyCode: 'ALM-CALLAO02',
        sourceUtm: 'ENLACE_CORREO_RRHH',
        conscientiousnessScore: 100,
        attentionScore: 88,
        pressureScore: 90,
        barsScore: 84,
        overallFitScore: 91,
        fitBand: 'HIGH',
        discrepancyFlag: false,
        overqualificationNote: false,
        mirrorQuestion:
          'Pregunta Espejo (Anti-Suplantación): "En su evaluación conversacional vimos que usted respetó el pasillo de seguridad pese a la presión social del turno. ¿Cómo maneja cuando un compañero pide saltarse un paso?"',
        starQuestions: [
          'STAR Seguridad: "Cuénteme de una situación donde debía despachar rápido sin descuidar el orden del pasillo."',
          'STAR Exactitud: "¿Cómo verifica códigos parecidos cuando hay varios pedidos urgentes?"'
        ],
        onboardingTip:
          'Guía Primeros 30 Días: Asignar compañero tutor en recepción y despacho durante la primera semana.',
        sanitizedTranscript:
          'Reviso siempre el código interno antes de subir la paleta y despejo primero cualquier derrame en el pasillo por seguridad del equipo.',
        sessionReliability: 'VALID',
        humanDecision: 'PENDING_REVIEW',
        humanOverrideNote: '',
        interviewSlot: 'Jueves · 11:00 a. m.',
        docsReady: 'DNI vigente + Certijoven MTPE',
        retention30d: 'ACTIVE_TRACKING',
        integrityHash: '4c81e920b51a77e4',
        createdAt: now
      },
      {
        assessmentId: 'ev_kevin_20',
        candidateUuid: 'cand-kevin-20',
        isArcoAnonymized: false,
        fullName: 'Kevin Brayan Salazar Torres',
        phoneMasked: '+51 912 *** 501',
        assignedBranch: 'Sede Miraflores',
        conadisOptInBadge: null,
        vacancyCode: 'CAJA-LIMA01',
        sourceUtm: 'ENLACE_BOLSA_EMPLEO',
        conscientiousnessScore: 20,
        attentionScore: 15,
        pressureScore: 35,
        barsScore: 82,
        overallFitScore: 34,
        fitBand: 'OBSERVATION',
        discrepancyFlag: true,
        overqualificationNote: false,
        mirrorQuestion:
          'Pregunta Espejo (Anti-Suplantación): "En su evaluación conversacional vimos que usted omitió control de caja para evitar presión de la fila. ¿Cómo equilibra rapidez y control cuando hay cola?"',
        starQuestions: [
          'STAR Normas: "Cuénteme qué hace cuando un cliente lo apura para saltarse una revisión obligatoria."',
          'STAR Presión: "¿Cómo actúa cuando se acumulan reclamos en mostrador?"'
        ],
        onboardingTip:
          'Guía Primeros 30 Días: Reforzar protocolo estricto de arqueo y supervisión cercana en horas punta.',
        sanitizedTranscript: 'Escucho al cliente con calma y aplico el protocolo de revisión ordenadamente.',
        sessionReliability: 'VALID',
        humanDecision: 'PENDING_REVIEW',
        humanOverrideNote: '',
        interviewSlot: 'Viernes · 3:30 p. m.',
        docsReady: 'DNI vigente (pendiente Carné Sanidad)',
        retention30d: 'ACTIVE_TRACKING',
        integrityHash: '7b19d03ac84210fe',
        createdAt: now
      }
    ],
    auditLogs: [
      {
        log_id: 'log_init_1',
        tenant_id: 'TENANT_DEMO_PE',
        assessment_id: 'ev_rosa_49',
        actor_role: 'RECRUITER_HUMAN_IN_THE_LOOP',
        action_type: 'DECISION_CONVOCADO_ENTREVISTA',
        justification: 'Perfil de alta confiabilidad operativa validado por Selección.',
        candidateName: 'Rosa Elena Quispe Huamán (49 años)',
        vacancyCode: 'CAJA-LIMA01',
        created_at: now
      }
    ],
    sessions: {},
    leads: []
  };
}

let memoryFallback: StoredState | null = null;

function loadState(): StoredState {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.vacancies) && Array.isArray(parsed.candidates)) {
          memoryFallback = parsed;
          return parsed;
        }
      }
    }
  } catch {}
  if (memoryFallback) return memoryFallback;
  const initial = getInitialState();
  saveState(initial);
  return initial;
}

function saveState(state: StoredState) {
  memoryFallback = state;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {}
}

function enrichVacancy(v: any) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://dilmora.vercel.app';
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

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function scoreBarsText(cleanText: string): number {
  const lower = cleanText.toLowerCase();
  let score = 58;
  const keywords = ['calma', 'respeto', 'protocolo', 'verifico', 'reviso', 'encargado', 'orden', 'cliente', 'seguridad'];
  for (const kw of keywords) {
    if (lower.includes(kw)) score += 6;
  }
  if (cleanText.length >= 45) score += 6;
  return Math.min(100, score);
}

function handleLocalApi(url: string, init?: RequestInit): Response {
  const method = (init?.method || 'GET').toUpperCase();
  const body = init?.body ? JSON.parse(String(init.body)) : {};
  const state = loadState();
  const pathOnly = url.split('?')[0];

  // 1. GET /api/vacancies
  if (pathOnly === '/api/vacancies' && method === 'GET') {
    return jsonResponse({
      ok: true,
      vacancies: state.vacancies.map(enrichVacancy)
    });
  }

  // 2. POST /api/vacancies
  if (pathOnly === '/api/vacancies' && method === 'POST') {
    const { title, roleTemplate, shiftLabel, salaryBand, customScript } = body;
    if (!title || !String(title).trim()) {
      return jsonResponse({ ok: false, error: 'Ingresa el título del puesto.' }, 400);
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
      shift_label: String(shiftLabel || 'Turnos Rotativos Semanales (48h de ley)').trim(),
      salary_band: String(salaryBand || 'S/ 1,350 + Beneficios Completos de Ley').trim(),
      branches: ['Sede Independencia', 'Sede Miraflores', 'Sede Ate'],
      customScript: customScript || getDefaultScriptForTemplate(tpl),
      prefilter_count: 0,
      prefilter_cap: 750,
      created_at: new Date().toISOString()
    };
    state.vacancies.unshift(newVac);
    saveState(state);
    return jsonResponse({ ok: true, code });
  }

  // 2b. PUT /api/vacancies/:code
  const editVacMatch = pathOnly.match(/^\/api\/vacancies\/([^/]+)$/);
  if (editVacMatch && method === 'PUT') {
    const targetCode = decodeURIComponent(editVacMatch[1]);
    const vac = state.vacancies.find((v) => v.code === targetCode);
    if (!vac) return jsonResponse({ ok: false, error: 'VACANTE_NO_ENCONTRADA' }, 404);

    if (body.title) vac.title = String(body.title).trim().slice(0, 80);
    if (body.roleTemplate) {
      vac.role_template =
        body.roleTemplate === 'ALMACEN_PICKING' ? 'ALMACEN_PICKING' : 'CAJA_ATENCION';
    }
    if (body.shiftLabel) vac.shift_label = String(body.shiftLabel).trim().slice(0, 120);
    if (body.salaryBand) vac.salary_band = String(body.salaryBand).trim().slice(0, 80);
    if (body.customScript) vac.customScript = body.customScript;

    saveState(state);
    return jsonResponse({ ok: true, code: vac.code });
  }

  // 3. POST /api/candidate/start
  if (pathOnly === '/api/candidate/start' && method === 'POST') {
    const vac = state.vacancies.find((v) => v.code === body.vacancyCode) || state.vacancies[0];
    if (!vac) return jsonResponse({ ok: false, error: 'VACANTE_NO_ENCONTRADA' }, 404);
    vac.prefilter_count = Number(vac.prefilter_count || 0) + 1;

    const assignedBranch = matchNearestBranch(String(body.districtZone || 'Lima'), vac.branches || []);
    const sessionToken = `tok_${randomHex(16)}`;
    const internalTestlets = buildBrowserTestlets(
      vac.role_template,
      vac.customScript || getDefaultScriptForTemplate(vac.role_template)
    );

    state.sessions[sessionToken] = {
      sessionToken,
      vacancyCode: vac.code,
      roleTemplate: vac.role_template,
      fullName: String(body.fullName || 'Postulante').slice(0, 80),
      phoneMasked: maskPhone(String(body.phone || '+51987654321')),
      assignedBranch,
      conadisOptin: Boolean(body.conadisVoluntaryOptin),
      sourceUtm: String(body.sourceUtm || 'ENLACE_WHATSAPP'),
      internalTestlets,
      choices: {}
    };
    saveState(state);

    return jsonResponse({
      ok: true,
      sessionToken,
      assignedBranch,
      sourceUtm: String(body.sourceUtm || 'ENLACE_WHATSAPP')
    });
  }

  // 4. POST /api/sessions/:token/activate
  const actMatch = pathOnly.match(/^\/api\/sessions\/([^/]+)\/activate$/);
  if (actMatch && method === 'POST') {
    const sess = state.sessions[actMatch[1]];
    if (!sess) return jsonResponse({ ok: false, error: 'SESION_NO_ENCONTRADA' }, 404);
    const clientTestlets = sess.internalTestlets.map((t: any) => ({
      index: t.index,
      title: t.title,
      scenarioPrompt: t.scenarioPrompt,
      options: t.options.map((o: any) => ({
        opaqueId: o.opaqueId,
        label: o.label,
        iconShape: o.iconShape,
        colorTone: o.colorTone
      }))
    }));
    return jsonResponse({ ok: true, testlets: clientTestlets, lockedIndices: [] });
  }

  // 5. POST /api/sessions/:token/choice
  const choiceMatch = pathOnly.match(/^\/api\/sessions\/([^/]+)\/choice$/);
  if (choiceMatch && method === 'POST') {
    const sess = state.sessions[choiceMatch[1]];
    if (!sess) return jsonResponse({ ok: false, error: 'SESION_NO_ENCONTRADA' }, 404);
    const tIdx = Number(body.testletIndex ?? 0);
    const testlet = sess.internalTestlets.find((t: any) => t.index === tIdx);
    const chosen = testlet?.options.find((o: any) => o.opaqueId === body.opaqueId);
    if (chosen) {
      sess.choices[tIdx] = {
        scoreWeight: chosen.scoreWeight,
        decisionTag: chosen.decisionTag
      };
      saveState(state);
    }
    return jsonResponse({ ok: true, lockedIndices: Object.keys(sess.choices).map(Number) });
  }

  // 6. POST /api/transcript/sanitize-preview
  if (pathOnly === '/api/transcript/sanitize-preview' && method === 'POST') {
    const res = sanitizeTranscriptBrowser(String(body.rawText || ''));
    return jsonResponse({ ok: true, ...res });
  }

  // 7. POST /api/sessions/:token/complete
  const compMatch = pathOnly.match(/^\/api\/sessions\/([^/]+)\/complete$/);
  if (compMatch && method === 'POST') {
    const sess = state.sessions[compMatch[1]];
    if (!sess) return jsonResponse({ ok: false, error: 'SESION_NO_ACTIVA' }, 400);

    const attentionScore = sess.choices[0]?.scoreWeight ?? 85;
    const conscientiousnessScore = sess.choices[1]?.scoreWeight ?? 90;
    const pressureScore = sess.choices[2]?.scoreWeight ?? 85;
    const sanitized = sanitizeTranscriptBrowser(String(body.confirmedTranscript || ''));
    const barsScore = scoreBarsText(sanitized.cleanText);

    const simComposite = Math.round(
      conscientiousnessScore * 0.4 + attentionScore * 0.32 + pressureScore * 0.28
    );
    const overallFitScore = Math.round(simComposite * 0.82 + barsScore * 0.18);
    const fitBand =
      overallFitScore >= 78 ? 'HIGH' : overallFitScore >= 54 ? 'MEDIUM' : 'OBSERVATION';
    const discrepancyFlag = Math.abs(simComposite - barsScore) >= 42;
    const actionTag =
      sess.choices[1]?.decisionTag || sess.choices[0]?.decisionTag || 'priorizó el protocolo operativo';

    const candidateStrengthsFeedback =
      overallFitScore >= 78
        ? 'Destacaste por tu apego a los procedimientos, serenidad frente a momentos de alta demanda y claridad al comunicar acuerdos.'
        : 'Gracias por completar tu entrevista. Mostraste disposición operativa y comunicación respetuosa para el puesto.';

    const assessmentId = `ev_${randomHex(10)}`;
    const newCandidate = {
      assessmentId,
      candidateUuid: `cand_${randomHex(8)}`,
      isArcoAnonymized: false,
      fullName: sess.fullName,
      phoneMasked: sess.phoneMasked,
      assignedBranch: sess.assignedBranch,
      conadisOptInBadge: sess.conadisOptin ? 'Opt-In Voluntario Ley 29973' : null,
      vacancyCode: sess.vacancyCode,
      sourceUtm: String(body.sourceUtm || sess.sourceUtm || 'ENLACE_WHATSAPP'),
      conscientiousnessScore,
      attentionScore,
      pressureScore,
      barsScore,
      overallFitScore,
      fitBand,
      discrepancyFlag,
      overqualificationNote: false,
      mirrorQuestion: `Pregunta Espejo (Anti-Suplantación): "En su evaluación conversacional vimos que usted ${actionTag}. ¿Me cuenta brevemente qué tomó en cuenta para elegir esa acción?"`,
      starQuestions: [
        'STAR Normas: "Cuénteme de alguna ocasión en que tenía prisa por cerrar turno y detectó una diferencia. ¿Qué hizo?"',
        'STAR Presión Operativa: "Describa el turno más cargado que le tocó atender. ¿Cómo decidió qué priorizar?"'
      ],
      onboardingTip:
        'Guía Primeros 30 Días: Acompañar estándares de cuadre y priorización en los días 3, 7 y 15 con checklist claro.',
      sanitizedTranscript: sanitized.cleanText,
      sessionReliability: 'VALID',
      humanDecision: 'PENDING_REVIEW',
      humanOverrideNote: '',
      interviewSlot: String(body.interviewSlot || 'Mañana · 9:30 a. m.'),
      docsReady: String(body.docsReady || 'DNI vigente + Certiadulto'),
      retention30d: 'ACTIVE_TRACKING',
      integrityHash: randomHex(16),
      createdAt: new Date().toISOString()
    };

    state.candidates.unshift(newCandidate);
    saveState(state);

    return jsonResponse({
      ok: true,
      assessmentId,
      candidateStrengthsFeedback,
      fitBand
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
    return jsonResponse({
      ok: true,
      candidates: state.candidates,
      auditLogs: enrichedLogs
    });
  }

  // 8b. GET /api/dashboard/snapshot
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
    return jsonResponse({
      ok: true,
      vacancies: state.vacancies.map(enrichVacancy),
      candidates: state.candidates,
      auditLogs: enrichedLogs
    });
  }

  // 9. POST /api/dashboard/human-decision
  if (pathOnly === '/api/dashboard/human-decision' && method === 'POST') {
    const { assessmentId, decision, justification } = body;
    if (!assessmentId || !decision || String(justification || '').trim().length < 6) {
      return jsonResponse({ ok: false, error: 'Ingresa al menos 6 caracteres de justificación.' }, 400);
    }
    const cand = state.candidates.find((c) => c.assessmentId === assessmentId);
    if (cand) {
      cand.humanDecision = String(decision);
      cand.humanOverrideNote = String(justification).trim().slice(0, 240);
      state.auditLogs.unshift({
        log_id: `log_${randomHex(8)}`,
        tenant_id: 'TENANT_DEMO_PE',
        assessment_id: assessmentId,
        actor_role: 'RECRUITER_HUMAN_IN_THE_LOOP',
        action_type: `DECISION_${decision}`,
        justification: cand.humanOverrideNote,
        candidateName: cand.fullName,
        vacancyCode: cand.vacancyCode,
        created_at: new Date().toISOString()
      });
      saveState(state);
    }
    return jsonResponse({ ok: true });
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
      saveState(state);
    }
    return jsonResponse({ ok: true, deletedPii: true });
  }

  // 11. POST /api/leads
  if (pathOnly === '/api/leads' && method === 'POST') {
    const leadId = `lead_${randomHex(8)}`;
    state.leads.unshift({ leadId, ...body, createdAt: new Date().toISOString() });
    saveState(state);
    return jsonResponse({ ok: true, leadId });
  }

  // 12. POST /api/sync
  if (pathOnly === '/api/sync' && method === 'POST') {
    return jsonResponse({ ok: true, syncedCandidates: 0, syncedVacancies: 0 });
  }

  return jsonResponse({ ok: false, error: 'ENDPOINT_NOT_FOUND' }, 404);
}

const CRDT_SNAPSHOT_KEY = 'dilora_crdt_snapshot_v2';
const SEED_EPOCH = '2026-01-01T10:00:00.000Z';

interface CrdtSnapshot {
  vacancies: any[];
  candidates: any[];
  auditLogs: any[];
}

let memoryCrdt: CrdtSnapshot | null = null;

function loadCrdtSnapshot(): CrdtSnapshot {
  if (memoryCrdt) return memoryCrdt;
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(CRDT_SNAPSHOT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.candidates) && Array.isArray(parsed.vacancies)) {
          memoryCrdt = {
            vacancies: parsed.vacancies,
            candidates: parsed.candidates,
            auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : []
          };
          return memoryCrdt;
        }
      }
    }
  } catch {}
  memoryCrdt = { vacancies: [], candidates: [], auditLogs: [] };
  return memoryCrdt;
}

function saveCrdtSnapshot(snap: CrdtSnapshot) {
  memoryCrdt = snap;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CRDT_SNAPSHOT_KEY, JSON.stringify(snap));
    }
  } catch {}
}

/**
 * Fusión monotónica CRDT (LWW-Element-Set por updatedAt):
 * Garantiza que aunque Vercel balancee entre múltiples contenedores Serverless,
 * ningún candidato, entrevista agendada, vacante editada o decisión humana desaparezca ni parpadee.
 */
export function mergeSnapshotsMonotonic(
  known: CrdtSnapshot,
  incoming: CrdtSnapshot
): { merged: CrdtSnapshot; serverNeedsHeal: boolean } {
  let serverNeedsHeal = false;

  // 1. Vacantes (clave = code)
  const vacMap = new Map<string, any>();
  for (const v of incoming.vacancies || []) {
    if (v?.code) vacMap.set(v.code, v);
  }
  for (const kv of known.vacancies || []) {
    if (!kv?.code) continue;
    const sv = vacMap.get(kv.code);
    if (!sv) {
      vacMap.set(kv.code, kv);
      serverNeedsHeal = true;
    } else {
      const kTs = String(kv.updatedAt || kv.created_at || SEED_EPOCH);
      const sTs = String(sv.updatedAt || sv.created_at || SEED_EPOCH);
      if (kTs > sTs) {
        vacMap.set(kv.code, { ...sv, ...kv });
        serverNeedsHeal = true;
      }
    }
  }
  const mergedVacancies = Array.from(vacMap.values()).map(enrichVacancy);

  // 2. Candidatos (clave = assessmentId)
  const candMap = new Map<string, any>();
  for (const c of incoming.candidates || []) {
    if (c?.assessmentId) candMap.set(c.assessmentId, c);
  }
  for (const kc of known.candidates || []) {
    if (!kc?.assessmentId) continue;
    const sc = candMap.get(kc.assessmentId);
    if (!sc) {
      candMap.set(kc.assessmentId, kc);
      serverNeedsHeal = true;
    } else {
      const kTs = String(kc.updatedAt || kc.createdAt || SEED_EPOCH);
      const sTs = String(sc.updatedAt || sc.createdAt || SEED_EPOCH);
      if (kTs > sTs || (kc.isArcoAnonymized && !sc.isArcoAnonymized)) {
        candMap.set(kc.assessmentId, { ...sc, ...kc });
        serverNeedsHeal = true;
      }
    }
  }
  const mergedCandidates = Array.from(candMap.values()).sort((a, b) => {
    const ta = String(a.createdAt || SEED_EPOCH);
    const tb = String(b.createdAt || SEED_EPOCH);
    if (tb !== ta) return tb.localeCompare(ta);
    return String(a.assessmentId).localeCompare(String(b.assessmentId));
  });

  // 3. Logs de auditoría (clave = log_id)
  const logMap = new Map<string, any>();
  for (const l of incoming.auditLogs || []) {
    if (l?.log_id) logMap.set(l.log_id, l);
  }
  for (const kl of known.auditLogs || []) {
    if (!kl?.log_id) continue;
    if (!logMap.has(kl.log_id)) {
      logMap.set(kl.log_id, kl);
      serverNeedsHeal = true;
    }
  }
  const mergedLogs = Array.from(logMap.values()).sort((a, b) =>
    String(b.created_at || '').localeCompare(String(a.created_at || ''))
  );

  return {
    merged: {
      vacancies: mergedVacancies,
      candidates: mergedCandidates,
      auditLogs: mergedLogs
    },
    serverNeedsHeal
  };
}

export async function apiFetch(url: string, init?: RequestInit): Promise<Response> {
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      ...init
    });
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      // Write-through CRDT local en mutaciones para reflejo inmediato sin esperar a otros contenedores
      const method = (init?.method || 'GET').toUpperCase();
      if (method !== 'GET') {
        try {
          const cloned = await res.clone().json();
          if (cloned?.ok) {
            const cur = loadCrdtSnapshot();
            if (cloned.candidate?.assessmentId) {
              const { merged } = mergeSnapshotsMonotonic(cur, {
                vacancies: [],
                candidates: [cloned.candidate],
                auditLogs: []
              });
              saveCrdtSnapshot(merged);
            } else if (cloned.vacancy?.code) {
              const { merged } = mergeSnapshotsMonotonic(cur, {
                vacancies: [cloned.vacancy],
                candidates: [],
                auditLogs: []
              });
              saveCrdtSnapshot(merged);
            } else if (url.includes('/api/dashboard/human-decision') && init?.body) {
              const reqBody = JSON.parse(String(init.body));
              const nowIso = cloned.updatedAt || new Date().toISOString();
              const updatedCandidates = cur.candidates.map((c) =>
                c.assessmentId === reqBody.assessmentId
                  ? {
                      ...c,
                      humanDecision: reqBody.decision,
                      humanOverrideNote: String(reqBody.justification || '').trim(),
                      updatedAt: nowIso
                    }
                  : c
              );
              saveCrdtSnapshot({ ...cur, candidates: updatedCandidates });
            } else if (url.includes('/api/privacy/arco-delete') && init?.body) {
              const reqBody = JSON.parse(String(init.body));
              const nowIso = new Date().toISOString();
              const updatedCandidates = cur.candidates.map((c) =>
                c.candidateUuid === reqBody.candidateUuid
                  ? {
                      ...c,
                      candidateUuid: null,
                      isArcoAnonymized: true,
                      fullName: 'Registro Anonimizado (Derecho ARCO Ley 29733)',
                      phoneMasked: '---',
                      assignedBranch: 'Estadística Anónima',
                      updatedAt: nowIso
                    }
                  : c
              );
              saveCrdtSnapshot({ ...cur, candidates: updatedCandidates });
            }
          }
        } catch {}
      }
      return res;
    }
  } catch {
    // Si el servidor Express/Cloud no está disponible (p. ej. test unitario local sin red), usa el motor local persistente
  }
  return handleLocalApi(url, init);
}

let healInFlight = false;

/**
 * Obtiene el estado completo del CRM en 1 sola llamada atómica (/api/dashboard/snapshot),
 * aplica fusión monotónica CRDT contra el estado conocido para evitar parpadeos entre contenedores
 * y repara automáticamente en segundo plano cualquier contenedor Serverless rezagado (/api/sync).
 */
export async function fetchDashboardSnapshot(): Promise<{
  ok: boolean;
  vacancies: any[];
  candidates: any[];
  auditLogs: any[];
}> {
  const res = await apiFetch('/api/dashboard/snapshot');
  const data = await res.json();
  if (!data?.ok) {
    const fallback = loadCrdtSnapshot();
    return { ok: true, ...fallback };
  }

  const known = loadCrdtSnapshot();
  const { merged, serverNeedsHeal } = mergeSnapshotsMonotonic(known, {
    vacancies: data.vacancies || [],
    candidates: data.candidates || [],
    auditLogs: data.auditLogs || []
  });
  saveCrdtSnapshot(merged);

  if (serverNeedsHeal && !healInFlight && typeof window !== 'undefined') {
    healInFlight = true;
    fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vacancies: merged.vacancies,
        candidates: merged.candidates,
        auditLogs: merged.auditLogs
      })
    })
      .catch(() => {})
      .finally(() => {
        healInFlight = false;
      });
  }

  return {
    ok: true,
    vacancies: merged.vacancies,
    candidates: merged.candidates,
    auditLogs: merged.auditLogs
  };
}

let syncTriggered = false;

/**
 * Si el usuario llenó previamente una postulación o creó una vacante cuando el navegador operaba en caché local,
 * sincroniza automáticamente esos registros hacia el backend Cloud compartido de Vercel (/api/sync).
 */
export async function syncBrowserCacheToCloud(): Promise<void> {
  if (syncTriggered || typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  syncTriggered = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    const localCandidates = Array.isArray(parsed?.candidates)
      ? parsed.candidates.filter((c: any) => c?.assessmentId && !String(c.assessmentId).startsWith('ev_seed_'))
      : [];
    const localVacancies = Array.isArray(parsed?.vacancies) ? parsed.vacancies : [];

    if (localCandidates.length === 0 && localVacancies.length <= 2) return;

    const known = loadCrdtSnapshot();
    const { merged } = mergeSnapshotsMonotonic(known, {
      vacancies: localVacancies,
      candidates: localCandidates,
      auditLogs: []
    });
    saveCrdtSnapshot(merged);

    await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        candidates: localCandidates,
        vacancies: localVacancies
      })
    });
  } catch {
    // Ignorar silenciosamente si no hay red
  }
}
