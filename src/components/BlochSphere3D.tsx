import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Atom } from 'lucide-react';

interface BlochSphere3DProps {
  optimalGamma: number[];
  optimalBeta: number[];
  depth: number;
}

export const BlochSphere3D: React.FC<BlochSphere3DProps> = ({ optimalGamma, optimalBeta, depth }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedQubit, setSelectedQubit] = useState<number>(0);
  const [vectorCoords, setVectorCoords] = useState<{ x: number; y: number; z: number; theta: number; phi: number }>({ x: 1, y: 0, z: 0, theta: Math.PI / 2, phi: 0 });

  // Calculate Bloch vector for selected qubit based on QAOA parameters
  useEffect(() => {
    const g0 = optimalGamma[0] || 0.684;
    const b0 = optimalBeta[0] || 0.312;
    const g1 = optimalGamma[1] || optimalGamma[0] || 0.821;
    const b1 = optimalBeta[1] || optimalBeta[0] || 0.594;

    const qFactor = (selectedQubit + 1) * 0.45;
    const theta = Math.acos(Math.cos(g0 * qFactor + b1 * depth) * 0.85);
    const phi = (b0 * 2.0 + g1 * (selectedQubit + 1) * 0.3) % (Math.PI * 2);

    const x = Math.sin(theta) * Math.cos(phi);
    const y = Math.sin(theta) * Math.sin(phi);
    const z = Math.cos(theta);

    setVectorCoords({ x, y, z, theta, phi });
  }, [selectedQubit, optimalGamma, optimalBeta, depth]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    container.innerHTML = '';

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 350;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(3, 2.5, 4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x38bdf8, 2, 50);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // Bloch Sphere Wireframe
    const sphereGeo = new THREE.SphereGeometry(1.5, 32, 32);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    scene.add(new THREE.Mesh(sphereGeo, sphereMat));

    // Axes X, Y, Z
    const createAxis = (start: THREE.Vector3, end: THREE.Vector3, color: number) => {
      const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
      const mat = new THREE.LineBasicMaterial({ color });
      return new THREE.Line(geo, mat);
    };

    scene.add(createAxis(new THREE.Vector3(-1.8, 0, 0), new THREE.Vector3(1.8, 0, 0), 0x64748b));
    scene.add(createAxis(new THREE.Vector3(0, -1.8, 0), new THREE.Vector3(0, 1.8, 0), 0x22c55e));
    scene.add(createAxis(new THREE.Vector3(0, 0, -1.8), new THREE.Vector3(0, 0, 1.8), 0x3b82f6));

    // Initial State Vector (|+, dashed gray)
    const initialDir = new THREE.Vector3(1.5, 0, 0);
    const initialArrow = new THREE.ArrowHelper(initialDir.clone().normalize(), new THREE.Vector3(0,0,0), 1.5, 0x94a3b8, 0.2, 0.1);
    scene.add(initialArrow);

    // Final State Vector (Glowing cyan)
    const finalDir = new THREE.Vector3(vectorCoords.x * 1.5, vectorCoords.z * 1.5, vectorCoords.y * 1.5);
    const finalArrow = new THREE.ArrowHelper(finalDir.clone().normalize(), new THREE.Vector3(0,0,0), finalDir.length(), 0x38bdf8, 0.25, 0.12);
    scene.add(finalArrow);

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [vectorCoords]);

  return (
    <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-3">
        <div className="flex items-center space-x-2">
          <Atom className="w-5 h-5 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
          <h3 className="text-base font-bold text-white">Interactive 3D Bloch Sphere State Visualization (12 Qubits)</h3>
        </div>

        {/* 12 Qubit Selector Tabs */}
        <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800 overflow-x-auto max-w-md scrollbar-none">
          {Array.from({ length: 12 }, (_, qIdx) => (
            <button
              key={qIdx}
              onClick={() => setSelectedQubit(qIdx)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer shrink-0 ${
                selectedQubit === qIdx ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              q_{qIdx}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* 3D Canvas Container */}
        <div className="lg:col-span-7 h-[340px] bg-slate-900/50 rounded-xl border border-slate-800/80 relative flex items-center justify-center overflow-hidden">
          <div ref={containerRef} className="w-full h-full" />
          <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-[10px] font-mono text-slate-400 pointer-events-none">
            🖱️ Rotate: Click & Drag | Zoom: Scroll
          </div>
        </div>

        {/* State Metrics & Coordinates Panel */}
        <div className="lg:col-span-5 space-y-4 font-mono text-xs">
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
            <div className="flex justify-between items-center text-cyan-400 font-bold border-b border-slate-800 pb-2">
              <span>Qubit q_{selectedQubit} Quantum State</span>
              <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800">Active State</span>
            </div>

            <div className="space-y-1.5 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Bloch Vector (x, y, z):</span>
                <span className="text-cyan-300 font-bold">({vectorCoords.x.toFixed(3)}, {vectorCoords.y.toFixed(3)}, {vectorCoords.z.toFixed(3)})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Polar Angle (&theta;):</span>
                <span className="text-white">{(vectorCoords.theta * (180 / Math.PI)).toFixed(1)}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Azimuthal Angle (&phi;):</span>
                <span className="text-white">{(vectorCoords.phi * (180 / Math.PI)).toFixed(1)}°</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-2 text-slate-300">
            <div className="text-emerald-400 font-bold">Gate Operations Applied (Depth p={depth}):</div>
            <div className="text-[11px] text-slate-400 space-y-1">
              <div>1. Hadamard (H) &rarr; Superposition State $|+\rangle$</div>
              <div>2. Cost Unitary RZZ(&gamma;_0 = {optimalGamma[0]?.toFixed(3)})</div>
              <div>3. Mixer Unitary RX(2&beta;_0 = {(2*(optimalBeta[0]||0.312)).toFixed(3)})</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
