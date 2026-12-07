import React, { useState } from 'react';
import { Bot, CheckCheck, CheckCircle2, Sparkles } from 'lucide-react';
import { apiFetch } from '../../shared/apiClient';

export interface ClientOption {
  opaqueId: string;
  label: string;
  iconShape: 'CIRCLE' | 'TRIANGLE' | 'DIAMOND';
  colorTone: 'EMERALD' | 'INDIGO' | 'AMBER';
}

export interface ClientTestlet {
  index: 0 | 1 | 2;
  title: string;
  scenarioPrompt: string;
  options: ClientOption[];
}

interface ConversationalCaseFlowProps {
  sessionToken: string;
  roleTemplate: 'CAJA_ATENCION' | 'ALMACEN_PICKING';
  testlets: ClientTestlet[];
  initialLockedIndices: number[];
  onTestletsUpdated: (newTestlets: ClientTestlet[], locked: number[]) => void;
  onFinishedAllTestlets: (rjpComfort: number, selectedOpaqueIds?: string[]) => void;
}

/**
 * Entrevista Situacional Conversacional con IA (0% 3D, 100% Chat Interactivo Ligero)
 * Presenta 3 situaciones cotidianas del puesto como mensajes naturales con opciones rápidas.
 */
export const VerticalJobScene3D: React.FC<ConversationalCaseFlowProps> = ({
  sessionToken,
  roleTemplate,
  testlets,
  initialLockedIndices,
  onFinishedAllTestlets
}) => {
  const [currentIdx, setCurrentIdx] = useState<number>(() => {
    for (let i = 0; i < 3; i++) {
      if (!initialLockedIndices.includes(i)) return i;
    }
    return 0;
  });
  const [answersHistory, setAnswersHistory] = useState<Array<{ q: string; a: string }>>([]);
  const [chosenOpaqueIds, setChosenOpaqueIds] = useState<string[]>([]);
  const [showRjpStep, setShowRjpStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const current = testlets[currentIdx];

  const handleSelectOption = async (opt: ClientOption) => {
    if (submitting || !current) return;
    setSubmitting(true);
    try {
      const res = await apiFetch(`/api/sessions/${sessionToken}/choice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testletIndex: current.index,
          opaqueId: opt.opaqueId
        })
      });
      if (res.ok) {
        setChosenOpaqueIds((prev) => [...prev, opt.opaqueId]);
        setAnswersHistory((prev) => [
          ...prev,
          { q: current.title.replace(/^Escena/i, 'Caso'), a: opt.label }
        ]);
        if (currentIdx < 2) {
          setCurrentIdx((p) => p + 1);
        } else {
          setShowRjpStep(true);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3 text-xs">
      {/* Historial compacto de casos ya respondidos en el hilo de chat */}
      {answersHistory.map((item, idx) => (
        <div key={idx} className="space-y-1.5">
          <div className="max-w-[88%] bg-white rounded-2xl rounded-tl-xs px-3 py-2 shadow-2xs text-[11px] text-slate-600">
            <strong className="text-[#075E54]">{item.q}</strong> · Respondido
          </div>
          <div className="ml-auto max-w-[86%] bg-[#DCF8C6] rounded-2xl rounded-tr-xs px-3 py-2 shadow-2xs text-[11px] text-slate-900">
            <span>{item.a}</span>
            <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500 mt-0.5">
              <span>Enviado</span>
              <CheckCheck className="w-3.5 h-3.5 text-sky-600" />
            </div>
          </div>
        </div>
      ))}

      {showRjpStep ? (
        <div className="bg-white rounded-2xl rounded-tl-xs p-4 shadow-xs border border-emerald-200 space-y-3">
          <div className="flex items-center gap-1.5 font-display font-bold text-sm text-[#075E54]">
            <CheckCircle2 className="w-4 h-4 text-[#00A878]" />
            Afinidad con el ritmo del puesto
          </div>
          <p className="text-slate-700 leading-relaxed">
            ¡Excelente! Del <strong>1</strong> (prefiero un entorno tranquilo) al <strong>5</strong> (me siento muy cómodo con movimiento constante), ¿qué tan cómodo te sientes con este ritmo diario de{' '}
            {roleTemplate === 'ALMACEN_PICKING' ? 'almacén y despacho' : 'tienda y atención'}?
          </p>
          <div className="grid grid-cols-5 gap-2 pt-1">
            {[1, 2, 3, 4, 5].map((score) => (
              <button
                key={score}
                type="button"
                onClick={() => onFinishedAllTestlets(score, chosenOpaqueIds)}
                className="py-2.5 rounded-xl bg-[#0B192C] hover:bg-[#00A878] text-white font-display font-extrabold text-sm transition cursor-pointer shadow-2xs"
              >
                {score}
              </button>
            ))}
          </div>
        </div>
      ) : current ? (
        <div className="space-y-2.5">
          {/* Mensaje entrante del Asistente IA */}
          <div className="max-w-[95%] bg-white rounded-2xl rounded-tl-xs p-3.5 shadow-xs border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-display font-bold text-[#075E54]">
                <Bot className="w-4 h-4 text-[#00A878]" />
                Asistente DILORA · Caso {currentIdx + 1} de 3
              </span>
              <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-emerald-50 text-[#047857] border border-emerald-200">
                Sin tiempo límite
              </span>
            </div>
            <p className="text-slate-800 leading-relaxed font-medium">{current.scenarioPrompt}</p>
          </div>

          {/* Opciones interactivas estilo botones de respuesta de chat */}
          <div className="space-y-2 pl-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#00A878]" />
              Toca la acción que tomarías:
            </div>
            {current.options.map((opt) => (
              <button
                key={opt.opaqueId}
                type="button"
                disabled={submitting}
                onClick={() => handleSelectOption(opt)}
                className="w-full text-left bg-white hover:bg-emerald-50/90 border border-slate-300 hover:border-[#00A878] rounded-2xl px-3.5 py-3 shadow-2xs transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer flex items-start gap-2.5"
              >
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-[#047857] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  →
                </span>
                <span className="text-slate-800 font-medium leading-snug">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};
