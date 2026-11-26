import * as THREE from 'three';
import { ProductFinish, ProductId } from '../data/products';
import { ProceduralTextureSet } from './proceduralTextures';

export interface BuiltProductModel {
  root: THREE.Group;
  finishMaterials: THREE.MeshPhysicalMaterial[];
  lidPivot?: THREE.Group;
  dispose: () => void;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function tagExplodable(obj: THREE.Object3D, offset: [number, number, number]) {
  obj.userData.explodeOffset = new THREE.Vector3(offset[0], offset[1], offset[2]);
  obj.userData.basePosition = obj.position.clone();
}

export function buildProductModel(
  productId: ProductId,
  finish: ProductFinish,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): BuiltProductModel {
  switch (productId) {
    case 'iphone':
      return buildIPhoneModel(finish, textures, isSoftwareGl);
    case 'mac':
      return buildMacBookModel(finish, textures, isSoftwareGl);
    case 'watch':
      return buildWatchUltraModel(finish, textures, isSoftwareGl);
    case 'vision':
      return buildVisionProModel(finish, textures, isSoftwareGl);
  }
}

function buildIPhoneModel(
  finish: ProductFinish,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): BuiltProductModel {
  const root = new THREE.Group();
  const finishMaterials: THREE.MeshPhysicalMaterial[] = [];

  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: finish.metalHex,
    metalness: finish.metalness,
    roughness: finish.roughness,
    roughnessMap: textures.brushedMetalRoughness,
    bumpMap: textures.brushedMetalRoughness,
    bumpScale: 0.004,
    anisotropy: 0.82,
    clearcoat: 0.28,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.35,
  });
  finishMaterials.push(titaniumMat);

  const matteBackGlassMat = new THREE.MeshPhysicalMaterial({
    color: finish.accentHex,
    metalness: 0.15,
    roughness: 0.52,
    clearcoat: 0.35,
    clearcoatRoughness: 0.32,
    envMapIntensity: 1.15,
  });

  const screenGlassMat = new THREE.MeshStandardMaterial({
    map: textures.iphoneScreen,
    emissiveMap: textures.iphoneScreen,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.45,
    roughness: 0.06,
    metalness: 0.05,
  });

  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c10,
    roughness: 0.14,
    metalness: 0.25,
  });

  const lensRingMat = new THREE.MeshPhysicalMaterial({
    color: finish.metalHex,
    metalness: 0.96,
    roughness: 0.14,
    clearcoat: 0.4,
    envMapIntensity: 1.4,
  });
  finishMaterials.push(lensRingMat);

  const sapphireLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x101c3a,
    metalness: 0.12,
    roughness: 0.02,
    iridescence: 0.9,
    iridescenceIOR: 1.38,
    transmission: isSoftwareGl ? 0 : 0.88,
    transparent: true,
    opacity: isSoftwareGl ? 0.72 : 1,
    ior: 1.77,
    thickness: 0.45,
    clearcoat: 1.0,
    envMapIntensity: 1.5,
  });

  const siliconMat = new THREE.MeshStandardMaterial({
    map: textures.siliconDie,
    roughness: 0.28,
    metalness: 0.72,
  });

  const copperCoilMat = new THREE.MeshStandardMaterial({
    color: 0xd17e45,
    metalness: 0.94,
    roughness: 0.22,
  });

  // 1. Primary Grade 5 Titanium Chassis Band with antenna break bands & USB-C cavity
  const chassisShape = createRoundedRectShape(1.48, 3.04, 0.24);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 5,
    curveSegments: 28,
  });
  chassisGeo.center();
  const chassisGroup = new THREE.Group();
  const chassisMesh = new THREE.Mesh(chassisGeo, titaniumMat);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  chassisGroup.add(chassisMesh);

  // Subtle antenna split bands on rails
  const antennaMat = new THREE.MeshStandardMaterial({ color: 0x52545c, roughness: 0.4, metalness: 0.2 });
  const antPositions: [number, number][] = [
    [-0.75, 1.12],
    [0.75, 1.12],
    [-0.75, -1.12],
    [0.75, -1.12],
  ];
  antPositions.forEach(([ax, ay]) => {
    const ant = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, 0.145), antennaMat);
    ant.position.set(ax, ay, 0);
    chassisGroup.add(ant);
  });

  // Bottom USB-C Port + Machined Speaker Holes
  const usbcPort = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.03, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.3 }),
  );
  usbcPort.position.set(0, -1.535, 0);
  chassisGroup.add(usbcPort);

  for (let i = -3; i <= 3; i++) {
    if (Math.abs(i) < 2) continue;
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 12), antennaMat);
    hole.position.set(i * 0.11, -1.54, 0);
    chassisGroup.add(hole);
  }

  // Action Button, Volume Up/Down, Power, Camera Control
  const buttonGeo = new THREE.BoxGeometry(0.036, 0.22, 0.052);
  const actionBtn = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.13, 0.052), titaniumMat);
  actionBtn.position.set(-0.768, 0.68, 0);
  const volUp = new THREE.Mesh(buttonGeo, titaniumMat);
  volUp.position.set(-0.768, 0.42, 0);
  const volDn = new THREE.Mesh(buttonGeo, titaniumMat);
  volDn.position.set(-0.768, 0.12, 0);
  const powerBtn = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.32, 0.052), titaniumMat);
  powerBtn.position.set(0.768, 0.36, 0);
  const camCtrl = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.27, 0.058), bezelMat);
  camCtrl.position.set(0.762, -0.52, 0);
  chassisGroup.add(actionBtn, volUp, volDn, powerBtn, camCtrl);

  tagExplodable(chassisGroup, [0, 0, -0.15]);
  root.add(chassisGroup);

  // 2. Front Super Retina XDR Display + Ceramic Shield Glass Cover
  const screenGroup = new THREE.Group();
  const bezelShape = createRoundedRectShape(1.42, 2.98, 0.21);
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.022,
    bevelEnabled: false,
    curveSegments: 24,
  });
  bezelGeo.center();
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = 0.092;
  screenGroup.add(bezelMesh);

  const displayGeo = new THREE.PlaneGeometry(1.34, 2.88);
  const displayMesh = new THREE.Mesh(displayGeo, screenGlassMat);
  displayMesh.position.z = 0.105;
  screenGroup.add(displayMesh);
  tagExplodable(screenGroup, [0, 0, 0.95]);
  root.add(screenGroup);

  // 3. Internal A18 Pro Logic Board, L-Battery & Taptic Engine
  const internalGroup = new THREE.Group();
  const batteryMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.55, 0.042),
    new THREE.MeshStandardMaterial({ color: 0x262a33, roughness: 0.45, metalness: 0.45 }),
  );
  batteryMesh.position.set(-0.12, -0.25, 0);
  const chipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.046), siliconMat);
  chipMesh.position.set(0.18, 0.78, 0.01);
  const tapticMesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.036), titaniumMat);
  tapticMesh.position.set(0, -1.18, 0);
  internalGroup.add(batteryMesh, chipMesh, tapticMesh);
  tagExplodable(internalGroup, [0, 0, 0.38]);
  root.add(internalGroup);

  // 4. Rear Textured Matte Glass + Specular Apple Emblem + MagSafe Copper Induction Ring
  const rearGroup = new THREE.Group();
  const rearShape = createRoundedRectShape(1.42, 2.98, 0.21);
  const rearGeo = new THREE.ExtrudeGeometry(rearShape, {
    depth: 0.022,
    bevelEnabled: false,
    curveSegments: 24,
  });
  rearGeo.center();
  const rearMesh = new THREE.Mesh(rearGeo, matteBackGlassMat);
  rearMesh.position.z = -0.095;
  rearMesh.castShadow = true;
  rearGroup.add(rearMesh);

  const magSafeRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.034, 16, 48), copperCoilMat);
  magSafeRing.position.set(0, -0.08, -0.082);
  rearGroup.add(magSafeRing);
  tagExplodable(rearGroup, [0, 0, -0.78]);
  root.add(rearGroup);

  // 5. Multi-Element Stepped Pro Camera Plateau
  const cameraPlateau = new THREE.Group();
  const plateauShape = createRoundedRectShape(0.69, 0.73, 0.15);
  const plateauGeo = new THREE.ExtrudeGeometry(plateauShape, {
    depth: 0.048,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 4,
  });
  plateauGeo.center();
  const plateauMesh = new THREE.Mesh(plateauGeo, matteBackGlassMat);
  plateauMesh.position.set(0.31, 1.01, -0.128);
  cameraPlateau.add(plateauMesh);

  const lensPositions: [number, number][] = [
    [0.44, 1.15],
    [0.44, 0.86],
    [0.18, 1.01],
  ];
  lensPositions.forEach(([lx, ly]) => {
    // Outer chamfered titanium bezel ring
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.135, 0.06, 36), lensRingMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(lx, ly, -0.158);
    // Recessed dark barrel
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.062, 32), bezelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(lx, ly, -0.159);
    // Multi-coated optical pupil + AR sapphire crystal
    const innerPupil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.064, 24),
      new THREE.MeshStandardMaterial({ color: 0x060b1c, roughness: 0.08, metalness: 0.75 }),
    );
    innerPupil.rotation.x = Math.PI / 2;
    innerPupil.position.set(lx, ly, -0.161);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.02, 32), sapphireLensMat);
    glass.rotation.x = Math.PI / 2;
    glass.position.set(lx, ly, -0.182);
    cameraPlateau.add(ring, barrel, innerPupil, glass);
  });

  // True Tone Flash + LiDAR Scanner
  const flashMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24),
    new THREE.MeshStandardMaterial({ color: 0xf7e7c8, emissive: 0xffe0a8, emissiveIntensity: 0.35, roughness: 0.25 }),
  );
  flashMesh.rotation.x = Math.PI / 2;
  flashMesh.position.set(0.18, 1.22, -0.154);
  const lidarMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24), bezelMat);
  lidarMesh.rotation.x = Math.PI / 2;
  lidarMesh.position.set(0.18, 0.79, -0.154);
  cameraPlateau.add(flashMesh, lidarMesh);

  tagExplodable(cameraPlateau, [0, 0.15, -1.32]);
  root.add(cameraPlateau);

  root.position.y = 1.68;

  return {
    root,
    finishMaterials,
    dispose: () => {
      root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
    },
  };
}

function buildMacBookModel(
  finish: ProductFinish,
  textures: ProceduralTextureSet,
  _isSoftwareGl: boolean,
): BuiltProductModel {
  const root = new THREE.Group();
  const finishMaterials: THREE.MeshPhysicalMaterial[] = [];

  const aluminumMat = new THREE.MeshPhysicalMaterial({
    color: finish.metalHex,
    metalness: finish.metalness,
    roughness: finish.roughness,
    roughnessMap: textures.brushedMetalRoughness,
    anisotropy: 0.7,
    clearcoat: 0.22,
    envMapIntensity: 1.35,
  });
  finishMaterials.push(aluminumMat);

  const keycapMat = new THREE.MeshStandardMaterial({
    color: 0x16181d,
    roughness: 0.52,
    metalness: 0.12,
  });

  const trackpadMat = new THREE.MeshPhysicalMaterial({
    color: finish.accentHex,
    roughness: 0.2,
    metalness: 0.32,
    clearcoat: 0.45,
  });

  const screenMat = new THREE.MeshStandardMaterial({
    map: textures.macScreen,
    emissiveMap: textures.macScreen,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.5,
    roughness: 0.06,
    metalness: 0.05,
  });

  const siliconMat = new THREE.MeshStandardMaterial({
    map: textures.siliconDie,
    roughness: 0.28,
    metalness: 0.75,
  });

  // 1. CNC Unibody Base Deck with side ports & speaker grilles
  const baseGroup = new THREE.Group();
  const baseShape = createRoundedRectShape(3.12, 2.18, 0.12);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.092,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 4,
  });
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.center();
  const baseMesh = new THREE.Mesh(baseGeo, aluminumMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  baseGroup.add(baseMesh);

  // Side Thunderbolt / MagSafe / HDMI / SDXC port cavities
  const portMat = new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.4 });
  [-0.78, -0.58, -0.4].forEach((pz) => {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.032, 0.085), portMat);
    port.position.set(-1.57, 0, pz);
    baseGroup.add(port);
  });
  [-0.65, -0.44].forEach((pz) => {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.035, 0.11), portMat);
    port.position.set(1.57, 0, pz);
    baseGroup.add(port);
  });

  // Speaker Grilles flanking keyboard
  const spkMat = new THREE.MeshStandardMaterial({
    map: textures.speakerGrille,
    roughness: 0.6,
    metalness: 0.2,
  });
  const spkL = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.96), spkMat);
  spkL.rotation.x = -Math.PI / 2;
  spkL.position.set(-1.41, 0.066, -0.22);
  const spkR = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.96), spkMat);
  spkR.rotation.x = -Math.PI / 2;
  spkR.position.set(1.41, 0.066, -0.22);
  baseGroup.add(spkL, spkR);

  // Keyboard recessed well + 70 Instanced keycaps
  const wellMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.54, 0.016, 0.98),
    new THREE.MeshStandardMaterial({ color: 0x0e1014, roughness: 0.65 }),
  );
  wellMesh.position.set(0, 0.058, -0.22);
  baseGroup.add(wellMesh);

  const keyGeo = new THREE.BoxGeometry(0.145, 0.022, 0.145);
  const cols = 14;
  const rows = 5;
  const keysInstanced = new THREE.InstancedMesh(keyGeo, keycapMat, cols * rows);
  const dummy = new THREE.Object3D();
  let kIdx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dummy.position.set(-1.12 + c * 0.172, 0.068, -0.62 + r * 0.185);
      dummy.updateMatrix();
      keysInstanced.setMatrixAt(kIdx++, dummy.matrix);
    }
  }
  keysInstanced.computeBoundingSphere();
  baseGroup.add(keysInstanced);

  // Force Touch Trackpad
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.01, 0.72), trackpadMat);
  trackpad.position.set(0, 0.06, 0.64);
  baseGroup.add(trackpad);

  tagExplodable(baseGroup, [0, -0.34, 0]);
  root.add(baseGroup);

  // 2. Internal M4 Max Logic Board + Dual Acoustic Cooling Fans
  const internalGroup = new THREE.Group();
  const logicBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.026, 0.76),
    new THREE.MeshStandardMaterial({ color: 0x111f1a, roughness: 0.42, metalness: 0.45 }),
  );
  logicBoard.position.set(0, 0.01, -0.38);
  const m4Die = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.034, 0.48), siliconMat);
  m4Die.position.set(0, 0.02, -0.38);

  const fanL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.034, 28), aluminumMat);
  fanL.position.set(-0.78, 0.015, -0.45);
  const fanR = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.034, 28), aluminumMat);
  fanR.position.set(0.78, 0.015, -0.45);
  internalGroup.add(logicBoard, m4Die, fanL, fanR);
  tagExplodable(internalGroup, [0, 0.28, 0]);
  root.add(internalGroup);

  // 3. Articulated Display Lid Pivot
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.06, -1.07);
  lidPivot.rotation.x = -0.35;

  const lidShellGroup = new THREE.Group();
  const lidShape = createRoundedRectShape(3.12, 2.08, 0.11);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 4,
  });
  lidGeo.center();
  const lidShell = new THREE.Mesh(lidGeo, aluminumMat);
  lidShell.position.set(0, 1.06, 0);
  lidShell.castShadow = true;
  lidShellGroup.add(lidShell);
  tagExplodable(lidShellGroup, [0, 0.44, -0.48]);
  lidPivot.add(lidShellGroup);

  const panelGroup = new THREE.Group();
  const bezelPanel = new THREE.Mesh(
    new THREE.BoxGeometry(3.04, 2.0, 0.016),
    new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.14 }),
  );
  bezelPanel.position.set(0, 1.06, 0.026);
  const xdrScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 1.88), screenMat);
  xdrScreen.position.set(0, 1.07, 0.036);
  panelGroup.add(bezelPanel, xdrScreen);
  tagExplodable(panelGroup, [0, 0.34, 0.52]);
  lidPivot.add(panelGroup);

  root.add(lidPivot);
  root.position.y = 0.28;

  return {
    root,
    finishMaterials,
    lidPivot,
    dispose: () => {
      root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
    },
  };
}

function buildWatchUltraModel(
  finish: ProductFinish,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): BuiltProductModel {
  const root = new THREE.Group();
  const finishMaterials: THREE.MeshPhysicalMaterial[] = [];

  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: finish.metalHex,
    metalness: finish.metalness,
    roughness: finish.roughness,
    roughnessMap: textures.brushedMetalRoughness,
    bumpMap: textures.brushedMetalRoughness,
    bumpScale: 0.004,
    anisotropy: 0.78,
    clearcoat: 0.24,
    envMapIntensity: 1.35,
  });
  finishMaterials.push(titaniumMat);

  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xff5a1f,
    roughness: 0.28,
    metalness: 0.28,
  });

  const strapMat = new THREE.MeshPhysicalMaterial({
    color: 0x4b515c,
    roughness: 0.88,
    metalness: 0.02,
    bumpMap: textures.wovenFabricBump,
    bumpScale: 0.022,
    sheen: 0.75,
    sheenRoughness: 0.65,
  });

  const dialMat = new THREE.MeshStandardMaterial({
    map: textures.watchDial,
    emissiveMap: textures.watchDial,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.56,
    roughness: 0.1,
  });

  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.02,
    transmission: isSoftwareGl ? 0 : 0.94,
    transparent: true,
    opacity: isSoftwareGl ? 0.25 : 1,
    ior: 1.77,
    thickness: 0.28,
    clearcoat: 1.0,
    envMapIntensity: 1.5,
  });

  const siliconMat = new THREE.MeshStandardMaterial({
    map: textures.siliconDie,
    roughness: 0.3,
    metalness: 0.72,
  });

  // 1. Sculpted 49mm Aerospace Titanium Case + Fluted Digital Crown
  const caseGroup = new THREE.Group();
  const caseShape = createRoundedRectShape(1.42, 1.72, 0.36);
  const caseGeo = new THREE.ExtrudeGeometry(caseShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.052,
    bevelSegments: 5,
    curveSegments: 28,
  });
  caseGeo.center();
  const caseMesh = new THREE.Mesh(caseGeo, titaniumMat);
  caseMesh.castShadow = true;
  caseMesh.receiveShadow = true;
  caseGroup.add(caseMesh);

  // Crown guard + Knurled Digital Crown (20 instanced flutes) + Side Button + Action Button
  const crownGuard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.25), titaniumMat);
  crownGuard.position.set(0.75, 0.08, 0.02);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.14, 32), titaniumMat);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(0.84, 0.26, 0.04);

  const fluteGeo = new THREE.BoxGeometry(0.12, 0.016, 0.022);
  const fluteCount = 20;
  const flutes = new THREE.InstancedMesh(fluteGeo, titaniumMat, fluteCount);
  const fDummy = new THREE.Object3D();
  for (let i = 0; i < fluteCount; i++) {
    const a = (i / fluteCount) * Math.PI * 2;
    fDummy.position.set(0.84, 0.26 + Math.cos(a) * 0.155, 0.04 + Math.sin(a) * 0.155);
    fDummy.rotation.set(a, 0, 0);
    fDummy.updateMatrix();
    flutes.setMatrixAt(i, fDummy.matrix);
  }
  flutes.computeBoundingSphere();

  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.024, 14, 28), orangeMat);
  crownRing.rotation.y = Math.PI / 2;
  crownRing.position.set(0.895, 0.26, 0.04);

  const sideBtn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.12), titaniumMat);
  sideBtn.position.set(0.79, -0.22, 0.02);

  const actionBtn = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.4, 0.13), orangeMat);
  actionBtn.position.set(-0.77, -0.05, 0);

  caseGroup.add(crownGuard, crown, flutes, crownRing, sideBtn, actionBtn);
  tagExplodable(caseGroup, [0, 0, -0.15]);
  root.add(caseGroup);

  // 2. Wayfinder LTPO2 OLED Display
  const dialGroup = new THREE.Group();
  const bezelMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(createRoundedRectShape(1.22, 1.52, 0.28), { depth: 0.03, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color: 0x07080b, roughness: 0.14 }),
  );
  bezelMesh.geometry.center();
  bezelMesh.position.z = 0.22;
  const dialMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.42), dialMat);
  dialMesh.position.z = 0.238;
  dialGroup.add(bezelMesh, dialMesh);
  tagExplodable(dialGroup, [0, 0, 0.72]);
  root.add(dialGroup);

  // 3. Flat Sapphire Crystal
  const crystalGroup = new THREE.Group();
  const crystalMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(createRoundedRectShape(1.25, 1.55, 0.29), {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.009,
    }),
    sapphireMat,
  );
  crystalMesh.geometry.center();
  crystalMesh.position.z = 0.265;
  crystalMesh.renderOrder = 4;
  crystalGroup.add(crystalMesh);
  tagExplodable(crystalGroup, [0, 0, 1.25]);
  root.add(crystalGroup);

  // 4. Internal S10 Dual-Core SiP & Back Sensor Dome
  const sipGroup = new THREE.Group();
  const sipChip = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.08), siliconMat);
  sipChip.position.z = 0.02;
  sipGroup.add(sipChip);
  tagExplodable(sipGroup, [0, 0, 0.26]);
  root.add(sipGroup);

  const backSensorGroup = new THREE.Group();
  const ceramicBack = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.44, 0.085, 36), bezelMesh.material);
  ceramicBack.rotation.x = Math.PI / 2;
  ceramicBack.position.z = -0.22;
  const sensorRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.025, 14, 32),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.45 }),
  );
  sensorRing.position.z = -0.265;
  backSensorGroup.add(ceramicBack, sensorRing);
  tagExplodable(backSensorGroup, [0, 0, -0.68]);
  root.add(backSensorGroup);

  // 5. Woven Alpine Loop Band + Titanium G-Hook Clasp
  const bandGroup = new THREE.Group();
  const topCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.86, 0),
    new THREE.Vector3(0, 1.52, -0.18),
    new THREE.Vector3(0, 1.85, -0.78),
    new THREE.Vector3(0, 1.25, -1.25),
  ]);
  const botCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.86, 0),
    new THREE.Vector3(0, -1.52, -0.18),
    new THREE.Vector3(0, -1.85, -0.78),
    new THREE.Vector3(0, -1.25, -1.25),
  ]);
  const strapGeoTop = new THREE.TubeGeometry(topCurve, 32, 0.34, 10, false);
  strapGeoTop.scale(1.35, 1, 0.25);
  const strapGeoBot = new THREE.TubeGeometry(botCurve, 32, 0.34, 10, false);
  strapGeoBot.scale(1.35, 1, 0.25);

  const topBand = new THREE.Mesh(strapGeoTop, strapMat);
  const botBand = new THREE.Mesh(strapGeoBot, strapMat);
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.16, 0.08), titaniumMat);
  clasp.position.set(0, -1.82, -0.95);
  topBand.castShadow = true;
  botBand.castShadow = true;
  bandGroup.add(topBand, botBand, clasp);
  tagExplodable(bandGroup, [0, 0, -0.9]);
  root.add(bandGroup);

  root.position.y = 1.85;

  return {
    root,
    finishMaterials,
    dispose: () => {
      root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
    },
  };
}

function buildVisionProModel(
  finish: ProductFinish,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): BuiltProductModel {
  const root = new THREE.Group();
  const finishMaterials: THREE.MeshPhysicalMaterial[] = [];

  const alloyMat = new THREE.MeshPhysicalMaterial({
    color: finish.metalHex,
    metalness: finish.metalness,
    roughness: finish.roughness,
    roughnessMap: textures.brushedMetalRoughness,
    anisotropy: 0.74,
    clearcoat: 0.32,
    envMapIntensity: 1.38,
  });
  finishMaterials.push(alloyMat);

  const visorGlassMat = new THREE.MeshPhysicalMaterial({
    map: textures.visionGlass,
    emissiveMap: textures.visionGlass,
    emissive: new THREE.Color(0x9bc4ff),
    emissiveIntensity: 0.25,
    metalness: 0.1,
    roughness: 0.02,
    iridescence: 0.45,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.82 : 0.96,
    ior: 1.54,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.45,
  });

  const knitMat = new THREE.MeshPhysicalMaterial({
    color: 0x6f7580,
    roughness: 0.9,
    metalness: 0.02,
    bumpMap: textures.wovenFabricBump,
    bumpScale: 0.024,
    sheen: 0.82,
    sheenRoughness: 0.62,
  });

  const siliconMat = new THREE.MeshStandardMaterial({
    map: textures.siliconDie,
    roughness: 0.3,
    metalness: 0.72,
  });

  // 1. Curved Laminated 3D Optical Front Glass
  const glassGroup = new THREE.Group();
  const visorGeo = new THREE.CylinderGeometry(1.42, 1.42, 0.92, 56, 1, true, -Math.PI * 0.34, Math.PI * 0.68);
  const visorMesh = new THREE.Mesh(visorGeo, visorGlassMat);
  visorMesh.position.z = -0.35;
  visorMesh.renderOrder = 3;
  glassGroup.add(visorMesh);
  tagExplodable(glassGroup, [0, 0, 1.1]);
  root.add(glassGroup);

  // 2. Milled Aluminum Alloy Enclosure + Digital Crown + Audio Pods
  const alloyGroup = new THREE.Group();
  const frameGeo = new THREE.CylinderGeometry(1.36, 1.36, 0.88, 56, 1, true, -Math.PI * 0.33, Math.PI * 0.66);
  const frameMatSide = alloyMat.clone();
  frameMatSide.side = THREE.DoubleSide;
  finishMaterials.push(frameMatSide);
  const frameMesh = new THREE.Mesh(frameGeo, frameMatSide);
  frameMesh.position.z = -0.44;
  frameMesh.castShadow = true;

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.095, 28), alloyMat);
  crown.position.set(0.75, 0.46, 0.55);
  const capBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.062, 24), alloyMat);
  capBtn.position.set(-0.75, 0.46, 0.55);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 1.05), alloyMat);
  armL.position.set(-1.12, 0, -0.05);
  armL.rotation.y = 0.22;
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 1.05), alloyMat);
  armR.position.set(1.12, 0, -0.05);
  armR.rotation.y = -0.22;

  const podL = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.22, 8, 16), knitMat);
  podL.rotation.x = Math.PI / 2;
  podL.position.set(-1.18, -0.02, -0.28);
  const podR = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.22, 8, 16), knitMat);
  podR.rotation.x = Math.PI / 2;
  podR.position.set(1.18, -0.02, -0.28);

  alloyGroup.add(frameMesh, crown, capBtn, armL, armR, podL, podR);
  tagExplodable(alloyGroup, [0, 0, 0.25]);
  root.add(alloyGroup);

  // 3. Dual 4K Micro-OLED Optical Assemblies + M2/R1 Silicon Core
  const opticsGroup = new THREE.Group();
  const barrelMat = new THREE.MeshPhysicalMaterial({ color: 0x121b2d, roughness: 0.1, metalness: 0.45, clearcoat: 1 });
  const lensBarL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.18, 36), barrelMat);
  lensBarL.rotation.x = Math.PI / 2;
  lensBarL.position.set(-0.42, 0, 0.58);

  const lensBarR = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.18, 36), barrelMat);
  lensBarR.rotation.x = Math.PI / 2;
  lensBarR.position.set(0.42, 0, 0.58);

  const m2Core = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.06), siliconMat);
  m2Core.position.set(0, 0.18, 0.62);
  opticsGroup.add(lensBarL, lensBarR, m2Core);
  tagExplodable(opticsGroup, [0, 0, 0.68]);
  root.add(opticsGroup);

  // 4. Light Seal & 3D-Knitted Solo Knit Band with Fit Dial
  const knitGroup = new THREE.Group();
  const sealGeo = new THREE.TorusGeometry(0.88, 0.18, 18, 48, Math.PI * 1.15);
  const sealMesh = new THREE.Mesh(sealGeo, knitMat);
  sealMesh.rotation.x = Math.PI / 2;
  sealMesh.rotation.z = -Math.PI * 0.075;
  sealMesh.scale.set(1.22, 0.65, 1.0);
  sealMesh.position.set(0, 0, 0.18);

  const bandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.18, 0, -0.52),
    new THREE.Vector3(-1.28, 0, -1.25),
    new THREE.Vector3(0, 0, -1.78),
    new THREE.Vector3(1.28, 0, -1.25),
    new THREE.Vector3(1.18, 0, -0.52),
  ]);
  const bandGeo = new THREE.TubeGeometry(bandCurve, 44, 0.22, 12, false);
  bandGeo.scale(1, 1.45, 0.42);
  const bandMesh = new THREE.Mesh(bandGeo, knitMat);
  bandMesh.castShadow = true;

  const fitDial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 24), alloyMat);
  fitDial.rotation.z = Math.PI / 2;
  fitDial.position.set(1.3, 0, -1.15);

  knitGroup.add(sealMesh, bandMesh, fitDial);
  tagExplodable(knitGroup, [0, 0, -0.92]);
  root.add(knitGroup);

  root.position.y = 1.45;

  return {
    root,
    finishMaterials,
    dispose: () => {
      root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
    },
  };
}
