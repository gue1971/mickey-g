import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Generates high-resolution 1987 Japanese varnished wood-parquet floor PBR textures
 * (albedo + normal + roughness) matching reference/target_renders/render_01.jpg.
 */
export function createParquetPBR(): PBRTextureSet {
  const size = 512;
  const albCanvas = document.createElement('canvas');
  const rghCanvas = document.createElement('canvas');
  const nrmCanvas = document.createElement('canvas');
  albCanvas.width = rghCanvas.width = nrmCanvas.width = size;
  albCanvas.height = rghCanvas.height = nrmCanvas.height = size;

  const alb = albCanvas.getContext('2d')!;
  const rgh = rghCanvas.getContext('2d')!;
  const nrm = nrmCanvas.getContext('2d')!;

  // Neutral normal base (#8080ff)
  nrm.fillStyle = '#8080ff';
  nrm.fillRect(0, 0, size, size);

  // Dark grout/seam base
  alb.fillStyle = '#3d2a18';
  alb.fillRect(0, 0, size, size);
  rgh.fillStyle = '#d8d8d8'; // matte seams
  rgh.fillRect(0, 0, size, size);

  const cells = 4; // 4x4 basketweave parquet tiles per 512px
  const cell = size / cells;
  const strips = 5;
  const stripW = cell / strips;

  const woodTones = [
    [152, 114, 74],
    [138, 100, 62],
    [122, 86, 52],
    [164, 125, 82],
    [130, 94, 58],
    [146, 108, 68]
  ];

  // Deterministic pseudo-random helper
  let seed = 1987;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let cy = 0; cy < cells; cy++) {
    for (let cx = 0; cx < cells; cx++) {
      const horiz = (cx + cy) % 2 === 1;
      const ox = cx * cell;
      const oy = cy * cell;

      for (let s = 0; s < strips; s++) {
        const base = woodTones[Math.floor(rand() * woodTones.length)];
        const jitter = (rand() - 0.5) * 18;
        const r = Math.min(255, Math.max(0, base[0] + jitter));
        const g = Math.min(255, Math.max(0, base[1] + jitter * 0.85));
        const b = Math.min(255, Math.max(0, base[2] + jitter * 0.7));

        const x = horiz ? ox + 1 : ox + s * stripW + 1;
        const y = horiz ? oy + s * stripW + 1 : oy + 1;
        const w = horiz ? cell - 2 : stripW - 1.5;
        const h = horiz ? stripW - 1.5 : cell - 2;

        alb.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
        alb.fillRect(x, y, w, h);

        // Subtle wood-grain streaks inside each parquet plank
        for (let k = 0; k < 5; k++) {
          alb.fillStyle = k % 2 === 0 ? 'rgba(48, 28, 12, 0.14)' : 'rgba(220, 185, 130, 0.08)';
          if (horiz) {
            alb.fillRect(x, y + (k / 5) * h, w, 1.4);
          } else {
            alb.fillRect(x + (k / 5) * w, y, 1.4, h);
          }
        }

        // Varnished glossy roughness per plank (low roughness = soft fluorescent reflection!)
        const roughVal = Math.floor(62 + rand() * 44);
        rgh.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
        rgh.fillRect(x, y, w, h);

        // Beveled seam normal cues
        nrm.fillStyle = horiz ? '#8068ff' : '#6880ff';
        nrm.fillRect(x, y, horiz ? w : 1.5, horiz ? 1.5 : h);
        nrm.fillStyle = horiz ? '#8098ff' : '#9880ff';
        nrm.fillRect(
          horiz ? x : x + w - 1.5,
          horiz ? y + h - 1.5 : y,
          horiz ? w : 1.5,
          horiz ? 1.5 : h
        );
      }
    }
  }

  const wrap = (c: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 7.5);
    tex.anisotropy = 8;
    return tex;
  };

  return {
    map: wrap(albCanvas, true),
    normalMap: wrap(nrmCanvas, false),
    roughnessMap: wrap(rghCanvas, false)
  };
}

/**
 * Aged Showa cream plaster wall texture with subtle vertical ambient occlusion
 * (warmer near ceiling fluorescent wash, slightly darker near baseboard/corners).
 */
export function createAgedWallPBR(): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 512;
  const albCanvas = document.createElement('canvas');
  const rghCanvas = document.createElement('canvas');
  albCanvas.width = rghCanvas.width = size;
  albCanvas.height = rghCanvas.height = size;

  const alb = albCanvas.getContext('2d')!;
  const rgh = rghCanvas.getContext('2d')!;

  // Subtle vertical light/age gradient (top = slightly shadowed cove, mid = warm lit plaster, bottom = subtle floor grime)
  const grad = alb.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, '#c8beaa');
  grad.addColorStop(0.14, '#dcd3c0');
  grad.addColorStop(0.65, '#d7ceb9');
  grad.addColorStop(0.92, '#c5bba5');
  grad.addColorStop(1.0, '#a99e8a');
  alb.fillStyle = grad;
  alb.fillRect(0, 0, size, size);

  rgh.fillStyle = '#dadada';
  rgh.fillRect(0, 0, size, size);

  // Subtle plaster micro-grain
  let seed = 4096;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = rand() > 0.5 ? 'rgba(255,250,238,0.06)' : 'rgba(90,78,60,0.06)';
    alb.fillStyle = v;
    alb.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 3);
    const rv = 195 + Math.floor(rand() * 45);
    rgh.fillStyle = `rgb(${rv},${rv},${rv})`;
    rgh.fillRect(x, y, 3, 3);
  }

  const map = new THREE.CanvasTexture(albCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.repeat.set(3, 1);

  const roughnessMap = new THREE.CanvasTexture(rghCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.repeat.set(3, 1);

  return { map, roughnessMap };
}

/**
 * Soft contact-shadow / ambient occlusion decal texture placed on floor under cabinets & stools.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.12, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0.0, 'rgba(10, 6, 3, 0.72)');
  grad.addColorStop(0.55, 'rgba(10, 6, 3, 0.42)');
  grad.addColorStop(0.85, 'rgba(10, 6, 3, 0.12)');
  grad.addColorStop(1.0, 'rgba(10, 6, 3, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft additive glow halo for 40W ceiling fluorescent tubes.
 */
export function createGlowHaloTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(255, 248, 224, 0.85)');
  grad.addColorStop(0.35, 'rgba(255, 238, 195, 0.35)');
  grad.addColorStop(1.0, 'rgba(255, 230, 170, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Vibrant, game-specific 1987 retro pixel-art CRT attract screen with phosphor glow & scanlines!
 */
export function createRichArcadeCRT(num: number | string, title: string, cp: string | null): THREE.CanvasTexture {
  const w = 256;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const n = typeof num === 'number' ? num : 0;

  if (cp === 'MAHJONG') {
    // Classic 1987 green-felt arcade mahjong table with crisp ivory/red/green tiles
    ctx.fillStyle = '#0c4f28';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1b7a42';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    // Player hand tiles at bottom
    for (let i = 0; i < 13; i++) {
      const tx = 14 + i * 17.5;
      ctx.fillStyle = '#f8f4e6';
      ctx.fillRect(tx, 142, 15, 24);
      ctx.fillStyle = i % 3 === 0 ? '#d62828' : i % 3 === 1 ? '#1d6f42' : '#1d3557';
      ctx.fillRect(tx + 3, 148, 9, 12);
    }
    // Discarded river tiles in middle
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = '#eee8d5';
        ctx.fillRect(46 + i * 20, 68 + r * 24, 15, 19);
        ctx.fillStyle = (i + r) % 2 === 0 ? '#c1121f' : '#2a9d8f';
        ctx.fillRect(49 + i * 20, 72 + r * 24, 9, 10);
      }
    }
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('INSERT COIN  •  CREDIT 0', w / 2, 32);
  } else if (n === 12) {
    // #12 Tehkan World Cup: bright emerald top-down football pitch
    ctx.fillStyle = '#137a32';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.beginPath();
    ctx.moveTo(w / 2, 16);
    ctx.lineTo(w / 2, h - 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 26, 0, Math.PI * 2);
    ctx.stroke();
    // Players (red vs blue)
    const pts = [
      [70, 60, '#e63946'], [95, 120, '#e63946'], [118, 92, '#e63946'],
      [148, 86, '#4cc9f0'], [175, 130, '#4cc9f0'], [185, 58, '#4cc9f0']
    ] as const;
    for (const [px, py, col] of pts) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(130, 96, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (n === 27) {
    // #27 OutRun: bright sunny blue sky, palm trees, highway, red Testarossa
    ctx.fillStyle = '#29a8ff';
    ctx.fillRect(0, 0, w, 92);
    ctx.fillStyle = '#f4d35e';
    ctx.fillRect(0, 92, w, 100);
    // Perspective road
    ctx.fillStyle = '#555860';
    ctx.beginPath();
    ctx.moveTo(106, 92);
    ctx.lineTo(150, 92);
    ctx.lineTo(240, 192);
    ctx.lineTo(16, 192);
    ctx.closePath();
    ctx.fill();
    // Road stripes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(125, 104, 6, 18);
    ctx.fillRect(124, 132, 8, 22);
    // Red Ferrari silhouette
    ctx.fillStyle = '#e61c24';
    ctx.fillRect(92, 146, 72, 26);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(98, 152, 14, 7);
    ctx.fillRect(144, 152, 14, 7);
    ctx.fillStyle = '#ffe600';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OUTRUN', w / 2, 46);
  } else if (n === 28) {
    // #28 Pole Position II: Fuji sunset sky + F1 track + red F1 car
    const sky = ctx.createLinearGradient(0, 0, 0, 88);
    sky.addColorStop(0, '#1d3557');
    sky.addColorStop(1, '#ff7b00');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, 88);
    ctx.fillStyle = '#2b9348';
    ctx.fillRect(0, 88, w, 104);
    ctx.fillStyle = '#3a3d42';
    ctx.beginPath();
    ctx.moveTo(112, 88);
    ctx.lineTo(144, 88);
    ctx.lineTo(234, 192);
    ctx.lineTo(22, 192);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.fillRect(102, 148, 52, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('POLE POSITION II', w / 2, 34);
  } else if (n === 13 || n === 14 || n === 21 || n === 23 || n === 26) {
    // Shoot-'em-ups (Gradius II, Salamander, Darwin 4078, 1943, Gardia): deep space/ocean + bright lasers & explosions
    ctx.fillStyle = n === 23 ? '#0a3d7a' : '#060818';
    ctx.fillRect(0, 0, w, h);
    // Stars / clouds
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#4cc9f0' : '#ffffff';
      ctx.fillRect((i * 73 + n * 19) % w, (i * 41 + n * 11) % h, 2, 2);
    }
    // Bright player lasers & fiery boss glow
    ctx.fillStyle = '#00f5d4';
    ctx.fillRect(48, 92, 130, 5);
    ctx.fillRect(58, 104, 110, 4);
    ctx.fillStyle = '#ff5400';
    ctx.beginPath();
    ctx.arc(194, 96, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(194, 96, 10, 0, Math.PI * 2);
    ctx.fill();
    // Title banner
    ctx.fillStyle = '#ffbe0b';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.slice(0, 10), w / 2, 34);
  } else {
    // Colorful 1987 action/platformer attract screen (Bubble Bobble, Fantasy Zone, Wonder Boy, Kunio, Double Dragon, etc.)
    const palettes = [
      ['#1a1438', '#ff006e', '#3a86ff', '#ffbe0b'],
      ['#0b2545', '#00bbf9', '#00f5d4', '#fee440'],
      ['#240046', '#ff5400', '#ffbd00', '#9ef01a'],
      ['#1b263b', '#e63946', '#f1faee', '#a8dadc']
    ];
    const pal = palettes[n % palettes.length];
    ctx.fillStyle = pal[0];
    ctx.fillRect(0, 0, w, h);

    // Colorful pixel platforms & sprites
    ctx.fillStyle = pal[2];
    ctx.fillRect(18, 148, 220, 14);
    ctx.fillRect(36, 102, 76, 10);
    ctx.fillRect(146, 102, 76, 10);

    // Hero & enemy sprites
    ctx.fillStyle = pal[1];
    ctx.fillRect(62, 126, 20, 22);
    ctx.fillStyle = pal[3];
    ctx.fillRect(166, 78, 22, 24);
    ctx.beginPath();
    ctx.arc(118, 134, 9, 0, Math.PI * 2);
    ctx.fill();

    // Bright title & score header
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('1UP  028400', 14, 22);
    ctx.fillStyle = pal[3];
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.slice(0, 11), w / 2, 62);
  }

  // CRT phosphor scanlines + subtle curved vignette
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.62);
  vig.addColorStop(0, 'rgba(255,255,255,0.06)');
  vig.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
