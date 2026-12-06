import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  MessageSquare,
  MapPin,
  Mic,
  Award,
  ArrowRight,
  Lock,
  Sparkles,
  CheckCheck,
  UserCheck,
  Briefcase
} from 'lucide-react';
import { VerticalJobScene3D, ClientTestlet } from '../simulation3d/VerticalJobScene3D';
import { AccessibleAssistedFlow } from '../accessible/AccessibleAssistedFlow';
import { AmbientLightSectionBg, ScrollReveal, Tilt3DCard } from '../../components/MotionEffects';

interface WhatsAppLiveSimulatorProps {
  initialVacancyCode?: string;
  onCompletedAndGoDashboard?: () => void;
}

export const WhatsAppLiveSimulator: React.FC<WhatsAppLiveSimulatorProps> = ({
  initialVacancyCode = 'CAJA-LIMA01',
  onCompletedAndGoDashboard
}) => {
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [selectedCode, setSelectedCode] = useState(initialVacancyCode);
  const [step, setStep] = useState<'PREFILTER' | 'SIMULATION' | 'VOICE_CONFIRM' | 'DONE'>('PREFILTER');

  const [fullName, setFullName] = useState('Carmen Rosa Flores');
  const [documentId, setDocumentId] = useState('09845123');
  const [phone] = useState('+51 987 654 321');
  const [districtZone, setDistrictZone] = useState('Lima Norte - Independencia');
  const [consentScope, setConsentScope] = useState<'SINGLE_VACANCY' | 'TALENT_POOL_12M'>('SINGLE_VACANCY');
  const [modality, setModality] = useState<'VISUAL_3D' | 'ACCESSIBLE_ASSISTED'>('VISUAL_3D');
  const [conadisOptin, setConadisOptin] = useState(false);

  const [sessionToken, setSessionToken] = useState('');
  const [assignedBranch, setAssignedBranch] = useState('');
  const [testlets, setTestlets] = useState<ClientTestlet[]>([]);
  const [lockedIndices, setLockedIndices] = useState<number[]>([]);
  const [rjpComfort, setRjpComfort] = useState<number>(5);

  const [rawVoiceDraft, setRawVoiceDraft] = useState(
    'Primero verifico con calma el protocolo de caja, escucho con respeto al cliente y coordino con el encargado cualquier novedad.'
  );
  const [sanitizedPreview, setSanitizedPreview] = useState<{
    cleanText: string;
    redactedSensitiveCount: number;
  } | null>(null);
  const [finalFeedback, setFinalFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch('/api/vacancies')
      .then((r) => r.json())
      .then((d) => {
        if (d.vacancies?.length) {
          setVacancies(d.vacancies);
          if (!d.vacancies.some((v: any) => v.code === selectedCode)) {
            setSelectedCode(d.vacancies[0].code);
          }
        }
      })
      .catch(() => {});
  }, []);

  const selectedVacancy = vacancies.find((v) => v.code === selectedCode) || vacancies[0];

  const selectDemoRole = (preset: 'CAJA' | 'ALMACEN' | 'ACCESIBLE') => {
    setStep('PREFILTER');
    setSanitizedPreview(null);
    if (preset === 'CAJA') {
      const caja = vacancies.find((v) => v.role_template === 'CAJA_ATENCION');
      if (caja) setSelectedCode(caja.code);
      setFullName('Carmen Rosa Flores');
      setDocumentId('09845123');
      setDistrictZone('Lima Norte - Independencia');
      setModality('VISUAL_3D');
    } else if (preset === 'ALMACEN') {
      const alm = vacancies.find((v) => v.role_template === 'ALMACEN_PICKING');
      if (alm) setSelectedCode(alm.code);
      setFullName('Luis Alberto Huamán');
      setDocumentId('73918204');
      setDistrictZone('Lima Este - Ate / SJL');
      setModality('VISUAL_3D');
    } else {
      setFullName('Valeria Quispe Soto');
      setDocumentId('46829103');
      setDistrictZone('Lima Centro / Sur - Miraflores');
      setModality('ACCESSIBLE_ASSISTED');
    }
  };

  const handleStartEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName.trim() || documentId.trim().length < 6) {
      setErrorMsg('Completa tu nombre y documento de identidad.');
      return;
    }

    const startRes = await fetch('/api/candidate/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vacancyCode: selectedCode,
        fullName,
        documentId,
        phone,
        districtZone,
        consentScope,
        modality,
        conadisVoluntaryOptin: conadisOptin,
        sourceUtm: 'QR_TIENDA'
      })
    });
    const startData = await startRes.json();
    if (!startData.ok) {
      setErrorMsg(startData.error || 'No se pudo iniciar la sesión.');
      return;
    }

    const actRes = await fetch(`/api/sessions/${startData.sessionToken}/activate`, {
      method: 'POST'
    });
    const actData = await actRes.json();
    if (!actData.ok) {
      setErrorMsg('No se pudo activar el enlace.');
      return;
    }

    setSessionToken(startData.sessionToken);
    setAssignedBranch(startData.assignedBranch);
    setTestlets(actData.testlets);
    setLockedIndices(actData.lockedIndices || []);
    setStep('SIMULATION');
  };

  const triggerSanitizePreview = async () => {
    const res = await fetch('/api/transcript/sanitize-preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawText: rawVoiceDraft })
    });
    const data = await res.json();
    if (data.ok) {
      setSanitizedPreview(data);
    }
  };

  const handleConfirmAndSubmitAll = async () => {
    const cleanToSend = sanitizedPreview ? sanitizedPreview.cleanText : rawVoiceDraft;
    const res = await fetch(`/api/sessions/${sessionToken}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rjpComfort,
        confirmedTranscript: cleanToSend,
        sourceUtm: 'QR_TIENDA'
      })
    });
    const data = await res.json();
    if (data.ok) {
      setFinalFeedback(data.candidateStrengthsFeedback);
      setStep('DONE');
    }
  };

  const stepNum = step === 'PREFILTER' ? 1 : step === 'SIMULATION' ? 2 : step === 'VOICE_CONFIRM' ? 3 : 4;

  return (
    <div className="relative">
      <AmbientLightSectionBg />
      <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-[1fr_420px] gap-10 items-start">
        {/* Columna Comercial de Guía para el Cliente B2B */}
        <ScrollReveal direction="left" className="space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#047857]">
              <MessageSquare className="w-3.5 h-3.5" />
              Demostración Interactiva en Tiempo Real
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#0B192C]">
              Así viven tus postulantes el proceso desde su propio WhatsApp
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Prueba en vivo cómo un candidato postula en menos de 4 minutos sin descargar ninguna aplicación, y comprueba al finalizar cómo aparece automáticamente evaluado en tu Portal de RR. HH.
            </p>
          </div>

          {/* Selector de Puestos de Ejemplo */}
          <Tilt3DCard maxTiltDeg={3} className="bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200 p-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-[#00A878]" />
              Elige el escenario operativo que deseas probar
            </span>

            <div className="grid sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => selectDemoRole('CAJA')}
                className="p-3.5 rounded-2xl border-2 border-slate-200 hover:border-[#00A878] hover:bg-emerald-50/40 hover:-translate-y-0.5 text-left transition-all cursor-pointer"
              >
                <div className="font-display font-bold text-sm text-[#0B192C]">Caja y Tienda</div>
                <p className="text-xs text-slate-500 mt-1">Atención en hora punta, cuadre y servicio al cliente.</p>
              </button>

              <button
                type="button"
                onClick={() => selectDemoRole('ALMACEN')}
                className="p-3.5 rounded-2xl border-2 border-slate-200 hover:border-[#4F46E5] hover:bg-indigo-50/40 hover:-translate-y-0.5 text-left transition-all cursor-pointer"
              >
                <div className="font-display font-bold text-sm text-[#0B192C]">Almacén y Picking</div>
                <p className="text-xs text-slate-500 mt-1">Exactitud de despacho, orden y seguridad en planta.</p>
              </button>

              <button
                type="button"
                onClick={() => selectDemoRole('ACCESIBLE')}
                className="p-3.5 rounded-2xl border-2 border-slate-200 hover:border-[#0B192C] hover:bg-slate-50 hover:-translate-y-0.5 text-left transition-all cursor-pointer"
              >
                <div className="font-display font-bold text-sm text-[#0B192C]">Modo Accesible</div>
                <p className="text-xs text-slate-500 mt-1">Formato asistido de alto contraste e inclusión laboral.</p>
              </button>
            </div>
          </Tilt3DCard>

          {/* Etapas del Flujo */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200 p-6 space-y-3 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Progreso de la Evaluación
            </span>
            <div className="grid grid-cols-4 gap-2 text-xs">
              {[
                { n: 1, label: 'Bienvenida' },
                { n: 2, label: 'Casos 3D' },
                { n: 3, label: 'Pregunta Breve' },
                { n: 4, label: 'Resultados' }
              ].map((s) => (
                <div
                  key={s.n}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    stepNum === s.n
                      ? 'bg-[#0B192C] text-white border-[#0B192C] font-bold shadow-md'
                      : stepNum > s.n
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200 font-semibold'
                      : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}
                >
                  <div className="text-[10px] opacity-75">Etapa {s.n}</div>
                  <div className="truncate mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Teléfono Móvil del Candidato */}
        <ScrollReveal delayMs={100} direction="right">
          <div className="mx-auto w-full max-w-[420px] rounded-[38px] bg-[#060E1A] p-3 shadow-[0_30px_80px_rgba(6,14,26,0.35)] border-4 border-slate-800">
        <div className="w-24 h-1.5 bg-slate-700 rounded-full mx-auto mb-2" />
        <div className="rounded-[28px] overflow-hidden bg-[#EFEAE2] flex flex-col min-h-[640px]">
          <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-emerald-500/25 border border-emerald-300/40 flex items-center justify-center font-display font-extrabold text-xs">
                DL
              </div>
              <div>
                <div className="font-display font-bold text-sm flex items-center gap-1">
                  Selección de Talento
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                </div>
                <div className="text-[11px] text-emerald-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 inline-block" />
                  Cuenta Empresarial Verificada
                </div>
              </div>
            </div>
          </div>

          <div className="bg-amber-50/95 border-b border-amber-200 px-3.5 py-1.5 text-[11px] text-amber-950 font-medium flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 shrink-0 text-amber-700" />
            Convocatoria oficial gratuita · {selectedVacancy?.company_name || 'Empresa Verificada'}
          </div>

          <div className="p-3.5 flex-1 space-y-3 overflow-y-auto">
            {step === 'PREFILTER' && (
              <form onSubmit={handleStartEvaluation} className="space-y-3">
                <div className="ml-auto max-w-[84%] bg-[#DCF8C6] rounded-2xl rounded-tr-xs px-3.5 py-2 shadow-2xs text-xs text-slate-900">
                  <p>
                    Hola, deseo postular a la vacante <strong>{selectedCode}</strong>
                  </p>
                  <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500 mt-0.5">
                    <span>10:14 a. m.</span>
                    <CheckCheck className="w-3.5 h-3.5 text-sky-600" />
                  </div>
                </div>

                <div className="max-w-[92%] bg-white rounded-2xl rounded-tl-xs p-3.5 shadow-2xs text-xs text-slate-800 space-y-1.5">
                  <p className="font-bold text-[#075E54]">
                    ¡Hola! Postulas a: {selectedVacancy?.title || selectedCode}
                  </p>
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100 space-y-1 text-[11px]">
                    <div>• Horario: <strong>{selectedVacancy?.shift_label}</strong></div>
                    <div>• Remuneración: <strong>{selectedVacancy?.salary_band}</strong></div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-3.5 shadow-xs space-y-2.5 text-xs border border-slate-200/80">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="font-display font-bold text-[#0B192C] flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[#00A878]" />
                      Datos rápidos de contacto
                    </span>
                  </div>

                  <div className="grid grid-cols-[1.3fr_0.7fr] gap-2">
                    <div>
                      <label className="font-semibold text-slate-600 text-[11px] block mb-0.5">Nombre y Apellidos</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-medium text-[#0B192C]"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 text-[11px] block mb-0.5">DNI / CE</label>
                      <input
                        type="text"
                        required
                        value={documentId}
                        onChange={(e) => setDocumentId(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-mono-code text-[#0B192C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 text-[11px] block mb-0.5">
                      Zona donde vives (para ubicarte en el local más cercano)
                    </label>
                    <select
                      value={districtZone}
                      onChange={(e) => setDistrictZone(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs bg-white font-medium"
                    >
                      <option>Lima Norte - Independencia</option>
                      <option>Lima Este - Ate / SJL</option>
                      <option>Lima Centro / Sur - Miraflores</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 text-[11px] block mb-1">
                      ¿Cómo prefieres realizar tu actividad práctica?
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setModality('VISUAL_3D')}
                        className={`py-2 px-2.5 rounded-xl border-2 text-xs font-bold transition cursor-pointer ${
                          modality === 'VISUAL_3D'
                            ? 'bg-emerald-50 border-[#00A878] text-[#047857]'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        Interactivo 3D
                      </button>
                      <button
                        type="button"
                        onClick={() => setModality('ACCESSIBLE_ASSISTED')}
                        className={`py-2 px-2.5 rounded-xl border-2 text-xs font-bold transition cursor-pointer ${
                          modality === 'ACCESSIBLE_ASSISTED'
                            ? 'bg-indigo-50 border-[#4F46E5] text-[#4F46E5]'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        Modo Lectura Accesible
                      </button>
                    </div>
                  </div>

                  <div className="pt-0.5 space-y-1.5">
                    <select
                      value={consentScope}
                      onChange={(e) => setConsentScope(e.target.value as any)}
                      aria-label="Autorización de uso de datos"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-700"
                    >
                      <option value="SINGLE_VACANCY">Autorizo mis datos para este proceso de selección</option>
                      <option value="TALENT_POOL_12M">Autorizo también futuras convocatorias (12 meses)</option>
                    </select>

                    <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={conadisOptin}
                        onChange={(e) => setConadisOptin(e.target.checked)}
                      />
                      <span>(Opcional) Acreditar certificado CONADIS Ley N.° 29973</span>
                    </label>
                  </div>

                  {errorMsg && <p className="text-xs text-red-600 font-semibold">{errorMsg}</p>}

                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#00A878] hover:bg-[#047857] text-white font-display font-bold text-xs uppercase tracking-wide shadow-sm flex items-center justify-center gap-1.5 active:scale-[0.99] transition cursor-pointer"
                  >
                    Iniciar Actividad de 3 Minutos
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {step === 'SIMULATION' && (
              <div className="space-y-2.5">
                <div className="bg-[#DCF8C6] rounded-xl px-3 py-2 text-xs text-slate-900 flex items-center gap-2 shadow-2xs">
                  <MapPin className="w-4 h-4 text-[#047857] shrink-0" />
                  <span>
                    Sede más cercana disponible: <strong>{assignedBranch}</strong>
                  </span>
                </div>

                {modality === 'VISUAL_3D' ? (
                  <VerticalJobScene3D
                    sessionToken={sessionToken}
                    roleTemplate={selectedVacancy?.role_template || 'CAJA_ATENCION'}
                    testlets={testlets}
                    initialLockedIndices={lockedIndices}
                    onTestletsUpdated={(newT, locked) => {
                      setTestlets(newT);
                      setLockedIndices(locked);
                    }}
                    onFinishedAllTestlets={(comfort) => {
                      setRjpComfort(comfort);
                      setStep('VOICE_CONFIRM');
                    }}
                  />
                ) : (
                  <AccessibleAssistedFlow
                    sessionToken={sessionToken}
                    testlets={testlets}
                    onFinishedAllTestlets={(comfort) => {
                      setRjpComfort(comfort);
                      setStep('VOICE_CONFIRM');
                    }}
                  />
                )}
              </div>
            )}

            {step === 'VOICE_CONFIRM' && (
              <div className="bg-white rounded-2xl p-4 shadow-xs space-y-3 text-xs">
                <div className="inline-flex items-center gap-1.5 text-[#075E54] font-display font-bold text-sm">
                  <Mic className="w-4 h-4" />
                  Último paso: Respuesta breve
                </div>

                <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <strong>Cuéntanos brevemente:</strong> Si un cliente o compañero pierde la paciencia en hora punta, ¿cómo actúas?
                </p>

                <textarea
                  rows={3}
                  value={rawVoiceDraft}
                  onChange={(e) => {
                    setRawVoiceDraft(e.target.value);
                    setSanitizedPreview(null);
                  }}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-800"
                />

                {!sanitizedPreview ? (
                  <button
                    type="button"
                    onClick={triggerSanitizePreview}
                    className="w-full py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-800 cursor-pointer"
                  >
                    Revisar mi respuesta antes de enviar
                  </button>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-50/90 border border-emerald-200 space-y-1">
                    <span className="text-[11px] font-bold text-emerald-950 block">
                      Vista previa confirmada:
                    </span>
                    <p className="text-xs text-slate-800 italic leading-relaxed">
                      "{sanitizedPreview.cleanText}"
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleConfirmAndSubmitAll}
                  className="w-full min-h-[48px] rounded-xl bg-[#00A878] hover:bg-[#047857] text-white font-display font-bold text-xs uppercase tracking-wide shadow-sm cursor-pointer"
                >
                  Enviar Postulación
                </button>
              </div>
            )}

            {step === 'DONE' && (
              <div className="space-y-3">
                <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3 text-xs border-t-4 border-[#00A878]">
                  <div className="flex items-center gap-2 text-[#047857] font-display font-bold text-base">
                    <Award className="w-5 h-5 shrink-0" />
                    ¡Gracias por postular, {fullName.split(' ')[0]}!
                  </div>
                  <div className="bg-emerald-50/80 p-3.5 rounded-xl border border-emerald-200 space-y-1">
                    <div className="font-bold text-emerald-950 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#00A878]" />
                      Resumen de tu participación:
                    </div>
                    <p className="text-slate-700 leading-relaxed">{finalFeedback}</p>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Local seleccionado: <strong>{assignedBranch}</strong>. El equipo de selección te contactará por este canal.
                  </p>
                  {onCompletedAndGoDashboard && (
                    <button
                      type="button"
                      onClick={onCompletedAndGoDashboard}
                      className="btn-shine w-full min-h-[46px] rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-display font-bold text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      Ver cómo recibe RR. HH. este perfil
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
