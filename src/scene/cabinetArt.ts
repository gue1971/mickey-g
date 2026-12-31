import * as THREE from 'three';

/**
 * High-detail procedural side-art texture for #27 Sega OutRun Upright
 * (matching unit27_outrun_upright_left.png & right.png — NO Arcade1Up logo).
 */
export function createOutRunSideArtTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Lower charcoal base
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(0, 0, w, h);

  // Upper bright Sega sky blue
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#1e73be');
  sky.addColorStop(1, '#58b4e8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, 340);

  // Fluffy white coastal clouds
  ctx.fillStyle = '#f8f9fa';
  const clouds = [
    [130, 175, 70],
    [200, 195, 85],
    [285, 225, 78],
    [350, 260, 66]
  ];
  for (const [cx, cy, r] of clouds) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Green coastal horizon band
  ctx.fillStyle = '#1b6d38';
  ctx.fillRect(0, 320, w, 58);

  // Diagonal white highway stripe sweeping downward
  ctx.fillStyle = '#f2f3f5';
  ctx.beginPath();
  ctx.moveTo(0, 350);
  ctx.lineTo(w, 420);
  ctx.lineTo(w, 600);
  ctx.lineTo(0, 495);
  ctx.closePath();
  ctx.fill();

  // Iconic red Ferrari Testarossa silhouette
  ctx.fillStyle = '#d9161e';
  ctx.beginPath();
  ctx.moveTo(64, 415);
  ctx.lineTo(240, 330);
  ctx.lineTo(420, 342);
  ctx.lineTo(462, 410);
  ctx.lineTo(440, 465);
  ctx.lineTo(68, 465);
  ctx.closePath();
  ctx.fill();
  // Windshield & headlights
  ctx.fillStyle = '#aee2ff';
  ctx.beginPath();
  ctx.moveTo(195, 348);
  ctx.lineTo(355, 355);
  ctx.lineTo(330, 392);
  ctx.lineTo(175, 385);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(425, 414, 24, 12);

  // Iconic OutRun italic logo text on diagonal road
  ctx.save();
  ctx.translate(256, 520);
  ctx.rotate(0.18);
  ctx.font = 'italic bold 78px sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#143b78';
  ctx.lineWidth = 10;
  ctx.strokeText('OutRun', 0, 0);
  const logoGrad = ctx.createLinearGradient(0, -56, 0, 12);
  logoGrad.addColorStop(0, '#ffe600');
  logoGrad.addColorStop(0.55, '#ff7b00');
  logoGrad.addColorStop(1, '#e61c24');
  ctx.fillStyle = logoGrad;
  ctx.fillText('OutRun', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Authentic Namco Pole Position II interior monitor bay bezel artwork
 * (matching unit28_pp2_cockpit_interior_1.jpg & 2.jpg: top POLE POSITION II checkered header,
 * blue-sky-to-green-horizon racing bezel backdrop, and upper-left 100-yen caution sticker).
 */
export function createPolePositionBezelTexture(): THREE.CanvasTexture {
  const w = 640;
  const h = 520;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Authentic 1983 Japanese Namco Pole Position II monitor bezel (matching real YouTube HD photos 2, 3, 7!)
  // 1. Clean off-white outer glass margin
  ctx.fillStyle = '#e8eaee';
  ctx.fillRect(0, 0, w, h);

  // Outer royal-blue rounded frame border
  ctx.strokeStyle = '#18549c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 16);
  ctx.stroke();

  // 2. Top black header band (inside the rounded frame)
  ctx.fillStyle = '#0e1116';
  ctx.fillRect(16, 16, w - 32, 86);

  // Left silver-grey "namco" logo
  ctx.fillStyle = '#b8bec8';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('namco', 30, 62);

  // Top center green pill "ポールポジション"
  ctx.fillStyle = '#6db83a';
  ctx.beginPath();
  ctx.roundRect(285, 16, 130, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ポールポジション', 350, 29);

  // Center green-bordered cream "POLE POSITION" orange/black/cyan diagonal-cut logo block
  ctx.fillStyle = '#eef2e6';
  ctx.fillRect(184, 34, 340, 56);
  ctx.strokeStyle = '#6db83a';
  ctx.lineWidth = 5;
  ctx.strokeRect(184, 34, 340, 56);

  const letters = 'POLE POSITION'.split('');
  const tileW = 24;
  const startX = 192;
  for (let i = 0; i < letters.length; i++) {
    const ch = letters[i];
    if (ch === ' ') continue;
    const tx = startX + i * 25.2;
    // Orange triangular slash behind each letter
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(tx, 40);
    ctx.lineTo(tx + tileW, 40);
    ctx.lineTo(tx, 84);
    ctx.closePath();
    ctx.fill();
    // Cyan accent sliver
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(tx + tileW, 40);
    ctx.lineTo(tx + tileW, 56);
    ctx.lineTo(tx + 8, 84);
    ctx.lineTo(tx, 84);
    ctx.closePath();
    ctx.fill();
    // Bold black letter
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ch, tx + tileW / 2, 74);
  }
  ctx.textAlign = 'left';

  // 3. Left & right racing stripe columns (horizontal BLUE & GREEN stripes with thin white lines!)
  const stripeBands = [
    { y: 102, h: 48, col: '#1b64b0' },
    { y: 150, h: 36, col: '#3282cc' },
    { y: 186, h: 38, col: '#1b64b0' },
    { y: 224, h: 42, col: '#2d7ac4' },
    { y: 266, h: 44, col: '#1b64b0' },
    { y: 310, h: 36, col: '#2a78c2' },
    { y: 346, h: 44, col: '#1b64b0' },
    { y: 390, h: 42, col: '#3fa34d' },
    { y: 432, h: 38, col: '#1b64b0' },
    { y: 470, h: 34, col: '#3fa34d' }
  ];
  for (const band of stripeBands) {
    ctx.fillStyle = band.col;
    ctx.fillRect(16, band.y, w - 32, band.h);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(16, band.y, w - 32, 3);
  }

  // 4. TRUE 100% ALPHA-TRANSPARENT CRT aperture cutout (explicit opaque fillStyle so destination-out clears 100%!)
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.roundRect(166, 112, 388, 378, 22);
  ctx.fill();
  ctx.restore();

  // Crisp off-white rounded inner bezel border framing the transparent CRT opening
  ctx.strokeStyle = '#e8eaee';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(164, 110, 392, 382, 24);
  ctx.stroke();

  // 5. Left orange-bordered card frame outline for the domestic instruction sheet
  ctx.strokeStyle = '#ea580c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(24, 184, 124, 298, 10);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}


/**
 * OutRun front lower kick-panel graphic: matte black with iconic diagonal red/white racing stripes & OutRun logo
 * (matching unit27_outrun_ref_right.jpg — NO Arcade1Up logo).
 */
export function createOutRunFrontLowerTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#111317';
  ctx.fillRect(0, 0, w, h);

  // Diagonal white-edged triple red racing stripe sweeping from top-right to bottom-left
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.62, 0);
  ctx.lineTo(w * 0.76, 0);
  ctx.lineTo(w * 0.28, h);
  ctx.lineTo(w * 0.14, h);
  ctx.closePath();
  ctx.fillStyle = '#f8fafc';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w * 0.64, 0);
  ctx.lineTo(w * 0.74, 0);
  ctx.lineTo(w * 0.26, h);
  ctx.lineTo(w * 0.16, h);
  ctx.closePath();
  ctx.fillStyle = '#dc2626';
  ctx.fill();
  ctx.restore();

  // Lower OutRun italic rainbow logo right below coin door
  ctx.save();
  ctx.translate(w * 0.50, h * 0.78);
  ctx.rotate(0.14);
  ctx.font = 'italic bold 74px sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 10;
  ctx.strokeText('OutRun', 0, 0);
  const g = ctx.createLinearGradient(0, -52, 0, 12);
  g.addColorStop(0, '#38bdf8');
  g.addColorStop(0.45, '#f8fafc');
  g.addColorStop(0.65, '#ef4444');
  g.addColorStop(1, '#facc15');
  ctx.fillStyle = g;
  ctx.fillText('OutRun', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * High-detail procedural side-art texture for #28 Namco Pole Position II Cockpit
 * (matching unit28_pole_position2_cockpit_left.png & right.png).
 */
export function createPolePositionSideArtTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Crisp off-white Namco fiberglass shell base
  ctx.fillStyle = '#f3f0e8';
  ctx.fillRect(0, 0, w, h);

  // Subtle sky-blue racing upper backdrop on front half (u = 0..0.46)
  const sky = ctx.createLinearGradient(0, 120, 0, 400);
  sky.addColorStop(0, '#4ca3e8');
  sky.addColorStop(1, '#cde7f8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 160, 440, 230);

  // Perspective brown/white racing speed lines across lower half (matching ポールポジション筐体ぼん!)
  ctx.strokeStyle = '#7c5a38';
  ctx.lineWidth = 7;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 420 + i * 44);
    ctx.lineTo(430, 390 + i * 24);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6b4c30';
  ctx.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(640, 480 + i * 38);
    ctx.lineTo(w, 420 + i * 46);
    ctx.stroke();
  }

  // Iconic Namco red/blue/yellow racing dart triangles scattered across both wings
  const tris: [number, number, number, number, number, number, string][] = [
    [40, 110, 120, 95, 90, 155, '#d62828'],
    [350, 95, 420, 80, 395, 145, '#1e64b8'],
    [130, 620, 210, 590, 190, 660, '#f4b400'],
    [680, 210, 760, 180, 740, 255, '#1e64b8'],
    [790, 580, 880, 545, 855, 620, '#d62828'],
    [660, 660, 745, 635, 720, 705, '#f4b400'],
    [890, 675, 975, 650, 950, 720, '#1e64b8']
  ];
  for (const [x1, y1, x2, y2, x3, y3, col] of tris) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
  }

  // Front-half red Namco band & F1 Formula race car hurtling down track
  ctx.fillStyle = '#d62828';
  ctx.fillRect(0, 390, 440, 48);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('namco', 28, 426);

  // Stylized red/white F1 car on front wing
  ctx.fillStyle = '#d9161e';
  ctx.beginPath();
  ctx.moveTo(60, 560);
  ctx.lineTo(270, 470);
  ctx.lineTo(395, 495);
  ctx.lineTo(355, 580);
  ctx.lineTo(75, 605);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(150, 515, 130, 24);
  ctx.fillStyle = '#181a1e';
  ctx.beginPath();
  ctx.arc(135, 585, 44, 0, Math.PI * 2);
  ctx.arc(335, 545, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(135, 585, 22, 0, Math.PI * 2);
  ctx.arc(335, 545, 18, 0, Math.PI * 2);
  ctx.fill();

  // Rear-cheek F1 race car emerging from behind boarding cutaway (u = 0.65..0.95)
  ctx.fillStyle = '#d9161e';
  ctx.beginPath();
  ctx.moveTo(680, 385);
  ctx.lineTo(940, 315);
  ctx.lineTo(995, 365);
  ctx.lineTo(945, 445);
  ctx.lineTo(695, 455);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#181a1e';
  ctx.beginPath();
  ctx.arc(770, 430, 48, 0, Math.PI * 2);
  ctx.arc(925, 395, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(770, 430, 24, 0, Math.PI * 2);
  ctx.arc(925, 395, 19, 0, Math.PI * 2);
  ctx.fill();

  // Front-half tiled Namco "POLE POSITION" block lettering + golden "II" crest
  ctx.fillStyle = '#d62828';
  ctx.fillRect(110, 172, 118, 28);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('namco', 132, 193);

  const drawTileRow = (text: string, sx: number, sy: number, tw: number, th: number) => {
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === ' ') continue;
      const tx = sx + i * (tw + 3);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(tx, sy, tw, th);
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(tx, sy, tw, th);
      ctx.fillStyle = '#111827';
      ctx.font = `bold ${Math.round(th * 0.66)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(ch, tx + tw / 2, sy + th * 0.76);
    }
    ctx.textAlign = 'left';
  };
  drawTileRow('POLE', 95, 208, 36, 52);
  drawTileRow('POSITION', 28, 268, 36, 52);

  // Iconic "II" crest badge on top arch (matching real photos!)
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.fillRect(560, 26, 78, 96);
  ctx.strokeRect(560, 26, 78, 96);
  ctx.fillStyle = '#d62828';
  ctx.fillRect(568, 34, 62, 80);
  ctx.fillStyle = '#fde047';
  ctx.font = 'italic bold 60px serif';
  ctx.textAlign = 'center';
  ctx.fillText('II', 599, 96);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Rear tail apron & front nose Namco POLE POSITION II racing graphic
 * (matching unit28_pole_position2_real_cockpit.jpg rear apron!).
 */
export function createPolePositionTailTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Mint-sky to white racing background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#c8ece0');
  bg.addColorStop(0.45, '#f2efe7');
  bg.addColorStop(1, '#d7e8a4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Perspective checkered racing road radiating down from center
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.56);
  ctx.lineTo(w * 0.56, h * 0.56);
  ctx.lineTo(w * 0.88, h);
  ctx.lineTo(w * 0.12, h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d62828';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.56);
  ctx.lineTo(w * 0.12, h);
  ctx.moveTo(w * 0.56, h * 0.56);
  ctx.lineTo(w * 0.88, h);
  ctx.stroke();

  // Namco red badge + tiled POLE POSITION + II
  ctx.fillStyle = '#d62828';
  ctx.fillRect(w * 0.36, 22, w * 0.28, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('namco', w * 0.5, 45);

  const drawRow = (txt: string, sy: number, tw: number, th: number) => {
    const total = txt.length * (tw + 4) - 4;
    const sx = (w - total) / 2;
    for (let i = 0; i < txt.length; i++) {
      const tx = sx + i * (tw + 4);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(tx, sy, tw, th);
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(tx, sy, tw, th);
      ctx.fillStyle = '#111827';
      ctx.font = `bold ${Math.round(th * 0.68)}px sans-serif`;
      ctx.fillText(txt[i], tx + tw / 2, sy + th * 0.78);
    }
  };
  drawRow('POLE', 64, 46, 56);
  drawRow('POSITION', 128, 42, 56);

  // Golden-red II emblem
  ctx.fillStyle = '#d62828';
  ctx.fillRect(w * 0.42, 198, w * 0.16, 78);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 3;
  ctx.strokeRect(w * 0.42, 198, w * 0.16, 78);
  ctx.fillStyle = '#fde047';
  ctx.font = 'italic bold 56px serif';
  ctx.fillText('II', w * 0.5, 256);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


export type MakerCPStyle =
  | 'SEGA'
  | 'SEGA_SDI'
  | 'TAITO'
  | 'KONAMI'
  | 'CAPCOM'
  | 'TECHNOS'
  | 'TECMO'
  | 'TEHKAN_WC'
  | 'DECO'
  | 'SNK'
  | 'MAHJONG';

export interface MakerCPTheme {
  style: MakerCPStyle;
  housingColor: number;
  housingMetalness: number;
  housingRoughness: number;
  btnSecondaryColor: number;
}

export function getMakerCPTheme(unitNum: number | string, cp: string | null): MakerCPTheme {
  if (cp === 'MAHJONG') {
    return {
      style: 'MAHJONG',
      housingColor: 0x352e27,
      housingMetalness: 0.22,
      housingRoughness: 0.54,
      btnSecondaryColor: 0xefe9da
    };
  }
  const n = typeof unitNum === 'number' ? unitNum : -1;
  switch (n) {
    case 2: // Wonder Boy
    case 18: // Fantasy Zone
    case 19: // Alien Syndrome
    case 22: // Quartet 2
    case 26: // Gardia
      return {
        style: 'SEGA',
        housingColor: 0x1d2c44,
        housingMetalness: 0.42,
        housingRoughness: 0.36,
        btnSecondaryColor: 0xf4c430
      };
    case 20: // SDI (dedicated Sega lever + trackball panel!)
      return {
        style: 'SEGA_SDI',
        housingColor: 0x162234,
        housingMetalness: 0.48,
        housingRoughness: 0.36,
        btnSecondaryColor: 0x38bdf8
      };
    case 11: // KiKi KaiKai
    case 24: // Bubble Bobble
      return {
        style: 'TAITO',
        housingColor: 0x262b33,
        housingMetalness: 0.48,
        housingRoughness: 0.36,
        btnSecondaryColor: 0x1d7ed6
      };
    case 13: // Gradius II
    case 17: // Contra
      return {
        style: 'KONAMI',
        housingColor: 0x1e2024,
        housingMetalness: 0.45,
        housingRoughness: 0.38,
        btnSecondaryColor: 0xf59e0b
      };
    case 23: // 1943
      return {
        style: 'CAPCOM',
        housingColor: 0x1a335e,
        housingMetalness: 0.38,
        housingRoughness: 0.4,
        btnSecondaryColor: 0xf7c600
      };
    case 1: // Kunio-kun
    case 3: // Double Dragon
      return {
        style: 'TECHNOS',
        housingColor: 0x242327,
        housingMetalness: 0.42,
        housingRoughness: 0.4,
        btnSecondaryColor: 0xe8e4da
      };
    case 12: // Tehkan World Cup (dedicated trackball + KICK soccer panel!)
      return {
        style: 'TEHKAN_WC',
        housingColor: 0x222930,
        housingMetalness: 0.52,
        housingRoughness: 0.34,
        btnSecondaryColor: 0xd92525
      };
    case 16: // Rygar
      return {
        style: 'TECMO',
        housingColor: 0x9aa2ad,
        housingMetalness: 0.65,
        housingRoughness: 0.3,
        btnSecondaryColor: 0x1e5aa8
      };
    case 21: // Darwin 4078
      return {
        style: 'DECO',
        housingColor: 0x2b2d32,
        housingMetalness: 0.44,
        housingRoughness: 0.4,
        btnSecondaryColor: 0xf97316
      };
    case 25: // Victory Road (real SNK Dogosoken LS-30 rotary panel photo!)
      return {
        style: 'SNK',
        housingColor: 0x181a1d,
        housingMetalness: 0.42,
        housingRoughness: 0.4,
        btnSecondaryColor: 0x1e96e8
      };
    default:
      return {
        style: 'TAITO',
        housingColor: 0x2a2e34,
        housingMetalness: 0.45,
        housingRoughness: 0.38,
        btnSecondaryColor: 0x1d7ed6
      };
  }
}

const cpTexCache = new Map<string, THREE.CanvasTexture>();

/**
 * Generates an authentic 1986-1987 Japanese arcade manufacturer control panel deck overlay.
 */
export function createManufacturerCPTexture(
  style: MakerCPStyle,
  cpKey: string,
  cpW: number,
  _cpD: number,
  stickXs: number[] = [],
  btnXs: number[] = []
): THREE.CanvasTexture {
  const isWide = cpW > 0.5;
  const key = `${style}_${cpKey}`;
  const cached = cpTexCache.get(key);
  if (cached) return cached;

  const w = style === 'TEHKAN_WC' ? 384 : isWide || style === 'SEGA_SDI' ? 512 : 384;
  const h = style === 'TEHKAN_WC' ? 238 : style === 'SEGA_SDI' ? 160 : 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const drawStickRing = (cx: number, cy: number, ringColor: string, rotary = false) => {
    ctx.save();
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#111317';
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ringColor;
    const dirs = rotary ? 12 : 4;
    for (let i = 0; i < dirs; i++) {
      const a = (i / dirs) * Math.PI * 2;
      const rx = cx + Math.cos(a) * 31;
      const ry = cy + Math.sin(a) * 31;
      ctx.beginPath();
      ctx.arc(rx, ry, rotary ? 2.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  if (style === 'TEHKAN_WC') {
    // Authentic 1986 Tehkan World Cup compact chunky control panel (1.62:1 ratio matching cp_tehkan_world_cup_1.jpg!)
    // Physical: cpW = 0.295m, cpD = 0.182m -> KICK at x=-0.098 (u=0.168), z=-0.044 (vY=0.258)
    // Trackball at x=+0.038 (u=0.629), z=+0.008 (vY=0.544)
    ctx.fillStyle = '#141618';
    ctx.fillRect(0, 0, w, h);

    // Outer cyan & green retro arcade border
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(15, 15, w - 30, h - 30);

    // Warm golden-orange Tehkan field
    ctx.fillStyle = '#f0a61c';
    ctx.fillRect(19, 19, w - 38, h - 38);

    // Top-center orange trapezoid accent
    ctx.fillStyle = '#e05324';
    ctx.beginPath();
    ctx.moveTo(w * 0.36, 8);
    ctx.lineTo(w * 0.64, 8);
    ctx.lineTo(w * 0.58, 28);
    ctx.lineTo(w * 0.42, 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#141618';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Light-blue starburst "KICK BUTTON" speech graphic next to top-left red button
    const kickX = w * 0.168;
    const kickY = h * 0.258;
    ctx.fillStyle = '#5ec4e8';
    ctx.strokeStyle = '#141618';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(w * 0.365, h * 0.26, 44, 24, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#991b3b';
    ctx.font = 'italic bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KICK', w * 0.36, h * 0.25);
    ctx.fillText('BUTTON', w * 0.37, h * 0.325);

    // Top-left KICK button dark socket ring
    ctx.fillStyle = '#181a1c';
    ctx.beginPath();
    ctx.arc(kickX, kickY, 21, 0, Math.PI * 2);
    ctx.fill();

    // Iconic soccer rabbit mascot on lower-left (white rabbit in red jersey & shorts kicking soccer ball)
    const rx = w * 0.265;
    const ry = h * 0.63;
    ctx.save();
    ctx.fillStyle = '#ecebe4';
    ctx.strokeStyle = '#181a1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(rx - 6, ry - 32, 4.5, 13, -0.25, 0, Math.PI * 2);
    ctx.ellipse(rx + 4, ry - 33, 4.5, 13, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ry - 16, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d62828';
    ctx.beginPath();
    ctx.roundRect(rx - 9, ry - 5, 18, 21, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(rx - 8, ry + 15, 16, 9);
    ctx.strokeRect(rx - 8, ry + 15, 16, 9);
    ctx.strokeStyle = '#d62828';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(rx - 4, ry + 24);
    ctx.lineTo(rx - 16, ry + 33);
    ctx.moveTo(rx + 4, ry + 24);
    ctx.lineTo(rx + 15, ry + 41);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#141618';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rx - 24, ry + 3, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#141618';
    ctx.beginPath();
    ctx.arc(rx - 24, ry + 3, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Bottom-left "SELECT" yellow/red badge
    ctx.fillStyle = '#e5b81a';
    ctx.strokeStyle = '#141618';
    ctx.lineWidth = 2;
    ctx.fillRect(36, h - 28, 72, 16);
    ctx.strokeRect(36, h - 28, 72, 16);
    ctx.fillStyle = '#c81e1e';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SELECT', 72, h - 15);

    // Bottom-center "TEHKAN" trapezoid logo banner
    ctx.fillStyle = '#f8f9fa';
    ctx.strokeStyle = '#141618';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.35, h - 28);
    ctx.lineTo(w * 0.65, h - 28);
    ctx.lineTo(w * 0.61, h - 8);
    ctx.lineTo(w * 0.39, h - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d62828';
    ctx.font = 'bold 16px serif';
    ctx.fillText('TEHKAN', w * 0.5, h - 13);

    // Right-center Trackball green/black ring aligned to x=+0.038 (u=0.629), z=+0.008 (vY=0.544)
    const tbX = w * 0.629;
    const tbY = h * 0.544;
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(tbX, tbY, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#141618';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#101214';
    ctx.beginPath();
    ctx.arc(tbX, tbY, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
  } else if (style === 'SEGA_SDI') {
    // Authentic 1987 Sega SDI WIDE 2-PLAYER dedicated panel (faithful 1:1 to real panel photo media_1798700074776_c5c04fa9.png!)
    // Physical: cpW = 0.66m, cpD = 0.165m
    // P2 (left): Green top-button stick at x=-0.235 (u=0.144), Ivory trackball at x=-0.105 (u=0.341)
    // Center-bottom silver tab: green [↓ 2P] at u=0.54, blue [↓ 1P] at u=0.63 -> pointing to 2 yellow start buttons on front face!
    // P1 (right): Blue top-button stick at x=+0.105 (u=0.659), Ivory trackball at x=+0.235 (u=0.856)

    // 1. Deep space starfield background
    ctx.fillStyle = '#0c0e14';
    ctx.fillRect(0, 0, w, h);

    // Subtle crisp space star dots
    ctx.fillStyle = '#d8e0ec';
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 73 + 29) % 100) / 100 * w;
      const sy = ((i * 41 + 17) % 80) / 100 * h + 10;
      ctx.fillRect(sx, sy, 1.5, 1.5);
    }

    // 2. Iconic diagonal Earth-blue horizon sweeping from upper-left down-right to bottom-center!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h * 0.08);
    ctx.lineTo(w * 0.52, h * 0.86);
    ctx.lineTo(0, h * 0.86);
    ctx.closePath();
    ctx.fillStyle = '#6098cb';
    ctx.fill();
    // Deep cobalt diagonal ocean/cloud streaks across the blue Earth half
    ctx.clip();
    ctx.fillStyle = '#2d4e96';
    for (const [x1, y1, x2, y2, lw] of [
      [0.01, 0.28, 0.26, 0.86, 18],
      [0.06, 0.16, 0.36, 0.82, 10],
      [0.02, 0.52, 0.18, 0.88, 22],
      [0.14, 0.22, 0.44, 0.84, 7]
    ]) {
      ctx.strokeStyle = '#2d4e96';
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(w * x1, h * y1);
      ctx.lineTo(w * x2, h * y2);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Red Mars/planet sphere in upper center-space (x ~ 51%, y ~ 26%)
    ctx.save();
    ctx.beginPath();
    ctx.arc(w * 0.51, h * 0.28, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#a8222a';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#4e1218';
    ctx.beginPath();
    ctx.arc(w * 0.525, h * 0.31, 9, 0, Math.PI * 2);
    ctx.arc(w * 0.502, h * 0.21, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Classic white/blue SEGA logo right beside the P1 lever (x ~ 62%, y ~ 22%)
    ctx.save();
    ctx.font = 'italic 900 18px "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#dce6f4';
    ctx.strokeText('SEGA', w * 0.618, h * 0.21);
    ctx.fillStyle = '#2b5eb8';
    ctx.fillText('SEGA', w * 0.618, h * 0.21);
    ctx.restore();

    // 5. 4 yellow diamond/square space target markers framing P1 trackball (right side)
    ctx.fillStyle = '#d4c838';
    for (const [dx, dy, r] of [
      [0.71, 0.58, 4.5],
      [0.75, 0.24, 3.8],
      [0.885, 0.26, 4.2],
      [0.935, 0.60, 5.2]
    ]) {
      ctx.beginPath();
      ctx.moveTo(w * dx, h * dy - r);
      ctx.lineTo(w * dx + r, h * dy);
      ctx.lineTo(w * dx, h * dy + r);
      ctx.lineTo(w * dx - r, h * dy);
      ctx.closePath();
      ctx.fill();
    }

    // 6. Lime-green "PLAYER 2" (left) & sky-blue "PLAYER 1" (right) lowered cleanly right above the bottom silver lip!
    ctx.save();
    ctx.font = 'bold 12px "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#78b848';
    ctx.fillText('PLAYER 2', w * 0.34, h * 0.815);
    ctx.fillStyle = '#5ca4d8';
    ctx.fillText('PLAYER 1', w * 0.855, h * 0.815);
    ctx.restore();

    // 7. Brushed-silver metallic perimeter bezel + raised center-bottom trapezoidal 2P/1P tab!
    const rimMat = '#cfd4da';
    ctx.fillStyle = rimMat;
    ctx.fillRect(0, 0, w, 9);                // top silver edge
    ctx.fillRect(0, h - 18, w, 18);          // front bottom silver lip
    ctx.fillStyle = '#181a1f';
    ctx.fillRect(0, 0, 12, h);               // black left end-cap lip
    ctx.fillRect(w - 12, 0, 12, h);          // black right end-cap lip

    // Center-bottom raised trapezoidal silver tab housing [↓ 2P] and [↓ 1P]
    ctx.fillStyle = '#d6dce2';
    ctx.beginPath();
    ctx.moveTo(w * 0.47, h - 16);
    ctx.lineTo(w * 0.495, h - 38);
    ctx.lineTo(w * 0.675, h - 38);
    ctx.lineTo(w * 0.695, h - 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#22262e';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Green [↓ 2P] badge (points down to left yellow start button on front face)
    ctx.fillStyle = '#5ca642';
    ctx.fillRect(w * 0.502, h - 34, w * 0.080, 18);
    // Blue [↓ 1P] badge (points down to right yellow start button on front face)
    ctx.fillStyle = '#3c8ac8';
    ctx.fillRect(w * 0.588, h - 34, w * 0.080, 18);

    // Yellow downward arrows + crisp white "2P" / "1P" text
    for (const [bx, label] of [
      [w * 0.502, '2P'],
      [w * 0.588, '1P']
    ] as [number, string][]) {
      const ax = bx + 11;
      const ay = h - 25;
      ctx.fillStyle = '#f2dc3c';
      ctx.fillRect(ax - 2.5, ay - 6, 5, 6);
      ctx.beginPath();
      ctx.moveTo(ax - 6, ay);
      ctx.lineTo(ax + 6, ay);
      ctx.lineTo(ax, ay + 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, bx + 20, h - 21);
    }

    // 4 small chrome corner screws
    ctx.fillStyle = '#8b929c';
    for (const [sx, sy] of [
      [20, 16],
      [w - 20, 16],
      [20, h - 22],
      [w - 20, h - 22]
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Slim dark recessed circular trackball wells aligned to compact 3D ivory trackballs (u=0.343 & u=0.857)
    const midY = h * 0.48;
    for (const tbU of [0.343, 0.857]) {
      ctx.fillStyle = '#090b10';
      ctx.beginPath();
      ctx.arc(w * tbU, midY, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = 'left';
  } else if (style === 'MAHJONG') {
    // Authentic 1980s Japanese Mahjong cocktail control panel (dark wood/brown frame + cream A-N keys + colored action keys)
    ctx.fillStyle = '#2d261f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8a96e';
    ctx.lineWidth = 3;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    // Upper green felt-accent strip with START / BET / カン・ポン・チー・リーチ・ロン
    ctx.fillStyle = '#1b5e3a';
    ctx.fillRect(14, 14, w - 28, 30);
    ctx.fillStyle = '#f5e8c8';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('START', 22, 33);
    ctx.fillText('BET', 74, 33);

    const actions = [
      { label: 'カン', col: '#3a7bd5', x: 124 },
      { label: 'ポン', col: '#2e9e5b', x: 170 },
      { label: 'チー', col: '#d99b1e', x: 216 },
      { label: 'リーチ', col: '#d63638', x: 262 },
      { label: 'ロン', col: '#c91f28', x: 318 }
    ];
    for (const act of actions) {
      ctx.fillStyle = act.col;
      ctx.fillRect(act.x, 18, 40, 22);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(act.label, act.x + 20, 33);
    }

    // 14 iconic ivory mahjong keys (A - N)
    const keys = 'ABCDEFGHIJKLMN';
    const keyW = 21;
    const gap = 3.5;
    const startX = (w - (keys.length * keyW + (keys.length - 1) * gap)) / 2;
    for (let i = 0; i < keys.length; i++) {
      const kx = startX + i * (keyW + gap);
      ctx.fillStyle = '#f2ecdc';
      ctx.fillRect(kx, 58, keyW, 48);
      ctx.strokeStyle = '#756b5d';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(kx, 58, keyW, 48);
      ctx.fillStyle = '#1f1d1a';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(keys[i], kx + keyW / 2, 87);
    }
    ctx.textAlign = 'left';
  } else {
    switch (style) {
      case 'SEGA': {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#123670');
        g.addColorStop(1, '#1c4d96');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#5cc8ff';
        ctx.fillRect(0, 10, w, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 17, w, 3);
        ctx.fillStyle = '#5cc8ff';
        ctx.fillRect(0, h - 14, w, 4);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'italic bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SEGA', w / 2, 36);
        break;
      }
      case 'TAITO': {
        ctx.fillStyle = '#222831';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#0096d6';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(74, 0);
        ctx.lineTo(36, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#d9262e';
        ctx.beginPath();
        ctx.moveTo(w - 58, 0);
        ctx.lineTo(w, 0);
        ctx.lineTo(w, h);
        ctx.lineTo(w - 94, h);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#d8dee9';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(5, 5, w - 10, h - 10);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TAITO', w / 2, 26);
        break;
      }
      case 'KONAMI': {
        ctx.fillStyle = '#181a1f';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#e62229';
        ctx.fillRect(0, 8, w, 8);
        ctx.fillStyle = '#ff7b00';
        ctx.fillRect(0, 18, w, 6);
        ctx.fillStyle = '#ffb703';
        ctx.fillRect(0, h - 12, w, 5);
        ctx.strokeStyle = '#c8cdd4';
        ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KONAMI', w / 2, 42);
        break;
      }
      case 'CAPCOM': {
        ctx.fillStyle = '#123e85';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#f7c600';
        ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#f7c600';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CAPCOM', w / 2, 28);
        break;
      }
      case 'TECHNOS': {
        ctx.fillStyle = '#202226';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#c81d25';
        ctx.fillRect(0, 0, w, 16);
        ctx.fillStyle = '#f48c06';
        ctx.fillRect(0, 16, w, 5);
        ctx.fillStyle = '#c81d25';
        ctx.fillRect(0, h - 10, w, 10);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'italic bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TECHNOS JAPAN', w / 2, 36);
        break;
      }
      case 'TECMO': {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#cfd4dc');
        g.addColorStop(0.5, '#b6bec9');
        g.addColorStop(1, '#d8dde4');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#124682';
        ctx.fillRect(0, 8, w, 10);
        ctx.fillStyle = '#d62828';
        ctx.fillRect(0, h - 14, w, 7);
        ctx.strokeStyle = '#263240';
        ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = '#124682';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TECMO', w / 2, 34);
        break;
      }
      case 'DECO': {
        ctx.fillStyle = '#282b30';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(0, 8, w, 7);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(0, 17, w, 4);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.strokeRect(5, 5, w - 10, h - 10);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DATA EAST', w / 2, 37);
        break;
      }
      case 'SNK': {
        ctx.fillStyle = '#1a3552';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#e0f2fe';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SNK', w / 2, 28);
        break;
      }
    }

    // Draw stick & button rings at the EXACT 3D hardware coordinates (u = (x + cpW/2) / cpW, vY = 0.50 for z = 0)
    const ringCol = style === 'TECMO' ? '#124682' : '#f8fafc';
    const isRotary = style === 'SNK';
    const midY = h * 0.5;
    for (let i = 0; i < stickXs.length; i++) {
      const u = (stickXs[i] + cpW / 2) / cpW;
      drawStickRing(w * u, midY, ringCol, isRotary);
      ctx.fillStyle = ringCol;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(stickXs.length > 1 ? `${i + 1}P` : '1P', w * u, h - 13);
    }
    // Crisp circular button collar rings aligned to every 3D button at z = 0
    for (const bx of btnXs) {
      const u = (bx + cpW / 2) / cpW;
      ctx.save();
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * u, midY, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.textAlign = 'left';
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cpTexCache.set(key, tex);
  return tex;
}

/**
 * Authentic 1986 Konami Salamander (#14) metallic-silver tabletop graphic under the clear glass:
 * - Brushed cool silver aluminum deck
 * - Rear edge twin red stripes (thick + thin) & front edge single red pinstripe
 * - Recessed dark smoked CRT window
 * - Lower-right red Konami logotype beneath CRT
 * - Upper-left tilted red/blue oval "STEREO SOUND" badge
 * - Lower-left blue inverted-triangle "1P" sticker & lower-right red inverted-triangle "2P" sticker
 */
export function createSalamanderTabletopTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 666;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // 1. Muted basement-calibrated matte light-grey base (#8E929A -> #82868E, never bright white!)
  const silverGrad = ctx.createLinearGradient(0, 0, 0, h);
  silverGrad.addColorStop(0, '#8e929a');
  silverGrad.addColorStop(0.5, '#848890');
  silverGrad.addColorStop(1, '#8c9098');
  ctx.fillStyle = silverGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle powder-coat / brushed grain lines
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.04)';
  for (let y = 1; y < h; y += 5) {
    ctx.fillRect(0, y, w, 1);
  }

  // 2. Rear edge (top of canvas): twin vintage muted-red horizontal stripes (#B82E26)
  ctx.fillStyle = '#b82e26';
  ctx.fillRect(22, 16, w - 44, 15);
  ctx.fillRect(22, 36, w - 44, 5);

  // 3. Front edge (bottom of canvas): single vintage muted-red horizontal pinstripe (#B82E26)
  ctx.fillStyle = '#b82e26';
  ctx.fillRect(22, h - 26, w - 44, 8);

  // 4. Center matte-black CRT bezel window (46% width, 71% depth, slightly rear-shifted)
  const crtX = 276;
  const crtY = 62;
  const crtW = 472;
  const crtH = 472;
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(crtX, crtY, crtW, crtH);
  ctx.strokeStyle = '#2d313a';
  ctx.lineWidth = 3;
  ctx.strokeRect(crtX + 1.5, crtY + 1.5, crtW - 3, crtH - 3);

  // 5. Classic 1986 vintage-red "Konami" logo directly beneath the bottom-right of the CRT bezel
  ctx.save();
  ctx.fillStyle = '#b82e26';
  ctx.font = 'italic 900 26px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Konami', crtX + crtW - 2, crtY + crtH + 28);
  ctx.restore();

  // 6. Upper-left tilted oval "STEREO SOUND" decal (toned down off-white & vintage red/blue)
  ctx.save();
  ctx.translate(158, 92);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#ccc7ba';
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b82e26';
  ctx.beginPath();
  ctx.ellipse(0, 0, 50, 21, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#275ea3';
  ctx.beginPath();
  ctx.ellipse(0, 0, 50, 21, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#d8d4c8';
  ctx.font = 'italic 900 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STEREO', 0, -3);
  ctx.fillText('SOUND', 0, 13);
  ctx.restore();

  // 7. Lower-left BLUE PLAYER & lower-right RED PLAYER inverted-triangle stickers (aged off-white, no pure #FFFFFF!)
  const drawPlayerSticker = (cx: number, cy: number, color: string, labelTop: string, labelBot: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#ccc7ba';
    ctx.fillRect(-46, -40, 92, 80);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-46, -40, 92, 80);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-38, -30);
    ctx.lineTo(38, -30);
    ctx.lineTo(0, 32);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d8d4c8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-29, -24);
    ctx.lineTo(29, -24);
    ctx.lineTo(0, 22);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#d8d4c8';
    ctx.fillRect(-34, -10, 68, 16);
    ctx.fillStyle = color;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labelTop, 0, 2);
    ctx.fillStyle = '#d8d4c8';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(labelBot, 0, -13);
    ctx.restore();
  };
  drawPlayerSticker(128, 566, '#275ea3', 'BLUE PLAYER', '1P');
  drawPlayerSticker(w - 128, 566, '#b82e26', 'RED PLAYER', '2P');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Honeycomb 60-degree staggered circular perforated metal grille texture for Konami Salamander speakers.
 */
export function createPerforatedSpeakerTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#9296a0';
  ctx.fillRect(0, 0, size, size);

  // Staggered 60-deg honeycomb dark speaker holes
  const stepX = 12;
  const stepY = 10.4;
  ctx.fillStyle = '#121316';
  for (let row = 0; row * stepY < size + stepY; row++) {
    const offX = (row % 2) * (stepX / 2);
    for (let col = 0; col * stepX < size + stepX; col++) {
      ctx.beginPath();
      ctx.arc(col * stepX + offX, row * stepY, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Authentic 1986 Konami Salamander (GX587, #14) V-prow 2P Dragon Control Panel artwork (2048 x 820).
 * Coordinates map 1:1 to Blender KonamiDeckPlate local coords:
 *   x in [-0.208, +0.208] -> u = (x + 0.208) / 0.416
 *   y in [-0.190, +0.005] -> canvas_y = (0.005 - y) / 0.195 * H
 */
export function createSalamanderCPTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 410;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const toX = (bx: number) => ((bx + 0.208) / 0.416) * w;
  const toY = (by: number) => ((0.005 - by) / 0.195) * h;

  // 1. Vivid orange/red/yellow sunburst radiating from the bottom-center dragon nose
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h + 18;
  const rayColors = ['#ef4444', '#f97316', '#facc15', '#ea580c', '#fbbf24', '#dc2626'];
  for (let i = 0; i < 18; i++) {
    const a0 = Math.PI + (i / 18) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 18) * Math.PI;
    ctx.fillStyle = rayColors[i % rayColors.length];
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * 760, cy + Math.sin(a0) * 760);
    ctx.lineTo(cx + Math.cos(a1) * 760, cy + Math.sin(a1) * 760);
    ctx.closePath();
    ctx.fill();
  }

  // Soft cream inner burst highlight behind 1P & 2P controls
  const innerGlow = ctx.createRadialGradient(cx, h * 0.62, 40, cx, h * 0.55, 420);
  innerGlow.addColorStop(0, 'rgba(255,248,200,0.45)');
  innerGlow.addColorStop(0.6, 'rgba(255,220,120,0.18)');
  innerGlow.addColorStop(1, 'rgba(220,38,38,0.0)');
  ctx.fillStyle = innerGlow;
  ctx.fillRect(0, 0, w, h);

  // 2. Iconic yellow-to-green-to-yellow top horizontal header band
  const topGrad = ctx.createLinearGradient(0, 0, w, 0);
  topGrad.addColorStop(0, '#facc15');
  topGrad.addColorStop(0.18, '#eab308');
  topGrad.addColorStop(0.32, '#16a34a');
  topGrad.addColorStop(0.68, '#16a34a');
  topGrad.addColorStop(0.82, '#eab308');
  topGrad.addColorStop(1, '#facc15');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, 72);

  // 3. Center Salamander green dragon head artwork
  ctx.save();
  // Dark outer V-shield frame around dragon head
  ctx.fillStyle = '#3f3f46';
  ctx.beginPath();
  ctx.moveTo(cx - 105, 86);
  ctx.lineTo(cx + 105, 86);
  ctx.lineTo(cx + 62, 260);
  ctx.lineTo(cx, 344);
  ctx.lineTo(cx - 62, 260);
  ctx.closePath();
  ctx.fill();

  // Green scaly dragon snout & brow
  const dragonGrad = ctx.createLinearGradient(cx, 84, cx, 235);
  dragonGrad.addColorStop(0, '#4ade80');
  dragonGrad.addColorStop(0.55, '#15803d');
  dragonGrad.addColorStop(1, '#14532d');
  ctx.fillStyle = dragonGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 88, 98);
  ctx.quadraticCurveTo(cx, 72, cx + 88, 98);
  ctx.lineTo(cx + 68, 198);
  ctx.lineTo(cx, 224);
  ctx.lineTo(cx - 68, 198);
  ctx.closePath();
  ctx.fill();

  // Fierce glowing yellow dragon eyes
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(cx - 34, 146, 16, 8, 0.28, 0, Math.PI * 2);
  ctx.ellipse(cx + 34, 146, 16, 8, -0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.arc(cx - 32, 146, 4.5, 0, Math.PI * 2);
  ctx.arc(cx + 32, 146, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Open roaring red mouth & white fangs
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.moveTo(cx - 46, 206);
  ctx.lineTo(cx + 46, 206);
  ctx.lineTo(cx + 28, 304);
  ctx.lineTo(cx, 330);
  ctx.lineTo(cx - 28, 304);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  for (const fx of [-34, -18, 18, 34]) {
    ctx.beginPath();
    ctx.moveTo(cx + fx - 6, 208);
    ctx.lineTo(cx + fx + 6, 208);
    ctx.lineTo(cx + fx, 236);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 4. Top-center dark metallic start-button plate with 1P Blue & 2P Red ship ovals
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 170, 14, 340, 68);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - 170, 14, 340, 68);

  // Left 1P Blue Vic Viper oval
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(cx - 114, 48, 42, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.moveTo(cx - 140, 48);
  ctx.lineTo(cx - 94, 38);
  ctx.lineTo(cx - 104, 48);
  ctx.lineTo(cx - 94, 58);
  ctx.closePath();
  ctx.fill();

  // Right 2P Red Lord British oval
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(cx + 114, 48, 42, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(cx + 140, 48);
  ctx.lineTo(cx + 94, 38);
  ctx.lineTo(cx + 104, 48);
  ctx.lineTo(cx + 94, 58);
  ctx.closePath();
  ctx.fill();

  // 5. Crisp 1P (blue) & 2P (pink/red) SHOT / MISSILE labels aligned to 3D buttons
  const drawPill = (x: number, y: number, bg: string, text: string) => {
    ctx.fillStyle = bg;
    ctx.fillRect(x - 42, y - 12, 84, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 5);
  };
  // 1P buttons at (-0.078, -0.084) and (-0.044, -0.100)
  drawPill(toX(-0.078), toY(-0.084) - 44, '#0284c7', 'SHOOT');
  drawPill(toX(-0.044), toY(-0.100) + 48, '#0284c7', 'MISSILE');
  // 2P buttons at (+0.128, -0.074) and (+0.162, -0.060)
  drawPill(toX(0.162), toY(-0.060) - 44, '#e11d48', 'SHOOT');
  drawPill(toX(0.128), toY(-0.074) + 48, '#e11d48', 'MISSILE');

  // 6. Subtle circular joystick decals & perimeter trim
  for (const [jx, jy] of [
    [-0.148, -0.052],
    [0.055, -0.082]
  ]) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(toX(jx), toY(jy), 46, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dark metallic border outline
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Authentic 1980s GLORY ER-40 slim floor-standing coin changer full front faceplate
 * (exact match to real ER-40 photos: dark charcoal header with white-outlined red "両替",
 * mid control strip with 1000円/100円→50円2枚 instructions, brushed light-silver lower door
 * with full-height vertical bright-red + dark-grey stripe, 1000円/500円 bill diagram, & GLORY ER-40 badge).
 * Mapped onto 352 x 1390 mm front face (y = 0.075 .. 1.465 m).
 */
export function createGloryER40FrontTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // 1. Upper dark charcoal header (y = 0 .. 310)
  ctx.fillStyle = '#383c42';
  ctx.fillRect(0, 0, w, 310);

  // White rounded border frame around "両替"
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(46, 36, w - 92, 232, 24);
  ctx.stroke();

  // Iconic huge bold RED "両替" with crisp WHITE outline
  ctx.font = '900 156px "Hiragino Kaku Gothic ProN", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#ffffff';
  ctx.strokeText('両 替', w / 2, 156);
  ctx.fillStyle = '#c81e24';
  ctx.fillText('両 替', w / 2, 156);
  ctx.textBaseline = 'alphabetic';

  // Thin metallic silver divider bar
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 310, w, 12);

  // 2. Upper-mid dark charcoal control strip (y = 322 .. 555)
  ctx.fillStyle = '#3c4047';
  ctx.fillRect(0, 322, w, 233);

  // Left: 100円 coin slot label under chrome return knob
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('100円', 74, 524);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('硬貨返却', 74, 358);

  // Center-left: dark indicator window + red GLORY mini badge
  ctx.fillStyle = '#181a1e';
  ctx.fillRect(142, 348, 72, 184);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.strokeRect(142, 348, 72, 184);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(156, 378, 44, 28);
  ctx.fillStyle = '#c81e24';
  ctx.fillRect(150, 496, 56, 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic bold 13px sans-serif';
  ctx.fillText('GLORY', 178, 512);

  // Right: 2 white-bordered instruction boxes (1000円→100円10枚 / 100円→50円2枚)
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.strokeRect(248, 348, 236, 94);
  ctx.strokeRect(248, 452, 236, 78);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('1000円', 258, 386);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('100円 10枚に', 346, 382);
  ctx.fillText('両替します', 346, 408);

  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('100円', 262, 502);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('50円 2枚に両替', 338, 500);

  // Dark horizontal door seam
  ctx.fillStyle = '#181b20';
  ctx.fillRect(0, 555, w, 16);

  // 3. Lower brushed light-silver door (y = 571 .. 1920)
  const silverGrad = ctx.createLinearGradient(0, 571, w, 1920);
  silverGrad.addColorStop(0, '#c6cacf');
  silverGrad.addColorStop(0.5, '#b6bbc2');
  silverGrad.addColorStop(1, '#a7adb5');
  ctx.fillStyle = silverGrad;
  ctx.fillRect(0, 571, w, h - 571);

  // Subtle horizontal brushed-steel sheen
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let y = 576; y < h; y += 5) {
    ctx.fillRect(0, y, w, 1);
  }

  // ICONIC VERTICAL TWO-TONE STRIPE (Bright RED + wide DARK CHARCOAL-GREY) down right side!
  ctx.fillStyle = '#cf1e22';
  ctx.fillRect(306, 571, 56, h - 571);
  ctx.fillStyle = '#4c525a';
  ctx.fillRect(362, 571, 92, h - 571);

  // Yellow "札さし" sticker directly above the 3D bill slot (which sits at y ~ 910 in canvas!)
  ctx.fillStyle = '#facc15';
  ctx.fillRect(322, 804, 114, 52);
  ctx.fillStyle = '#b91c1c';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('札 さ し', 379, 838);

  // "1000円札 / 500円札" + red hand-inserting-bill diagram to the left of the bill slot
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText('1000円札', 242, 858);
  ctx.fillText('500円札', 242, 886);
  // Red outline bill + hand icon
  ctx.strokeStyle = '#c81e24';
  ctx.lineWidth = 4;
  ctx.strokeRect(216, 902, 52, 64);
  ctx.fillStyle = '#c81e24';
  ctx.fillRect(224, 912, 36, 10);

  // Bottom-right red GLORY + MODEL ER-40 badge across the vertical stripes
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(318, 1656, 124, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 900 26px sans-serif';
  ctx.fillText('GLORY', 380, 1686);
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(318, 1704, 124, 24);
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('MODEL ER-40', 380, 1721);

  // Crisp dark border around entire faceplate
  ctx.strokeStyle = '#1e2024';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Rich dark walnut/rosewood vertical woodgrain texture for #24 Taito Bubble Bobble cabinet skirt.
 */
export function createTaitoWoodgrainTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#472215';
  ctx.fillRect(0, 0, w, h);

  // Authentic vertical dark rosewood/walnut grain streaks
  for (let x = 0; x < w; x += 2) {
    const wave = Math.sin(x * 0.09) * 0.5 + Math.sin(x * 0.27) * 0.3 + Math.cos(x * 0.03) * 0.2;
    const lum = Math.round(wave * 18);
    ctx.fillStyle = `rgb(${Math.max(25, 74 + lum)}, ${Math.max(12, 34 + Math.round(lum * 0.55))}, ${Math.max(8, 21 + Math.round(lum * 0.35))})`;
    ctx.fillRect(x, 0, 2, h);
  }
  // Subtle dark pore streaks
  ctx.fillStyle = 'rgba(18, 6, 3, 0.32)';
  for (let i = 0; i < 140; i++) {
    const px = (i * 37) % w;
    const py = (i * 53) % h;
    ctx.fillRect(px, py, 1.5, 24 + (i % 40));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Authentic #24 Taito Bubble Bobble jet-black glass tabletop base:
 * - Deep glossy jet-black surround
 * - Crisp thin silver/white notched-corner inner CRT frame line (matching real Taito table glass!)
 * - Lower-right classic orange-and-black "1ゲーム ¥50" sticker!
 */
export function createBubbleBobbleTabletopTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 666;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090b0f';
  ctx.fillRect(0, 0, w, h);

  // Subtle outer silver pinstripe border around entire glass
  ctx.strokeStyle = 'rgba(215, 222, 232, 0.32)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Iconic Taito decorative notched-corner thin silver/white frame around central CRT bay
  const fx = 248;
  const fy = 26;
  const fw = 528;
  const fh = 614;
  const r = 16;
  ctx.strokeStyle = '#d4dbe4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(fx + r, fy);
  ctx.lineTo(fx + fw - r, fy);
  ctx.arc(fx + fw, fy, r, Math.PI, Math.PI / 2, true);
  ctx.lineTo(fx + fw, fy + fh - r);
  ctx.arc(fx + fw, fy + fh, r, -Math.PI / 2, Math.PI, true);
  ctx.lineTo(fx + r, fy + fh);
  ctx.arc(fx, fy + fh, r, 0, -Math.PI / 2, true);
  ctx.lineTo(fx, fy + r);
  ctx.arc(fx, fy, r, Math.PI / 2, 0, true);
  ctx.closePath();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Clean 1980s Taito 18-inch Woodgrain Cocktail Table dark-tinted glass tabletop:
 * - Deep charcoal-black surround
 * - Crisp thin white outer rectangular pinstripe border
 * - Crisp thin white rounded-corner central CRT window border + subtle side divider lines
 *   (matching the 3 real Taito woodgrain cocktail table reference photos — ZERO price stickers!)
 */
export function createTaitoWoodTabletopTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 666;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0b0d11';
  ctx.fillRect(0, 0, w, h);

  // Thin white outer perimeter pinstripe
  ctx.strokeStyle = 'rgba(232, 236, 242, 0.62)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  // Crisp vertical divider lines flanking the central CRT bay (matching real Taito glass!)
  ctx.strokeStyle = 'rgba(225, 230, 238, 0.48)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(246, 20);
  ctx.lineTo(246, h - 20);
  ctx.moveTo(w - 246, 20);
  ctx.lineTo(w - 246, h - 20);
  ctx.stroke();

  // Central rounded-corner white pinstripe CRT border
  ctx.strokeStyle = 'rgba(238, 242, 248, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(262, 42, w - 524, h - 84, 24);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Authentic #24 Taito 2P Bubble Bobble V-prow control panel artwork:
 * - Crisp white outer perimeter frame
 * - Royal blue horizontal pinstripes alternating with thin white lines
 * - Twin bold diagonal WHITE + BRIGHT ORANGE-RED racing stripes slashing top-right to bottom-left
 * - Small 1P & 2P square player badges flanking the top-center Start buttons
 * Mapped 1:1 to TaitoDeckPlate (flipY = false).
 */
export function createBubbleBobbleCPTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Crisp white outer border background
  ctx.fillStyle = '#f8f9fa';
  ctx.fillRect(0, 0, w, h);

  // Inner royal-blue horizontal pinstripe field
  const pad = 16;
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, w - pad * 2, h - pad * 2);
  ctx.clip();

  ctx.fillStyle = '#1642a0';
  ctx.fillRect(pad, pad, w - pad * 2, h - pad * 2);

  // Crisp thin white horizontal pinstripes
  ctx.fillStyle = '#e8eef8';
  for (let y = pad + 6; y < h - pad; y += 11) {
    ctx.fillRect(pad, y, w - pad * 2, 3);
  }

  // Twin iconic diagonal WHITE + BRIGHT ORANGE-RED racing stripes (top-right to bottom-left)
  const drawDiagStripe = (topX: number) => {
    const dx = -210;
    // Outer white band
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(topX - 54, 0);
    ctx.lineTo(topX + 54, 0);
    ctx.lineTo(topX + 54 + dx, h);
    ctx.lineTo(topX - 54 + dx, h);
    ctx.closePath();
    ctx.fill();
    // Inner orange-red twin stripes
    ctx.fillStyle = '#ea3815';
    ctx.beginPath();
    ctx.moveTo(topX - 32, 0);
    ctx.lineTo(topX - 4, 0);
    ctx.lineTo(topX - 4 + dx, h);
    ctx.lineTo(topX - 32 + dx, h);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(topX + 10, 0);
    ctx.lineTo(topX + 34, 0);
    ctx.lineTo(topX + 34 + dx, h);
    ctx.lineTo(topX + 10 + dx, h);
    ctx.closePath();
    ctx.fill();
  };
  drawDiagStripe(315);
  drawDiagStripe(765);
  ctx.restore();

  // Crisp dark inner outline & tiny 1P / 2P player badges next to Start buttons
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  const drawBadge = (cx: number, cy: number, txt: string) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - 24, cy - 18, 48, 36);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 24, cy - 18, 48, 36);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(txt, cx, cy + 7);
  };
  drawBadge(318, 66, '1P');
  drawBadge(566, 66, '2P');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}



/**
 * Authentic #26 SEGA T-13 Grey/Silver Cocktail Cabinet tabletop bezel under glass:
 * - Medium cool metallic grey surround (#83888d) with crisp black rounded border lines
 * - Left & right dark-charcoal ribbed instruction pockets with iconic blue-and-white "SEGA" logo at top!
 * - Center rounded-corner dark smoked CRT window
 * - Bottom-left "SEGA" & bottom-right "COIN" indicator marks (NO price labels!)
 */
export function createSegaT13TabletopTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 666;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // 1. SEGA T-13 cool metallic medium-grey tabletop surround
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#8b9095');
  bg.addColorStop(0.5, '#7e8489');
  bg.addColorStop(1, '#8a8f94');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Outer crisp black hairline border
  ctx.strokeStyle = '#15181c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(18, 18, w - 36, h - 36, 10);
  ctx.stroke();

  // 2. Left & Right dark-charcoal ribbed instruction card pockets with crisp blue-and-white SEGA logo!
  const drawPocket = (px: number) => {
    const py = 74;
    const pw = 186;
    const ph = 468;
    ctx.save();
    ctx.fillStyle = '#2b2f35';
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 14);
    ctx.fill();
    ctx.clip();
    // Subtle horizontal ribbed louver texture (matching media_1798561487889_b601cfde.jpg!)
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let y = py; y < py + ph; y += 8) {
      ctx.fillRect(px, y, pw, 3);
    }
    ctx.restore();

    // Crisp blue-and-white SEGA logo centered at top of pocket
    ctx.save();
    ctx.font = 'italic 900 26px "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText('SEGA', px + pw / 2, py + 42);
    ctx.fillStyle = '#1d5ec4';
    ctx.fillText('SEGA', px + pw / 2, py + 42);
    ctx.restore();
  };
  drawPocket(48);
  drawPocket(w - 48 - 186);

  // 3. Center rounded-rectangle dark smoked CRT window with double black outline
  ctx.strokeStyle = '#15181c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(262, 52, 500, 536, 22);
  ctx.stroke();

  ctx.fillStyle = '#14171c';
  ctx.beginPath();
  ctx.roundRect(274, 64, 476, 512, 16);
  ctx.fill();

  // 4. Bottom-left small SEGA & bottom-right COIN indicator marks (NO price sticker!)
  ctx.fillStyle = '#15181c';
  ctx.font = 'italic 900 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEGA', 34, h - 28);
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('COIN', w - 120, h - 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Authentic #26 SEGA T-13 Red & Black striped control panel artwork (flipY = false).
 */
export function createSegaT13CPTexture(): THREE.CanvasTexture {
  const w = 768;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Matte black center base
  ctx.fillStyle = '#14161a';
  ctx.fillRect(0, 0, w, h);

  // Bright SEGA red top & bottom horizontal bands
  ctx.fillStyle = '#c81c22';
  ctx.fillRect(0, 0, w, 46);
  ctx.fillRect(0, h - 34, w, 34);

  // Crisp white/silver horizontal pinstripes framing the center black band
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(0, 48, w, 4);
  ctx.fillRect(0, 80, w, 3);
  ctx.fillRect(0, 126, w, 3);
  ctx.fillRect(0, h - 38, w, 4);

  // Centered SEGA logo in top red band
  ctx.fillStyle = '#14161a';
  ctx.fillRect(w / 2 - 58, 8, 116, 30);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(w / 2 - 58, 8, 116, 30);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'italic 900 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEGA', w / 2, 31);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}



/**
 * Authentic #15 Nintendo VS. DualSystem white/silver 2P control deck artwork (flipY = false).
 */
export function createNintendoVSCPTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 220;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Clean off-white / light-silver Nintendo VS. panel base
  ctx.fillStyle = '#e5e6e8';
  ctx.fillRect(0, 0, w, h);

  // Subtle dark border & player dividers
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.fillStyle = '#475569';
  ctx.fillRect(365, 10, 4, h - 20);
  ctx.fillRect(725, 10, 4, h - 20);

  // 1P & 2P stick cross-arrows & B / A labels
  for (const [sx, label] of [
    [130, '1P'],
    [475, '2P']
  ] as const) {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sx, h / 2, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, sx, 34);
    ctx.fillText('B', sx + 96, h - 24);
    ctx.fillText('A', sx + 155, h - 24);
  }

  // Far-right dark Select/Start 4-button box
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(748, 22, 248, h - 44);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.strokeRect(748, 22, 248, h - 44);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}


/**
 * Authentic 1986 Sega OutRun Mini Upright dashboard (silver/light-grey molded plastic, flipY = false):
 * Matches real close-up photos:
 * - Silver-grey molded plastic base with crisp horizontal RED front pinstripe
 * - Left recessed START badge above green round START button
 * - Iconic central RED-bordered digital instrument cluster (two teal-green displays + yellow/red horizontal bars!)
 * - Right brushed-silver HI/LO shifter plate markings & corner screws
 */
export function createOutRunDashboardTexture(): THREE.CanvasTexture {
  const w = 768;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Silver / light-grey molded plastic base
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#c6cacf');
  bg.addColorStop(0.5, '#b6bac2');
  bg.addColorStop(1, '#a2a7b0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal contour lines of molded silver CP
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(0, 12, w, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(0, h - 42, w, 3);

  // Iconic crisp RED pinstripe running across front lower section (under wheel & left pocket)
  ctx.fillStyle = '#cf1e22';
  ctx.fillRect(14, h - 34, 578, 10);
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(14, h - 24, 578, 3);

  // Left recessed START pocket graphic
  ctx.fillStyle = '#d4d8de';
  ctx.fillRect(36, 98, 118, 152);
  ctx.strokeStyle = '#6b7280';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 98, 118, 152);
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(62, 114, 66, 22);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('START', 95, 130);

  // Iconic central RED-framed digital dashboard cluster (teal-green displays + yellow/red segmented bars!)
  const dx = 186;
  const dy = 72;
  const dw = 390;
  const dh = 188;
  ctx.fillStyle = '#c81c22';
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, dh, 10);
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner dark frame
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(dx + 10, dy + 10, dw - 20, dh - 20);

  // Left & Right upper teal-green digital display windows
  ctx.fillStyle = '#1b8a62';
  ctx.fillRect(dx + 18, dy + 18, 168, 72);
  ctx.fillRect(dx + 196, dy + 18, 168, 72);
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 2;
  ctx.strokeRect(dx + 22, dy + 22, 160, 64);
  ctx.strokeRect(dx + 200, dy + 22, 160, 64);

  // Bright yellow horizontal tachometer / speed bar segments below the green displays!
  const drawBars = (bx: number, by: number, bw: number) => {
    ctx.fillStyle = '#eab308';
    ctx.fillRect(bx, by, bw, 22);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx, by + 28, bw, 22);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(bx, by + 56, bw * 0.42, 14);
    ctx.fillRect(bx + bw * 0.50, by + 56, bw * 0.50, 14);
  };
  drawBars(dx + 18, dy + 100, 168);
  drawBars(dx + 196, dy + 100, 168);

  // Right recessed brushed-silver HI / LO shifter bezel plate + 4 corner screws
  ctx.fillStyle = '#c8ccd2';
  ctx.fillRect(606, 56, 126, 212);
  ctx.strokeStyle = '#4b5563';
  ctx.lineWidth = 3;
  ctx.strokeRect(606, 56, 126, 212);
  ctx.fillStyle = '#181a1f';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('HI', 669, 86);
  ctx.fillText('LO', 669, 250);
  for (const sx of [620, 718]) {
    for (const sy of [70, 254]) {
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle dark outer trim border
  ctx.strokeStyle = '#1e2024';
  ctx.lineWidth = 5;
  ctx.strokeRect(2.5, 2.5, w - 5, h - 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}


/**
 * Iconic 1986 Sega OutRun Mini Upright side art (separate LEFT & RIGHT sides so SEGA® reads left-to-right on BOTH!):
 * Matches genuine 1986 OutRun Mini photos:
 * - Matte jet-black perimeter & diagonal slash band
 * - Upper & lower solid vibrant RED vertical panels divided by 2 crisp thin black vertical pinstripes
 * - Thick black diagonal band sweeping from upper-REAR to lower-FRONT CP nose with bold inline-striped RED "SEGA®"
 * - Thin parallel RED diagonal accent stripe directly above the black SEGA® band
 * - 7 angled horizontal RED/BLACK slotted louver bars along the rear edge of the lower half!
 */
export function createOutRunMiniSideArtTexture(side: 'L' | 'R'): THREE.CanvasTexture {
  const w = 512;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Matte jet-black wooden cabinet base
  ctx.fillStyle = '#0e1014';
  ctx.fillRect(0, 0, w, h);

  // Coordinate helper: Left side has REAR at u=0 (x=0) and FRONT at u=1 (x=w).
  // Right side has FRONT at u=0 (x=0) and REAR at u=1 (x=w).
  const isL = side === 'L';
  const toX = (fromRearNorm: number) => (isL ? fromRearNorm * w : (1 - fromRearNorm) * w);

  // 1. Solid vibrant RED main body field (inset cleanly from rear & front edges)
  ctx.fillStyle = '#d41b20';
  const xRear = toX(0.055);
  const xFront = toX(0.765);
  const leftEdge = Math.min(xRear, xFront);
  const fieldW = Math.abs(xFront - xRear);
  ctx.fillRect(leftEdge, 22, fieldW, h - 54);

  // Two crisp thin black vertical pinstripe dividers splitting the red field into 3 vertical panels
  ctx.fillStyle = '#0e1014';
  for (const frac of [0.29, 0.53]) {
    const lx = toX(frac);
    ctx.fillRect(lx - 4, 20, 8, h - 50);
  }

  // Lower-front diagonal black wedge cutaway (so bottom red tapers sharply into front foot cheek, matching photos!)
  ctx.fillStyle = '#0e1014';
  ctx.beginPath();
  ctx.moveTo(toX(0.55), h);
  ctx.lineTo(toX(0.95), h * 0.72);
  ctx.lineTo(toX(1.0), h);
  ctx.closePath();
  ctx.fill();

  // Rear lower-half 7 angled horizontal black louver slots cutting into the rear-most red column!
  ctx.fillStyle = '#0e1014';
  const slotRearX = toX(0.04);
  const slotInnerX = toX(0.285);
  for (let i = 0; i < 7; i++) {
    const sy = 560 + i * 44;
    ctx.beginPath();
    ctx.moveTo(slotRearX, sy);
    ctx.lineTo(slotInnerX, sy + 20);
    ctx.lineTo(slotInnerX, sy + 36);
    ctx.lineTo(slotRearX, sy + 16);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Thick BLACK diagonal band sweeping from upper-REAR (y=315) down to lower-FRONT CP nose (y=565)!
  //    PLUS thin parallel black gap above it to carve out the signature thin RED diagonal accent bar!
  const drawDiagBand = (yAtRear: number, yAtFront: number, thickness: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(toX(-0.05), yAtRear - thickness / 2);
    ctx.lineTo(toX(1.05), yAtFront - thickness / 2);
    ctx.lineTo(toX(1.05), yAtFront + thickness / 2);
    ctx.lineTo(toX(-0.05), yAtRear + thickness / 2);
    ctx.closePath();
    ctx.fill();
  };
  // Upper thin black divider line (creates a crisp thin red diagonal stripe above the SEGA band!)
  drawDiagBand(276, 514, 18, '#0e1014');
  // Main thick black diagonal SEGA® band
  drawDiagBand(376, 614, 132, '#0e1014');

  // 3. Bold classic inline-striped RED "SEGA®" centered inside the black diagonal band — ALWAYS reads left-to-right!
  ctx.save();
  const cx = toX(0.45);
  const cy = (376 + 614) * 0.5 - 12;
  const slopeAng = Math.atan2(614 - 376, w * 1.1); // ~0.40 rad
  ctx.translate(cx, cy);
  ctx.rotate(isL ? slopeAng : -slopeAng);
  ctx.font = 'italic 900 108px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Outer red stroke + inner black inline slit to evoke authentic Sega striped logo!
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#d41b20';
  ctx.strokeText('SEGA', 0, 0);
  ctx.fillStyle = '#0e1014';
  ctx.fillText('SEGA', 0, 0);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#d41b20';
  ctx.strokeText('SEGA', 0, 0);
  // Small red ® mark
  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = '#d41b20';
  ctx.fillText('®', 152, -24);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Full-frame authentic 1986 Sega OutRun Mini CRT Bezel texture (transparent CRT window in center):
 * Matches real close-up photos:
 * - Matte black top bezel with small yellow caution sticker centered above screen
 * - Brushed metallic silver upper-mid left & right borders tapering into bright RED lower borders
 * - 4 crisp WHITE diagonal slashes on both left & right red lower borders
 * - Solid bright RED bottom bezel bar with classic blue-and-white "SEGA" logo centered below CRT!
 */
export function createOutRunMiniBezelTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Authentic 1986 Sega OutRun Mini CRT bezel matching media_1798692090127_511e2b9e.jpg:
  // Glossy dark charcoal upper surround, crisp metallic silver-white lower flank base,
  // bold crimson-red diagonal chevrons separated by sharp white stripes sloping DOWN-INWARD toward the CRT,
  // and a clean silver-white bottom bar with classic blue SEGA logo!
  ctx.fillStyle = '#111317';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical dark-to-silver gradient along left & right flanks (upper half fades into crisp white lower half)
  const flankGrad = ctx.createLinearGradient(0, 48, 0, 215);
  flankGrad.addColorStop(0, '#121418');
  flankGrad.addColorStop(0.55, '#5a606a');
  flankGrad.addColorStop(0.88, '#c8ced6');
  flankGrad.addColorStop(1, '#eef1f5');
  ctx.fillStyle = flankGrad;
  ctx.fillRect(4, 48, 56, 170);
  ctx.fillRect(w - 60, 48, 56, 170);

  // Lower flanks: crisp white base + bold crimson-red diagonal chevrons & lower red wedge (matching real photo!)
  ctx.fillStyle = '#eef1f5';
  ctx.fillRect(4, 212, 56, h - 216);
  ctx.fillRect(w - 60, 212, 56, h - 216);

  // Left & Right 3 bold red chevrons angling DOWN-INWARD toward CRT (\ on left, / on right) + solid lower red base!
  ctx.fillStyle = '#cf1a1e';
  const drawLeftChevron = (yOuterTop: number, bandH: number) => {
    ctx.beginPath();
    ctx.moveTo(6, yOuterTop);
    ctx.lineTo(58, yOuterTop + 26);
    ctx.lineTo(58, yOuterTop + 26 + bandH);
    ctx.lineTo(6, yOuterTop + bandH);
    ctx.closePath();
    ctx.fill();
  };
  const drawRightChevron = (yOuterTop: number, bandH: number) => {
    ctx.beginPath();
    ctx.moveTo(w - 6, yOuterTop);
    ctx.lineTo(w - 58, yOuterTop + 26);
    ctx.lineTo(w - 58, yOuterTop + 26 + bandH);
    ctx.lineTo(w - 6, yOuterTop + bandH);
    ctx.closePath();
    ctx.fill();
  };

  // Top two sharp red diagonal chevrons with crisp white gaps between them
  drawLeftChevron(186, 20);
  drawRightChevron(186, 20);
  drawLeftChevron(220, 22);
  drawRightChevron(220, 22);
  drawLeftChevron(256, 24);
  drawRightChevron(256, 24);

  // Lower solid red flank wedge tapering down to bottom white border
  ctx.beginPath();
  ctx.moveTo(6, 294);
  ctx.lineTo(58, 320);
  ctx.lineTo(58, h - 54);
  ctx.lineTo(6, h - 54);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w - 6, 294);
  ctx.lineTo(w - 58, 320);
  ctx.lineTo(w - 58, h - 54);
  ctx.lineTo(w - 6, h - 54);
  ctx.closePath();
  ctx.fill();

  // Clean silver-white bottom bezel bar beneath CRT (NOT solid red — matches real photo!)
  const botGrad = ctx.createLinearGradient(0, h - 56, 0, h);
  botGrad.addColorStop(0, '#eef1f5');
  botGrad.addColorStop(0.55, '#d5dbe3');
  botGrad.addColorStop(1, '#bcc4ce');
  ctx.fillStyle = botGrad;
  ctx.fillRect(4, h - 54, w - 8, 50);

  // Thin crisp dark hairline framing the outer bezel edge
  ctx.strokeStyle = '#181a1f';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  // Crisp blue-and-white classic "SEGA" logo centered directly beneath CRT!
  ctx.save();
  ctx.font = 'italic 900 30px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#f8fafc';
  ctx.strokeText('SEGA', w / 2, h - 29);
  ctx.fillStyle = '#1656c4';
  ctx.fillText('SEGA', w / 2, h - 29);
  ctx.restore();

  // Punch out transparent center CRT window (4:3 rounded opening!)
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.roundRect(60, 56, w - 120, h - 114, 16);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/**
 * Fine ribbed dark-grey rubber floor mat texture for OutRun Mini foot pedal base.
 */
export function createOutRunRibbedMatTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2c2f34';
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6) {
    ctx.fillStyle = '#3d4148';
    ctx.fillRect(0, y, w, 2);
    ctx.fillStyle = '#1a1c20';
    ctx.fillRect(0, y + 3, w, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}

/**
 * Plush vintage red moquette / velvet fabric texture for TC1-46M arcade stools:
 * Subtle brushed-nap tonal patches, fine micro-pile grain, and gentle edge shading
 * matching real Showa Japanese arcade moquette cushions (zero flat plastic red!).
 */
export function createMoquetteCushionTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Rich crimson moquette base
  ctx.fillStyle = '#a81d26';
  ctx.fillRect(0, 0, size, size);

  // Organic brushed-velvet nap / directional sheen patches (deterministic pseudo-random!)
  let seed = 198704;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < 42; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rx = 18 + rand() * 44;
    const ry = 14 + rand() * 34;
    const isDark = rand() > 0.45;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    g.addColorStop(0, isDark ? 'rgba(98, 12, 18, 0.24)' : 'rgba(205, 58, 66, 0.18)');
    g.addColorStop(1, 'rgba(168, 29, 38, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rand() * Math.PI);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Fine plush moquette pile micro-grain
  for (let i = 0; i < 4500; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,220,220,0.06)' : 'rgba(40,0,5,0.09)';
    ctx.fillRect(x, y, 2, 1);
  }

  // Subtle ambient occlusion vignette toward the rolled edges of the cushion
  const vig = ctx.createRadialGradient(size / 2, size / 2, size * 0.28, size / 2, size / 2, size * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(55,6,10,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * #12 Tehkan World Cup jet-black tabletop with crisp white hairline perimeter border
 * & rounded white/silver CRT frame border (matching the 5 reference views!).
 */
export function createTehkanWCTabletopTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 666;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0e1014';
  ctx.fillRect(0, 0, w, h);

  // Crisp thin white hairline perimeter border
  ctx.strokeStyle = '#d8dce2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(18, 18, w - 36, h - 36, 12);
  ctx.stroke();

  // Center rounded silver/white CRT window border
  ctx.strokeStyle = '#cfd4dc';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(236, 78, 552, 510, 18);
  ctx.stroke();

  ctx.fillStyle = '#14171c';
  ctx.beginPath();
  ctx.roundRect(246, 88, 532, 490, 14);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * #12 Tehkan World Cup vertical CP front lip graphic ("WORLD CUP" brown/gold badge, flipY = false).
 */
export function createTehkanWCFrontLipTexture(): THREE.CanvasTexture {
  const w = 384;
  const h = 96;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#14161a';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#9c6e46';
  ctx.fillRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = '#2b2016';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.font = 'italic 900 40px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#1f2937';
  ctx.strokeText('WORLD CUP', w / 2, h / 2 + 2);
  ctx.fillStyle = '#b45309';
  ctx.fillText('WORLD CUP', w / 2, h / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}

/**
 * Retro 1987 red 250ml Coca-Cola can wrap texture for #12 tabletop prop.
 */
export function createCokeCanTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, w, h);
  // Subtle metallic sheen gradient
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.22)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.12)');
  g.addColorStop(0.7, 'rgba(0,0,0,0.15)');
  g.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Classic dynamic white ribbon wave
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 175);
  ctx.bezierCurveTo(w * 0.3, 145, w * 0.7, 205, w, 175);
  ctx.stroke();

  // Vertical italic script "Coca-Cola"
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'italic bold 36px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Coca-Cola', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Classic red-and-white Marlboro cigarette pack top texture for #12 tabletop prop.
 */
export function createMarlboroPackTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f1f0ea';
  ctx.fillRect(0, 0, w, h);
  // Iconic red chevron top
  ctx.fillStyle = '#c81d22';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, 92);
  ctx.lineTo(w / 2, 52);
  ctx.lineTo(0, 92);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#181a1f';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Marlboro', w / 2, 128);
  ctx.fillStyle = '#c81d22';
  ctx.fillRect(28, 140, w - 56, 3);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * #18 SEGA T-13 White Aero Tabletop for Fantasy Zone (matching the 3 SEGA FZ reference views!):
 * - Pale light-grey / off-white matte deck with crisp thin black perimeter border
 * - Rounded double-outline dark charcoal recessed CRT bezel
 * - Left & right dark charcoal instruction card pockets + SEGA & COIN corner marks
 */
export function createSegaFZTabletopTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 666;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Pale cool off-white / light-grey matte SEGA T-13 deck
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#cfd4d9');
  bg.addColorStop(0.5, '#c5cbd1');
  bg.addColorStop(1, '#cfd4d9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Outer crisp black hairline border
  ctx.strokeStyle = '#181b20';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(18, 18, w - 36, h - 36, 12);
  ctx.stroke();

  // Left & Right dark charcoal instruction card pocket frames
  for (const px of [44, w - 44 - 186]) {
    ctx.fillStyle = '#252930';
    ctx.beginPath();
    ctx.roundRect(px, 84, 186, 462, 12);
    ctx.fill();
  }

  // Center rounded double-outline black CRT window
  ctx.strokeStyle = '#181b20';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(256, 56, 512, 530, 22);
  ctx.stroke();
  ctx.fillStyle = '#14171c';
  ctx.beginPath();
  ctx.roundRect(268, 68, 488, 506, 16);
  ctx.fill();

  // Bottom-left SEGA & bottom-right COIN marks (NO 50円 price sticker!)
  ctx.fillStyle = '#181b20';
  ctx.font = 'italic 900 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEGA', 34, h - 26);
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('COIN', w - 120, h - 26);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * #18 Fantasy Zone right-side Power-Up Parts Chart instruction card (matching media_1798627378663_11cb3a8b.jpg!).
 */
export function createFZPowerupCardTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e6e0c5';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Pink top header banner ("パワーアップ・パーツ")
  ctx.fillStyle = '#d9468f';
  ctx.fillRect(14, 16, w - 28, 38);
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('パワーアップ・パーツ', w / 2, 41);

  // Yellow & pink structured shop item table rows
  const rows = [
    ['BIG WING', '100', '#38bdf8'],
    ['JET ENGINE', '1000', '#60a5fa'],
    ['TURBO ENGINE', '5000', '#818cf8'],
    ['LASER BEAM', '1000', '#f472b6'],
    ['7-WAY SHOT', '2000', '#fb7185'],
    ['TWIN BOMB', '200', '#facc15'],
    ['HEAVY BOMB', '1000', '#fb923c'],
    ['1UP OPA-OPA', '5000', '#4ade80']
  ];
  rows.forEach(([name, price, col], idx) => {
    const ry = 68 + idx * 32;
    ctx.fillStyle = idx % 2 === 0 ? '#f3ecd0' : '#eadfa8';
    ctx.fillRect(16, ry, w - 32, 27);
    ctx.fillStyle = col;
    ctx.fillRect(22, ry + 5, 18, 17);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(name, 48, ry + 18);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#b91c1c';
    ctx.fillText(`$${price}`, w - 24, ry + 18);
  });

  // Footer SEGA mark
  ctx.fillStyle = '#1d4ed8';
  ctx.font = 'italic 900 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEGA', w / 2, h - 18);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
