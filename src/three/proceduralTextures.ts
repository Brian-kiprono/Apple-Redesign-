import * as THREE from 'three';

export interface ProceduralTextureSet {
  brushedMetalRoughness: THREE.CanvasTexture;
  wovenFabricBump: THREE.CanvasTexture;
  speakerGrille: THREE.CanvasTexture;
  iphoneScreen: THREE.CanvasTexture;
  macScreen: THREE.CanvasTexture;
  watchDial: THREE.CanvasTexture;
  visionGlass: THREE.CanvasTexture;
  siliconDie: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Fine Brushed Titanium / Anodized Aluminum Micro-Grain Roughness Map (linear)
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 512;
  metalCanvas.height = 512;
  const mCtx = metalCanvas.getContext('2d')!;
  mCtx.fillStyle = '#929292';
  mCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const streak = 132 + Math.floor(Math.sin(y * 0.65) * 14 + (Math.random() - 0.5) * 24);
    mCtx.fillStyle = `rgb(${streak},${streak},${streak})`;
    mCtx.fillRect(0, y, 512, 1);
  }
  const brushedMetalRoughness = new THREE.CanvasTexture(metalCanvas);
  brushedMetalRoughness.wrapS = THREE.RepeatWrapping;
  brushedMetalRoughness.wrapT = THREE.RepeatWrapping;
  brushedMetalRoughness.repeat.set(3, 3);
  brushedMetalRoughness.anisotropy = maxAnisotropy;

  // 2. Woven 3D-Knit Textile Bump Map (linear)
  const knitCanvas = document.createElement('canvas');
  knitCanvas.width = 256;
  knitCanvas.height = 256;
  const kCtx = knitCanvas.getContext('2d')!;
  kCtx.fillStyle = '#606060';
  kCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) {
    for (let x = 0; x < 256; x += 12) {
      const offset = (y / 8) % 2 === 0 ? 0 : 6;
      kCtx.fillStyle = '#d4d4d4';
      kCtx.beginPath();
      kCtx.ellipse(x + offset, y + 4, 4.5, 2.5, 0.25, 0, Math.PI * 2);
      kCtx.fill();
    }
  }
  const wovenFabricBump = new THREE.CanvasTexture(knitCanvas);
  wovenFabricBump.wrapS = THREE.RepeatWrapping;
  wovenFabricBump.wrapT = THREE.RepeatWrapping;
  wovenFabricBump.repeat.set(6, 12);
  wovenFabricBump.anisotropy = maxAnisotropy;

  // 3. MacBook Speaker Micro-Perforation Texture (SRGB)
  const spkCanvas = document.createElement('canvas');
  spkCanvas.width = 128;
  spkCanvas.height = 512;
  const spkCtx = spkCanvas.getContext('2d')!;
  spkCtx.fillStyle = '#222428';
  spkCtx.fillRect(0, 0, 128, 512);
  spkCtx.fillStyle = '#07080a';
  for (let y = 12; y < 500; y += 10) {
    for (let x = 12; x < 116; x += 10) {
      spkCtx.beginPath();
      spkCtx.arc(x, y, 2.3, 0, Math.PI * 2);
      spkCtx.fill();
    }
  }
  const speakerGrille = new THREE.CanvasTexture(spkCanvas);
  speakerGrille.colorSpace = THREE.SRGBColorSpace;
  speakerGrille.anisotropy = maxAnisotropy;

  // 4. Ultra-Crisp iPhone 16 Pro Super Retina XDR Display (SRGB)
  const iphoneCanvas = document.createElement('canvas');
  iphoneCanvas.width = 768;
  iphoneCanvas.height = 1536;
  const iCtx = iphoneCanvas.getContext('2d')!;

  const iBg = iCtx.createLinearGradient(0, 0, 768, 1536);
  iBg.addColorStop(0, '#0a0f1c');
  iBg.addColorStop(0.35, '#192a45');
  iBg.addColorStop(0.7, '#2d2322');
  iBg.addColorStop(1, '#0c0d12');
  iCtx.fillStyle = iBg;
  iCtx.fillRect(0, 0, 768, 1536);

  // Warm Desert Titanium + Deep Cobalt Glass Wallpaper Sculptures
  const g1 = iCtx.createRadialGradient(384, 820, 30, 384, 820, 520);
  g1.addColorStop(0, 'rgba(218, 178, 144, 0.72)');
  g1.addColorStop(0.42, 'rgba(92, 138, 208, 0.48)');
  g1.addColorStop(1, 'rgba(10, 15, 28, 0)');
  iCtx.fillStyle = g1;
  iCtx.fillRect(0, 200, 768, 1200);

  const g2 = iCtx.createRadialGradient(240, 620, 20, 240, 620, 340);
  g2.addColorStop(0, 'rgba(255, 224, 194, 0.42)');
  g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  iCtx.fillStyle = g2;
  iCtx.fillRect(0, 220, 768, 900);

  // Subtle status bar (signal + Wi-Fi + battery)
  iCtx.fillStyle = 'rgba(255,255,255,0.9)';
  iCtx.font = '600 20px -apple-system, sans-serif';
  iCtx.textAlign = 'left';
  iCtx.fillText('5G', 56, 74);
  iCtx.beginPath();
  iCtx.roundRect(674, 58, 40, 18, 5);
  iCtx.strokeStyle = 'rgba(255,255,255,0.75)';
  iCtx.lineWidth = 2;
  iCtx.stroke();
  iCtx.fillStyle = '#ffffff';
  iCtx.fillRect(678, 62, 28, 10);

  // Dynamic Island with recessed lens optics
  iCtx.fillStyle = '#030305';
  iCtx.beginPath();
  iCtx.roundRect(274, 42, 220, 56, 28);
  iCtx.fill();
  iCtx.fillStyle = '#141e38';
  iCtx.beginPath();
  iCtx.arc(446, 70, 12, 0, Math.PI * 2);
  iCtx.fill();
  iCtx.fillStyle = '#4776c7';
  iCtx.beginPath();
  iCtx.arc(449, 67, 3.5, 0, Math.PI * 2);
  iCtx.fill();

  // Lock Screen Date & SF Display Clock
  iCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  iCtx.font = '500 32px -apple-system, sans-serif';
  iCtx.textAlign = 'center';
  iCtx.fillText('Thursday, November 26', 384, 198);

  iCtx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  iCtx.font = '600 184px -apple-system, sans-serif';
  iCtx.fillText('9:41', 384, 370);

  // Lock Screen Widgets row
  iCtx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  iCtx.beginPath();
  iCtx.roundRect(108, 420, 258, 106, 26);
  iCtx.roundRect(398, 420, 258, 106, 26);
  iCtx.fill();

  iCtx.fillStyle = '#ffffff';
  iCtx.textAlign = 'left';
  iCtx.font = '600 22px -apple-system, sans-serif';
  iCtx.fillText('Cupertino · 72°', 134, 464);
  iCtx.fillStyle = 'rgba(255,255,255,0.72)';
  iCtx.font = '400 18px -apple-system, sans-serif';
  iCtx.fillText('Clear Sky · H:75° L:54°', 134, 496);

  iCtx.fillStyle = '#ffffff';
  iCtx.font = '600 22px -apple-system, sans-serif';
  iCtx.fillText('Activity · 840 kcal', 424, 464);
  iCtx.fillStyle = '#34d399';
  iCtx.font = '500 18px -apple-system, sans-serif';
  iCtx.fillText('Move 112% · Exercise 48m', 424, 496);

  // Bottom Flashlight & Camera Lock Screen Controls + Home Bar
  iCtx.fillStyle = 'rgba(255,255,255,0.16)';
  iCtx.beginPath();
  iCtx.arc(108, 1404, 40, 0, Math.PI * 2);
  iCtx.arc(660, 1404, 40, 0, Math.PI * 2);
  iCtx.fill();

  iCtx.fillStyle = 'rgba(255,255,255,0.9)';
  iCtx.beginPath();
  iCtx.roundRect(264, 1488, 240, 8, 4);
  iCtx.fill();

  const iphoneScreen = new THREE.CanvasTexture(iphoneCanvas);
  iphoneScreen.colorSpace = THREE.SRGBColorSpace;
  iphoneScreen.anisotropy = maxAnisotropy;

  // 5. Ultra-Crisp MacBook Pro Liquid Retina XDR Display (SRGB)
  const macCanvas = document.createElement('canvas');
  macCanvas.width = 1280;
  macCanvas.height = 800;
  const macCtx = macCanvas.getContext('2d')!;

  const macBg = macCtx.createLinearGradient(0, 0, 1280, 800);
  macBg.addColorStop(0, '#0f172a');
  macBg.addColorStop(0.5, '#1e3a5f');
  macBg.addColorStop(1, '#1c2541');
  macCtx.fillStyle = macBg;
  macCtx.fillRect(0, 0, 1280, 800);

  const mw1 = macCtx.createRadialGradient(420, 460, 30, 420, 460, 560);
  mw1.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
  mw1.addColorStop(0.55, 'rgba(99, 102, 241, 0.25)');
  mw1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  macCtx.fillStyle = mw1;
  macCtx.fillRect(0, 0, 1280, 800);

  const mw2 = macCtx.createRadialGradient(920, 280, 20, 920, 280, 420);
  mw2.addColorStop(0, 'rgba(244, 184, 134, 0.42)');
  mw2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  macCtx.fillStyle = mw2;
  macCtx.fillRect(0, 0, 1280, 800);

  // macOS Menu Bar + Camera Notch
  macCtx.fillStyle = 'rgba(15, 23, 42, 0.68)';
  macCtx.fillRect(0, 0, 1280, 34);
  macCtx.fillStyle = '#050507';
  macCtx.beginPath();
  macCtx.roundRect(570, 0, 140, 36, [0, 0, 12, 12]);
  macCtx.fill();

  macCtx.fillStyle = 'rgba(255,255,255,0.92)';
  macCtx.font = '600 15px -apple-system, sans-serif';
  macCtx.textAlign = 'left';
  macCtx.fillText('Finder   File   Edit   View   Window   Help', 28, 22);
  macCtx.textAlign = 'right';
  macCtx.fillText('Thu Nov 26   9:41 AM', 1252, 22);

  // Floating Glass App Window (Studio Render Timeline)
  macCtx.fillStyle = 'rgba(22, 25, 34, 0.84)';
  macCtx.beginPath();
  macCtx.roundRect(190, 118, 900, 520, 18);
  macCtx.fill();
  macCtx.strokeStyle = 'rgba(255,255,255,0.16)';
  macCtx.lineWidth = 2;
  macCtx.stroke();

  // Traffic light dots
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, idx) => {
    macCtx.fillStyle = c;
    macCtx.beginPath();
    macCtx.arc(224 + idx * 24, 148, 7, 0, Math.PI * 2);
    macCtx.fill();
  });

  macCtx.fillStyle = 'rgba(255,255,255,0.75)';
  macCtx.font = '500 16px -apple-system, sans-serif';
  macCtx.textAlign = 'center';
  macCtx.fillText('Final Cut Pro — Spatial Studio Timeline (8K ProRes)', 640, 153);

  // Timeline waveform blocks inside floating window
  macCtx.fillStyle = 'rgba(255,255,255,0.06)';
  macCtx.fillRect(222, 186, 836, 260);
  const barColors = ['#38bdf8', '#818cf8', '#f59e0b', '#34d399'];
  for (let row = 0; row < 4; row++) {
    macCtx.fillStyle = barColors[row];
    macCtx.beginPath();
    macCtx.roundRect(236 + row * 40, 480 + row * 34, 620 - row * 55, 22, 6);
    macCtx.fill();
  }

  // Dock
  macCtx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  macCtx.beginPath();
  macCtx.roundRect(390, 728, 500, 54, 18);
  macCtx.fill();
  const dockColors = ['#3b82f6', '#e5e7eb', '#38bdf8', '#f59e0b', '#10b981', '#6366f1', '#f43f5e', '#94a3b8'];
  dockColors.forEach((col, idx) => {
    macCtx.fillStyle = col;
    macCtx.beginPath();
    macCtx.roundRect(414 + idx * 58, 738, 36, 36, 9);
    macCtx.fill();
  });

  const macScreen = new THREE.CanvasTexture(macCanvas);
  macScreen.colorSpace = THREE.SRGBColorSpace;
  macScreen.anisotropy = maxAnisotropy;

  // 6. Apple Watch Ultra 2 Wayfinder Dial (SRGB)
  const watchCanvas = document.createElement('canvas');
  watchCanvas.width = 768;
  watchCanvas.height = 930;
  const wCtx = watchCanvas.getContext('2d')!;

  wCtx.fillStyle = '#060709';
  wCtx.fillRect(0, 0, 768, 930);

  const cx = 384;
  const cy = 465;

  // Outer compass bezel
  wCtx.strokeStyle = '#ff5a1f';
  wCtx.lineWidth = 3;
  wCtx.beginPath();
  wCtx.arc(cx, cy, 290, 0, Math.PI * 2);
  wCtx.stroke();

  for (let i = 0; i < 60; i++) {
    const ang = (i / 60) * Math.PI * 2;
    const isMajor = i % 5 === 0;
    const r1 = isMajor ? 258 : 272;
    const r2 = 286;
    wCtx.strokeStyle = isMajor ? '#ffffff' : 'rgba(255,255,255,0.45)';
    wCtx.lineWidth = isMajor ? 4 : 2;
    wCtx.beginPath();
    wCtx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    wCtx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
    wCtx.stroke();
  }

  // Sub-dial rings
  wCtx.strokeStyle = 'rgba(255,255,255,0.16)';
  wCtx.lineWidth = 2;
  wCtx.beginPath();
  wCtx.arc(cx, cy - 115, 58, 0, Math.PI * 2);
  wCtx.arc(cx - 115, cy + 75, 52, 0, Math.PI * 2);
  wCtx.arc(cx + 115, cy + 75, 52, 0, Math.PI * 2);
  wCtx.stroke();

  wCtx.fillStyle = '#ff5a1f';
  wCtx.font = '600 22px monospace';
  wCtx.textAlign = 'center';
  wCtx.fillText('37°N', cx, cy - 108);
  wCtx.fillStyle = '#38bdf8';
  wCtx.fillText('72°', cx - 115, cy + 82);
  wCtx.fillStyle = '#34d399';
  wCtx.fillText('68', cx + 115, cy + 82);

  wCtx.fillStyle = '#f5f5f7';
  wCtx.font = '700 58px -apple-system, sans-serif';
  wCtx.fillText('10:09', cx, cy + 20);

  wCtx.fillStyle = 'rgba(255,255,255,0.68)';
  wCtx.font = '500 20px monospace';
  wCtx.fillText('ELEV 1,450M · L1+L5', cx, cy + 195);

  // Sculpted watch hands
  wCtx.strokeStyle = '#ffffff';
  wCtx.lineWidth = 10;
  wCtx.lineCap = 'round';
  wCtx.beginPath();
  wCtx.moveTo(cx, cy);
  wCtx.lineTo(cx - 106, cy - 86);
  wCtx.stroke();

  wCtx.lineWidth = 7;
  wCtx.beginPath();
  wCtx.moveTo(cx, cy);
  wCtx.lineTo(cx + 148, cy - 122);
  wCtx.stroke();

  wCtx.strokeStyle = '#ff5a1f';
  wCtx.lineWidth = 3.5;
  wCtx.beginPath();
  wCtx.moveTo(cx, cy);
  wCtx.lineTo(cx + 18, cy + 205);
  wCtx.stroke();

  wCtx.fillStyle = '#ff5a1f';
  wCtx.beginPath();
  wCtx.arc(cx, cy, 11, 0, Math.PI * 2);
  wCtx.fill();

  const watchDial = new THREE.CanvasTexture(watchCanvas);
  watchDial.colorSpace = THREE.SRGBColorSpace;
  watchDial.anisotropy = maxAnisotropy;

  // 7. Vision Pro EyeSight Lenticular Front Visor Texture (SRGB)
  const visCanvas = document.createElement('canvas');
  visCanvas.width = 768;
  visCanvas.height = 384;
  const vCtx = visCanvas.getContext('2d')!;
  const vGrad = vCtx.createLinearGradient(0, 0, 768, 384);
  vGrad.addColorStop(0, '#0a0d16');
  vGrad.addColorStop(0.5, '#192a46');
  vGrad.addColorStop(1, '#0a0d16');
  vCtx.fillStyle = vGrad;
  vCtx.fillRect(0, 0, 768, 384);

  const eyeGlowL = vCtx.createRadialGradient(255, 192, 14, 255, 192, 138);
  eyeGlowL.addColorStop(0, 'rgba(116, 178, 255, 0.48)');
  eyeGlowL.addColorStop(1, 'rgba(0, 0, 0, 0)');
  vCtx.fillStyle = eyeGlowL;
  vCtx.fillRect(0, 0, 768, 384);

  const eyeGlowR = vCtx.createRadialGradient(513, 192, 14, 513, 192, 138);
  eyeGlowR.addColorStop(0, 'rgba(116, 178, 255, 0.48)');
  eyeGlowR.addColorStop(1, 'rgba(0, 0, 0, 0)');
  vCtx.fillStyle = eyeGlowR;
  vCtx.fillRect(0, 0, 768, 384);

  // Subtle downward optical camera sensor dots along lower glass rim
  vCtx.fillStyle = 'rgba(20, 26, 38, 0.9)';
  [180, 310, 458, 588].forEach((px) => {
    vCtx.beginPath();
    vCtx.arc(px, 332, 9, 0, Math.PI * 2);
    vCtx.fill();
  });

  const visionGlass = new THREE.CanvasTexture(visCanvas);
  visionGlass.colorSpace = THREE.SRGBColorSpace;
  visionGlass.anisotropy = maxAnisotropy;

  // 8. Internal Silicon Die Circuit Texture (SRGB)
  const dieCanvas = document.createElement('canvas');
  dieCanvas.width = 512;
  dieCanvas.height = 512;
  const dCtx = dieCanvas.getContext('2d')!;
  dCtx.fillStyle = '#12161d';
  dCtx.fillRect(0, 0, 512, 512);

  dCtx.strokeStyle = 'rgba(222, 178, 102, 0.72)';
  dCtx.lineWidth = 2;
  dCtx.strokeRect(42, 42, 428, 428);

  for (let gx = 68; gx < 436; gx += 46) {
    for (let gy = 68; gy < 436; gy += 46) {
      dCtx.fillStyle = (gx + gy) % 92 === 0 ? 'rgba(222, 178, 102, 0.34)' : 'rgba(118, 162, 218, 0.24)';
      dCtx.fillRect(gx, gy, 34, 34);
      dCtx.strokeStyle = 'rgba(222, 178, 102, 0.5)';
      dCtx.lineWidth = 1;
      dCtx.strokeRect(gx, gy, 34, 34);
    }
  }
  const siliconDie = new THREE.CanvasTexture(dieCanvas);
  siliconDie.colorSpace = THREE.SRGBColorSpace;
  siliconDie.anisotropy = maxAnisotropy;

  // 9. Soft Studio Radial Contact Shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(128, 128, 14, 128, 128, 124);
  sGrad.addColorStop(0, 'rgba(18, 22, 30, 0.36)');
  sGrad.addColorStop(0.55, 'rgba(18, 22, 30, 0.14)');
  sGrad.addColorStop(1, 'rgba(18, 22, 30, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);

  return {
    brushedMetalRoughness,
    wovenFabricBump,
    speakerGrille,
    iphoneScreen,
    macScreen,
    watchDial,
    visionGlass,
    siliconDie,
    contactShadow,
    dispose: () => {
      brushedMetalRoughness.dispose();
      wovenFabricBump.dispose();
      speakerGrille.dispose();
      iphoneScreen.dispose();
      macScreen.dispose();
      watchDial.dispose();
      visionGlass.dispose();
      siliconDie.dispose();
      contactShadow.dispose();
    },
  };
}
