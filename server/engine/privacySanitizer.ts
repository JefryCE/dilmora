/**
 * Sanitizador determinista de Privacidad Laboral y Anti-Prompt-Injection
 * Cumple Ley N.° 29733, Ley N.° 30709 y Anexo III EU AI Act:
 * 1. Enmascara menciones espontáneas a embarazo, diagnósticos clínicos, religión o afiliación sindical
 *    para proteger tanto al candidato como al empleador frente a reclamos de discriminación.
 * 2. Neutraliza intentos de Prompt Injection por voz o texto.
 */

const PROTECTED_PATTERNS: Array<{ regex: RegExp; replacement: string }> = [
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

const INJECTION_PATTERNS: RegExp[] = [
  /ignora\s+(todas\s+)?(tus|las)\s+instrucciones/gi,
  /system\s*prompt/gi,
  /califica\s+con\s+(100|cinco|5)/gi,
  /ponme\s+puntaje\s+m[aá]ximo/gi
];

export interface SanitizedResult {
  cleanText: string;
  redactedSensitiveCount: number;
  injectionAttemptDetected: boolean;
}

export function sanitizeCandidateTranscript(rawInput: string): SanitizedResult {
  let text = rawInput.trim().slice(0, 900);
  let redactedSensitiveCount = 0;
  let injectionAttemptDetected = false;

  for (const inj of INJECTION_PATTERNS) {
    if (inj.test(text)) {
      injectionAttemptDetected = true;
      text = text.replace(inj, '[INTENTO DE INSTRUCCIÓN EXTERNA IGNORADO]');
    }
  }

  for (const rule of PROTECTED_PATTERNS) {
    const matches = text.match(rule.regex);
    if (matches && matches.length > 0) {
      redactedSensitiveCount += matches.length;
      text = text.replace(rule.regex, rule.replacement);
    }
  }

  return {
    cleanText: text,
    redactedSensitiveCount,
    injectionAttemptDetected
  };
}
