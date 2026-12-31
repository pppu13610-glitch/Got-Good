import React, {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Box, Pause, Play, RotateCcw, ZoomIn, ZoomOut} from 'lucide-react';
import {
  animateSeamlessHumanoid,
  buildCompleteTeaArtisanCharacter,
} from '../three/characterBuilders';
import {soundEngine} from '../utils/soundEngine';

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48,
    );
    grad.addColorStop(0, 'rgba(6, 12, 8, 0.56)');
    grad.addColorStop(0.55, 'rgba(6, 12, 8, 0.24)');
    grad.addColorStop(1, 'rgba(6, 12, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const LowPolyCharacterPreview: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [zoomClose, setZoomClose] = useState(false);
  const wireframeRef = useRef(false);
  const autoSpinRef = useRef(true);
  const zoomCloseRef = useRef(false);
  const yawRef = useRef(0.32);
  const pitchRef = useRef(0.06);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef<{x: number; y: number}>({x: 0, y: 0});
  const meshesRef = useRef<THREE.Mesh[]>([]);

  useEffect(() => {
    wireframeRef.current = wireframe;
    for (const mesh of meshesRef.current) {
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial) {
          m.wireframe = wireframe;
          m.needsUpdate = true;
        }
      }
    }
  }, [wireframe]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    zoomCloseRef.current = zoomClose;
  }, [zoomClose]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(240, container.clientWidth || 320);
    const height = Math.max(200, container.clientHeight || 230);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'default',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio IBL Environment for realistic silk sheen, hair clearcoat & brass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 25);
    camera.position.set(0, 1.02, 2.62);
    const lookAtPos = new THREE.Vector3(0, 0.90, 0);
    camera.lookAt(lookAtPos);

    // 3-Point Warm Teahouse Studio Lighting
    const hemi = new THREE.HemisphereLight(0xfff9ee, 0x2f3d34, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.95);
    keyLight.position.set(2.2, 3.4, 2.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xaad5ff, 0.95);
    rimLight.position.set(-2.3, 2.3, -2.0);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xeef5ec, 0.52);
    fillLight.position.set(-1.6, 0.95, 2.1);
    scene.add(fillLight);

    // Refined 2-Tier Wood & Brushed Brass Turntable Pedestal
    const lowerBaseGeo = new THREE.CylinderGeometry(0.76, 0.82, 0.048, 36);
    const lowerBaseMat = new THREE.MeshStandardMaterial({
      color: 0x243129,
      roughness: 0.42,
      metalness: 0.22,
    });
    const lowerBase = new THREE.Mesh(lowerBaseGeo, lowerBaseMat);
    lowerBase.position.y = -0.056;
    scene.add(lowerBase);

    const upperDeckGeo = new THREE.CylinderGeometry(0.64, 0.68, 0.036, 36);
    const upperDeckMat = new THREE.MeshStandardMaterial({
      color: 0x3b2c22,
      roughness: 0.55,
      metalness: 0.08,
    });
    const upperDeck = new THREE.Mesh(upperDeckGeo, upperDeckMat);
    upperDeck.position.y = -0.018;
    scene.add(upperDeck);

    const ringGeo = new THREE.TorusGeometry(0.635, 0.008, 10, 48);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xd4aa54,
      roughness: 0.28,
      metalness: 0.85,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.001;
    scene.add(ring);

    // Soft Radial Contact Shadow Disc beneath character footwear
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(0.92, 0.92);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.002;
    scene.add(contactShadow);

    const handle = buildCompleteTeaArtisanCharacter(false, false);
    const pivot = new THREE.Group();
    pivot.add(handle.group);
    scene.add(pivot);

    const collectedMeshes: THREE.Mesh[] = [];
    handle.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        collectedMeshes.push(obj);
      }
    });
    meshesRef.current = collectedMeshes;

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(200, Math.round(entry.contentRect.width));
      const h = Math.max(180, Math.round(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      if (autoSpinRef.current && !draggingRef.current) {
        yawRef.current += dt * (zoomCloseRef.current ? 0.24 : 0.48);
      }
      pivot.rotation.y = yawRef.current;
      pivot.rotation.x = THREE.MathUtils.clamp(pitchRef.current, -0.35, 0.45);

      // Gentle idle breathing & head gaze sway
      animateSeamlessHumanoid(handle.bones, elapsed, dt, {
        isMoving: false,
        walkPhase: 0,
        walkSpeed: 0,
        isPouring: false,
        step: 'IDLE',
        isSeated: false,
        reducedMotion: false,
      });

      // Smooth damped camera transition between Full Body & Face/Hair Close-Up
      const targetCamY = zoomCloseRef.current ? 1.54 : 1.02;
      const targetCamZ = zoomCloseRef.current ? 1.02 : 2.62;
      const targetLookY = zoomCloseRef.current ? 1.48 : 0.90;
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        targetCamY,
        6,
        dt,
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        targetCamZ,
        6,
        dt,
      );
      lookAtPos.y = THREE.MathUtils.damp(lookAtPos.y, targetLookY, 6, dt);
      camera.lookAt(lookAtPos);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      meshesRef.current = [];
      for (const tex of handle.textures) {
        tex.dispose();
      }
      handle.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          for (const m of mats) {
            m.dispose();
          }
        }
      });
      lowerBaseGeo.dispose();
      lowerBaseMat.dispose();
      upperDeckGeo.dispose();
      upperDeckMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="rounded-xl border border-[#2E6F40]/20 bg-gradient-to-b from-[#1E2B23] to-[#131C16] p-3 text-[#FAF8F3]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-[#8CD19A]" aria-hidden="true" />
          <span className="text-xs font-bold text-[#FAF8F3]">
            ตัวอย่างโมเดล 3D: เจ้าบ้านชาโฉมใหม่ (เพิ่มรายละเอียด HD)
          </span>
        </div>
        <span className="text-[10px] text-[#C5D8C9]">
          ลากเพื่อหมุนดูโมเดล 360°
        </span>
      </div>

      <div
        ref={containerRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          lastPointerRef.current = {x: e.clientX, y: e.clientY};
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          const dx = e.clientX - lastPointerRef.current.x;
          const dy = e.clientY - lastPointerRef.current.y;
          lastPointerRef.current = {x: e.clientX, y: e.clientY};
          yawRef.current += dx * 0.012;
          pitchRef.current = THREE.MathUtils.clamp(
            pitchRef.current + dy * 0.008,
            -0.35,
            0.45,
          );
        }}
        onPointerUp={(e) => {
          draggingRef.current = false;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="h-[220px] sm:h-[240px] w-full rounded-lg bg-black/20 touch-none cursor-grab active:cursor-grabbing overflow-hidden"
      />

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-[#C5D8C9]">
          18 Bones · Silk Sheen, Hair Clearcoat, Detailed Eyes & Tailored Props
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setZoomClose((v) => !v);
            }}
            className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
              zoomClose
                ? 'border-[#8CD19A] bg-[#2E6F40] text-white'
                : 'border-white/20 bg-white/10 text-[#E5EFE7] hover:bg-white/15'
            }`}
          >
            {zoomClose ? (
              <>
                <ZoomOut className="h-3 w-3" aria-hidden="true" />
                <span>เต็มตัว</span>
              </>
            ) : (
              <>
                <ZoomIn className="h-3 w-3" aria-hidden="true" />
                <span>ซูมใบหน้า</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setWireframe((v) => !v);
            }}
            className={`min-h-[34px] rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
              wireframe
                ? 'border-[#8CD19A] bg-[#2E6F40] text-white'
                : 'border-white/20 bg-white/10 text-[#E5EFE7] hover:bg-white/15'
            }`}
          >
            {wireframe ? 'ปิด Wireframe' : 'ดูโครงสร้าง Mesh'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setAutoSpin((v) => !v);
            }}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 text-[11px] font-semibold text-[#E5EFE7] hover:bg-white/15"
          >
            {autoSpin ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>หยุดหมุน</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>หมุนอัตโนมัติ</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              yawRef.current = 0.32;
              pitchRef.current = 0.06;
              setZoomClose(false);
            }}
            aria-label="รีเซ็ตมุมกล้อง"
            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-white/20 bg-white/10 text-[#E5EFE7] hover:bg-white/15"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
