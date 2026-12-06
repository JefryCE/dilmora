import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ShieldCheck, RefreshCw, CheckCircle2, Sparkles, VolumeX, Hand } from 'lucide-react';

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

interface VerticalJobScene3DProps {
  sessionToken: string;
  roleTemplate: 'CAJA_ATENCION' | 'ALMACEN_PICKING';
  testlets: ClientTestlet[];
  initialLockedIndices: number[];
  onTestletsUpdated: (newTestlets: ClientTestlet[], locked: number[]) => void;
  onFinishedAllTestlets: (rjpComfort: number) => void;
}

export const VerticalJobScene3D: React.FC<VerticalJobScene3DProps> = ({
  sessionToken,
  roleTemplate,
  testlets,
  initialLockedIndices,
  onTestletsUpdated,
  onFinishedAllTestlets
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pulseTriggerRef = useRef<number>(0);
  const activeSceneRef = useRef<number>(0);
  const lastTapRef = useRef<number>(0);

  const [tutorialHits, setTutorialHits] = useState<number>(initialLockedIndices.length > 0 ? 3 : 0);
  const [currentIdx, setCurrentIdx] = useState<number>(() => {
    for (let i = 0; i < 3; i++) {
      if (!initialLockedIndices.includes(i)) return i;
    }
    return 0;
  });
  const [showRjpStep, setShowRjpStep] = useState(false);
  const [measuredFps, setMeasuredFps] = useState<number>(60);
  const [retryStatusMsg, setRetryStatusMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedFlashId, setSelectedFlashId] = useState<string | null>(null);

  useEffect(() => {
    activeSceneRef.current = currentIdx;
  }, [currentIdx]);

  // Diorama Isométrico 3D Contextual del Puesto Real (Elimina efecto de atención dividida)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 350;
    const height = container.clientHeight || 205;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B192C');
    scene.fog = new THREE.Fog('#0B192C', 9, 18);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.set(4.2, 4.4, 6.2);
    camera.lookAt(0, 0.7, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 1.45);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    // Piso con cuadrícula sutil espacial
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 0.2, 6.5),
      new THREE.MeshLambertMaterial({ color: 0x16263d })
    );
    floor.position.y = -0.1;
    scene.add(floor);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Anillo reactivo de feedback táctil en el piso
    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.68, 28),
      new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0 })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(0, 0.03, 0.5);
    scene.add(ringMesh);

    const interactiveActors: THREE.Object3D[] = [];

    if (roleTemplate === 'CAJA_ATENCION') {
      // DIORAMA 1: Mostrador Retail + Terminal POS + Fila de Clientes Voxel + Operador
      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.95, 1.05),
        new THREE.MeshLambertMaterial({ color: 0xf8fafc })
      );
      counter.position.set(0, 0.48, 0);
      worldGroup.add(counter);

      const accentBand = new THREE.Mesh(
        new THREE.BoxGeometry(3.64, 0.22, 1.08),
        new THREE.MeshLambertMaterial({ color: 0x00a878 })
      );
      accentBand.position.set(0, 0.82, 0);
      worldGroup.add(accentBand);

      // Pantalla POS de Caja
      const posScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.48, 0.12),
        new THREE.MeshLambertMaterial({ color: 0x4f46e5 })
      );
      posScreen.position.set(-0.6, 1.22, 0.1);
      posScreen.rotation.y = 0.25;
      worldGroup.add(posScreen);

      // Avatar Cajero (detrás del mostrador)
      const cashierBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.85, 0.4),
        new THREE.MeshLambertMaterial({ color: 0x059669 })
      );
      cashierBody.position.set(-0.5, 0.95, -0.95);
      const cashierHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 16, 16),
        new THREE.MeshLambertMaterial({ color: 0xfde68a })
      );
      cashierHead.position.set(-0.5, 1.62, -0.95);
      worldGroup.add(cashierBody, cashierHead);

      // Fila de 3 clientes frente a caja (contexto de Hora Punta)
      const clientColors = [0x6366f1, 0xf59e0b, 0x38bdf8];
      clientColors.forEach((col, idx) => {
        const g = new THREE.Group();
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, 0.82, 0.38),
          new THREE.MeshLambertMaterial({ color: col })
        );
        b.position.y = 0.45;
        const h = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 14, 14),
          new THREE.MeshLambertMaterial({ color: 0xfed7aa })
        );
        h.position.y = 1.08;
        g.add(b, h);
        g.position.set(-0.3 + idx * 0.95, 0, 1.35 + idx * 0.55);
        worldGroup.add(g);
        interactiveActors.push(g);
      });
    } else {
      // DIORAMA 2: Almacén Logístico + Rack Industrial + Pallets + Línea Amarilla SST
      const safetyLine = new THREE.Mesh(
        new THREE.PlaneGeometry(7.2, 0.22),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      safetyLine.rotation.x = -Math.PI / 2;
      safetyLine.position.set(0, 0.02, 1.15);
      worldGroup.add(safetyLine);

      // Estantería industrial
      const rackPostMat = new THREE.MeshLambertMaterial({ color: 0x4f46e5 });
      [-1.8, 1.8].forEach((x) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 0.9), rackPostMat);
        post.position.set(x, 1.15, -0.8);
        worldGroup.add(post);
      });
      [0.7, 1.6].forEach((y) => {
        const shelf = new THREE.Mesh(
          new THREE.BoxGeometry(3.75, 0.1, 0.92),
          new THREE.MeshLambertMaterial({ color: 0x94a3b8 })
        );
        shelf.position.set(0, y, -0.8);
        worldGroup.add(shelf);
      });

      // Cajas/Pallets de despacho
      const boxPositions = [
        { x: -1.0, y: 1.02, z: -0.8, c: 0xd97706 },
        { x: 0.1, y: 1.02, z: -0.8, c: 0x10b981 },
        { x: 1.1, y: 1.02, z: -0.8, c: 0xd97706 },
        { x: -0.5, y: 0.42, z: 0.55, c: 0x00a878 }
      ];
      boxPositions.forEach((bp) => {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.58, 0.62),
          new THREE.MeshLambertMaterial({ color: bp.c })
        );
        box.position.set(bp.x, bp.y, bp.z);
        worldGroup.add(box);
        interactiveActors.push(box);
      });
    }

    renderer.compile(scene, camera);

    let frameId = 0;
    let frames = 0;
    let lastFpsCheck = performance.now();

    const animate = (now: number) => {
      frames++;
      if (now - lastFpsCheck >= 1000) {
        setMeasuredFps(Math.min(60, Math.round((frames * 1000) / (now - lastFpsCheck))));
        frames = 0;
        lastFpsCheck = now;
      }

      const t = now * 0.002;
      // Cámara con paneo suave contextual según cuál de las 3 escenas se está resolviendo
      const targetCamX = 3.6 - activeSceneRef.current * 1.4;
      camera.position.x += (targetCamX - camera.position.x) * 0.04;
      camera.lookAt(0, 0.75, 0);

      interactiveActors.forEach((actor, idx) => {
        actor.position.y += Math.sin(t + idx * 1.3) * 0.0018;
      });

      // Onda expansiva verde cuando el usuario toca una decisión
      const elapsedPulse = now - pulseTriggerRef.current;
      if (elapsedPulse < 550) {
        const p = elapsedPulse / 550;
        ringMesh.scale.setScalar(1 + p * 2.4);
        (ringMesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85;
      } else {
        (ringMesh.material as THREE.MeshBasicMaterial).opacity = 0;
      }

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      renderer.dispose();
    };
  }, [roleTemplate]);

  const triggerVisualFeedback = () => {
    pulseTriggerRef.current = performance.now();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(12);
      } catch {
        // Ignorar en dispositivos que bloquean vibración
      }
    }
  };

  const canProcessTap = () => {
    const now = performance.now();
    if (now - lastTapRef.current < 240) return false;
    lastTapRef.current = now;
    return true;
  };

  const handleTutorialTap = () => {
    if (!canProcessTap()) return;
    triggerVisualFeedback();
    setTutorialHits((prev) => Math.min(3, prev + 1));
  };

  const handleSelectOption = async (opaqueId: string) => {
    if (!canProcessTap() || submitting) return;
    triggerVisualFeedback();
    setSelectedFlashId(opaqueId);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/sessions/${sessionToken}/choice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testletIndex: currentIdx, opaqueId })
      });
      if (res.ok) {
        await new Promise((r) => setTimeout(r, 180));
        if (currentIdx < 2) {
          setCurrentIdx((prev) => prev + 1);
        } else {
          setShowRjpStep(true);
        }
      }
    } finally {
      setSelectedFlashId(null);
      setSubmitting(false);
    }
  };

  const handleSimulateLowFpsRetry = async () => {
    const res = await fetch(`/api/sessions/${sessionToken}/retry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ measuredFps: 6 })
    });
    const data = await res.json();
    if (data.allowed) {
      onTestletsUpdated(data.testlets, data.lockedIndices);
      setRetryStatusMsg(
        `Recuperación aplicada: ${data.lockedIndices.length} escena(s) previas conservadas y nueva variante cargada.`
      );
    } else {
      setRetryStatusMsg('Límite de seguridad alcanzado: solo se permite 1 reintento técnico por sesión.');
    }
  };

  const shapeBadge = (s: ClientOption['iconShape']) =>
    s === 'CIRCLE'
      ? { sym: '●', cls: 'bg-emerald-600 text-white' }
      : s === 'TRIANGLE'
      ? { sym: '▲', cls: 'bg-amber-600 text-white' }
      : { sym: '◆', cls: 'bg-indigo-600 text-white' };

  const currentTestlet = testlets[currentIdx];
  const progressPercent = tutorialHits < 3 ? 12 : showRjpStep ? 95 : (currentIdx + 1) * 28;

  return (
    <div className="touch-simulation-lock bg-white rounded-2xl border border-slate-200/90 shadow-lg overflow-hidden">
      {/* Cabecera contextual sin reloj regresivo ansioso */}
      <div className="bg-[#0B192C] text-white px-3.5 py-2.5 space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-display font-bold flex items-center gap-1.5 text-emerald-300">
            <Sparkles className="w-3.5 h-3.5" />
            {roleTemplate === 'CAJA_ATENCION' ? 'Entorno 3D: Caja y Atención' : 'Entorno 3D: Despacho y Almacén'}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] bg-white/10 px-2.5 py-0.5 rounded-full text-slate-200">
            <VolumeX className="w-3 h-3 text-emerald-300" />
            Sin audio requerido
          </span>
        </div>
        {/* Barra de progreso continua suave (UX de baja ansiedad) */}
        <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#10B981] to-[#4F46E5] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Diorama 3D Interactivo con Etiqueta Espacial */}
      <div className="relative">
        <div ref={mountRef} className="w-full h-[185px] bg-[#0B192C]" />
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          <span className="text-[10px] font-semibold bg-[#0B192C]/80 backdrop-blur-xs text-white px-2.5 py-1 rounded-full border border-white/15">
            {tutorialHits < 3
              ? 'Fase Previa: Calibración Táctil'
              : showRjpStep
              ? 'Paso Final: Afinidad con el Ritmo'
              : `Situación ${currentIdx + 1} de 3 · Cámara Automática`}
          </span>
        </div>
      </div>

      <div className="p-4">
        {tutorialHits < 3 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4F46E5] bg-indigo-50 px-2.5 py-1 rounded-full">
                <Hand className="w-3.5 h-3.5" />
                Calibración sin puntaje ({tutorialHits}/3)
              </span>
              <span className="text-[11px] text-slate-500">Sin límite de tiempo</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Queremos que te sientas cómodo con la pantalla antes de empezar. Haz <strong>3 toques suaves</strong> abajo para verificar tu pantalla táctil:
            </p>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((dot) => (
                <div
                  key={dot}
                  className={`h-2 flex-1 rounded-full transition-colors ${
                    tutorialHits > dot ? 'bg-[#00A878]' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleTutorialTap}
              className="w-full min-h-[52px] rounded-xl bg-[#00A878] hover:bg-[#047857] text-white font-display font-bold text-sm shadow-sm active:scale-[0.98] transition cursor-pointer"
            >
              Tocar aquí para calibrar ({tutorialHits}/3)
            </button>
          </div>
        ) : showRjpStep ? (
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Vista Previa Realista del Puesto
            </div>
            <h4 className="font-display font-bold text-sm sm:text-base text-[#0B192C]">
              ¿Qué tan cómodo te sientes con este ritmo diario de trabajo?
            </h4>
            <p className="text-xs text-slate-500">
              1 = Prefiero tareas más pausadas · 5 = Me siento muy cómodo en este entorno
            </p>
            <div className="grid grid-cols-5 gap-2 pt-1">
              {[
                { v: 1, l: '1' },
                { v: 2, l: '2' },
                { v: 3, l: '3' },
                { v: 4, l: '4' },
                { v: 5, l: '5' }
              ].map(({ v, l }) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => onFinishedAllTestlets(v)}
                  className="min-h-[50px] rounded-xl border-2 border-slate-200 hover:border-[#00A878] hover:bg-emerald-50 font-display font-extrabold text-base text-[#0B192C] active:scale-95 transition cursor-pointer"
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        ) : currentTestlet ? (
          <div className="space-y-3">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/90">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5] mb-1">
                {currentTestlet.title}
              </div>
              <p className="text-xs sm:text-[13px] font-medium text-[#0B192C] leading-relaxed">
                {currentTestlet.scenarioPrompt}
              </p>
            </div>

            <div className="space-y-2">
              {currentTestlet.options.map((opt) => {
                const badge = shapeBadge(opt.iconShape);
                const isFlashing = selectedFlashId === opt.opaqueId;
                return (
                  <button
                    key={opt.opaqueId}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSelectOption(opt.opaqueId)}
                    className={`w-full min-h-[54px] text-left px-3 py-2.5 rounded-xl border-2 transition-all flex items-center gap-3 cursor-pointer ${
                      isFlashing
                        ? 'border-[#00A878] bg-emerald-50 scale-[0.99]'
                        : 'border-slate-200 hover:border-[#0B192C] hover:bg-slate-50 active:scale-[0.99]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-8 h-8 rounded-lg font-bold flex items-center justify-center shrink-0 text-xs shadow-2xs ${badge.cls}`}
                    >
                      {badge.sym}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 leading-snug">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={handleSimulateLowFpsRetry}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-[#0B192C] cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                ¿Tuviste un corte de señal? Recargar escena
              </button>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Toca una opción para avanzar
              </span>
            </div>
            {retryStatusMsg && (
              <p className="text-[11px] bg-amber-50 text-amber-950 border border-amber-200 rounded-lg px-2.5 py-1.5 font-medium">
                {retryStatusMsg}
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
