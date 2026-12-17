import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Eye, Lightbulb, Film, Compass, Ruler, Award, Glasses, Monitor } from 'lucide-react';
import { Movie, ScreenType, SeatCoordinate } from '../types';
import { calculateSeatPov, COLS_PER_ROW, ROWS } from '../utils/seatMath';

interface SeatView3DProps {
  seat: SeatCoordinate;
  movie: Movie;
  lightsOn: boolean;
  screenType: ScreenType;
  label?: string;
  compact?: boolean;
}

function getSeatWorldPosition(rowIndex: number, col: number): { x: number; y: number; z: number } {
  const z = 4.6 + rowIndex * 1.32;
  const y = 0.35 + rowIndex * 0.36;
  const colCentered = col - 7.5;
  const aisleShift = col <= 7 ? -0.44 : 0.44;
  const x = colCentered * 0.88 + aisleShift;
  return { x, y, z };
}

/** Procedural micro-weave fabric / leather bump texture so seats look tactile, not flat */
function createUpholsteryBumpTexture(isLeather: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);

  if (isLeather) {
    for (let i = 0; i < 650; i++) {
      const x = (i * 37) % 128;
      const y = (i * 73) % 128;
      const r = 1.5 + (i % 3);
      ctx.fillStyle = i % 2 === 0 ? '#9a9a9a' : '#656565';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Fine woven cinema fabric grid
    for (let y = 0; y < 128; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? '#949494' : '#6c6c6c';
      ctx.fillRect(0, y, 128, 1);
    }
    for (let x = 0; x < 128; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? 'rgba(165,165,165,0.45)' : 'rgba(90,90,90,0.45)';
      ctx.fillRect(x, 0, 1, 128);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

/** Rounded rectangle THREE.Shape for sculpted beveled ExtrudeGeometry */
function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export const SeatView3D: React.FC<SeatView3DProps> = ({
  seat,
  movie,
  lightsOn,
  screenType,
  label,
  compact = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetSeatRef = useRef<{ rowIndex: number; col: number }>({
    rowIndex: seat.rowIndex,
    col: seat.col,
  });
  const lightsOnRef = useRef<boolean>(lightsOn);
  const screenTypeRef = useRef<ScreenType>(screenType);
  const movieRef = useRef<Movie>(movie);

  targetSeatRef.current = { rowIndex: seat.rowIndex, col: seat.col };
  lightsOnRef.current = lightsOn;
  screenTypeRef.current = screenType;
  movieRef.current = movie;

  const pov = calculateSeatPov(seat.rowIndex, seat.col);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050507');
    scene.fog = new THREE.FogExp2('#050507', 0.02);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 60);
    const initialPos = getSeatWorldPosition(targetSeatRef.current.rowIndex, targetSeatRef.current.col);
    camera.position.set(initialPos.x, initialPos.y + 1.2, initialPos.z - 0.14);
    const currentLookAt = new THREE.Vector3(0, 4.5, 0);
    camera.lookAt(currentLookAt);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // --- LIGHTING ---
    const ambientLight = new THREE.AmbientLight('#27272a', 0.5);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight('#d4d4d8', '#09090b', 0.35);
    scene.add(hemiLight);

    const screenBounceLight = new THREE.PointLight('#d4d4d8', 4.5, 28, 1.35);
    screenBounceLight.position.set(0, 4.4, 2.5);
    scene.add(screenBounceLight);

    // Overhead cinema key light casting soft realistic shadows across seat headrests & bolsters
    const overheadKeyLight = new THREE.DirectionalLight('#fef3c7', 0.25);
    overheadKeyLight.position.set(2, 13, 12);
    overheadKeyLight.castShadow = true;
    overheadKeyLight.shadow.mapSize.width = 1024;
    overheadKeyLight.shadow.mapSize.height = 1024;
    overheadKeyLight.shadow.camera.near = 1;
    overheadKeyLight.shadow.camera.far = 30;
    overheadKeyLight.shadow.camera.left = -9;
    overheadKeyLight.shadow.camera.right = 9;
    overheadKeyLight.shadow.camera.top = 12;
    overheadKeyLight.shadow.camera.bottom = -12;
    overheadKeyLight.shadow.bias = -0.001;
    scene.add(overheadKeyLight);

    const houseLights: THREE.PointLight[] = [];
    const houseLightPositions: [number, number, number][] = [
      [-6.8, 6.2, 6.5],
      [6.8, 6.2, 6.5],
      [-6.8, 7.2, 13.0],
      [6.8, 7.2, 13.0],
      [0, 8.8, 10.0],
    ];
    houseLightPositions.forEach(([lx, ly, lz]) => {
      const pl = new THREE.PointLight('#fde68a', 0, 24, 1.45);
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

    // 1) Curved Silver 3D Screen
    const screenGeo = new THREE.CylinderGeometry(24, 24, 7.0, 48, 1, true, Math.PI - 0.35, 0.7);
    screenGeo.scale(-1, 1, 1);
    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTexture,
      side: THREE.DoubleSide,
    });
    const curvedScreenMesh = new THREE.Mesh(screenGeo, screenMat);
    curvedScreenMesh.position.set(0, 4.6, 24.0);
    scene.add(curvedScreenMesh);

    const frameGeo = new THREE.CylinderGeometry(24.08, 24.08, 7.5, 48, 1, true, Math.PI - 0.37, 0.74);
    frameGeo.scale(-1, 1, 1);
    const frameMat = new THREE.MeshStandardMaterial({ color: '#050507', roughness: 0.92 });
    const curvedFrameMesh = new THREE.Mesh(frameGeo, frameMat);
    curvedFrameMesh.position.set(0, 4.6, 24.0);
    scene.add(curvedFrameMesh);

    // 2) Flat Regular 2D Screen
    const flatScreenGeo = new THREE.PlaneGeometry(13.6, 5.9);
    const flatScreenMesh = new THREE.Mesh(flatScreenGeo, screenMat);
    flatScreenMesh.position.set(0, 4.5, 0.12);
    scene.add(flatScreenMesh);

    const flatFrameGeo = new THREE.BoxGeometry(14.1, 6.4, 0.15);
    const flatFrameMesh = new THREE.Mesh(flatFrameGeo, frameMat);
    flatFrameMesh.position.set(0, 4.5, 0.02);
    scene.add(flatFrameMesh);

    // Volumetric Projector Beam
    const beamGeo = new THREE.ConeGeometry(5.8, 19.5, 32, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#e4e4e7',
      transparent: true,
      opacity: 0.038,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0, 5.8, 9.6);
    beamMesh.rotation.x = Math.PI / 2 - 0.13;
    scene.add(beamMesh);

    // --- AUDITORIUM ARCHITECTURE ---
    const fabricBump = createUpholsteryBumpTexture(false);
    const leatherBump = createUpholsteryBumpTexture(true);

    const floorMat = new THREE.MeshStandardMaterial({
      color: '#111114',
      roughness: 0.95,
      metalness: 0.04,
      bumpMap: fabricBump,
      bumpScale: 0.015,
    });

    ROWS.forEach((_, rIdx) => {
      const { y, z } = getSeatWorldPosition(rIdx, 7);
      const stepGeo = new THREE.BoxGeometry(16.6, 0.4, 1.35);
      const step = new THREE.Mesh(stepGeo, floorMat);
      step.position.set(0, y - 0.2, z);
      step.receiveShadow = true;
      scene.add(step);

      // Subtle warm-white recessed aisle step LED strips
      const ledGeo = new THREE.BoxGeometry(0.34, 0.03, 0.08);
      const ledMat = new THREE.MeshBasicMaterial({ color: '#e4e4e7' });
      const leftLed = new THREE.Mesh(ledGeo, ledMat);
      leftLed.position.set(-0.48, y + 0.01, z - 0.63);
      scene.add(leftLed);

      const rightLed = new THREE.Mesh(ledGeo, ledMat);
      rightLed.position.set(0.48, y + 0.01, z - 0.63);
      scene.add(rightLed);
    });

    const frontFloor = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.3, 5.5), floorMat);
    frontFloor.position.set(0, -0.05, 1.8);
    frontFloor.receiveShadow = true;
    scene.add(frontFloor);

    const wallMat = new THREE.MeshStandardMaterial({
      color: '#141418',
      roughness: 0.88,
      metalness: 0.08,
      bumpMap: fabricBump,
      bumpScale: 0.01,
    });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 11, 22), wallMat);
    leftWall.position.set(-8.4, 5.0, 9.0);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 11, 22), wallMat);
    rightWall.position.set(8.4, 5.0, 9.0);
    scene.add(rightWall);

    const ribMat = new THREE.MeshStandardMaterial({ color: '#1f1f24', roughness: 0.72 });
    const sconceMat = new THREE.MeshBasicMaterial({ color: '#fde68a' });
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

    // --- SCULPTED, REALISTIC 3D CINEMA SEATS ---
    const fabricSeatMat = new THREE.MeshStandardMaterial({
      color: '#2b2b30',
      roughness: 0.86,
      metalness: 0.04,
      bumpMap: fabricBump,
      bumpScale: 0.018,
    });
    const leatherVipMat = new THREE.MeshStandardMaterial({
      color: '#3a3a42',
      roughness: 0.42,
      metalness: 0.15,
      bumpMap: leatherBump,
      bumpScale: 0.014,
    });
    const bolsterMat = new THREE.MeshStandardMaterial({
      color: '#222227',
      roughness: 0.82,
      metalness: 0.06,
      bumpMap: fabricBump,
      bumpScale: 0.015,
    });
    const armrestPadMat = new THREE.MeshStandardMaterial({
      color: '#18181b',
      roughness: 0.48,
      metalness: 0.18,
    });
    const cupholderMat = new THREE.MeshStandardMaterial({
      color: '#71717a',
      roughness: 0.25,
      metalness: 0.85,
    });
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: '#121215',
      roughness: 0.6,
      metalness: 0.45,
    });

    // Beveled sculpted cushion
    const cushionShape = createRoundedRectShape(0.56, 0.48, 0.08);
    const cushionGeo = new THREE.ExtrudeGeometry(cushionShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 4,
    });
    cushionGeo.rotateX(Math.PI / 2);

    // Beveled ergonomic backrest
    const backShape = createRoundedRectShape(0.54, 0.64, 0.1);
    const backGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 4,
    });

    // Pillowy curved headrest
    const headrestShape = createRoundedRectShape(0.42, 0.2, 0.07);
    const headrestGeo = new THREE.ExtrudeGeometry(headrestShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 4,
    });

    // Side lumbar bolsters for realistic contoured seat feel
    const bolsterGeo = new THREE.CapsuleGeometry(0.055, 0.42, 6, 10);

    // Padded rounded armrests + cupholder ring
    const armPadGeo = new THREE.CapsuleGeometry(0.045, 0.36, 6, 10);
    armPadGeo.rotateX(Math.PI / 2);
    const armSupportGeo = new THREE.CylinderGeometry(0.035, 0.04, 0.28, 10);
    const cupRimGeo = new THREE.TorusGeometry(0.038, 0.008, 8, 18);
    cupRimGeo.rotateX(Math.PI / 2);
    const pedestalGeo = new THREE.CylinderGeometry(0.06, 0.09, 0.28, 12);

    // VIP extended footrest
    const footrestShape = createRoundedRectShape(0.48, 0.22, 0.05);
    const footrestGeo = new THREE.ExtrudeGeometry(footrestShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
    });

    ROWS.forEach((_, rIdx) => {
      const isVip = rIdx >= 8;
      const mat = isVip ? leatherVipMat : fabricSeatMat;

      for (let col = 1; col <= COLS_PER_ROW; col++) {
        const { x, y, z } = getSeatWorldPosition(rIdx, col);
        const seatGroup = new THREE.Group();
        seatGroup.position.set(x, y, z);

        // Pedestal base
        const ped = new THREE.Mesh(pedestalGeo, pedestalMat);
        ped.position.set(0, 0.14, 0.04);
        seatGroup.add(ped);

        // Contoured cushion
        const cushion = new THREE.Mesh(cushionGeo, mat);
        cushion.position.set(0, 0.36, -0.02);
        cushion.castShadow = true;
        cushion.receiveShadow = true;
        seatGroup.add(cushion);

        // Ergonomic reclined backrest
        const backrest = new THREE.Mesh(backGeo, mat);
        backrest.position.set(0, 0.72, 0.2);
        backrest.rotation.x = 0.15;
        backrest.castShadow = true;
        backrest.receiveShadow = true;
        seatGroup.add(backrest);

        // Side lumbar bolsters
        const bolL = new THREE.Mesh(bolsterGeo, isVip ? leatherVipMat : bolsterMat);
        bolL.position.set(-0.27, 0.72, 0.17);
        bolL.rotation.x = 0.15;
        seatGroup.add(bolL);

        const bolR = new THREE.Mesh(bolsterGeo, isVip ? leatherVipMat : bolsterMat);
        bolR.position.set(0.27, 0.72, 0.17);
        bolR.rotation.x = 0.15;
        seatGroup.add(bolR);

        // Pillowy headrest
        const headrest = new THREE.Mesh(headrestGeo, mat);
        headrest.position.set(0, 1.1, 0.24);
        headrest.rotation.x = 0.06;
        headrest.castShadow = true;
        headrest.receiveShadow = true;
        seatGroup.add(headrest);

        // Rounded Armrests + Brushed Aluminum Cupholders
        const armL = new THREE.Mesh(armPadGeo, armrestPadMat);
        armL.position.set(-0.34, 0.54, 0.0);
        armL.castShadow = true;
        seatGroup.add(armL);

        const armSupL = new THREE.Mesh(armSupportGeo, pedestalMat);
        armSupL.position.set(-0.34, 0.4, 0.06);
        seatGroup.add(armSupL);

        const armR = new THREE.Mesh(armPadGeo, armrestPadMat);
        armR.position.set(0.34, 0.54, 0.0);
        armR.castShadow = true;
        seatGroup.add(armR);

        const armSupR = new THREE.Mesh(armSupportGeo, pedestalMat);
        armSupR.position.set(0.34, 0.4, 0.06);
        seatGroup.add(armSupR);

        const cupR = new THREE.Mesh(cupRimGeo, cupholderMat);
        cupR.position.set(0.34, 0.585, -0.17);
        seatGroup.add(cupR);

        // VIP Recliner Footrest
        if (isVip) {
          const foot = new THREE.Mesh(footrestGeo, leatherVipMat);
          foot.position.set(0, 0.24, -0.32);
          foot.rotation.x = -0.35;
          seatGroup.add(foot);
        }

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
      const is3D = screenTypeRef.current === '3d';

      curvedScreenMesh.visible = is3D;
      curvedFrameMesh.visible = is3D;
      flatScreenMesh.visible = !is3D;
      flatFrameMesh.visible = !is3D;

      const targetHouse = isLights ? 1 : 0;
      currentHouseIntensity += (targetHouse - currentHouseIntensity) * 0.08;

      ambientLight.intensity = 0.38 + currentHouseIntensity * 1.15;
      overheadKeyLight.intensity = 0.25 + currentHouseIntensity * 1.35;
      houseLights.forEach((pl) => {
        pl.intensity = currentHouseIntensity * 4.2;
      });
      beamMat.opacity = (1 - currentHouseIntensity) * 0.042;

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
        sCtx.fillText(
          is3D ? '3D SILVER SCREEN • CURVED STEREOSCOPIC' : 'REGULAR 2D SCREEN • FLAT MATTE PROJECTION',
          w / 2,
          h / 2 - 8
        );
        sCtx.font = '13px Inter, sans-serif';
        sCtx.fillText(
          is3D ? 'Curved High-Gain 3D Screen (18.4m × 7.0m)' : 'Standard Flat 2D Screen (13.6m × 5.9m)',
          w / 2,
          h / 2 + 18
        );

        screenBounceLight.intensity = 1.4;
        screenBounceLight.color.set('#e4e4e7');
      } else {
        const bg = sCtx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, m.posterTheme.primary);
        bg.addColorStop(0.55, '#050507');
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
          orb.addColorStop(0, (i % 2 === 0 ? m.posterTheme.glow : m.posterTheme.secondary) + 'aa');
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
        if (is3D) {
          // Subtle stereoscopic 3D parallax depth layers
          const shift = 2.5 + Math.sin(time * 1.4) * 1.2;
          sCtx.fillStyle = 'rgba(56, 189, 248, 0.55)';
          sCtx.font = 'bold 30px "Space Grotesk", sans-serif';
          sCtx.fillText(m.title.toUpperCase(), w / 2 - shift, h / 2 + 4);
          sCtx.fillStyle = 'rgba(244, 244, 245, 0.55)';
          sCtx.fillText(m.title.toUpperCase(), w / 2 + shift, h / 2 + 4);
        }
        sCtx.fillStyle = 'rgba(255,255,255,0.94)';
        sCtx.font = 'bold 30px "Space Grotesk", sans-serif';
        sCtx.fillText(m.title.toUpperCase(), w / 2, h / 2 + 4);
        sCtx.fillStyle = 'rgba(226,232,240,0.75)';
        sCtx.font = '12px Inter, sans-serif';
        sCtx.fillText(is3D ? `${m.tagline}  •  3D DEPTH` : m.tagline, w / 2, h / 2 + 28);

        screenBounceLight.color.set(m.posterTheme.glow);
        screenBounceLight.intensity = 4.4 + Math.sin(time * 2.5) * 0.8;
      }

      screenTexture.needsUpdate = true;

      const dest = getSeatWorldPosition(targetSeatRef.current.rowIndex, targetSeatRef.current.col);
      const targetCamPos = new THREE.Vector3(dest.x, dest.y + 1.2, dest.z - 0.14);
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
      fabricBump.dispose();
      leatherBump.dispose();
      screenGeo.dispose();
      flatScreenGeo.dispose();
      flatFrameGeo.dispose();
      screenMat.dispose();
    };
  }, []);

  const badgeColors = {
    emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    amber: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    rose: 'bg-zinc-700/40 text-zinc-200 border-zinc-500/50',
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#070709] overflow-hidden flex flex-col shadow-2xl">
      {/* Top HUD */}
      <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900/60 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-zinc-300" />
          <span className="font-display font-bold text-sm text-white">
            {label ? `${label}: ` : ''}Row {seat.row}, Seat {seat.col}
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 uppercase">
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
          <span className="px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md border border-zinc-700 text-[11px] font-medium text-zinc-200 flex items-center gap-1.5">
            {lightsOn ? (
              <>
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                House Lights On
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-zinc-200 animate-pulse" />
                Live 3D Seat POV
              </>
            )}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md border border-zinc-700 text-[11px] font-medium text-zinc-200 flex items-center gap-1.5">
            {screenType === '3d' ? (
              <>
                <Glasses className="w-3.5 h-3.5 text-sky-300" />
                3D Curved Screen
              </>
            ) : (
              <>
                <Monitor className="w-3.5 h-3.5 text-zinc-300" />
                Regular 2D Screen
              </>
            )}
            <span className="text-zinc-500">•</span>
            {pov.screenFillPercent}% FOV
          </span>
        </div>
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="grid grid-cols-3 divide-x divide-zinc-800 border-t border-zinc-800 bg-zinc-950 text-center">
        <div className="p-2.5">
          <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 uppercase">
            <Ruler className="w-3 h-3 text-zinc-300" /> Distance
          </div>
          <div className="text-xs sm:text-sm font-bold text-white mt-0.5">{pov.distanceMeters} m</div>
        </div>
        <div className="p-2.5">
          <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 uppercase">
            <Compass className="w-3 h-3 text-zinc-300" /> Tilt / Angle
          </div>
          <div className="text-xs sm:text-sm font-bold text-white mt-0.5">
            {pov.verticalPitchDeg > 0 ? `+${pov.verticalPitchDeg}°` : `${pov.verticalPitchDeg}°`} /{' '}
            {pov.horizontalAngleDeg}°
          </div>
        </div>
        <div className="p-2.5">
          <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 uppercase">
            {lightsOn ? <Award className="w-3 h-3 text-emerald-400" /> : <Film className="w-3 h-3 text-zinc-300" />}
            Comfort
          </div>
          <div className="text-[11px] sm:text-xs font-semibold text-zinc-200 mt-0.5 px-1 leading-tight">
            {pov.comfortLabel}
          </div>
        </div>
      </div>
    </div>
  );
};
