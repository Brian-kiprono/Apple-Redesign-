import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, Layers, RotateCw } from 'lucide-react';
import { ProductFinish, ProductId, PRODUCTS } from '../data/products';
import { createProceduralTextures } from '../three/proceduralTextures';
import { buildProductModel, BuiltProductModel } from '../three/productModels';

export type LightingPreset = 'pearl' | 'mist' | 'slate';
export type CameraPreset = 'hero' | 'profile' | 'detail' | 'top';

interface ProductStage3DProps {
  productId: ProductId;
  selectedFinish: ProductFinish;
  onSelectFinish: (finish: ProductFinish) => void;
  showProductSwitcher?: boolean;
  onSwitchProduct?: (id: ProductId) => void;
  overlayHeader?: React.ReactNode;
  heightClass?: string;
}

// Slightly lower target Y & balanced distance so the 3D gadget sits cleanly above the bottom dock even when 100% exploded
const CAMERA_PRESETS: Record<
  ProductId,
  Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }>
> = {
  iphone: {
    hero: { pos: [2.9, 2.1, 4.65], target: [0, 1.42, 0] },
    profile: { pos: [4.85, 1.65, 0.25], target: [0, 1.45, 0] },
    detail: { pos: [-1.85, 2.45, -2.75], target: [0.25, 2.45, -0.15] },
    top: { pos: [0, 5.4, 1.35], target: [0, 1.45, 0] },
  },
  mac: {
    hero: { pos: [3.45, 2.5, 4.45], target: [0, 0.82, -0.22] },
    profile: { pos: [4.95, 1.15, 0.15], target: [0, 0.82, -0.22] },
    detail: { pos: [0.2, 1.85, 2.6], target: [0, 0.8, -0.2] },
    top: { pos: [0, 5.2, 0.95], target: [0, 0.78, -0.22] },
  },
  watch: {
    hero: { pos: [2.95, 2.35, 4.15], target: [0, 1.6, -0.2] },
    profile: { pos: [4.3, 1.75, 0.3], target: [0, 1.6, -0.2] },
    detail: { pos: [1.75, 2.0, 2.0], target: [0.72, 1.85, 0.05] },
    top: { pos: [0, 5.05, 1.2], target: [0, 1.6, -0.2] },
  },
  vision: {
    hero: { pos: [3.1, 2.1, 4.45], target: [0, 1.25, -0.25] },
    profile: { pos: [4.65, 1.45, 0.15], target: [0, 1.25, -0.35] },
    detail: { pos: [-1.0, 1.55, 2.8], target: [0, 1.28, 0.2] },
    top: { pos: [0, 4.95, 1.0], target: [0, 1.25, -0.3] },
  },
};

const LIGHTING_CONFIGS: Record<
  LightingPreset,
  {
    bgHex: number;
    floorHex: number;
    keyColor: number;
    keyIntensity: number;
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    rimColor: number;
    rimIntensity: number;
  }
> = {
  pearl: {
    bgHex: 0xeef1f6,
    floorHex: 0xe5eaf2,
    keyColor: 0xfffaf2,
    keyIntensity: 2.3,
    hemiSky: 0xffffff,
    hemiGround: 0xcbd5e1,
    hemiIntensity: 1.1,
    rimColor: 0xdbeafe,
    rimIntensity: 1.4,
  },
  mist: {
    bgHex: 0xdbe2ec,
    floorHex: 0xd1dae6,
    keyColor: 0xfff5e6,
    keyIntensity: 2.2,
    hemiSky: 0xf1f5f9,
    hemiGround: 0x94a3b8,
    hemiIntensity: 0.95,
    rimColor: 0x93c5fd,
    rimIntensity: 1.55,
  },
  slate: {
    bgHex: 0x323946,
    floorHex: 0x2b313c,
    keyColor: 0xfff6ea,
    keyIntensity: 2.45,
    hemiSky: 0xb4c6fc,
    hemiGround: 0x232832,
    hemiIntensity: 0.9,
    rimColor: 0xbfdbfe,
    rimIntensity: 1.85,
  },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _explodeGoal = new THREE.Vector3();

export const ProductStage3D: React.FC<ProductStage3DProps> = ({
  productId,
  selectedFinish,
  onSelectFinish,
  showProductSwitcher = false,
  onSwitchProduct,
  overlayHeader,
  heightClass = 'h-[calc(100dvh-3.5rem)] min-h-[480px] max-h-[860px]',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [lidAngle, setLidAngle] = useState(110);
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>('pearl');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [autoRotate, setAutoRotate] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglLost, setWebglLost] = useState(false);

  const stateRef = useRef({
    productId,
    selectedFinish,
    explodeAmount,
    lidAngle,
    lightingPreset,
    cameraPreset,
    autoRotate,
    isDragging: false,
    cameraTransitionActive: false,
  });

  stateRef.current.explodeAmount = explodeAmount;
  stateRef.current.lidAngle = lidAngle;
  stateRef.current.autoRotate = autoRotate;
  stateRef.current.lightingPreset = lightingPreset;

  const rebuildModelRef = useRef<(() => void) | null>(null);
  const updateFinishRef = useRef<((finish: ProductFinish) => void) | null>(null);
  const applyLightingRef = useRef<((preset: LightingPreset) => void) | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'h') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    stateRef.current.productId = productId;
    stateRef.current.selectedFinish = selectedFinish;
    stateRef.current.cameraPreset = 'hero';
    stateRef.current.cameraTransitionActive = true;
    setCameraPreset('hero');
    setExplodeAmount(0);
    rebuildModelRef.current?.();
    requestRenderRef.current?.();
  }, [productId]);

  useEffect(() => {
    stateRef.current.selectedFinish = selectedFinish;
    updateFinishRef.current?.(selectedFinish);
    requestRenderRef.current?.();
  }, [selectedFinish]);

  useEffect(() => {
    stateRef.current.lightingPreset = lightingPreset;
    applyLightingRef.current?.(lightingPreset);
    requestRenderRef.current?.();
  }, [lightingPreset]);

  const triggerCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    stateRef.current.cameraPreset = preset;
    stateRef.current.cameraTransitionActive = true;
    requestRenderRef.current?.();
  };

  const toggleExplodeQuick = () => {
    setExplodeAmount((prev) => (prev > 0.45 ? 0 : 1));
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 620;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglLost(true);
    };
    const onContextRestored = () => {
      setWebglLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const initialLightCfg = LIGHTING_CONFIGS[stateRef.current.lightingPreset];
    scene.background = new THREE.Color(initialLightCfg.bgHex);
    scene.fog = new THREE.FogExp2(initialLightCfg.bgHex, 0.036);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    const initCam = CAMERA_PRESETS[stateRef.current.productId].hero;
    camera.position.set(...initCam.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    // Hero section is NOT zoomable — mouse wheel scrolls page smoothly
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = 0.15;
    controls.target.set(...initCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;

    controls.addEventListener('start', () => {
      stateRef.current.cameraTransitionActive = false;
      stateRef.current.isDragging = true;
    });
    controls.addEventListener('end', () => {
      stateRef.current.isDragging = false;
      requestRender();
    });

    const keyLight = new THREE.DirectionalLight(initialLightCfg.keyColor, initialLightCfg.keyIntensity);
    keyLight.position.set(4.5, 6.8, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    const d = 3.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(
      initialLightCfg.hemiSky,
      initialLightCfg.hemiGround,
      initialLightCfg.hemiIntensity,
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(initialLightCfg.rimColor, initialLightCfg.rimIntensity);
    rimLight.position.set(-4.5, 4.0, -5.0);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxTop = new THREE.RectAreaLight(0xffffff, 2.8, 5.2, 2.2);
      softboxTop.position.set(0, 5.4, 1.6);
      softboxTop.lookAt(0, 1.5, 0);
      scene.add(softboxTop);

      const softboxSide = new THREE.RectAreaLight(0xeef4ff, 2.0, 2.4, 4.0);
      softboxSide.position.set(-4.6, 2.2, 2.0);
      softboxSide.lookAt(0, 1.5, 0);
      scene.add(softboxSide);
    }

    const maxAnisotropy = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAnisotropy);

    const floorGeo = new THREE.CircleGeometry(16, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: initialLightCfg.floorHex,
      roughness: 0.84,
      metalness: 0.06,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const shadowGeo = new THREE.PlaneGeometry(4.2, 4.2);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });
    const contactShadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadowPlane.position.y = 0.02;
    scene.add(contactShadowPlane);

    const stageTurntable = new THREE.Group();
    scene.add(stageTurntable);

    let currentModel: BuiltProductModel | null = null;
    let currentExplode = 0;

    const rebuildModel = () => {
      if (currentModel) {
        stageTurntable.remove(currentModel.root);
        currentModel.dispose();
      }
      currentExplode = 0;
      stageTurntable.rotation.y = 0;
      currentModel = buildProductModel(
        stateRef.current.productId,
        stateRef.current.selectedFinish,
        textures,
        isSoftwareGl,
      );
      stageTurntable.add(currentModel.root);
    };

    const updateFinish = (finish: ProductFinish) => {
      if (!currentModel) return;
      currentModel.finishMaterials.forEach((mat) => {
        mat.color.setHex(finish.metalHex);
        mat.metalness = finish.metalness;
        mat.roughness = finish.roughness;
      });
    };

    const applyLighting = (preset: LightingPreset) => {
      const cfg = LIGHTING_CONFIGS[preset];
      (scene.background as THREE.Color).setHex(cfg.bgHex);
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.setHex(cfg.bgHex);
      floorMat.color.setHex(cfg.floorHex);
      keyLight.color.setHex(cfg.keyColor);
      keyLight.intensity = cfg.keyIntensity;
      hemiLight.color.setHex(cfg.hemiSky);
      hemiLight.groundColor.setHex(cfg.hemiGround);
      hemiLight.intensity = cfg.hemiIntensity;
      rimLight.color.setHex(cfg.rimColor);
      rimLight.intensity = cfg.rimIntensity;
    };

    rebuildModelRef.current = rebuildModel;
    updateFinishRef.current = updateFinish;
    applyLightingRef.current = applyLighting;

    rebuildModel();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    ro.observe(container);

    let frameId = 0;
    let disposed = false;
    let prevTime = performance.now();
    let renderBusy = false;
    let renderDirty = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function stepScene(dt: number): boolean {
      let needsAnotherFrame = false;

      const targetExplode = stateRef.current.explodeAmount;
      if (Math.abs(currentExplode - targetExplode) > 0.001) {
        currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 7.5, dt);
        needsAnotherFrame = true;
      } else {
        currentExplode = targetExplode;
      }

      if (currentModel) {
        currentModel.root.traverse((obj) => {
          const offset = obj.userData.explodeOffset as THREE.Vector3 | undefined;
          const base = obj.userData.basePosition as THREE.Vector3 | undefined;
          if (offset && base) {
            _explodeGoal.copy(base).addScaledVector(offset, currentExplode);
            obj.position.copy(_explodeGoal);
          }
        });

        if (currentModel.lidPivot) {
          const targetRad = -THREE.MathUtils.degToRad(stateRef.current.lidAngle - 90);
          if (Math.abs(currentModel.lidPivot.rotation.x - targetRad) > 0.001) {
            currentModel.lidPivot.rotation.x = THREE.MathUtils.damp(
              currentModel.lidPivot.rotation.x,
              targetRad,
              7.5,
              dt,
            );
            needsAnotherFrame = true;
          }
        }
      }

      if (stateRef.current.cameraTransitionActive) {
        const presetCfg = CAMERA_PRESETS[stateRef.current.productId][stateRef.current.cameraPreset];
        _targetPos.set(...presetCfg.pos);
        _targetLook.set(...presetCfg.target);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 5.5, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 5.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 5.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 5.5, dt);

        if (camera.position.distanceTo(_targetPos) < 0.015) {
          stateRef.current.cameraTransitionActive = false;
        } else {
          needsAnotherFrame = true;
        }
      }

      if (!prefersReducedMotion && stateRef.current.autoRotate && !stateRef.current.isDragging) {
        stageTurntable.rotation.y += dt * 0.36;
        needsAnotherFrame = true;
      }

      controls.update();
      return needsAnotherFrame;
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - prevTime) / 1000, 0.08);
        prevTime = now;

        const keepGoing = stepScene(dt);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || keepGoing)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      if (currentModel) currentModel.dispose();
      textures.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [explodeAmount, lidAngle, autoRotate]);

  const product = PRODUCTS[productId];
  const isSlate = lightingPreset === 'slate';

  return (
    <div className={`relative w-full ${heightClass} bg-[#EEF1F6] overflow-hidden select-none`}>
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive rotating 3D model of ${product.name}`}
      />

      {webglLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#EEF1F6] text-center p-8">
          <img
            src={product.image}
            alt={product.imageAlt}
            referrerPolicy="no-referrer"
            className="w-full max-w-md rounded-2xl object-cover mb-6"
          />
          <p className="text-sm text-zinc-600">3D preview paused.</p>
        </div>
      )}

      {/* Minimal Top-Left Hero Lockup (Unobstructed center 3D model, visible in full screen) */}
      {overlayHeader && (
        <div
          className={`absolute top-5 left-5 sm:top-7 sm:left-8 z-10 pointer-events-none max-w-md ${
            isSlate ? 'text-white' : 'text-[#1D1D1F]'
          }`}
        >
          <div className="pointer-events-auto">{overlayHeader}</div>
        </div>
      )}

      {/* Top-Right Compact Product Switcher */}
      {showProductSwitcher && onSwitchProduct && (
        <div className="absolute top-5 right-5 sm:top-6 sm:right-6 z-10 flex items-center gap-1 p-1 rounded-xl bg-white/95 border border-black/10 shadow-sm">
          {(Object.keys(PRODUCTS) as ProductId[]).map((id) => {
            const active = id === productId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSwitchProduct(id)}
                className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-[#1D1D1F] text-white' : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {PRODUCTS[id].name.replace('Apple ', '')}
              </button>
            );
          })}
        </div>
      )}

      {/* Single-Row Collapsible Bottom Control Dock — always 100% visible inside computer screen */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[96vw]">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-t-md rounded-b bg-white border border-black/10 text-[11px] font-medium text-zinc-700 hover:text-zinc-950 shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-expanded={!dockCollapsed}
        >
          {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          <span>{dockCollapsed ? 'Show Controls' : 'Hide'}</span>
        </button>

        {!dockCollapsed && (
          <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-white border border-black/10 shadow-xl text-[#1D1D1F] overflow-x-auto max-w-full no-scrollbar">
            {/* Explode Button + Live Slider */}
            <div className="flex items-center gap-2 pr-3 border-r border-zinc-200 shrink-0">
              <button
                type="button"
                onClick={toggleExplodeQuick}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  explodeAmount > 0.05
                    ? 'bg-[#0071E3] text-white'
                    : 'bg-zinc-100 text-[#1D1D1F] hover:bg-zinc-200'
                }`}
                title="Click to toggle 100% exploded view"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Explode</span>
              </button>
              <input
                id={`explode-${productId}`}
                aria-label="Explode hardware layers"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explodeAmount}
                onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                className="apple-slider w-20 sm:w-24"
              />
              <span className="font-mono-tabular text-[11px] text-zinc-500 w-8 text-right">
                {Math.round(explodeAmount * 100)}%
              </span>
            </div>

            {productId === 'mac' && (
              <div className="flex items-center gap-2 pr-3 border-r border-zinc-200 shrink-0">
                <label htmlFor="mac-lid-slider" className="text-xs font-medium text-zinc-700 whitespace-nowrap">
                  Lid
                </label>
                <input
                  id="mac-lid-slider"
                  type="range"
                  min={88}
                  max={135}
                  step={1}
                  value={lidAngle}
                  onChange={(e) => setLidAngle(parseInt(e.target.value, 10))}
                  className="apple-slider w-16"
                />
                <span className="font-mono-tabular text-[11px] text-zinc-500 w-8 text-right">{lidAngle}°</span>
              </div>
            )}

            {/* Finish Swatches */}
            <div className="flex items-center gap-1.5 pr-3 border-r border-zinc-200 shrink-0">
              {product.finishes.map((fin) => {
                const isActive = fin.id === selectedFinish.id;
                return (
                  <button
                    key={fin.id}
                    type="button"
                    title={fin.name}
                    aria-label={`Select ${fin.name} finish`}
                    onClick={() => onSelectFinish(fin)}
                    className={`w-5 h-5 rounded-full border border-black/15 transition-transform cursor-pointer ${
                      isActive ? 'ring-2 ring-[#0071E3] ring-offset-2 ring-offset-white scale-110' : 'opacity-85 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: fin.hex }}
                  />
                );
              })}
            </div>

            {/* Camera Angle Presets */}
            <div className="flex items-center gap-1 pr-3 border-r border-zinc-200 shrink-0">
              {(['hero', 'profile', 'detail', 'top'] as CameraPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => triggerCameraPreset(preset)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    cameraPreset === preset ? 'bg-[#1D1D1F] text-white' : 'text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Backdrop Presets */}
            <div className="hidden md:flex items-center gap-1 pr-3 border-r border-zinc-200 shrink-0">
              {(['pearl', 'mist', 'slate'] as LightingPreset[]).map((light) => (
                <button
                  key={light}
                  type="button"
                  onClick={() => setLightingPreset(light)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lightingPreset === light ? 'bg-[#0071E3] text-white' : 'text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  {light}
                </button>
              ))}
            </div>

            {/* Rotate Toggle */}
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              aria-pressed={autoRotate}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoRotate ? 'bg-[#0071E3]/10 text-[#0071E3]' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Rotate</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
