import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Eye, Lightbulb, Film, Compass, Ruler, Award } from 'lucide-react';
import { Movie, SeatCoordinate } from '../types';
import { calculateSeatPov, COLS_PER_ROW, ROWS } from '../utils/seatMath';

interface SeatView3DProps {
  seat: SeatCoordinate;
  movie: Movie;
  lightsOn: boolean;
  label?: string;
  compact?: boolean;
}

function getSeatWorldPosition(rowIndex: number, col: number): { x: number; y: number; z: number } {
  const z = 4.6 + rowIndex * 1.32;
  const y = 0.35 + rowIndex * 0.36;
  const colCentered = col - 7.5;
  const aisleShift = col <= 7 ? -0.42 : 0.42;
  const x = colCentered * 0.88 + aisleShift;
  return { x, y, z };
}

export const SeatView3D: React.FC<SeatView3DProps> = ({
  seat,
  movie,
  lightsOn,
  label,
  compact = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetSeatRef = useRef<{ rowIndex: number; col: number }>({
    rowIndex: seat.rowIndex,
    col: seat.col,
  });
  const lightsOnRef = useRef<boolean>(lightsOn);
  const movieRef = useRef<Movie>(movie);

  targetSeatRef.current = { rowIndex: seat.rowIndex, col: seat.col };
  lightsOnRef.current = lightsOn;
  movieRef.current = movie;

  const pov = calculateSeatPov(seat.rowIndex, seat.col);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#04060c');
    scene.fog = new THREE.FogExp2('#04060c', 0.022);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 60);
    const initialPos = getSeatWorldPosition(targetSeatRef.current.rowIndex, targetSeatRef.current.col);
    camera.position.set(initialPos.x, initialPos.y + 1.18, initialPos.z - 0.12);
    const currentLookAt = new THREE.Vector3(0, 4.5, 0);
    camera.lookAt(currentLookAt);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // --- LIGHTING ---
    const ambientLight = new THREE.AmbientLight('#1e293b', 0.45);
    scene.add(ambientLight);

    const screenBounceLight = new THREE.PointLight(movieRef.current.posterTheme.secondary, 4.5, 26, 1.4);
    screenBounceLight.position.set(0, 4.4, 2.2);
    scene.add(screenBounceLight);

    const houseLights: THREE.PointLight[] = [];
    const houseLightPositions: [number, number, number][] = [
      [-6.8, 6.2, 6.5],
      [6.8, 6.2, 6.5],
      [-6.8, 7.2, 13.0],
      [6.8, 7.2, 13.0],
      [0, 8.6, 10.0],
    ];
    houseLightPositions.forEach(([lx, ly, lz]) => {
      const pl = new THREE.PointLight('#fbbf24', 0, 22, 1.5);
      pl.position.set(lx, ly, lz);
      scene.add(pl);
      houseLights.push(pl);
    });

    // --- ANIMATED SCREEN CANVAS TEXTURE ---
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 640;
    screenCanvas.height = 360;
    const sCtx = screenCanvas.getContext('2d')!;
    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;

    // Curved IMAX Screen (concave cylinder arc facing +Z)
    const screenGeo = new THREE.CylinderGeometry(24, 24, 6.8, 48, 1, true, Math.PI - 0.34, 0.68);
    screenGeo.scale(-1, 1, 1);
    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTexture,
      side: THREE.DoubleSide,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 4.6, 24.0);
    scene.add(screenMesh);

    const frameGeo = new THREE.CylinderGeometry(24.08, 24.08, 7.3, 48, 1, true, Math.PI - 0.36, 0.72);
    frameGeo.scale(-1, 1, 1);
    const frameMat = new THREE.MeshStandardMaterial({ color: '#05070c', roughness: 0.9 });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.position.set(0, 4.6, 24.0);
    scene.add(frameMesh);

    // Volumetric Projector Beam
    const beamGeo = new THREE.ConeGeometry(5.8, 19.5, 32, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#e2e8f0',
      transparent: true,
      opacity: 0.04,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0, 5.8, 9.6);
    beamMesh.rotation.x = Math.PI / 2 - 0.13;
    scene.add(beamMesh);

    // --- AUDITORIUM ARCHITECTURE ---
    const floorMat = new THREE.MeshStandardMaterial({ color: '#0f131d', roughness: 0.92, metalness: 0.05 });
    ROWS.forEach((_, rIdx) => {
      const { y, z } = getSeatWorldPosition(rIdx, 7);
      const stepGeo = new THREE.BoxGeometry(16.6, 0.4, 1.35);
      const step = new THREE.Mesh(stepGeo, floorMat);
      step.position.set(0, y - 0.2, z);
      scene.add(step);

      const ledGeo = new THREE.BoxGeometry(0.32, 0.04, 0.14);
      const ledMat = new THREE.MeshBasicMaterial({ color: '#e11d48' });
      const leftLed = new THREE.Mesh(ledGeo, ledMat);
      leftLed.position.set(-0.48, y + 0.01, z - 0.62);
      scene.add(leftLed);

      const rightLed = new THREE.Mesh(ledGeo, ledMat);
      rightLed.position.set(0.48, y + 0.01, z - 0.62);
      scene.add(rightLed);
    });

    const frontFloor = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.3, 5.5), floorMat);
    frontFloor.position.set(0, -0.05, 1.8);
    scene.add(frontFloor);

    const wallMat = new THREE.MeshStandardMaterial({ color: '#111623', roughness: 0.85, metalness: 0.1 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 11, 22), wallMat);
    leftWall.position.set(-8.4, 5.0, 9.0);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 11, 22), wallMat);
    rightWall.position.set(8.4, 5.0, 9.0);
    scene.add(rightWall);

    const ribMat = new THREE.MeshStandardMaterial({ color: '#1a2235', roughness: 0.7 });
    const sconceMat = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
    for (let z = 3.2; z <= 17.5; z += 2.6) {
      const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 9.5, 0.45), ribMat);
      ribL.position.set(-8.1, 4.8, z);
      scene.add(ribL);

      const ribR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 9.5, 0.45), ribMat);
      ribR.position.set(8.1, 4.8, z);
      scene.add(ribR);

      const scL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.18), sconceMat);
      scL.position.set(-7.95, 5.2, z);
      scene.add(scL);

      const scR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.18), sconceMat);
      scR.position.set(7.95, 5.2, z);
      scene.add(scR);
    }

    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.4, 22), wallMat);
    ceiling.position.set(0, 9.8, 9.0);
    scene.add(ceiling);

    // --- 3D PLUSH CINEMA SEATS ---
    const plushRedMat = new THREE.MeshStandardMaterial({ color: '#881337', roughness: 0.78, metalness: 0.08 });
    const vipLeatherMat = new THREE.MeshStandardMaterial({ color: '#9f1239', roughness: 0.45, metalness: 0.18 });
    const armrestMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.55, metalness: 0.25 });

    const cushionGeo = new THREE.BoxGeometry(0.62, 0.16, 0.56);
    const backGeo = new THREE.BoxGeometry(0.6, 0.72, 0.16);
    const headrestGeo = new THREE.BoxGeometry(0.46, 0.24, 0.18);
    const armGeo = new THREE.BoxGeometry(0.09, 0.28, 0.5);

    ROWS.forEach((_, rIdx) => {
      const isVip = rIdx >= 8;
      const mat = isVip ? vipLeatherMat : plushRedMat;

      for (let col = 1; col <= COLS_PER_ROW; col++) {
        const { x, y, z } = getSeatWorldPosition(rIdx, col);
        const seatGroup = new THREE.Group();
        seatGroup.position.set(x, y, z);

        const cushion = new THREE.Mesh(cushionGeo, mat);
        cushion.position.set(0, 0.34, 0);
        seatGroup.add(cushion);

        const backrest = new THREE.Mesh(backGeo, mat);
        backrest.position.set(0, 0.68, 0.22);
        backrest.rotation.x = 0.14;
        seatGroup.add(backrest);

        const headrest = new THREE.Mesh(headrestGeo, mat);
        headrest.position.set(0, 1.06, 0.28);
        seatGroup.add(headrest);

        const armL = new THREE.Mesh(armGeo, armrestMat);
        armL.position.set(-0.33, 0.48, 0.02);
        seatGroup.add(armL);

        const armR = new THREE.Mesh(armGeo, armrestMat);
        armR.position.set(0.33, 0.48, 0.02);
        seatGroup.add(armR);

        scene.add(seatGroup);
      }
    });

    // --- ANIMATION LOOP ---
    let animId = 0;
    let time = 0;
    let currentHouseIntensity = lightsOnRef.current ? 1 : 0;

    const animate = () => {
      time += 0.02;
      const m = movieRef.current;
      const isLights = lightsOnRef.current;

      const targetHouse = isLights ? 1 : 0;
      currentHouseIntensity += (targetHouse - currentHouseIntensity) * 0.08;

      ambientLight.intensity = 0.35 + currentHouseIntensity * 1.1;
      houseLights.forEach((pl) => {
        pl.intensity = currentHouseIntensity * 3.8;
      });
      beamMat.opacity = (1 - currentHouseIntensity) * 0.048;

      const w = screenCanvas.width;
      const h = screenCanvas.height;
      if (isLights) {
        const sg = sCtx.createLinearGradient(0, 0, w, h);
        sg.addColorStop(0, '#cbd5e1');
        sg.addColorStop(0.5, '#f1f5f9');
        sg.addColorStop(1, '#94a3b8');
        sCtx.fillStyle = sg;
        sCtx.fillRect(0, 0, w, h);

        sCtx.strokeStyle = 'rgba(15,23,42,0.14)';
        sCtx.lineWidth = 1;
        for (let gx = 40; gx < w; gx += 40) {
          sCtx.beginPath();
          sCtx.moveTo(gx, 0);
          sCtx.lineTo(gx, h);
          sCtx.stroke();
        }
        for (let gy = 40; gy < h; gy += 40) {
          sCtx.beginPath();
          sCtx.moveTo(0, gy);
          sCtx.lineTo(w, gy);
          sCtx.stroke();
        }

        sCtx.fillStyle = 'rgba(15,23,42,0.55)';
        sCtx.textAlign = 'center';
        sCtx.font = 'bold 20px "Space Grotesk", sans-serif';
        sCtx.fillText('AUDITORIUM LIGHTS ON • SCREEN CALIBRATION', w / 2, h / 2 - 8);
        sCtx.font = '13px Inter, sans-serif';
        sCtx.fillText(`${m.formats[0]} Curved Laser Screen (18.4m × 9.8m)`, w / 2, h / 2 + 18);

        screenBounceLight.intensity = 1.2;
        screenBounceLight.color.set('#e2e8f0');
      } else {
        const bg = sCtx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, m.posterTheme.primary);
        bg.addColorStop(0.55, '#050811');
        bg.addColorStop(1, m.posterTheme.secondary + 'aa');
        sCtx.fillStyle = bg;
        sCtx.fillRect(0, 0, w, h);

        for (let p = 0; p < 28; p++) {
          const px = (p * 97 + time * 26) % w;
          const py = (p * 53 + Math.sin(time + p) * 14) % h;
          sCtx.fillStyle = `rgba(255,255,255,${0.25 + (p % 4) * 0.15})`;
          sCtx.fillRect(px, py, 2, 2);
        }

        for (let i = 0; i < 3; i++) {
          const cx = w * (0.28 + 0.44 * (0.5 + 0.5 * Math.sin(time * 0.65 + i * 2.1)));
          const cy = h * (0.35 + 0.3 * Math.cos(time * 0.85 + i * 1.4));
          const rad = 110 + i * 35;
          const orb = sCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
          orb.addColorStop(0, (i % 2 === 0 ? m.posterTheme.glow : m.posterTheme.secondary) + 'bb');
          orb.addColorStop(1, 'transparent');
          sCtx.fillStyle = orb;
          sCtx.beginPath();
          sCtx.arc(cx, cy, rad, 0, Math.PI * 2);
          sCtx.fill();
        }

        const flareY = h * 0.48 + Math.sin(time * 0.9) * 18;
        const flare = sCtx.createLinearGradient(0, flareY, w, flareY);
        flare.addColorStop(0, 'transparent');
        flare.addColorStop(0.5, m.posterTheme.glow + '66');
        flare.addColorStop(1, 'transparent');
        sCtx.fillStyle = flare;
        sCtx.fillRect(0, flareY - 2, w, 4);

        sCtx.fillStyle = '#000000';
        sCtx.fillRect(0, 0, w, 24);
        sCtx.fillRect(0, h - 24, w, 24);

        sCtx.textAlign = 'center';
        sCtx.fillStyle = 'rgba(255,255,255,0.94)';
        sCtx.font = 'bold 30px "Space Grotesk", sans-serif';
        sCtx.fillText(m.title.toUpperCase(), w / 2, h / 2 + 4);
        sCtx.fillStyle = 'rgba(226,232,240,0.75)';
        sCtx.font = '12px Inter, sans-serif';
        sCtx.fillText(m.tagline, w / 2, h / 2 + 28);

        screenBounceLight.color.set(m.posterTheme.secondary);
        screenBounceLight.intensity = 4.2 + Math.sin(time * 2.5) * 0.8;
      }

      screenTexture.needsUpdate = true;

      const dest = getSeatWorldPosition(targetSeatRef.current.rowIndex, targetSeatRef.current.col);
      const targetCamPos = new THREE.Vector3(dest.x, dest.y + 1.18, dest.z - 0.12);
      camera.position.lerp(targetCamPos, 0.12);

      const targetLook = new THREE.Vector3(dest.x * 0.12, 4.5, 0);
      currentLookAt.lerp(targetLook, 0.12);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw > 0 && nh > 0) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      screenTexture.dispose();
      screenGeo.dispose();
      screenMat.dispose();
    };
  }, []);

  const badgeColors = {
    emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    amber: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    rose: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#070A12] overflow-hidden flex flex-col shadow-2xl">
      {/* Top HUD */}
      <div className="px-4 py-3 border-b border-white/10 bg-white/[0.03] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-sky-400" />
          <span className="font-display font-bold text-sm text-white">
            {label ? `${label}: ` : ''}Row {seat.row}, Seat {seat.col}
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-slate-300 uppercase">
            {seat.tier}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${badgeColors[pov.comfortColor]}`}>
            {pov.viewScore}% View Score
          </span>
        </div>
      </div>

      {/* Real-Time Three.js WebGL 3D Auditorium */}
      <div className={`relative overflow-hidden bg-black ${compact ? 'h-56' : 'h-72 sm:h-84'}`}>
        <div ref={mountRef} className="w-full h-full" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-medium text-slate-200 flex items-center gap-1.5">
            {lightsOn ? (
              <>
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                House Lights On
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-[#E11D48] animate-pulse" />
                Live 3D Seat POV
              </>
            )}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-medium text-sky-200">
            {pov.screenFillPercent}% FOV Fill
          </span>
        </div>
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-white/[0.02] text-center">
        <div className="p-2.5">
          <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 uppercase">
            <Ruler className="w-3 h-3 text-sky-400" /> Distance
          </div>
          <div className="text-xs sm:text-sm font-bold text-white mt-0.5">{pov.distanceMeters} m</div>
        </div>
        <div className="p-2.5">
          <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 uppercase">
            <Compass className="w-3 h-3 text-amber-400" /> Tilt / Angle
          </div>
          <div className="text-xs sm:text-sm font-bold text-white mt-0.5">
            {pov.verticalPitchDeg > 0 ? `+${pov.verticalPitchDeg}°` : `${pov.verticalPitchDeg}°`} /{' '}
            {pov.horizontalAngleDeg}°
          </div>
        </div>
        <div className="p-2.5">
          <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 uppercase">
            {lightsOn ? <Award className="w-3 h-3 text-emerald-400" /> : <Film className="w-3 h-3 text-[#E11D48]" />}
            Comfort
          </div>
          <div className="text-[11px] sm:text-xs font-semibold text-slate-200 mt-0.5 px-1 leading-tight">
            {pov.comfortLabel}
          </div>
        </div>
      </div>
    </div>
  );
};
