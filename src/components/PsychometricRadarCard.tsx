import React, { useState } from 'react';
import { Sparkles, MapPin, Clock, ArrowUpRight } from 'lucide-react';
import { Tilt3DCard } from './MotionEffects';

interface ProfileSample {
  id: string;
  roleBadge: string;
  name: string;
  roleTitle: string;
  branch: string;
  duration: string;
  fitScore: number;
  axes: [number, number, number, number, number]; // [Normas, Exactitud, Hora Punta, Ritmo, Integridad]
  interviewInsight: string;
}

const PROFILES: ProfileSample[] = [
  {
    id: 'retail',
    roleBadge: 'Caja & Retail',
    name: 'Rosa Elena Quispe',
    roleTitle: 'Cajera Multifuncional',
    branch: 'Sede Independencia',
    duration: '3m 35s',
    fitScore: 96,
    axes: [100, 96, 92, 94, 98],
    interviewInsight:
      'Registró con transparencia un sobrante de S/ 20 al cierre de turno y mantuvo trato sereno frente a 6 clientes en fila.'
  },
  {
    id: 'logistica',
    roleBadge: 'Almacén & Picking',
    name: 'Diego Rojas Mendoza',
    roleTitle: 'Auxiliar de Despacho',
    branch: 'CD Callao / Ate',
    duration: '3m 18s',
    fitScore: 93,
    axes: [98, 91, 89, 95, 94],
    interviewInsight:
      'Re-etiquetó un lote dudoso pese a la bocina de salida del camión y despejó primero un derrame en ruta de evacuación.'
  },
  {
    id: 'atencion',
    roleBadge: 'Atención & QSR',
    name: 'Valeria Soto Paredes',
    roleTitle: 'Anfitriona de Servicio',
    branch: 'Sede Miraflores',
    duration: '3m 42s',
    fitScore: 91,
    axes: [90, 88, 97, 92, 93],
    interviewInsight:
      'Priorizó la atención empática a un adulto mayor y encauzó un reclamo en mostrador antes de tareas secundarias.'
  }
];

const AXIS_LABELS = ['Normas', 'Exactitud', 'Hora Punta', 'Ritmo', 'Integridad'];

/**
 * Consola Holográfica Interactiva con Radar Poligonal Psicométrico SVG en Vivo
 */
export const PsychometricRadarCard: React.FC<{ onTryLive: () => void }> = ({ onTryLive }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = PROFILES[activeIdx];

  const cx = 110;
  const cy = 105;
  const maxR = 68;

  const computePoint = (index: number, valuePct: number) => {
    const angle = (Math.PI * 2 * index) / 5 - Math.PI / 2;
    const r = (valuePct / 100) * maxR;
    return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
  };

  const polygonPoints = current.axes.map((v, i) => computePoint(i, v)).join(' ');

  return (
    <Tilt3DCard
      maxTiltDeg={5}
      className="rounded-3xl bg-[#0D1F38]/90 backdrop-blur-2xl border border-emerald-400/25 p-6 sm:p-7 text-white shadow-[0_28px_70px_rgba(0,0,0,0.55)] space-y-5"
    >
      {/* Selector Interactivo de Cargo en la Consola */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-emerald-300">
          <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
          Telemetría Conductual en Vivo
        </span>
        <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
          {PROFILES.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                activeIdx === idx
                  ? 'bg-[#00A878] text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {p.roleBadge}
            </button>
          ))}
        </div>
      </div>

      {/* Datos del Candidato + Score */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-extrabold text-lg text-white">{current.name}</h3>
          <div className="text-xs text-slate-300 flex flex-wrap items-center gap-2.5 mt-0.5">
            <span>{current.roleTitle}</span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <MapPin className="w-3 h-3" /> {current.branch}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Clock className="w-3 h-3" /> {current.duration}
            </span>
          </div>
        </div>
        <div className="text-right shrink-0 bg-emerald-500/15 border border-emerald-400/40 rounded-2xl px-3.5 py-2">
          <div className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">Ajuste al Puesto</div>
          <div className="font-display font-extrabold text-2xl text-[#34D399] leading-none mt-0.5">
            {current.fitScore}%
          </div>
        </div>
      </div>

      {/* Radar Pentagonal SVG + Barras Sincronizadas */}
      <div className="grid sm:grid-cols-[215px_1fr] gap-4 items-center bg-[#071324]/75 rounded-2xl p-3.5 border border-white/10">
        <svg viewBox="0 0 220 205" className="w-full max-w-[215px] mx-auto overflow-visible">
          {/* Anillos concéntricos pentagonales */}
          {[35, 68, 100].map((lvl) => (
            <polygon
              key={lvl}
              points={[0, 1, 2, 3, 4].map((i) => computePoint(i, lvl)).join(' ')}
              fill="none"
              stroke="rgba(148,163,184,0.2)"
              strokeWidth="1"
            />
          ))}
          {/* Ejes radiales */}
          {[0, 1, 2, 3, 4].map((i) => {
            const end = computePoint(i, 100).split(',');
            const lbl = computePoint(i, 122).split(',');
            return (
              <g key={i}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={end[0]}
                  y2={end[1]}
                  stroke="rgba(148,163,184,0.18)"
                  strokeWidth="1"
                />
                <text
                  x={lbl[0]}
                  y={lbl[1]}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#CBD5E1"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {AXIS_LABELS[i]}
                </text>
              </g>
            );
          })}
          {/* Polígono activo del candidato */}
          <polygon
            points={polygonPoints}
            fill="rgba(16, 185, 129, 0.28)"
            stroke="#34D399"
            strokeWidth="2.2"
            className="transition-all duration-500"
          />
          {current.axes.map((v, i) => {
            const [px, py] = computePoint(i, v).split(',');
            return <circle key={i} cx={px} cy={py} r="3.5" fill="#34D399" />;
          })}
        </svg>

        <div className="space-y-2 text-xs">
          {AXIS_LABELS.map((label, idx) => (
            <div key={label}>
              <div className="flex justify-between text-[11px] mb-0.5">
                <span className="text-slate-300">{label}</span>
                <span className="font-mono-code font-bold text-white">{current.axes[idx]}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00A878] to-[#818CF8] transition-all duration-500"
                  style={{ width: `${current.axes[idx]}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insight Conductual Accionable */}
      <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 text-xs space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-emerald-300 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Evidencia observada en simulación 3D:
          </span>
          <button
            type="button"
            onClick={onTryLive}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-white hover:text-emerald-300 transition cursor-pointer"
          >
            Probar tú mismo <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="text-slate-300 leading-relaxed">{current.interviewInsight}</p>
      </div>
    </Tilt3DCard>
  );
};
