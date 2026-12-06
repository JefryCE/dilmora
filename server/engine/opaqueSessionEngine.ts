import crypto from 'node:crypto';

/**
 * Motor Server-Side de Sesiones con IDs Opacos y Protección Anti-Exploit (Regla de Oro 2 y 4)
 * - El cliente navegador JAMÁS recibe qué opción es la correcta.
 * - El GET automático del Link Preview Crawler de WhatsApp NO consume el token.
 * - Forzar <8 FPS o Modo Avión otorga como máximo 1 reintento técnico, conservando cerrados
 *   los testlets ya completados y rotando la semilla aleatoria.
 */

export interface ClientOptionView {
  opaqueId: string;
  label: string;
  iconShape: 'CIRCLE' | 'TRIANGLE' | 'DIAMOND'; // Redundancia geométrica para daltonismo
  colorTone: 'EMERALD' | 'INDIGO' | 'AMBER';
}

export interface ClientTestletView {
  index: 0 | 1 | 2;
  title: string;
  scenarioPrompt: string;
  options: ClientOptionView[];
}

interface InternalOptionRule extends ClientOptionView {
  construct: 'ATTENTION' | 'CONSCIENTIOUSNESS' | 'PRESSURE';
  scoreWeight: number; // Secreto en servidor: 100 (óptimo), 55 (parcial), 15 (impulsivo/riesgoso)
  decisionTag: string;
}

export interface ServerSessionState {
  token: string;
  tenantId: string;
  vacancyCode: string;
  roleTemplate: 'CAJA_ATENCION' | 'ALMACEN_PICKING';
  candidateUuid: string;
  modality: 'VISUAL_3D' | 'ACCESSIBLE_ASSISTED'; // Oculto al reclutador (Modality-Blindness)
  activatedByHuman: boolean;
  retryUsed: boolean;
  seedVersion: number;
  lockedTestlets: Record<number, { chosenOpaqueId: string; scoreWeight: number; decisionTag: string }>;
  generatedTestlets: Array<{
    index: 0 | 1 | 2;
    title: string;
    scenarioPrompt: string;
    options: InternalOptionRule[];
  }>;
  createdAtMs: number;
}

const sessionStore = new Map<string, ServerSessionState>();

function buildTestletsForSeed(
  roleTemplate: 'CAJA_ATENCION' | 'ALMACEN_PICKING',
  seedVersion: number
): ServerSessionState['generatedTestlets'] {
  const mkId = (idx: number, slot: number) =>
    `obj_${crypto.createHash('md5').update(`${roleTemplate}:${seedVersion}:${idx}:${slot}:${crypto.randomUUID()}`).digest('hex').slice(0, 8)}`;

  if (roleTemplate === 'ALMACEN_PICKING') {
    const variantOrderNote = seedVersion === 1 ? 'Lote #A-409 (Frágil · Prioridad Médica)' : 'Lote #B-712 (Cadena de Frío · Urgente)';
    return [
      {
        index: 0,
        title: 'Escena 1/3 · Verificación Exacta en Despacho',
        scenarioPrompt: `Debes despachar el ${variantOrderNote}. Detectas que una caja tiene etiqueta borrosa aunque el camión ya toca bocina.`,
        options: shuffleOptions([
          {
            opaqueId: mkId(0, 1),
            label: 'Escanear código interno y re-etiquetar antes de subirla (12 s)',
            iconShape: 'CIRCLE',
            colorTone: 'EMERALD',
            construct: 'ATTENTION',
            scoreWeight: 100,
            decisionTag: 'verificó el código interno antes de despachar bajo presión de bocina'
          },
          {
            opaqueId: mkId(0, 2),
            label: 'Subirla rápido guiándote solo por el tamaño parecido de la caja',
            iconShape: 'TRIANGLE',
            colorTone: 'AMBER',
            construct: 'ATTENTION',
            scoreWeight: 15,
            decisionTag: 'priorizó velocidad asumiendo el contenido sin validar etiqueta'
          },
          {
            opaqueId: mkId(0, 3),
            label: 'Dejar el pedido afuera sin avisar para no retrasar la salida',
            iconShape: 'DIAMOND',
            colorTone: 'INDIGO',
            construct: 'ATTENTION',
            scoreWeight: 45,
            decisionTag: 'omitió el despacho del paquete dudoso sin escalar alerta'
          }
        ])
      },
      {
        index: 1,
        title: 'Escena 2/3 · Apego a Normas en Hora Punta',
        scenarioPrompt: 'Un compañero te pide dejar una paleta en el pasillo de evacuación solo por 5 minutos para terminar temprano.',
        options: shuffleOptions([
          {
            opaqueId: mkId(1, 1),
            label: 'Ubicarla en la zona demarcada amarilla aunque tome 1 minuto extra',
            iconShape: 'CIRCLE',
            colorTone: 'EMERALD',
            construct: 'CONSCIENTIOUSNESS',
            scoreWeight: 100,
            decisionTag: 'respetó el pasillo de seguridad pese a la presión social del turno'
          },
          {
            opaqueId: mkId(1, 2),
            label: 'Aceptar dejarla bloqueando el pasillo porque "nadie está mirando"',
            iconShape: 'TRIANGLE',
            colorTone: 'AMBER',
            construct: 'CONSCIENTIOUSNESS',
            scoreWeight: 15,
            decisionTag: 'aceptó un atajo inseguro bloqueando ruta crítica'
          },
          {
            opaqueId: mkId(1, 3),
            label: 'Detener toda la carga hasta que llegue el jefe de turno',
            iconShape: 'DIAMOND',
            colorTone: 'INDIGO',
            construct: 'CONSCIENTIOUSNESS',
            scoreWeight: 60,
            decisionTag: 'escaló la situación deteniendo el flujo operativo'
          }
        ])
      },
      {
        index: 2,
        title: 'Escena 3/3 · Priorización Simultánea Bajo Presión',
        scenarioPrompt: 'Suenan 3 alertas a la vez: (A) derrame líquido en pasillo, (B) correo administrativo y (C) conteo rutinario de cajas vacías.',
        options: shuffleOptions([
          {
            opaqueId: mkId(2, 1),
            label: 'Señalizar/limpiar primero el derrame en pasillo y luego retomar despacho',
            iconShape: 'CIRCLE',
            colorTone: 'EMERALD',
            construct: 'PRESSURE',
            scoreWeight: 100,
            decisionTag: 'contuvo primero el riesgo físico inmediato antes de tareas secundarias'
          },
          {
            opaqueId: mkId(2, 2),
            label: 'Terminar de contar cajas vacías e ignorar el piso mojado',
            iconShape: 'TRIANGLE',
            colorTone: 'AMBER',
            construct: 'PRESSURE',
            scoreWeight: 20,
            decisionTag: 'postergó una condición riesgosa por una tarea rutinaria menor'
          },
          {
            opaqueId: mkId(2, 3),
            label: 'Ir a revisar primero el correo administrativo en oficina',
            iconShape: 'DIAMOND',
            colorTone: 'INDIGO',
            construct: 'PRESSURE',
            scoreWeight: 35,
            decisionTag: 'atendió una tarea administrativa no urgente durante una alerta en piso'
          }
        ])
      }
    ];
  }

  // Escenario por defecto: CAJA_ATENCION (Retail / Tiendas / Gastronomía)
  const promoCode = seedVersion === 1 ? 'Cupón 2x1 vencido ayer' : 'Billete de S/ 100 con textura dudosa';
  return [
    {
      index: 0,
      title: 'Escena 1/3 · Exactitud de Caja en Hora Punta',
      scenarioPrompt: `Hay 6 clientes en fila y el cliente frente a ti entrega un ${promoCode} insistiendo en que estás demorando la cola.`,
      options: shuffleOptions([
        {
          opaqueId: mkId(0, 1),
          label: 'Verificar con calma según protocolo y explicarle con amabilidad en 10 segundos',
          iconShape: 'CIRCLE',
          colorTone: 'EMERALD',
          construct: 'ATTENTION',
          scoreWeight: 100,
          decisionTag: 'aplicó el protocolo de verificación en caja con trato sereno pese a la fila'
        },
        {
          opaqueId: mkId(0, 2),
          label: 'Pasarlo sin revisar para que la fila avance rápido',
          iconShape: 'TRIANGLE',
          colorTone: 'AMBER',
          construct: 'ATTENTION',
          scoreWeight: 15,
          decisionTag: 'omitió control de caja para evitar presión de la fila'
        },
        {
          opaqueId: mkId(0, 3),
          label: 'Discutir en voz alta frente a los demás clientes',
          iconShape: 'DIAMOND',
          colorTone: 'INDIGO',
          construct: 'ATTENTION',
          scoreWeight: 20,
          decisionTag: 'escaló el conflicto verbal frente a clientes en hora punta'
        }
      ])
    },
    {
      index: 1,
      title: 'Escena 2/3 · Integridad y Apego a Procesos',
      scenarioPrompt: 'Al cerrar turno encuentras un sobrante de S/ 20 que no figura en el ticket rápido y nadie más está en el mostrador.',
      options: shuffleOptions([
        {
          opaqueId: mkId(1, 1),
          label: 'Registrar el sobrante en el cuadre oficial y reportarlo al encargado',
          iconShape: 'CIRCLE',
          colorTone: 'EMERALD',
          construct: 'CONSCIENTIOUSNESS',
          scoreWeight: 100,
          decisionTag: 'registró con transparencia el descuadre de efectivo al cierre'
        },
        {
          opaqueId: mkId(1, 2),
          label: 'Guardarlo aparte sin registrarlo "por si mañana falta sencillo"',
          iconShape: 'DIAMOND',
          colorTone: 'INDIGO',
          construct: 'CONSCIENTIOUSNESS',
          scoreWeight: 40,
          decisionTag: 'manejó una caja paralela informal fuera de registro oficial'
        },
        {
          opaqueId: mkId(1, 3),
          label: 'Ignorar el descuadre y cerrar el sistema sin anotar observaciones',
          iconShape: 'TRIANGLE',
          colorTone: 'AMBER',
          construct: 'CONSCIENTIOUSNESS',
          scoreWeight: 15,
          decisionTag: 'cerró turno omitiendo reportar diferencia en arqueo'
        }
      ])
    },
    {
      index: 2,
      title: 'Escena 3/3 · Priorización y Trato Bajo Presión',
      scenarioPrompt: 'Al mismo tiempo: (A) un adulto mayor pide ayuda con su pedido, (B) llega mercadería que aún no urge reponer y (C) suena un reclamo en mostrador.',
      options: shuffleOptions([
        {
          opaqueId: mkId(2, 1),
          label: 'Escuchar y encauzar el reclamo/adulto mayor con respeto antes de ordenar estantes',
          iconShape: 'CIRCLE',
          colorTone: 'EMERALD',
          construct: 'PRESSURE',
          scoreWeight: 100,
          decisionTag: 'priorizó la atención humana crítica en mostrador sobre reposición secundaria'
        },
        {
          opaqueId: mkId(2, 2),
          label: 'Darles la espalda para ordenar primero las cajas del estante',
          iconShape: 'TRIANGLE',
          colorTone: 'AMBER',
          construct: 'PRESSURE',
          scoreWeight: 20,
          decisionTag: 'desatendió a clientes presentes por una tarea operativa postergable'
        },
        {
          opaqueId: mkId(2, 3),
          label: 'Pedirles a ambos que regresen otro día porque hay mucha gente',
          iconShape: 'DIAMOND',
          colorTone: 'INDIGO',
          construct: 'PRESSURE',
          scoreWeight: 25,
          decisionTag: 'derivó clientes fuera de tienda ante pico de demanda'
        }
      ])
    }
  ];
}

function shuffleOptions<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createAssessmentSession(params: {
  tenantId: string;
  vacancyCode: string;
  roleTemplate: 'CAJA_ATENCION' | 'ALMACEN_PICKING';
  candidateUuid: string;
  modality: 'VISUAL_3D' | 'ACCESSIBLE_ASSISTED';
}): string {
  const token = `kn_${crypto.randomBytes(16).toString('hex')}`;
  sessionStore.set(token, {
    token,
    tenantId: params.tenantId,
    vacancyCode: params.vacancyCode,
    roleTemplate: params.roleTemplate,
    candidateUuid: params.candidateUuid,
    modality: params.modality,
    activatedByHuman: false,
    retryUsed: false,
    seedVersion: 1,
    lockedTestlets: {},
    generatedTestlets: buildTestletsForSeed(params.roleTemplate, 1),
    createdAtMs: Date.now()
  });
  return token;
}

/**
 * Parche Técnico Crítico: El previsualizador de enlaces de WhatsApp (GET + User-Agent WhatsApp)
 * jamás quema el token. Solo un POST humano explícito activa la sesión.
 */
export function inspectSessionPreviewSafe(token: string, userAgent = ''): {
  valid: boolean;
  crawlerIgnored: boolean;
  roleTemplate?: 'CAJA_ATENCION' | 'ALMACEN_PICKING';
} {
  const session = sessionStore.get(token);
  if (!session) return { valid: false, crawlerIgnored: false };

  if (/WhatsApp|facebookexternalhit|TelegramBot|Twitterbot|Slackbot/i.test(userAgent)) {
    return { valid: true, crawlerIgnored: true, roleTemplate: session.roleTemplate };
  }

  return { valid: true, crawlerIgnored: false, roleTemplate: session.roleTemplate };
}

export function activateSessionHumanPost(
  token: string,
  userAgent = ''
): { ok: boolean; reason?: string; testlets?: ClientTestletView[]; lockedIndices?: number[] } {
  if (/WhatsApp|facebookexternalhit|TelegramBot/i.test(userAgent)) {
    return { ok: false, reason: 'CRAWLER_CANNOT_ACTIVATE_SESSION' };
  }

  const session = sessionStore.get(token);
  if (!session) return { ok: false, reason: 'SESSION_NOT_FOUND' };

  session.activatedByHuman = true;
  return {
    ok: true,
    testlets: sanitizeTestletsForClient(session),
    lockedIndices: Object.keys(session.lockedTestlets).map(Number)
  };
}

export function recordTestletChoice(
  token: string,
  testletIndex: 0 | 1 | 2,
  opaqueId: string
): { ok: boolean; error?: string } {
  const session = sessionStore.get(token);
  if (!session || !session.activatedByHuman) return { ok: false, error: 'SESSION_INACTIVE' };

  // Si el testlet ya fue respondido antes de un corte, está bloqueado contra edición (Anti-Exploit Modo Avión)
  if (session.lockedTestlets[testletIndex]) {
    return { ok: false, error: 'TESTLET_ALREADY_LOCKED' };
  }

  const testlet = session.generatedTestlets.find((t) => t.index === testletIndex);
  const option = testlet?.options.find((o) => o.opaqueId === opaqueId);
  if (!option) return { ok: false, error: 'INVALID_OPAQUE_TARGET' };

  session.lockedTestlets[testletIndex] = {
    chosenOpaqueId: opaqueId,
    scoreWeight: option.scoreWeight,
    decisionTag: option.decisionTag
  };
  return { ok: true };
}

/**
 * Regla de Oro 2 + Parche Quirúrgico v2.0:
 * Si cae a <8 FPS o hay micro-corte de red, se permite MÁXIMO 1 reintento técnico,
 * conservando bloqueados los testlets ya respondidos y cambiando la semilla de los pendientes.
 */
export function requestTechnicalRetry(
  token: string,
  measuredFps: number
): { allowed: boolean; reason?: string; testlets?: ClientTestletView[]; lockedIndices?: number[] } {
  const session = sessionStore.get(token);
  if (!session) return { allowed: false, reason: 'SESSION_NOT_FOUND' };
  if (session.retryUsed) {
    return { allowed: false, reason: 'MAX_ONE_TECHNICAL_RETRY_EXCEEDED' };
  }
  if (measuredFps >= 12) {
    return { allowed: false, reason: 'FPS_HEALTHY_NO_RETRY_NEEDED' };
  }

  session.retryUsed = true;
  session.seedVersion = 2;
  const rotated = buildTestletsForSeed(session.roleTemplate, 2);

  // Conservar intactos los testlets ya cerrados antes de la caída
  session.generatedTestlets = rotated.map((t) =>
    session.lockedTestlets[t.index] ? session.generatedTestlets[t.index] : t
  );

  return {
    allowed: true,
    testlets: sanitizeTestletsForClient(session),
    lockedIndices: Object.keys(session.lockedTestlets).map(Number)
  };
}

export function getInternalSession(token: string): ServerSessionState | undefined {
  return sessionStore.get(token);
}

function sanitizeTestletsForClient(session: ServerSessionState): ClientTestletView[] {
  return session.generatedTestlets.map((t) => ({
    index: t.index,
    title: t.title,
    scenarioPrompt: t.scenarioPrompt,
    // JAMÁS enviamos scoreWeight ni construct al navegador cliente
    options: t.options.map(({ opaqueId, label, iconShape, colorTone }) => ({
      opaqueId,
      label,
      iconShape,
      colorTone
    }))
  }));
}
