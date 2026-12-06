import React, { useState } from 'react';
import { Eye, CheckCircle2 } from 'lucide-react';
import { ClientTestlet } from '../simulation3d/VerticalJobScene3D';
import { apiFetch } from '../../shared/apiClient';

interface AccessibleAssistedFlowProps {
  sessionToken: string;
  testlets: ClientTestlet[];
  onFinishedAllTestlets: (rjpComfort: number) => void;
}

/**
 * Regla de Oro 5 + Parche Quirúrgico #2 (Ceguera de Modalidad):
 * Ruta Accesible Asistida compatible con lectores de pantalla (WCAG 2.1 AA),
 * sin exigencia viso-motora 3D y equiparada a la misma escala psicométrica.
 * El panel del reclutador NO recibe qué modalidad eligió el candidato.
 */
export const AccessibleAssistedFlow: React.FC<AccessibleAssistedFlowProps> = ({
  sessionToken,
  testlets,
  onFinishedAllTestlets
}) => {
  const [idx, setIdx] = useState<number>(0);
  const [showRjp, setShowRjp] = useState(false);

  const choose = async (opaqueId: string) => {
    const res = await apiFetch(`/api/sessions/${sessionToken}/choice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ testletIndex: idx, opaqueId })
    });
    if (res.ok) {
      if (idx < 2) setIdx((p) => p + 1);
      else setShowRjp(true);
    }
  };

  const current = testlets[idx];

  return (
    <section
      aria-live="polite"
      className="bg-white rounded-2xl border-2 border-[#0B192C] p-4 space-y-4 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
          <Eye className="w-4 h-4 text-[#00A878]" />
          Modo Accesible Asistido · Alto Contraste WCAG AA
        </span>
        <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
          Ceguera de Modalidad Activa
        </span>
      </div>

      {showRjp ? (
        <div className="space-y-3">
          <h4 className="font-display font-bold text-base text-[#0B192C] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#00A878]" />
            Pregunta final de comodidad con el ritmo del puesto
          </h4>
          <p className="text-sm text-slate-800">
            Del 1 (poco cómodo) al 5 (muy cómodo), ¿cómo te sientes trabajando con estas prioridades cotidianas?
          </p>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onFinishedAllTestlets(n)}
                className="min-h-[52px] rounded-xl bg-[#0B192C] text-white font-bold text-base hover:bg-[#1E3A5F] focus:ring-4 focus:ring-emerald-400 cursor-pointer"
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      ) : current ? (
        <div className="space-y-3">
          <h4 className="font-display font-bold text-base text-[#0B192C]">{current.title}</h4>
          <p className="text-sm text-slate-900 leading-relaxed font-medium bg-slate-100 p-3.5 rounded-xl">
            {current.scenarioPrompt}
          </p>
          <div className="space-y-2.5">
            {current.options.map((o, optionOrder) => (
              <button
                key={o.opaqueId}
                type="button"
                onClick={() => choose(o.opaqueId)}
                className="w-full min-h-[54px] text-left px-4 py-3 rounded-xl border-2 border-slate-800 hover:bg-slate-900 hover:text-white font-semibold text-sm transition focus:ring-4 focus:ring-emerald-500 cursor-pointer"
              >
                Opción {optionOrder + 1}: {o.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
};
