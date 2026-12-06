import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface InteractiveHero3DCanvasProps {
  variant?: 'HERO_HUB' | 'SOLUTIONS_MATRIX';
  className?: string;
}

/**
 * Constelación Neuronal 3D de IA y Talento Humano (Three.js)
 * Conecta nodos de talento mediante enlaces sinápticos luminosos con el núcleo isométrico de DILORA,
 * transmitiendo precisión algorítmica, movimiento y matching inteligente.
 */
export const InteractiveHero3DCanvas: React.FC<InteractiveHero3DCanvasProps> = ({
  variant = 'HERO_HUB',
  className = ''
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || 640;
    let height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 90);
    camera.position.set(0, 3.2, 11.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const emeraldLight = new THREE.PointLight(0x10b981, 3.8, 28);
    emeraldLight.position.set(-4.5, 5, 6);
    scene.add(emeraldLight);

    const indigoLight = new THREE.PointLight(0x6366f1, 3.5, 28);
    indigoLight.position.set(5.5, -2.5, 6);
    scene.add(indigoLight);

    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // Núcleo Isométrico de Inteligencia Artificial (Prisma DILORA)
    const coreGeo = new THREE.OctahedronGeometry(variant === 'HERO_HUB' ? 1.45 : 1.2, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x00a878,
      emissive: 0x047857,
      emissiveIntensity: 0.35,
      roughness: 0.18,
      metalness: 0.72
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    mainGroup.add(coreMesh);

    // Esfera geodésica neural envolvente
    const wireGeo = new THREE.IcosahedronGeometry(variant === 'HERO_HUB' ? 2.35 : 2.0, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      wireframe: true,
      transparent: true,
      opacity: 0.24
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    mainGroup.add(wireMesh);

    // Anillos de precisión orbital
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.028, 16, 100),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.42 })
    );
    ring1.rotation.x = Math.PI / 2.5;
    mainGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.022, 16, 100),
      new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.3 })
    );
    ring2.rotation.x = -Math.PI / 3;
    ring2.rotation.y = Math.PI / 5;
    mainGroup.add(ring2);

    // Nodos de Talento Humano + Conexiones Sinápticas Dinámicas hacia el Núcleo IA
    const nodeCount = 16;
    const nodes: Array<{
      mesh: THREE.Mesh;
      speed: number;
      radius: number;
      angle: number;
      yBase: number;
    }> = [];
    const nodeGeo = new THREE.SphereGeometry(0.19, 16, 16);
    const palette = [0x34d399, 0x818cf8, 0x38bdf8, 0x10b981];

    for (let i = 0; i < nodeCount; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: palette[i % palette.length],
        emissive: palette[i % palette.length],
        emissiveIntensity: 0.4,
        roughness: 0.25,
        metalness: 0.5
      });
      const m = new THREE.Mesh(nodeGeo, mat);
      const radius = 2.8 + (i % 4) * 0.72;
      const angle = (i / nodeCount) * Math.PI * 2;
      const yBase = Math.sin(i * 1.9) * 1.65;
      m.position.set(Math.cos(angle) * radius, yBase, Math.sin(angle) * radius);
      mainGroup.add(m);
      nodes.push({
        mesh: m,
        speed: 0.2 + (i % 3) * 0.09,
        radius,
        angle,
        yBase
      });
    }

    // Líneas sinápticas conectando cada nodo de talento con el núcleo y nodos cercanos
    const linePositions = new Float32Array(nodeCount * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.22
    });
    const neuralLines = new THREE.LineSegments(lineGeo, lineMat);
    mainGroup.add(neuralLines);

    // Campo de partículas ambientales flotantes
    const particlesCount = 110;
    const posArray = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 24;
      posArray[i + 1] = (Math.random() - 0.5) * 14;
      posArray[i + 2] = (Math.random() - 0.5) * 16 - 3;
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const partMat = new THREE.PointsMaterial({
      size: 0.065,
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.5
    });
    const particleField = new THREE.Points(partGeo, partMat);
    scene.add(particleField);

    let mouseX = 0;
    let mouseY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / (rect.width || 1) - 0.5) * 2;
      mouseY = ((e.clientY - rect.top) / (rect.height || 1) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      width = container.clientWidth || 640;
      height = container.clientHeight || 500;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    const animate = (now: number) => {
      const t = now * 0.001;

      coreMesh.rotation.y = t * 0.4;
      coreMesh.rotation.x = Math.sin(t * 0.55) * 0.22;
      wireMesh.rotation.y = -t * 0.18;
      wireMesh.rotation.z = t * 0.12;
      ring1.rotation.z = t * 0.26;
      ring2.rotation.z = -t * 0.2;

      const lineArr = lineGeo.attributes.position.array as Float32Array;
      nodes.forEach((n, idx) => {
        const a = n.angle + t * n.speed;
        const nx = Math.cos(a) * n.radius;
        const nz = Math.sin(a) * n.radius;
        const ny = n.yBase + Math.sin(t * 1.4 + n.angle) * 0.26;
        n.mesh.position.set(nx, ny, nz);

        const base = idx * 6;
        lineArr[base] = 0;
        lineArr[base + 1] = 0;
        lineArr[base + 2] = 0;
        lineArr[base + 3] = nx;
        lineArr[base + 4] = ny;
        lineArr[base + 5] = nz;
      });
      lineGeo.attributes.position.needsUpdate = true;

      mainGroup.rotation.y += (mouseX * 0.32 - mainGroup.rotation.y) * 0.045;
      mainGroup.rotation.x += (mouseY * 0.2 - mainGroup.rotation.x) * 0.045;
      particleField.rotation.y = t * 0.035;

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      nodeGeo.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      partGeo.dispose();
      partMat.dispose();
      renderer.dispose();
    };
  }, [variant]);

  return <div ref={mountRef} className={`pointer-events-none select-none ${className}`} aria-hidden="true" />;
};
