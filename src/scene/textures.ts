import * as THREE from 'three';

const textureLoader = new THREE.TextureLoader();
const loadedCache = new Map<string, THREE.Texture>();

export function loadTextureCached(url: string, srgb = true): THREE.Texture {
  const key = `${url}|${srgb}`;
  const existing = loadedCache.get(key);
  if (existing) return existing;

  const tex = textureLoader.load(url);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  loadedCache.set(key, tex);
  return tex;
}

/**
 * 1987 parquet-style vinyl/wood tile floor matching 1987_photo.png and target_renders.
 */
export function createParquetFloorTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#8b6f4e';
  ctx.fillRect(0, 0, size, size);

  const half = size / 2;
  const planks = 4;
  const plankW = half / planks;
  const tones = ['#9a7c58', '#8c6e4b', '#7e6141', '#a38560', '#876a48'];

  const drawBlock = (ox: number, oy: number, horizontal: boolean) => {
    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = tones[(i + (horizontal ? 1 : 0)) % tones.length];
      if (horizontal) {
        ctx.fillRect(ox, oy + i * plankW, half, plankW - 1);
      } else {
        ctx.fillRect(ox + i * plankW, oy, plankW - 1, half);
      }
    }
    ctx.strokeStyle = 'rgba(42, 30, 18, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + 0.5, oy + 0.5, half - 1, half - 1);
  };

  drawBlock(0, 0, false);
  drawBlock(half, 0, true);
  drawBlock(0, half, true);
  drawBlock(half, half, false);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 11);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Slightly aged off-white acoustic ceiling texture.
 */
export function createCeilingTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d8d2c3';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(120, 112, 98, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, size, size);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  // Subtle acoustic speckles
  ctx.fillStyle = 'rgba(90, 82, 70, 0.12)';
  for (let i = 0; i < 180; i++) {
    const x = (i * 53) % size;
    const y = (i * 97) % size;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 8);
  return tex;
}

/**
 * 1984-1987 historical bunting flags (STRICTLY excludes post-1991 Russian tricolor).
 * Includes: Japan, USA, UK, France, West Germany, Italy, Canada, USSR, Yugoslavia, Brazil, Sweden, Switzerland.
 */
export function createBuntingFlagTexture(): THREE.CanvasTexture {
  const flagW = 50;
  const flagH = 44;
  const gap = 38; // Generous authentic 1987 spacing between flags (matching 1987_photo.png!)
  const count = 12;
  const w = count * (flagW + gap);
  const h = 64;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Thin white cord with gentle sag between flags
  ctx.strokeStyle = 'rgba(235, 228, 214, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  for (let i = 0; i < count; i++) {
    const cx = i * (flagW + gap) + (flagW + gap) / 2;
    const nx = (i + 1) * (flagW + gap);
    ctx.quadraticCurveTo(cx, 11, nx, 6);
  }
  ctx.stroke();

  const drawFlag = (idx: number, x: number, y: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, flagW, flagH);

    switch (idx) {
      case 0: // Japan
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, flagW, flagH);
        ctx.fillStyle = '#bc002d';
        ctx.beginPath();
        ctx.arc(flagW / 2, flagH / 2, 12, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 1: // USA
        for (let s = 0; s < 13; s++) {
          ctx.fillStyle = s % 2 === 0 ? '#b22234' : '#ffffff';
          ctx.fillRect(0, (s * flagH) / 13, flagW, flagH / 13 + 0.5);
        }
        ctx.fillStyle = '#3c3b6e';
        ctx.fillRect(0, 0, flagW * 0.45, flagH * 0.54);
        break;
      case 2: // UK
        ctx.fillStyle = '#012169';
        ctx.fillRect(0, 0, flagW, flagH);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(flagW, flagH);
        ctx.moveTo(flagW, 0);
        ctx.lineTo(0, flagH);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(flagW / 2 - 6, 0, 12, flagH);
        ctx.fillRect(0, flagH / 2 - 6, flagW, 12);
        ctx.fillStyle = '#c8102e';
        ctx.fillRect(flagW / 2 - 3.5, 0, 7, flagH);
        ctx.fillRect(0, flagH / 2 - 3.5, flagW, 7);
        break;
      case 3: // France
        ctx.fillStyle = '#002395';
        ctx.fillRect(0, 0, flagW / 3, flagH);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(flagW / 3, 0, flagW / 3, flagH);
        ctx.fillStyle = '#ed2939';
        ctx.fillRect((flagW * 2) / 3, 0, flagW / 3, flagH);
        break;
      case 4: // West Germany
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, flagW, flagH / 3);
        ctx.fillStyle = '#dd0000';
        ctx.fillRect(0, flagH / 3, flagW, flagH / 3);
        ctx.fillStyle = '#ffce00';
        ctx.fillRect(0, (flagH * 2) / 3, flagW, flagH / 3);
        break;
      case 5: // Italy
        ctx.fillStyle = '#009246';
        ctx.fillRect(0, 0, flagW / 3, flagH);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(flagW / 3, 0, flagW / 3, flagH);
        ctx.fillStyle = '#ce2b37';
        ctx.fillRect((flagW * 2) / 3, 0, flagW / 3, flagH);
        break;
      case 6: // Canada
        ctx.fillStyle = '#d80621';
        ctx.fillRect(0, 0, flagW * 0.25, flagH);
        ctx.fillRect(flagW * 0.75, 0, flagW * 0.25, flagH);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(flagW * 0.25, 0, flagW * 0.5, flagH);
        ctx.fillStyle = '#d80621';
        ctx.fillRect(flagW * 0.42, flagH * 0.25, flagW * 0.16, flagH * 0.45);
        break;
      case 7: // USSR (1984-1987 historical!)
        ctx.fillStyle = '#cc0000';
        ctx.fillRect(0, 0, flagW, flagH);
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(14, 14, 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 8: // Yugoslavia (1984-1987 historical!)
        ctx.fillStyle = '#003893';
        ctx.fillRect(0, 0, flagW, flagH / 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, flagH / 3, flagW, flagH / 3);
        ctx.fillStyle = '#dd0000';
        ctx.fillRect(0, (flagH * 2) / 3, flagW, flagH / 3);
        ctx.fillStyle = '#de0000';
        ctx.beginPath();
        ctx.arc(flagW / 2, flagH / 2, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        break;
      case 9: // Brazil
        ctx.fillStyle = '#009c3b';
        ctx.fillRect(0, 0, flagW, flagH);
        ctx.fillStyle = '#ffdf00';
        ctx.beginPath();
        ctx.moveTo(flagW / 2, 5);
        ctx.lineTo(flagW - 6, flagH / 2);
        ctx.lineTo(flagW / 2, flagH - 5);
        ctx.lineTo(6, flagH / 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#002776';
        ctx.beginPath();
        ctx.arc(flagW / 2, flagH / 2, 8, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 10: // Sweden
        ctx.fillStyle = '#006aa7';
        ctx.fillRect(0, 0, flagW, flagH);
        ctx.fillStyle = '#fecc00';
        ctx.fillRect(flagW * 0.3, 0, 8, flagH);
        ctx.fillRect(0, flagH / 2 - 4, flagW, 8);
        break;
      default: // Switzerland
        ctx.fillStyle = '#d52b1e';
        ctx.fillRect(0, 0, flagW, flagH);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(flagW / 2 - 4, 9, 8, flagH - 18);
        ctx.fillRect(flagW / 2 - 13, flagH / 2 - 4, 26, 8);
        break;
    }

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, flagW, flagH);
    ctx.restore();
  };

  for (let i = 0; i < count; i++) {
    drawFlag(i, i * (flagW + gap) + gap / 2, 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Back-wall black-framed vertical portrait poster (white background, dark-haired silhouette/portrait).
 */
export function createBackWallPortraitTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;

  // White matte background
  ctx.fillStyle = '#f2eee4';
  ctx.fillRect(0, 0, 256, 360);

  // Stylized monochrome portrait matching 1987_photo.png back wall
  ctx.fillStyle = '#1e1c1a';
  // Hair & head silhouette
  ctx.beginPath();
  ctx.ellipse(128, 130, 52, 62, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Face profile highlight
  ctx.fillStyle = '#e7dfd1';
  ctx.beginPath();
  ctx.ellipse(115, 136, 30, 38, -0.12, 0, Math.PI * 2);
  ctx.fill();
  // Hair bangs & shoulders
  ctx.fillStyle = '#1c1a18';
  ctx.beginPath();
  ctx.arc(138, 125, 36, -Math.PI * 0.4, Math.PI * 0.75);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(128, 280, 74, 85, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Inner black border
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 346);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * UCC 4-drink slim vending machine front panel (1984-87 UCC Coffee, Orange, Ramune, Milkshake).
 */
export function createUCCFrontTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Top red header
  ctx.fillStyle = '#c82020';
  ctx.fillRect(0, 0, 256, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UCC', 128, 72);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('コーヒー', 128, 122);

  // Blue "つめた〜い" bar
  ctx.fillStyle = '#1b63b8';
  ctx.fillRect(16, 150, 224, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('つめた〜い', 128, 173);

  // 4-can display window
  ctx.fillStyle = '#e8e5dc';
  ctx.fillRect(16, 184, 224, 140);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 184, 224, 140);

  const cans = [
    { top: '#7a4520', mid: '#f3ebd8', bot: '#a66028', label: 'UCC' },
    { top: '#f08c18', mid: '#ffaa22', bot: '#d96b00', label: 'オレンジ' },
    { top: '#42a5f5', mid: '#80d8ff', bot: '#1565c0', label: 'ラムネ' },
    { top: '#f8eed4', mid: '#fff9e6', bot: '#e2c98d', label: 'ミルクS' }
  ];

  cans.forEach((c, i) => {
    const cx = 32 + i * 52;
    ctx.fillStyle = c.top;
    ctx.fillRect(cx, 206, 36, 26);
    ctx.fillStyle = c.mid;
    ctx.fillRect(cx, 232, 36, 34);
    ctx.fillStyle = c.bot;
    ctx.fillRect(cx, 266, 36, 24);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx, 206, 36, 84);
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText(c.label, cx + 18, 308);
  });

  // Selection buttons bar
  ctx.fillStyle = '#2d2d2d';
  ctx.fillRect(16, 328, 224, 54);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#f2ede2';
    ctx.fillRect(30 + i * 52, 340, 38, 28);
  }

  // Middle white UCC body panel
  ctx.fillStyle = '#f4f0e6';
  ctx.fillRect(0, 392, 256, 210);
  ctx.fillStyle = '#c82020';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText('UCC', 128, 492);
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('コーヒー', 128, 536);

  // Lower red section + pickup chute
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 602, 256, 166);
  ctx.fillStyle = '#181818';
  ctx.fillRect(58, 634, 140, 74);
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 634, 140, 74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Coin changer front panel ("両替 EXCHANGER").
 */
export function createCoinChangerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Ivory metal body
  ctx.fillStyle = '#d9d3c3';
  ctx.fillRect(0, 0, 256, 640);

  // Dark gray upper faceplate
  ctx.fillStyle = '#3b3d40';
  ctx.fillRect(18, 20, 220, 320);

  // Reddish-brown header box
  ctx.fillStyle = '#554d48';
  ctx.fillRect(34, 34, 188, 76);
  ctx.fillStyle = '#d86655';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('両 替', 128, 88);

  ctx.fillStyle = '#e5e0d4';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('EXCHANGER', 128, 134);

  // Silver middle plate
  ctx.fillStyle = '#a4a8ab';
  ctx.fillRect(28, 152, 200, 174);
  ctx.fillStyle = '#222';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('1,000円・500円 → 100円', 128, 188);
  ctx.fillText('100円 → 50円', 128, 214);

  // Bill slot & coin cup
  ctx.fillStyle = '#202225';
  ctx.fillRect(46, 240, 56, 48);
  ctx.fillStyle = '#c9bfa6';
  ctx.fillRect(102, 294, 54, 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * CRT attract screen texture with scanlines, unit number, and title for Phase 1 readability.
 */
export function createCRTScreenTexture(
  num: number | string,
  title: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  // Deep CRT dark blue/black gradient
  const grad = ctx.createRadialGradient(128, 96, 16, 128, 96, 145);
  grad.addColorStop(0, '#182438');
  grad.addColorStop(1, '#070a10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 192);

  // Decorative retro grid/starfield
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let x = 16; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 192);
    ctx.stroke();
  }

  // Top arcade bar
  ctx.fillStyle = accentHex;
  ctx.fillRect(16, 16, 224, 24);
  ctx.fillStyle = '#0a0c10';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  const numLabel = typeof num === 'number' ? `#${String(num).padStart(2, '0')}` : `#${num}`;
  ctx.fillText(`UNIT ${numLabel}  •  INSERT COIN`, 128, 33);

  // Title text (wrapped if long)
  ctx.fillStyle = '#f8f5ea';
  ctx.font = 'bold 20px sans-serif';
  const shortTitle = title.length > 13 ? title.slice(0, 12) + '…' : title;
  ctx.fillText(shortTitle, 128, 98);

  // Blink-style insert coin caption
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('INSERT COIN', 128, 148);

  // Scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  for (let y = 0; y < 192; y += 3) {
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Showa green-round mosaic tile texture for the under-stairs squat toilet floor.
 */
export function createToiletMosaicTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#cfcac0';
  ctx.fillRect(0, 0, size, size);

  const step = 16;
  const greens = ['#4e7b63', '#5c8c72', '#426b55', '#68997e'];
  for (let y = step / 2; y < size; y += step) {
    for (let x = step / 2; x < size; x += step) {
      ctx.fillStyle = greens[((x + y) / step) % greens.length];
      ctx.beginPath();
      ctx.arc(x, y, 6.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

/**
 * Ivory square tile texture for the under-stairs toilet walls.
 */
export function createToiletWallTileTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#eae3cf';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(130, 120, 102, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

