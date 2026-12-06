import crypto from 'node:crypto';
import { ServerSessionState } from './opaqueSessionEngine.js';
import { sanitizeCandidateTranscript } from './privacySanitizer.js';

export interface PsychometricEvaluationOutput {
  conscientiousnessScore: number;
  attentionScore: number;
  pressureScore: number;
  barsScore: number;
  overallFitScore: number;
  fitBand: 'HIGH' | 'MEDIUM' | 'OBSERVATION';
  discrepancyFlag: boolean;
  overqualificationNote: boolean;
  mirrorQuestion: string;
  starQuestions: string[];
  onboardingTip: string;
  candidateStrengthsFeedback: string;
  sanitizedTranscript: string;
  integrityHash: string;
}

/**
 * Evaluación BARS determinista sobre texto limpio y anonimizado:
 * - Cero biometría vocal (no evalúa acento, timbre, edad ni género).
 * - Nunca penaliza la sobrecalificación en el score algorítmico (Parche Quirúrgico #4).
 * - Equipara escala entre Modo Visual 3D y Modo Accesible Asistido (Ceguera de Modalidad).
 */
export function computeDeterministicEvaluation(
  session: ServerSessionState,
  rjpComfort: number,
  confirmedTranscript: string
): PsychometricEvaluationOutput {
  const t0 = session.lockedTestlets[0]?.scoreWeight ?? 50;
  const t1 = session.lockedTestlets[1]?.scoreWeight ?? 50;
  const t2 = session.lockedTestlets[2]?.scoreWeight ?? 50;

  const sanitized = sanitizeCandidateTranscript(confirmedTranscript);
  const barsScore = scoreBarsRubricDeterministic(sanitized.cleanText);

  const attentionScore = Math.round(t0);
  const conscientiousnessScore = Math.round(t1);
  const pressureScore = Math.round(t2);

  // Peso 82% simulación conductual ECD + 18% respuesta situacional BARS confirmada
  const simComposite = Math.round(conscientiousnessScore * 0.40 + attentionScore * 0.32 + pressureScore * 0.28);
  const overallFitScore = Math.round(simComposite * 0.82 + barsScore * 0.18);

  const fitBand: 'HIGH' | 'MEDIUM' | 'OBSERVATION' =
    overallFitScore >= 78 ? 'HIGH' : overallFitScore >= 54 ? 'MEDIUM' : 'OBSERVATION';

  // Bandera de discrepancia si brilla en simulación pero la respuesta situacional es muy débil (o viceversa)
  const discrepancyFlag = Math.abs(simComposite - barsScore) >= 42;

  // Parche Quirúrgico #4: Jamás restar puntos por alto rendimiento; solo generar nota de alineación para RR.HH.
  const overqualificationNote = overallFitScore >= 94 && rjpComfort <= 3;

  // Pregunta Espejo Anti-Suplantación (basada en lo que esa persona hizo realmente en la Escena 1 o 2)
  const realActionTag =
    session.lockedTestlets[1]?.decisionTag ||
    session.lockedTestlets[0]?.decisionTag ||
    'priorizó el protocolo operativo';
  const mirrorQuestion = `Pregunta Espejo (Anti-Suplantación): "En su evaluación conversacional vimos que usted ${realActionTag}. ¿Me cuenta brevemente qué tomó en cuenta para elegir esa acción?"`;

  const starQuestions = buildExpertStarQuestions(attentionScore, conscientiousnessScore, pressureScore, overqualificationNote);
  const onboardingTip = buildOnboardingRecommendation(attentionScore, conscientiousnessScore, pressureScore);
  const candidateStrengthsFeedback = buildPositiveCandidateFeedback(attentionScore, conscientiousnessScore, pressureScore);

  const integrityHash = crypto
    .createHash('sha256')
    .update(
      JSON.stringify({
        v: 'kinetia_ecd_v2.0',
        attentionScore,
        conscientiousnessScore,
        pressureScore,
        barsScore,
        overallFitScore
      })
    )
    .digest('hex')
    .slice(0, 16);

  return {
    conscientiousnessScore,
    attentionScore,
    pressureScore,
    barsScore,
    overallFitScore,
    fitBand,
    discrepancyFlag,
    overqualificationNote,
    mirrorQuestion,
    starQuestions,
    onboardingTip,
    candidateStrengthsFeedback,
    sanitizedTranscript: sanitized.cleanText,
    integrityHash
  };
}

function scoreBarsRubricDeterministic(cleanText: string): number {
  const words = cleanText.split(/\s+/).filter(Boolean);
  if (words.length < 5) return 38;

  let score = 58;
  // Indicadores conductuales positivos de acción concreta, servicio, calma y protocolo (habla formal o coloquial peruana)
  if (/\b(explico|calma|respeto|protocolo|verifico|aviso|encargado|orden|cliente|seguridad|registro|soluciono|reviso)\b/i.test(cleanText)) {
    score += 24;
  }
  if (/\b(escucho|disculpa|amable|priorizo|equipo|cuadro|confirmo|tranquilo)\b/i.test(cleanText)) {
    score += 14;
  }
  if (words.length >= 14) {
    score += 4;
  }
  if (/\[INTENTO DE INSTRUCCIÓN EXTERNA IGNORADO\]/.test(cleanText)) {
    score = 25;
  }
  return Math.min(100, Math.max(20, score));
}

function buildExpertStarQuestions(
  attention: number,
  conscientiousness: number,
  pressure: number,
  overqualifiedNote: boolean
): string[] {
  const questions: string[] = [];

  if (conscientiousness < 75) {
    questions.push(
      'STAR Normas: "Cuénteme de alguna ocasión en que tenía mucha prisa por cerrar turno y notó un error pequeño. ¿Qué hizo exactamente y qué pasó al final?" (Señal verde: asume el protocolo sin excusas).'
    );
  } else {
    questions.push(
      'STAR Consistencia: "Reláteme una situación donde mantuvo el orden o control de su puesto cuando sus compañeros estaban apurados. ¿Cuál fue el resultado?"'
    );
  }

  if (pressure < 75 || attention < 75) {
    questions.push(
      'STAR Presión Operativa: "Describa el día de mayor movimiento que le tocó atender o despachar. ¿Cómo decidió qué atender primero sin equivocarse?"'
    );
  } else if (overqualifiedNote) {
    questions.push(
      'Alineación de Expectativas (Sin penalización): "Obtuvo un desempeño sobresaliente. Dado que este puesto tiene tareas operativas repetitivas diarias, ¿qué busca lograr en los próximos 6 a 12 meses con nosotros?"'
    );
  } else {
    questions.push(
      'STAR Colaboración en Piso: "Cuénteme de una vez en que ayudó a resolver un reclamo o cuello de botella en equipo durante hora punta."'
    );
  }

  return questions;
}

function buildOnboardingRecommendation(attention: number, conscientiousness: number, pressure: number): string {
  // Recomendación positiva para el Jefe de Tienda/Almacén SIN mostrar puntajes brutos (evita profecía autocumplida)
  if (conscientiousness >= 85 && attention >= 85) {
    return 'Guía Primeros 30 Días: Perfil metódico y cuidadoso con normas. Asígnele desde la Semana 1 un checklist claro de apertura/cierre y reconozca su precisión.';
  }
  if (pressure < 70) {
    return 'Guía Primeros 30 Días: Acompañar gradualmente su exposición a horas punta durante la primera semana junto a un compañero tutor antes de dejarlo solo en turno pico.';
  }
  return 'Guía Primeros 30 Días: Buen equilibrio operativo. Reforzar estándares de exactitud en los días 3, 7 y 15 para consolidar hábitos rápidos sin errores.';
}

function buildPositiveCandidateFeedback(attention: number, conscientiousness: number, pressure: number): string {
  const highlights: string[] = [];
  if (conscientiousness >= 80) highlights.push('alto sentido de responsabilidad y cuidado de procedimientos');
  if (attention >= 80) highlights.push('atención al detalle en verificaciones operativas');
  if (pressure >= 80) highlights.push('serenidad para priorizar tareas simultáneas');
  if (highlights.length === 0) {
    highlights.push('disposición activa para completar escenarios dinámicos de trabajo');
  }
  return `Observamos en tu actividad fortalezas en ${highlights.join(' y ')}. Tu participación ha sido registrada para revisión del equipo de Gestión Humana.`;
}
