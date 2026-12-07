import React, { useState } from 'react';
import { ShieldCheck, Lock, Scale, FileCheck2, Cpu, X, CheckCircle2 } from 'lucide-react';

export type GovernanceTab = 'PRIVACY' | 'AI_ETHICS' | 'SECURITY' | 'ARCO';

interface TrustGovernanceModalProps {
  open: boolean;
  initialTab?: GovernanceTab;
  onClose: () => void;
}

export const TrustGovernanceModal: React.FC<TrustGovernanceModalProps> = ({
  open,
  initialTab = 'PRIVACY',
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<GovernanceTab>(initialTab);
  const [arcoDoc, setArcoDoc] = useState('');
  const [arcoEmail, setArcoEmail] = useState('');
  const [arcoType, setArcoType] = useState('Cancelación / Supresión de PII (Derecho al Olvido)');
  const [arcoSubmitted, setArcoSubmitted] = useState(false);

  if (!open) return null;

  const tabs: Array<{ id: GovernanceTab; label: string; icon: React.ComponentType<any> }> = [
    { id: 'PRIVACY', label: 'Privacidad (Ley 29733)', icon: ShieldCheck },
    { id: 'AI_ETHICS', label: 'Gobernanza IA & SJT', icon: Scale },
    { id: 'SECURITY', label: 'Seguridad & DPA', icon: Lock },
    { id: 'ARCO', label: 'Derechos ARCO', icon: FileCheck2 }
  ];

  const handleArcoRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!arcoDoc.trim() || !arcoEmail.trim()) return;
    setArcoSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#060E1A]/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 text-[#0B192C]">
        {/* Cabecera */}
        <div className="sticky top-0 z-10 bg-[#0B192C] text-white px-6 py-5 flex items-start justify-between gap-4 border-b border-white/10">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-emerald-300">
              <Cpu className="w-3.5 h-3.5" /> Centro Corporativo de Confianza, Legal y Gobernanza IA
            </span>
            <h2 className="font-display font-extrabold text-lg sm:text-xl">
              Protección de Datos, Auditoría Algorítmica y Seguridad Enterprise
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
            aria-label="Cerrar centro de confianza"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navegación por pestañas */}
        <div className="px-6 pt-4 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const selected = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2.5 rounded-t-xl text-xs font-bold inline-flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                  selected
                    ? 'bg-white text-[#0B192C] border-[#00A878] shadow-2xs'
                    : 'text-slate-500 border-transparent hover:text-[#0B192C]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${selected ? 'text-[#00A878]' : 'text-slate-400'}`} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Contenido */}
        <div className="p-6 sm:p-7 space-y-5 text-xs sm:text-sm leading-relaxed">
          {activeTab === 'PRIVACY' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-1">
                <strong className="text-[#047857] block">
                  Aviso de Privacidad Integral · Cumplimiento Ley N.° 29733 (Perú), D.S. 003-2013-JUS y estándares Latam/RGPD
                </strong>
                <p className="text-slate-700 text-xs">
                  La empresa empleadora convocante actúa como <strong>Titular del Banco de Datos Personales de Postulantes</strong>, y <strong>DILORA</strong> opera exclusivamente como <strong>Encargado de Tratamiento</strong> bajo instrucciones documentadas (DPA).
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <strong className="text-[#0B192C] block">1. Finalidad y Proporcionalidad</strong>
                  <p className="text-slate-600">
                    Los datos recolectados (nombre, documento de identidad, teléfono de contacto y zona referencial) se utilizan únicamente para verificar disponibilidad, asignar la sede más cercana y coordinar entrevistas. No solicitamos fotografías, estado civil, religión ni datos clínicos.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <strong className="text-[#0B192C] block">2. Plazos de Conservación Diferenciados</strong>
                  <p className="text-slate-600">
                    El postulante elige libremente entre autorizar sus datos solo para la <strong>convocatoria actual</strong> (disociación al cierre del proceso) o integrar la <strong>reserva de talento por 12 meses</strong> para nuevas vacantes cercanas.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <strong className="text-[#0B192C] block">3. Sanitización Automática de Datos Sensibles</strong>
                  <p className="text-slate-600">
                    Si un candidato menciona accidentalmente datos sensibles protegidos (embarazo, salud, afiliación sindical o credo) en su respuesta abierta, el motor los neutraliza en memoria RAM antes de almacenarlos o mostrarlos a RR. HH.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <strong className="text-[#0B192C] block">4. Inclusión Voluntaria (Ley N.° 29973)</strong>
                  <p className="text-slate-600">
                    La acreditación CONADIS es estrictamente opcional (*opt-in* voluntario) para garantizar ajustes razonables y bonificación de ley, manteniendo ceguera de modalidad en las métricas operativas.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'AI_ETHICS' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 space-y-1">
                <strong className="text-indigo-950 block">
                  IA Auditable con Supervisión Humana Obligatoria (Estándar EU AI Act Art. 14)
                </strong>
                <p className="text-slate-700 text-xs">
                  Ningún candidato es rechazado de forma autónoma por un algoritmo cerrado. Toda postulación ingresa en estado de revisión humana y exige justificación objetiva trazada con hash criptográfico.
                </p>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-700">
                <li className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <strong>• Cero Alucinaciones ni Preguntas Improvisadas:</strong> A diferencia de chatbots basados en prompts abiertos, DILORA ejecuta escenarios estructurados de <strong>Juicio Situacional (SJT)</strong>, <strong>Vista Previa Realista del Puesto (RJP)</strong> y escalas conductuales <strong>BARS</strong> auditables.
                </li>
                <li className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <strong>• Cero Biometría Emocional o Vocal:</strong> No analizamos microexpresiones faciales, timbre de voz ni fotografías, eliminando sesgos demográficos, estéticos o de acento regional.
                </li>
                <li className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <strong>• Cero Entrenamiento de Modelos Públicos:</strong> La información personal y respuestas de tus procesos jamás se comparten ni utilizan para entrenar modelos públicos de terceros.
                </li>
              </ul>
            </div>
          )}

          {activeTab === 'SECURITY' && (
            <div className="space-y-4 text-xs">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <strong className="text-[#0B192C] block">Bóveda PII Segregada (AES-256-GCM)</strong>
                  <p className="text-slate-600">
                    Arquitectura <em>DualStore</em> que separa físicamente los datos identificatorios (nombre, documento, teléfono) de los indicadores psicométricos mediante UUIDs pseudonimizados.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <strong className="text-[#0B192C] block">IDs Opacos Anti-Manipulación</strong>
                  <p className="text-slate-600">
                    Los pesos y puntajes de cada opción nunca viajan al navegador del candidato (<code>opaqueId</code>), impidiendo inspección por consola o copiado automatizado.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <strong className="text-[#0B192C] block">Trazabilidad Inmutable SHA-256</strong>
                  <p className="text-slate-600">
                    Cada decisión de RR. HH. genera un código de integridad SHA-256 verificable en auditorías internas, reportes PDF y revisiones de cumplimiento laboral.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <strong className="text-[#0B192C] block">SSO Corporativo, RBAC & DPA</strong>
                  <p className="text-slate-600">
                    Despliegue productivo con aislamiento multi-empresa (<em>Tenant Isolation</em>), control de roles por sede (RBAC), acuerdo DPA incluido e interoperabilidad CSV/API/Webhooks.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ARCO' && (
            <div className="space-y-4 text-xs">
              <p className="text-slate-600">
                Todo postulante puede ejercer gratuitamente sus derechos de <strong>Acceso, Rectificación, Cancelación (Supresión PII) y Oposición (ARCO)</strong> conforme a la Ley N.° 29733. Además del botón directo de <em>Crypto-Shredding ARCO</em> disponible para RR. HH. en el CRM, puedes registrar tu solicitud aquí o escribir a <strong>privacidad@dilora.ai</strong>:
              </p>

              {arcoSubmitted ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                  <CheckCircle2 className="w-7 h-7 text-[#00A878] mx-auto" />
                  <strong className="block text-sm text-[#0B192C]">
                    Solicitud ARCO Registrada con Prioridad Legal
                  </strong>
                  <p className="text-slate-600">
                    Hemos generado constancia para el documento <strong>{arcoDoc}</strong> ({arcoType}). Recibirás confirmación en <strong>{arcoEmail}</strong> dentro de los plazos establecidos por el Reglamento de la Ley N.° 29733.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleArcoRequest} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">DNI / CE del Titular</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. 71234568"
                        value={arcoDoc}
                        onChange={(e) => setArcoDoc(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Correo para respuesta oficial</label>
                      <input
                        type="email"
                        required
                        placeholder="correo@ejemplo.com"
                        value={arcoEmail}
                        onChange={(e) => setArcoEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Derecho que deseas ejercer</label>
                    <select
                      value={arcoType}
                      onChange={(e) => setArcoType(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                    >
                      <option>Cancelación / Supresión de PII (Derecho al Olvido)</option>
                      <option>Acceso a mis datos registrados</option>
                      <option>Rectificación de datos de contacto</option>
                      <option>Oposición / Revocatoria de reserva 12 meses</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-display font-bold cursor-pointer"
                  >
                    Registrar Solicitud ARCO
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
