import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { AABB2D, LayoutData, UnitSpec } from '../types/layout';
import { ROUND_STOOL_MM, STOOLS_MM, angleDegToRotY, mmToM } from '../types/layout';
import { loadTextureCached } from './textures';
import { createContactShadowTexture } from './pbrTextures';
import {
  createBubbleBobbleCPTexture,
  createBubbleBobbleTabletopTexture,
  createFZPowerupCardTexture,
  createGloryER40FrontTexture,
  createManufacturerCPTexture,
  createMoquetteCushionTexture,
  createNintendoVSCPTexture,
  createOutRunDashboardTexture,
  createOutRunMiniBezelTexture,
  createOutRunRibbedMatTexture,
  createPerforatedSpeakerTexture,
  createSalamanderTabletopTexture,
  createSegaFZTabletopTexture,
  createSegaT13CPTexture,
  createSegaT13TabletopTexture,
  createTaitoWoodgrainTexture,
  createTaitoWoodTabletopTexture,
  createTehkanWCTabletopTexture,
  getMakerCPTheme,
  type MakerCPStyle
} from './cabinetArt';

export interface InteractiveUnit {
  spec: UnitSpec;
  group: THREE.Group;
  approachPos: THREE.Vector3;
  lookTarget: THREE.Vector3;
}

export interface CabinetsResult {
  group: THREE.Group;
  interactiveUnits: InteractiveUnit[];
  pickables: THREE.Object3D[];
  colliders: AABB2D[];
}

function tagPickable(obj: THREE.Object3D, unitId: string) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.unitId = unitId;
    }
  });
}

function addControlPanel(
  parent: THREE.Group,
  unitNum: number | string,
  cp: UnitSpec['cp'],
  d: number,
  h: number,
  sideSign: 1 | -1,
  cpMaterials: Map<string, { boxMats: THREE.Material[]; secondaryBtnMat: THREE.Material }>,
  matRed: THREE.Material,
  matWhite: THREE.Material,
  matSilver: THREE.Material,
  compact2P = false
) {
  const isWide =
    cp === '2P_1BTN' ||
    cp === '2P_2BTN' ||
    cp === '2P_3BTN' ||
    cp === 'LOOP_2P_2BTN';
  const isTrackballSpecial = cp === 'DUAL_TRACKBALL_1BTN' || cp === 'SDI_LEVER_TRACKBALL';
  const isDogosoken = cp === 'LOOP_2P_2BTN';

  const cpW =
    cp === 'SDI_LEVER_TRACKBALL' || cp === 'LOOP_2P_2BTN'
      ? 0.42
      : cp === 'DUAL_TRACKBALL_1BTN'
        ? 0.295
        : unitNum === 2 || unitNum === 22
          ? compact2P && isWide
            ? 0.465
            : 0.405
          : isWide
            ? compact2P
              ? 0.465
              : 0.64
            : 0.42;
  const cpD =
    cp === 'DUAL_TRACKBALL_1BTN'
      ? 0.182
      : isDogosoken
        ? 0.145
        : cp === 'SDI_LEVER_TRACKBALL'
          ? 0.138
          : isWide
            ? 0.13
            : 0.11;
  const cpH =
    cp === 'DUAL_TRACKBALL_1BTN'
      ? 0.092
      : isTrackballSpecial || isDogosoken
        ? 0.072
        : 0.065;
  const y = h - (isTrackballSpecial ? 0.09 : isDogosoken ? 0.085 : 0.08);
  const z = sideSign * (d / 2 + cpD / 2);

  // Single source of truth for stick & button X positions on generic panels so 2D rings & 3D parts align 100%!
  const layoutCoords: Record<string, { sticks: number[]; btns: number[] }> = {
    '1P_2BTN': { sticks: [-0.08], btns: [0.04, 0.085] },
    DUAL_1P_2BTN: { sticks: [-0.08], btns: [0.04, 0.085] },
    '1P_3BTN': { sticks: [-0.09], btns: [0.02, 0.065, 0.11] },
    DUAL_1P_3BTN: { sticks: [-0.09], btns: [0.02, 0.065, 0.11] },
    '2P_1BTN': { sticks: [-0.2, 0.08], btns: [-0.1, 0.18] },
    '2P_2BTN': compact2P
      ? { sticks: [-0.168, 0.052], btns: [-0.1, -0.058, 0.12, 0.162] }
      : { sticks: [-0.22, 0.06], btns: [-0.13, -0.085, 0.15, 0.195] },
    '2P_3BTN': compact2P
      ? { sticks: [-0.178, 0.044], btns: [-0.116, -0.08, -0.044, 0.106, 0.142, 0.178] }
      : { sticks: [-0.24, 0.05], btns: [-0.16, -0.12, -0.08, 0.13, 0.17, 0.21] }
  };
  const coords = cp ? layoutCoords[cp] : undefined;

  const theme = getMakerCPTheme(unitNum, cp);
  const cpKey = cp ?? 'NONE';
  const matKey = `${theme.style as MakerCPStyle}_${cpKey}_${compact2P ? 'c' : 'w'}`;
  let cached = cpMaterials.get(matKey);
  if (!cached) {
    const housingMat = new THREE.MeshStandardMaterial({
      color: theme.housingColor,
      roughness: theme.housingRoughness,
      metalness: theme.housingMetalness
    });
    const topDeckTex = isDogosoken
      ? loadTextureCached('./textures/cabinets/cp_ikari_deck.jpg')
      : createManufacturerCPTexture(
          theme.style,
          cpKey,
          cpW,
          cpD,
          coords?.sticks ?? [],
          coords?.btns ?? []
        );
    const topDeckMat = new THREE.MeshStandardMaterial({
      map: topDeckTex,
      roughness: 0.32,
      metalness: 0.14
    });
    const secondaryBtnMat = new THREE.MeshStandardMaterial({
      color: theme.btnSecondaryColor,
      roughness: 0.35,
      metalness: 0.08
    });
    // BoxGeometry face order: +X, -X, +Y (top deck!), -Y, +Z, -Z
    cached = {
      boxMats: [housingMat, housingMat, topDeckMat, housingMat, housingMat, housingMat],
      secondaryBtnMat
    };
    cpMaterials.set(matKey, cached);
  }
  const matBtn2 = cached.secondaryBtnMat;

  const panelGroup = new THREE.Group();
  panelGroup.position.set(0, y, z);
  if (sideSign < 0) panelGroup.rotation.y = Math.PI;

  const box = new THREE.Mesh(new THREE.BoxGeometry(cpW, cpH, cpD), cached.boxMats);
  panelGroup.add(box);

  const addStick = (x: number, isLoop = false) => {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, isLoop ? 0.055 : 0.04, 8),
      matSilver
    );
    shaft.position.set(x, cpH / 2 + (isLoop ? 0.028 : 0.02), 0);
    panelGroup.add(shaft);

    const ball = new THREE.Mesh(
      isLoop
        ? new THREE.CylinderGeometry(0.015, 0.014, 0.022, 10)
        : new THREE.SphereGeometry(0.016, 10, 10),
      matRed
    );
    ball.position.set(x, cpH / 2 + (isLoop ? 0.055 : 0.042), 0);
    panelGroup.add(ball);
  };

  const addBtn = (x: number, zOff = 0, mat: THREE.Material = matBtn2) => {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.012, 10), mat);
    btn.position.set(x, cpH / 2 + 0.006, zOff);
    panelGroup.add(btn);
  };

  const addTrackball = (
    x: number,
    zOff = 0.01,
    radius = 0.036,
    ballColor = 0xf7f5ef,
    withBolts = false
  ) => {
    // Dedicated recessed black circular bezel housing (slim tight ring for SDI, wider bolted bezel for Tehkan WC!)
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: 0.38,
      metalness: 0.25
    });
    const collarExtra = withBolts ? 0.011 : 0.004;
    const outerCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(radius + collarExtra, radius + collarExtra + 0.0025, 0.006, 20),
      bezelMat
    );
    outerCollar.position.set(x, cpH / 2 + 0.003, zOff);
    panelGroup.add(outerCollar);

    const innerRim = new THREE.Mesh(
      new THREE.TorusGeometry(radius + 0.002, withBolts ? 0.0042 : 0.0022, 8, 20),
      bezelMat
    );
    innerRim.rotation.x = Math.PI / 2;
    innerRim.position.set(x, cpH / 2 + 0.006, zOff);
    panelGroup.add(innerRim);

    // 4 chrome carriage bolt heads around the Tehkan World Cup trackball bezel (matching real photo!)
    if (withBolts) {
      const boltR = radius + 0.022;
      for (const [bx, bz] of [
        [0, -boltR],
        [0, boltR],
        [-boltR, 0],
        [boltR, 0]
      ]) {
        const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), matSilver);
        bolt.scale.set(1, 0.55, 1);
        bolt.position.set(x + bx, cpH / 2 + 0.002, zOff + bz);
        panelGroup.add(bolt);
      }
    }

    // Glossy arcade trackball sphere seated deep (~45% exposed above bezel)
    const ballMat = new THREE.MeshStandardMaterial({
      color: ballColor,
      roughness: 0.14,
      metalness: 0.04
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 14), ballMat);
    ball.position.set(x, cpH / 2 - radius * 0.18 + 0.006, zOff);
    panelGroup.add(ball);
  };

  const addTopButtonLever = (x: number, zOff = 0.005, gripColor = 0x1a1d22, topBtnColor = 0x111316) => {
    // Authentic Sega SDI 8-way flight stick (green P2 / blue P1 contoured grip + black top shot button!)
    const gripMat = new THREE.MeshStandardMaterial({
      color: gripColor,
      roughness: 0.36,
      metalness: 0.12
    });
    const topBtnMat = new THREE.MeshStandardMaterial({
      color: topBtnColor,
      roughness: 0.32,
      metalness: 0.15
    });
    const dustWasher = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.004, 14), topBtnMat);
    dustWasher.position.set(x, cpH / 2 + 0.002, zOff);
    panelGroup.add(dustWasher);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.032, 10), matSilver);
    shaft.position.set(x, cpH / 2 + 0.016, zOff);
    panelGroup.add(shaft);

    // Tapered contoured flight-stick handle matching cp_sega_sdi_2p.jpg
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.048, 12), gripMat);
    grip.position.set(x, cpH / 2 + 0.052, zOff);
    panelGroup.add(grip);

    const topShotBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.009, 12), topBtnMat);
    topShotBtn.position.set(x, cpH / 2 + 0.079, zOff);
    panelGroup.add(topShotBtn);
  };

  switch (cp) {
    case 'MAHJONG':
      // Full 14-key (A-N) + カン/ポン/チー/リーチ/ロン layout is rendered crisply on the top deck plate
      break;
    case '1P_2BTN':
    case 'DUAL_1P_2BTN':
      addStick(-0.08);
      addBtn(0.04, 0, matRed);
      addBtn(0.085, 0, matBtn2);
      break;
    case '1P_3BTN':
    case 'DUAL_1P_3BTN':
      addStick(-0.09);
      addBtn(0.02, 0, matRed);
      addBtn(0.065, 0, matBtn2);
      addBtn(0.11, 0, matWhite);
      break;
    case '2P_1BTN':
      addStick(-0.2);
      addBtn(-0.1, 0, matRed);
      addStick(0.08);
      addBtn(0.18, 0, matRed);
      break;
    case '2P_2BTN':
      if (compact2P) {
        addStick(-0.168);
        addBtn(-0.1, 0, matRed);
        addBtn(-0.058, 0, matBtn2);
        addStick(0.052);
        addBtn(0.12, 0, matRed);
        addBtn(0.162, 0, matBtn2);
      } else {
        addStick(-0.22);
        addBtn(-0.13, 0, matRed);
        addBtn(-0.085, 0, matBtn2);
        addStick(0.06);
        addBtn(0.15, 0, matRed);
        addBtn(0.195, 0, matBtn2);
      }
      break;
    case 'LOOP_2P_2BTN': {
      // #25 怒号層圏 using authentic SNK「怒 (IKARI)」LS-30 rotary panel inside Sega T-13 Aero Table!
      const matYellowKnob = new THREE.MeshStandardMaterial({
        color: 0xf0d228,
        roughness: 0.28,
        metalness: 0.05
      });
      const matGreenKnob = new THREE.MeshStandardMaterial({
        color: 0x5be038,
        roughness: 0.28,
        metalness: 0.05
      });
      const matPinkBtn = new THREE.MeshStandardMaterial({
        color: 0xf27ea8,
        roughness: 0.30,
        metalness: 0.05
      });
      const matRim = new THREE.MeshStandardMaterial({
        color: 0x14161a,
        roughness: 0.45,
        metalness: 0.2
      });
      const addHexRotaryStick = (x: number, zOff: number, knobMat: THREE.Material) => {
        const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.004, 14), matRim);
        washer.position.set(x, cpH / 2 + 0.002, zOff);
        panelGroup.add(washer);
        const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.012, 12), matRim);
        boot.position.set(x, cpH / 2 + 0.010, zOff);
        panelGroup.add(boot);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.018, 10), matSilver);
        shaft.position.set(x, cpH / 2 + 0.023, zOff);
        panelGroup.add(shaft);
        const hexLower = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.0155, 0.022, 6), knobMat);
        hexLower.position.set(x, cpH / 2 + 0.041, zOff);
        hexLower.rotation.y = Math.PI / 6;
        panelGroup.add(hexLower);
        const hexBevel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.004, 6), knobMat);
        hexBevel.position.set(x, cpH / 2 + 0.054, zOff);
        hexBevel.rotation.y = Math.PI / 6;
        panelGroup.add(hexBevel);
      };
      const addBezelBtn = (x: number, zOff: number, mat: THREE.Material, r = 0.0125) => {
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.003, r + 0.004, 0.006, 14), matRim);
        collar.position.set(x, cpH / 2 + 0.003, zOff);
        panelGroup.add(collar);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.009, 14), mat);
        cap.position.set(x, cpH / 2 + 0.0055, zOff);
        panelGroup.add(cap);
      };
      // 1P left: YELLOW hex rotary stick + yellow & red action buttons
      addHexRotaryStick(-0.167, 0.009, matYellowKnob);
      addBezelBtn(-0.097, 0.035, matYellowKnob);
      addBezelBtn(-0.055, 0.025, matRed);
      // Top-center 1P (yellow) & 2P (pink) start buttons
      addBezelBtn(-0.015, -0.048, matYellowKnob, 0.0095);
      addBezelBtn(0.024, -0.048, matPinkBtn, 0.0095);
      // 2P right: LIME-GREEN hex rotary stick + yellow & red action buttons
      addHexRotaryStick(0.060, 0.014, matGreenKnob);
      addBezelBtn(0.134, 0.035, matYellowKnob);
      addBezelBtn(0.175, 0.025, matRed);
      break;
    }
    case '2P_3BTN':
      if (compact2P) {
        addStick(-0.178);
        addBtn(-0.116, 0, matRed);
        addBtn(-0.08, 0, matBtn2);
        addBtn(-0.044, 0, matWhite);
        addStick(0.044);
        addBtn(0.106, 0, matRed);
        addBtn(0.142, 0, matBtn2);
        addBtn(0.178, 0, matWhite);
      } else {
        addStick(-0.24);
        addBtn(-0.16, 0, matRed);
        addBtn(-0.12, 0, matBtn2);
        addBtn(-0.08, 0, matWhite);
        addStick(0.05);
        addBtn(0.13, 0, matRed);
        addBtn(0.17, 0, matBtn2);
        addBtn(0.21, 0, matWhite);
      }
      break;
    case 'DUAL_TRACKBALL_1BTN':
      // Tehkan World Cup compact chunky box (0.295 x 0.182 x 0.092m, exact 1.62:1 ratio matching cp_tehkan_world_cup_1.jpg!):
      // Top-left red KICK button + center-right orange-red (1P) / dark-navy (2P) trackball with 4 chrome bolts
      addBtn(-0.098, -0.044, matRed);
      addTrackball(0.038, 0.008, 0.038, sideSign > 0 ? 0xc84b24 : 0x152242, true);
      break;
    case 'SDI_LEVER_TRACKBALL': {
      // Compact 1987 Sega SDI 2P dedicated panel (cpW = 0.42m -> fits cleanly between Sega T-13 left yellow 1P/2P buttons & right coin door!)
      // Levers positioned slightly ABOVE center (zOff = -0.018), compact ivory trackballs (r = 0.021m) with slim dark rings!
      addTopButtonLever(-0.150, -0.018, 0x1b722f, 0xf2f0ea);
      addTrackball(-0.066, -0.004, 0.021, 0xc8bc7e, false);
      addTopButtonLever(0.066, -0.018, 0x1a56b0, 0xf2f0ea);
      addTrackball(0.150, -0.004, 0.021, 0xc8bc7e, false);

      // Brushed-silver front face plate + glossy black left/right end caps
      const sdiFrontSilver = new THREE.Mesh(
        new THREE.BoxGeometry(cpW - 0.020, cpH - 0.008, 0.004),
        new THREE.MeshStandardMaterial({ color: 0xcbd0d6, roughness: 0.34, metalness: 0.62, envMapIntensity: 0.45 })
      );
      sdiFrontSilver.position.set(0, 0, cpD / 2 + 0.001);
      panelGroup.add(sdiFrontSilver);

      const sdiEndCapMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.42, metalness: 0.14, envMapIntensity: 0.34 });
      for (const ex of [-cpW / 2 + 0.005, cpW / 2 - 0.005]) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.012, cpH + 0.004, cpD + 0.005), sdiEndCapMat);
        cap.position.set(ex, 0, 0);
        panelGroup.add(cap);
      }

      // 2 round YELLOW start buttons mounted on the front vertical silver face right under [↓ 2P] and [↓ 1P]!
      const sdiYellowBtnMat = new THREE.MeshStandardMaterial({ color: 0xe6c828, roughness: 0.32, metalness: 0.04, envMapIntensity: 0.34 });
      const sdiBtnRimMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.45 });
      for (const bx of [0.016, 0.056]) {
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.0125, 0.007, 16), sdiBtnRimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(bx, -0.006, cpD / 2 + 0.004);
        panelGroup.add(rim);

        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.010, 16), sdiYellowBtnMat);
        cap.rotation.x = Math.PI / 2;
        cap.position.set(bx, -0.006, cpD / 2 + 0.007);
        panelGroup.add(cap);
      }
      break;
    }
    default:
      break;
  }

  parent.add(panelGroup);
}

export async function buildCabinets(layout: LayoutData): Promise<CabinetsResult> {
  const group = new THREE.Group();
  group.name = 'CabinetsAndFixtures';
  const interactiveUnits: InteractiveUnit[] = [];
  const pickables: THREE.Object3D[] = [];
  const colliders: AABB2D[] = [];

  // Load all 9 Blender-built GLB models in parallel (~268 KB total!)
  const loader = new GLTFLoader();
  const loadGLB = (name: string) => loader.loadAsync(`./models/${name}`);
  const [
    stoolGLB,
    roundStoolGLB,
    ashtrayGLB,
    tableGLB,
    taitoBaseGLB,
    salamanderGLB,
    bubbleBobbleGLB,
    segaGardiaGLB,
    tehkanWCGLB,
    segaFZGLB,
    segaAlienSynGLB,
    segaT13BaseGLB,
    redTentGLB,
    outrunGLB,
    polePosGLB,
    uccGLB,
    changerGLB,
    trashGLB,
    canBinGLB
  ] = await Promise.all([
    loadGLB('arcade_stool.glb'),
    loadGLB('round_stool.glb'),
    loadGLB('ashtray_stainless.glb'),
    loadGLB('table_cabinet.glb'),
    loadGLB('table_taito_base.glb'),
    loadGLB('table_salamander.glb'),
    loadGLB('table_bubblebobble.glb'),
    loadGLB('table_sega_gardia.glb'),
    loadGLB('table_tehkan_wc.glb'),
    loadGLB('table_sega_fz.glb'),
    loadGLB('table_sega_aliensyn.glb'),
    loadGLB('table_sega_t13_base.glb'),
    loadGLB('unit15_red_tent.glb'),
    loadGLB('unit27_outrun.glb'),
    loadGLB('unit28_pole_position2.glb'),
    loadGLB('ucc_vending.glb'),
    loadGLB('coin_changer.glb'),
    loadGLB('trash_bin.glb'),
    loadGLB('poly_bucket.glb')
  ]);

  // Shared materials for dynamic manufacturer control panels
  const cpMaterials = new Map<string, { boxMats: THREE.Material[]; secondaryBtnMat: THREE.Material }>();
  const matChrome = new THREE.MeshStandardMaterial({
    color: 0xdce0e4,
    roughness: 0.16,
    metalness: 0.94
  });
  const matRed = new THREE.MeshStandardMaterial({
    color: 0xc9251e,
    roughness: 0.35,
    metalness: 0.1
  });
  const matWhite = new THREE.MeshStandardMaterial({
    color: 0xf4f2eb,
    roughness: 0.38,
    metalness: 0.05
  });

  const uccHeaderTex = loadTextureCached('./textures/cabinets/ucc_header_real.jpg');
  const uccMidTex = loadTextureCached('./textures/cabinets/ucc_mid_real.jpg');
  const uccSideMidTex = loadTextureCached('./textures/cabinets/ucc_side_mid_real.jpg');
  const uccSideUpperTex = loadTextureCached('./textures/cabinets/ucc_side_upper_real.jpg');
  const uccCanTextures = [
    loadTextureCached('./textures/cabinets/can_ucc_coffee.jpg'),
    loadTextureCached('./textures/cabinets/can_ucc_orange.jpg'),
    loadTextureCached('./textures/cabinets/can_ucc_ramune.jpg'),
    loadTextureCached('./textures/cabinets/can_ucc_milkshake.jpg')
  ];
  const uccBtnTextures = [
    loadTextureCached('./textures/cabinets/ucc_btn_0.jpg'),
    loadTextureCached('./textures/cabinets/ucc_btn_1.jpg'),
    loadTextureCached('./textures/cabinets/ucc_btn_2.jpg'),
    loadTextureCached('./textures/cabinets/ucc_btn_3.jpg')
  ];
  const uccShowcaseGlassMat = new THREE.MeshStandardMaterial({
    color: 0xd8e4e6,
    roughness: 0.20,
    metalness: 0.04,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    envMapIntensity: 0.36
  });
  uccGLB.scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      if (m.name.includes('ShowcaseGlass')) {
        m.material = uccShowcaseGlassMat;
        m.renderOrder = 2;
      } else if (m.name.includes('ShowcaseLamp')) {
        m.material = new THREE.MeshStandardMaterial({
          color: 0xfff8ea,
          emissive: new THREE.Color(0xfff4d6),
          emissiveIntensity: 1.35,
          roughness: 0.25
        });
      } else if (m.name.includes('OperatingLED')) {
        m.material = new THREE.MeshStandardMaterial({
          color: 0x28ee66,
          emissive: new THREE.Color(0x1ee858),
          emissiveIntensity: 1.45,
          roughness: 0.22
        });
      } else if (
        m.name.includes('ShowcaseBackWall') ||
        m.name.includes('ShowcaseShelf') ||
        m.name.includes('ShowcaseSide')
      ) {
        m.material = new THREE.MeshStandardMaterial({
          color: 0xf0eee8,
          emissive: new THREE.Color(0xfff6e4),
          emissiveIntensity: 0.24,
          roughness: 0.56,
          metalness: 0.02,
          envMapIntensity: 0.34
        });
      } else if (/^Can_\d+$/.test(m.name)) {
        const idx = Number.parseInt(m.name.replace('Can_', ''), 10);
        if (!Number.isNaN(idx) && uccCanTextures[idx]) {
          m.material = new THREE.MeshStandardMaterial({
            map: uccCanTextures[idx],
            emissive: new THREE.Color(0xfff5e2),
            emissiveMap: uccCanTextures[idx],
            emissiveIntensity: 0.18,
            roughness: 0.28,
            metalness: 0.30,
            envMapIntensity: 0.44
          });
        }
      } else if (m.name.startsWith('SelBtn_')) {
        const idx = Number.parseInt(m.name.replace('SelBtn_', ''), 10);
        if (!Number.isNaN(idx) && uccBtnTextures[idx]) {
          m.material = new THREE.MeshStandardMaterial({
            map: uccBtnTextures[idx],
            emissive: new THREE.Color(0xfff4d8),
            emissiveMap: uccBtnTextures[idx],
            emissiveIntensity: 0.44,
            roughness: 0.32,
            metalness: 0.04,
            envMapIntensity: 0.34
          });
        }
      }
    }
  });
  // Map genuine 1986 UCC Coffee & Ramunade labels onto the 2 opened discarded cans inside the grey poly bucket!
  canBinGLB.scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      if (m.name === 'BucketCan_0' || m.name === 'BucketCan_1') {
        const tex = m.name === 'BucketCan_0' ? uccCanTextures[0] : uccCanTextures[2];
        m.material = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.30,
          metalness: 0.30,
          envMapIntensity: 0.42
        });
      }
    }
  });
  const exchangerRealTex = createGloryER40FrontTexture();
  const dq2Tex = loadTextureCached('./textures/screens/unit15_dq2_title.png');
  const unit15BackTex = loadTextureCached('./textures/screens/unit15_back.png');
  unit15BackTex.magFilter = THREE.NearestFilter;
  const loadUnitScreen = (num: number): THREE.Texture => {
    const padded = String(num).padStart(2, '0');
    const tex = loadTextureCached(`./textures/screens/unit${padded}.png`);
    tex.magFilter = THREE.NearestFilter;
    return tex;
  };
  const PORTRAIT_SCREEN_UNITS = new Set([11, 17, 23, 25, 26]);
  const outrunMiniSideLeftTex = loadTextureCached('./textures/cabinets/outrun_mini_side_l.jpg');
  const outrunMiniSideRightTex = loadTextureCached('./textures/cabinets/outrun_mini_side_r.jpg');
  const outrunMiniBezelTex = createOutRunMiniBezelTexture();
  const outrunMarqueeTex = loadTextureCached('./textures/cabinets/outrun_mini_marquee_1986.jpg');
  const outrunDashTex = createOutRunDashboardTexture();
  const outrunRibbedMatTex = createOutRunRibbedMatTexture();
  const polePosSideLeftTex = loadTextureCached('./textures/cabinets/pp2_side_left.jpg');
  const polePosSideRightTex = loadTextureCached('./textures/cabinets/pp2_side_right.jpg');
  const polePosTailTex = loadTextureCached('./textures/cabinets/pp2_tail_real.jpg');
  const polePosBezelTex = loadTextureCached('./textures/cabinets/pp2_bezel_real.png');
  const salamanderCPTex = loadTextureCached('./textures/cabinets/salamander_cp_flat.jpg');
  salamanderCPTex.flipY = false;
  const salamanderTopTex = createSalamanderTabletopTexture();
  const salamanderSpkTex = createPerforatedSpeakerTexture();
  const bbCPTex = createBubbleBobbleCPTexture();
  const bbTopTex = createBubbleBobbleTabletopTexture();
  const segaT13CPTex = createSegaT13CPTexture();
  const segaT13TopTex = createSegaT13TabletopTexture();
  const tehkanWCTopTex = createTehkanWCTabletopTexture();
  const tehkanWCLip1PTex = loadTextureCached('./textures/cabinets/tehkan_wc_front_1p.jpg');
  const tehkanWCDeckTex = loadTextureCached('./textures/cabinets/tehkan_wc_deck_real.jpg');
  const segaFZTopTex = createSegaFZTabletopTexture();
  const fzPowerupTex = createFZPowerupCardTexture();
  const nintendoVSCPTex = createNintendoVSCPTexture();
  const taitoWoodTex = createTaitoWoodgrainTexture();
  const taitoWoodTopTex = createTaitoWoodTabletopTexture();
  const bbTopStripTex = loadTextureCached('./textures/inst/24_bb_top_strip.jpg');
  const bbBotStripTex = loadTextureCached('./textures/inst/24_bb_bot_strip.jpg');

  // Unified low-glare PBR tabletop glass for ALL cocktail tables (consistent lighting across #14 & every table!)
  const calmTableGlass = new THREE.MeshStandardMaterial({
    color: 0xd6e2de,
    roughness: 0.22,
    metalness: 0.04,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    envMapIntensity: 0.36
  });
  for (const glb of [
    tableGLB,
    taitoBaseGLB,
    salamanderGLB,
    bubbleBobbleGLB,
    segaGardiaGLB,
    tehkanWCGLB,
    segaFZGLB,
    segaAlienSynGLB,
    segaT13BaseGLB
  ]) {
    const isSalGLB = glb === salamanderGLB;
    glb.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        if (m.name.includes('GlassTop')) {
          m.material = calmTableGlass;
          m.renderOrder = 2;
        } else if (m.name.includes('KonamiDeckPlate')) {
          m.material = new THREE.MeshStandardMaterial({
            map: salamanderCPTex,
            roughness: 0.56,
            metalness: 0.08,
            envMapIntensity: 0.34
          });
        } else if (m.name.includes('SpkPerforated')) {
          m.material = new THREE.MeshStandardMaterial({
            map: salamanderSpkTex,
            roughness: 0.56,
            metalness: 0.28,
            envMapIntensity: 0.34
          });
        } else if (m.name.includes('TaitoDeckPlate')) {
          m.material = new THREE.MeshStandardMaterial({
            map: bbCPTex,
            roughness: 0.56,
            metalness: 0.06,
            envMapIntensity: 0.34
          });
        } else if (m.name.includes('SegaT13DeckPlate') || m.name.includes('SegaFZDeckPlate')) {
          m.material = new THREE.MeshStandardMaterial({
            map: segaT13CPTex,
            roughness: 0.56,
            metalness: 0.08,
            envMapIntensity: 0.34
          });
        } else if (m.name.includes('TehkanWCDeckPlate')) {
          m.material = new THREE.MeshStandardMaterial({
            map: tehkanWCDeckTex,
            roughness: 0.56,
            metalness: 0.06,
            envMapIntensity: 0.34
          });
        } else if (m.name.includes('TehkanWCFrontLip')) {
          m.material = new THREE.MeshStandardMaterial({
            map: tehkanWCLip1PTex,
            roughness: 0.56,
            metalness: 0.05,
            envMapIntensity: 0.34
          });
        } else if (m.name.includes('UpperWoodSkirt')) {
          m.material = new THREE.MeshStandardMaterial({
            map: taitoWoodTex,
            roughness: 0.58,
            metalness: 0.04,
            envMapIntensity: 0.34
          });
        } else if (m.material) {
          const std = m.material as THREE.MeshStandardMaterial;
          if (isSalGLB && m.name.includes('TableDeckBase')) {
            // Prevent coplanar Z-fighting with topPlate (at y = h - 0.009): keep bottom flush, drop top face 9mm below topPlate!
            m.scale.y = 0.5;
            m.position.y -= 0.0045;
          }
          const isMetallic = (std.metalness ?? 0) >= 0.45;
          if (typeof std.envMapIntensity === 'number') {
            std.envMapIntensity = isMetallic ? 0.62 : 0.34;
          }
          if (
            m.name.includes('TableDeck') ||
            m.name.includes('CRTMatte') ||
            m.name.includes('Rim')
          ) {
            std.roughness = Math.max(std.roughness ?? 0.5, 0.62);
            std.envMapIntensity = isMetallic ? 0.58 : 0.34;
          }
        }
      }
    });
  }
  // Unified PBR lighting calibration for uprights, vending machine, coin changer & trash bins!
  for (const glb of [uccGLB, changerGLB, trashGLB, canBinGLB, redTentGLB, outrunGLB, polePosGLB]) {
    glb.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        if (m.name.includes('ShowcaseGlass') || m.name.includes('ShowcaseLamp') || m.name.includes('OperatingLED')) {
          return;
        }
        const std = m.material as THREE.MeshStandardMaterial;
        if (std && std.isMeshStandardMaterial) {
          const isMetallic = (std.metalness ?? 0) >= 0.45;
          std.envMapIntensity = isMetallic ? 0.62 : 0.34;
          if (!isMetallic && typeof std.roughness === 'number') {
            std.roughness = Math.max(std.roughness, 0.42);
          }
        }
      }
    });
  }
  redTentGLB.scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh && child.name.includes('NintendoCPPlate')) {
      (child as THREE.Mesh).material = new THREE.MeshStandardMaterial({
        map: nintendoVSCPTex,
        roughness: 0.36,
        metalness: 0.14
      });
    }
  });

  // Contact shadow decal material (grounds every cabinet, stool, and ashtray onto surfaces at 60fps!)
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.82
  });

  // Refine stainless-steel ashtray material so it reads as solid brushed steel (never blown-out white on glass!)
  const ashtrayMetalMat = new THREE.MeshStandardMaterial({
    color: 0x9aa0a8,
    roughness: 0.26,
    metalness: 0.84,
    envMapIntensity: 0.62
  });
  const ashtrayWellMat = new THREE.MeshStandardMaterial({
    color: 0x4b5058,
    roughness: 0.48,
    metalness: 0.65
  });
  const ashtrayShadowGeo = new THREE.PlaneGeometry(0.145, 0.145);
  const ashtrayWellGeo = new THREE.CircleGeometry(0.029, 16);
  ashtrayGLB.scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      (child as THREE.Mesh).material = ashtrayMetalMat;
    }
  });
  const placeAshtray = (parent: THREE.Group, x: number, topY: number, z: number, rotY: number) => {
    // Crisp dark contact shadow disc right beneath the ashtray so it sits firmly ON TOP of the glass/cabinet
    const shadow = new THREE.Mesh(ashtrayShadowGeo, contactShadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, topY + 0.0015, z);
    shadow.renderOrder = 3;
    parent.add(shadow);

    const ash = ashtrayGLB.scene.clone(true);
    ash.position.set(x, topY + 0.0025, z);
    ash.rotation.y = rotY;
    parent.add(ash);

    // Subtle darker recessed bottom inside the bowl for clear 3D depth contrast
    const well = new THREE.Mesh(ashtrayWellGeo, ashtrayWellMat);
    well.rotation.x = -Math.PI / 2;
    well.position.set(x, topY + 0.0055, z);
    parent.add(well);
  };

  // Stainless-steel Showa ashtrays placed organically (untidy/lived-in!) on: 2, 4, 6, 8, 10, 13, 15, 19, 21, 23, 25
  const ashtrayOffsets: Record<number, { x: number; z: number; rotY: number }> = {
    2: { x: 0.31, z: -0.14, rotY: 0.42 },
    4: { x: -0.29, z: 0.16, rotY: 1.85 },
    6: { x: 0.26, z: 0.14, rotY: 2.75 },
    8: { x: -0.32, z: -0.11, rotY: 0.95 },
    10: { x: 0.30, z: -0.05, rotY: 4.10 },
    13: { x: -0.28, z: -0.15, rotY: 1.28 },
    15: { x: 0.13, z: 0.04, rotY: 2.35 },
    19: { x: 0.29, z: 0.15, rotY: 5.05 },
    21: { x: -0.31, z: -0.08, rotY: 0.65 },
    23: { x: 0.33, z: -0.16, rotY: 3.45 },
    25: { x: -0.27, z: 0.13, rotY: 1.92 }
  };

  for (const unit of layout.units) {
    const uGroup = new THREE.Group();
    uGroup.name = unit.id;

    const cx = mmToM(unit.x_mm);
    const cz = mmToM(unit.y_mm);
    const w = mmToM(unit.w_mm);
    const d = mmToM(unit.d_mm);
    const h = mmToM(unit.h_mm);
    const rotY = angleDegToRotY(unit.angle_deg);

    uGroup.position.set(cx, 0, cz);
    uGroup.rotation.y = rotY;

    // Contact shadow decal right on floor underneath each cabinet/fixture
    const cabShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 0.36, d + 0.36),
      contactShadowMat
    );
    cabShadow.rotation.x = -Math.PI / 2;
    cabShadow.position.y = 0.004;
    uGroup.add(cabShadow);

    if (unit.num === 'EX') {
      uGroup.add(changerGLB.scene.clone(true));
      // Authentic GLORY ER-40 full front faceplate (0.352 x 1.39 m) behind the 3D coin cup, bill slot, lock & knob
      const facePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.028, 1.39),
        new THREE.MeshStandardMaterial({
          map: exchangerRealTex,
          roughness: 0.44,
          metalness: 0.18,
          envMapIntensity: 0.34
        })
      );
      facePlane.position.set(0, 0.773, d / 2 + 0.004);
      uGroup.add(facePlane);
    } else if (unit.num === 'TR') {
      uGroup.add(trashGLB.scene.clone(true));
    } else if (unit.num === 'CN') {
      uGroup.add(canBinGLB.scene.clone(true));
    } else if (unit.num === 'UC') {
      uGroup.add(uccGLB.scene.clone(true));
      // Backlit 1987 UCC red header + blue "つめた〜い" strip flush inside WinTrim (z = 1.38..1.715)
      const topDecal = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.056, 0.335),
        new THREE.MeshStandardMaterial({
          map: uccHeaderTex,
          emissive: new THREE.Color(0xfff5e4),
          emissiveMap: uccHeaderTex,
          emissiveIntensity: 0.42,
          roughness: 0.38,
          metalness: 0.04,
          envMapIntensity: 0.34
        })
      );
      topDecal.position.set(0, 1.548, d / 2 + 0.002);
      uGroup.add(topDecal);

      // Seamless off-white middle door "飲むんだったら・・・ UCC コーヒー" + tilted can artwork (z = 0.425..0.915)
      const midDecal = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.012, 0.49),
        new THREE.MeshStandardMaterial({
          map: uccMidTex,
          roughness: 0.46,
          metalness: 0.06,
          envMapIntensity: 0.34
        })
      );
      midDecal.position.set(0, 0.67, d / 2 + 0.002);
      uGroup.add(midDecal);

      // Seamless wrap-around off-white middle side panels ("いつでもどこでも・・・ UCC コーヒー / 上島珈琲本社")
      const sideMidMat = new THREE.MeshStandardMaterial({
        map: uccSideMidTex,
        roughness: 0.46,
        metalness: 0.06,
        envMapIntensity: 0.34
      });
      const sideL = new THREE.Mesh(new THREE.PlaneGeometry(d - 0.016, 0.492), sideMidMat);
      sideL.rotation.y = -Math.PI / 2;
      sideL.position.set(-w / 2 - 0.002, 0.67, 0);
      uGroup.add(sideL);

      const sideR = new THREE.Mesh(new THREE.PlaneGeometry(d - 0.016, 0.492), sideMidMat);
      sideR.rotation.y = Math.PI / 2;
      sideR.position.set(w / 2 + 0.002, 0.67, 0);
      uGroup.add(sideR);

      // Upper red side white vertical emblem panels ("世界のコーヒー UCC" + blue coffee cup emblem!)
      const sideUpMat = new THREE.MeshStandardMaterial({
        map: uccSideUpperTex,
        roughness: 0.46,
        metalness: 0.04,
        envMapIntensity: 0.34
      });
      const sideUpL = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.355), sideUpMat);
      sideUpL.rotation.y = -Math.PI / 2;
      sideUpL.position.set(-w / 2 - 0.002, 1.38, 0.01);
      uGroup.add(sideUpL);

      const sideUpR = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.355), sideUpMat);
      sideUpR.rotation.y = Math.PI / 2;
      sideUpR.position.set(w / 2 + 0.002, 1.38, 0.01);
      uGroup.add(sideUpR);
    } else if (unit.cp === 'VS_REDTENT_DUAL') {
      uGroup.add(redTentGLB.scene.clone(true));
      // East (+Z) front angled CRT: Dragon Quest II — flush inside 38.1-deg sloped CRTFrame_-1 (-0.105, 0.800, +0.244)
      const rtSlope = Math.atan2(0.255, 0.325);
      const frontScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.365, 0.275),
        new THREE.MeshBasicMaterial({ map: dq2Tex, color: new THREE.Color(1.16, 1.16, 1.16) })
      );
      frontScreen.position.set(-0.105, 0.807, 0.255);
      frontScreen.rotation.x = -rtSlope;
      uGroup.add(frontScreen);

      // West (-Z) rear angled CRT — real Vs. Super Mario Bros. gameplay screenshot
      const backScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.365, 0.275),
        new THREE.MeshBasicMaterial({ map: unit15BackTex, color: new THREE.Color(1.14, 1.14, 1.14) })
      );
      backScreen.position.set(0.105, 0.807, -0.255);
      backScreen.rotation.order = 'YXZ';
      backScreen.rotation.y = Math.PI;
      backScreen.rotation.x = -rtSlope;
      uGroup.add(backScreen);

      // Stainless-steel ashtray on top of #15 Red Tent narrow 230mm ridge (h = 0.965m)
      const ash15 = ashtrayOffsets[15];
      if (ash15) {
        placeAshtray(uGroup, ash15.x, h, ash15.z, ash15.rotY);
      }
    } else if (unit.cp === 'UPRIGHT_WHEEL') {
      const outrunInstance = outrunGLB.scene.clone(true);
      // Genuine 1986 Sega OutRun Mini Upright: separate Left/Right SEGA® side art, real 1986 topper & marquee,
      // full-frame black/silver/red/white bezel with blue SEGA logo, sculpted dashboard, and ribbed rubber floor mat!
      const miniSideLMat = new THREE.MeshStandardMaterial({
        map: outrunMiniSideLeftTex,
        roughness: 0.48,
        metalness: 0.06,
        envMapIntensity: 0.32
      });
      const miniSideRMat = new THREE.MeshStandardMaterial({
        map: outrunMiniSideRightTex,
        roughness: 0.48,
        metalness: 0.06,
        envMapIntensity: 0.34
      });
      const dashMat = new THREE.MeshStandardMaterial({
        map: outrunDashTex,
        roughness: 0.46,
        metalness: 0.16,
        envMapIntensity: 0.34
      });
      const footMatMat = new THREE.MeshStandardMaterial({
        map: outrunRibbedMatTex,
        roughness: 0.78,
        metalness: 0.04,
        envMapIntensity: 0.20
      });
      outrunInstance.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          if (m.name.includes('DashboardSlate')) {
            m.material = dashMat;
            return;
          }
          if (m.name.includes('PedalBase')) {
            m.material = footMatMat;
            return;
          }
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          const updated = mats.map((mat) => {
            if (mat.name === 'OutRunMiniSideL') return miniSideLMat;
            if (mat.name === 'OutRunMiniSideR') return miniSideRMat;
            return mat;
          });
          m.material = Array.isArray(m.material) ? updated : updated[0];
        }
      });
      uGroup.add(outrunInstance);

      // Genuine 1986 backlit 3:1 SEGA OutRun marquee seated 100% FLUSH inside narrow upper black head & retainers!
      const marqueeMat = new THREE.MeshBasicMaterial({
        map: outrunMarqueeTex,
        color: new THREE.Color(1.12, 1.12, 1.10)
      });
      const marquee = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.052, 0.160), marqueeMat);
      marquee.position.set(0, 1.547, -0.031);
      marquee.rotation.x = Math.atan2(0.008, 0.174);
      uGroup.add(marquee);

      // Recessed tilted 4:3 CRT screen (emissive!) aligned with narrow upper CRT bezel (-0.36 rad)
      const crtTex = loadUnitScreen(27);
      const crt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.395, 0.300),
        new THREE.MeshBasicMaterial({ map: crtTex, color: new THREE.Color(1.15, 1.15, 1.15) })
      );
      crt.position.set(0, 1.225, 0.074);
      crt.rotation.x = -0.36;
      uGroup.add(crt);

      const bezelOverlay = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.054, 0.405),
        new THREE.MeshStandardMaterial({
          map: outrunMiniBezelTex,
          transparent: true,
          roughness: 0.44,
          metalness: 0.16,
          envMapIntensity: 0.30,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1
        })
      );
      bezelOverlay.position.set(0, 1.225, 0.088);
      bezelOverlay.rotation.x = -0.36;
      uGroup.add(bezelOverlay);
    } else if (unit.cp === 'COCKPIT_WHEEL') {
      const ppInstance = polePosGLB.scene.clone(true);
      // Converted directly from pp2cock.skp into Japanese Namco Pole Position II:
      // Green plinth, Red T-molding, Red dash & crimson seat, Left HI/LO shifter + 2 pedals,
      // and genuine rectified Namco POLE POSITION II side/tail/bezel/CRT artwork!
      const ppSideLMat = new THREE.MeshStandardMaterial({
        map: polePosSideLeftTex,
        roughness: 0.44,
        metalness: 0.03,
        envMapIntensity: 0.24
      });
      const ppSideRMat = new THREE.MeshStandardMaterial({
        map: polePosSideRightTex,
        roughness: 0.44,
        metalness: 0.03,
        envMapIntensity: 0.24
      });
      const ppTailMat = new THREE.MeshStandardMaterial({
        map: polePosTailTex,
        roughness: 0.44,
        metalness: 0.03,
        envMapIntensity: 0.24
      });
      const ppShifterPlateMat = new THREE.MeshStandardMaterial({
        map: loadTextureCached('./textures/cabinets/pp2_shifter_plate.png'),
        roughness: 0.32,
        metalness: 0.52,
        envMapIntensity: 0.35
      });
      const ppSpkGrilleMat = new THREE.MeshStandardMaterial({
        map: loadTextureCached('./textures/cabinets/pp2_speaker_grille.png'),
        roughness: 0.38,
        metalness: 0.62,
        envMapIntensity: 0.35
      });
      const ppBezelMat = new THREE.MeshStandardMaterial({
        map: polePosBezelTex,
        transparent: true,
        alphaTest: 0.1,
        roughness: 0.36,
        metalness: 0.06,
        envMapIntensity: 0.24
      });
      const crtTex = loadUnitScreen(28);
      const ppCRTMat = new THREE.MeshBasicMaterial({
        map: crtTex,
        color: new THREE.Color(1.14, 1.14, 1.14),
        side: THREE.DoubleSide
      });
      const ppSmokeGlassMat = new THREE.MeshStandardMaterial({
        color: 0x0d0805,
        roughness: 0.22,
        metalness: 0.02,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
        envMapIntensity: 0.07
      });
      ppInstance.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          if (m.name.includes('Smoked')) {
            m.material = ppSmokeGlassMat;
            return;
          }
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          const updated = mats.map((mat) => {
            if (mat.name === 'PPSideArtL') return ppSideLMat;
            if (mat.name === 'PPSideArtR') return ppSideRMat;
            if (mat.name === 'PPTailNamco') return ppTailMat;
            if (mat.name === 'PPShifterPlate') return ppShifterPlateMat;
            if (mat.name === 'PPSpeakerGrille') return ppSpkGrilleMat;
            return mat;
          });
          m.material = Array.isArray(m.material) ? updated : updated[0];
        }
      });
      uGroup.add(ppInstance);

      // Authentic 1983 Namco white-bordered blue/green striped monitor bezel glass (with real transparent CRT window!)
      const ppBezelPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.568, 0.388),
        ppBezelMat
      );
      ppBezelPanel.position.set(0, 1.048, -0.415);
      uGroup.add(ppBezelPanel);

      // CRT screen recessed 5cm BEHIND the transparent bezel glass cutout for authentic 3D depth!
      const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.355, 0.275), ppCRTMat);
      crt.position.set(0.042, 1.016, -0.468);
      uGroup.add(crt);

      // Domestic Pole Position II vertical instruction sheet (cleaned of 100 yen text!) framed on left orange bezel box
      if (unit.inst.length > 0) {
        const ppInst = new THREE.Mesh(
          new THREE.PlaneGeometry(0.096, 0.194),
          new THREE.MeshStandardMaterial({
            map: loadTextureCached(`./textures/inst/${unit.inst[0]}`),
            roughness: 0.42
          })
        );
        ppInst.position.set(-0.208, 0.994, -0.412);
        uGroup.add(ppInst);
      }
    } else {
      // Standard Japanese Cocktail Table Cabinet OR Hero Dedicated Tables (#12 Tehkan WC, #14 Salamander, #18 Fantasy Zone, #24 Bubble Bobble, #26 Gardia)
      const isSilver = unit.cp === 'SILVER_2P_2BTN';
      const isTehkanWC = unit.num === 12;
      const isFantasyZone = unit.num === 18;
      const isAlienSyn = unit.num === 19;
      const isSegaT13Generic = unit.num === 2 || unit.num === 20 || unit.num === 22;
      // 1980s Taito 18" Woodgrain Cocktail Table (#1 Kunio, #3 Double Dragon, #11 Kikikaikai, #13 Gradius II, #16 Rygar, #17 Contra, #21 Darwin 4078, #23 1943, #25 Dogosoken; #24 Bubble Bobble uses its dedicated Taito woodgrain GLB!)
      const isTaitoWood =
        unit.num === 1 ||
        unit.num === 3 ||
        unit.num === 11 ||
        unit.num === 13 ||
        unit.num === 16 ||
        unit.num === 17 ||
        unit.num === 21 ||
        unit.num === 23 ||
        unit.num === 25;
      const isBubbleBobble = unit.num === 24;
      const isGardia = unit.num === 26;
      const baseGLB = isSilver
        ? salamanderGLB
        : isTehkanWC
          ? tehkanWCGLB
          : isFantasyZone
            ? segaFZGLB
            : isAlienSyn
              ? segaAlienSynGLB
              : isSegaT13Generic
                ? segaT13BaseGLB
                : isTaitoWood
                  ? taitoBaseGLB
                  : isBubbleBobble
                    ? bubbleBobbleGLB
                    : isGardia
                      ? segaGardiaGLB
                      : tableGLB;
      uGroup.add(baseGLB.scene.clone(true));

      // #14 Konami Salamander (GX587) tabletop deck — unified PBR MeshStandardMaterial matching all other arcade tables!
      if (isSilver) {
        const topPlate = new THREE.Mesh(
          new THREE.PlaneGeometry(w - 0.024, d - 0.024),
          new THREE.MeshStandardMaterial({
            map: salamanderTopTex,
            roughness: 0.68,
            metalness: 0.06,
            envMapIntensity: 0.34
          })
        );
        topPlate.rotation.x = -Math.PI / 2;
        topPlate.position.y = h - 0.009;
        uGroup.add(topPlate);
      } else if (isTehkanWC) {
        // #12 Tehkan World Cup jet-black tabletop with crisp white pinstripe & rounded CRT border
        const wcTopPlate = new THREE.Mesh(
          new THREE.PlaneGeometry(w - 0.022, d - 0.022),
          new THREE.MeshStandardMaterial({
            map: tehkanWCTopTex,
            roughness: 0.78,
            metalness: 0.04,
            envMapIntensity: 0.20
          })
        );
        wcTopPlate.rotation.x = -Math.PI / 2;
        wcTopPlate.position.y = h - 0.003;
        uGroup.add(wcTopPlate);
      } else if (isFantasyZone || isAlienSyn || isSegaT13Generic) {
        // SEGA T-13 White Aero matte light-grey tabletop with left/right dark charcoal pockets (#18 FZ, #19 Alien Syn, #20 SDI, #2 WB, #22 Quartet)
        const fzTopPlate = new THREE.Mesh(
          new THREE.PlaneGeometry(w - 0.022, d - 0.022),
          new THREE.MeshStandardMaterial({
            map: segaFZTopTex,
            roughness: 0.78,
            metalness: 0.04,
            envMapIntensity: 0.20
          })
        );
        fzTopPlate.rotation.x = -Math.PI / 2;
        fzTopPlate.position.y = h - 0.003;
        uGroup.add(fzTopPlate);
      } else if (isTaitoWood) {
        // 1980s Taito 18" woodgrain cocktail dark-tinted glass tabletop with thin white pinstripe CRT border
        const taitoTopPlate = new THREE.Mesh(
          new THREE.PlaneGeometry(w - 0.022, d - 0.022),
          new THREE.MeshStandardMaterial({
            map: taitoWoodTopTex,
            roughness: 0.78,
            metalness: 0.04,
            envMapIntensity: 0.20
          })
        );
        taitoTopPlate.rotation.x = -Math.PI / 2;
        taitoTopPlate.position.y = h - 0.003;
        uGroup.add(taitoTopPlate);
      } else if (isBubbleBobble) {
        // #24 Taito Bubble Bobble jet-black tabletop with silver notched CRT frame (calm matte, zero glare!)
        const bbTopPlate = new THREE.Mesh(
          new THREE.PlaneGeometry(w - 0.022, d - 0.022),
          new THREE.MeshStandardMaterial({
            map: bbTopTex,
            roughness: 0.78,
            metalness: 0.04,
            envMapIntensity: 0.20
          })
        );
        bbTopPlate.rotation.x = -Math.PI / 2;
        bbTopPlate.position.y = h - 0.003;
        uGroup.add(bbTopPlate);

        // Top pink secret-command strip above CRT + Bottom sky-blue EXTEND character strip below CRT!
        const topStrip = new THREE.Mesh(
          new THREE.PlaneGeometry(0.37, 0.054),
          new THREE.MeshStandardMaterial({ map: bbTopStripTex, roughness: 0.78, envMapIntensity: 0.20 })
        );
        topStrip.rotation.x = -Math.PI / 2;
        topStrip.position.set(0, h - 0.0012, -0.212);
        uGroup.add(topStrip);

        const botStrip = new THREE.Mesh(
          new THREE.PlaneGeometry(0.39, 0.074),
          new THREE.MeshStandardMaterial({ map: bbBotStripTex, roughness: 0.78, envMapIntensity: 0.20 })
        );
        botStrip.rotation.x = -Math.PI / 2;
        botStrip.position.set(0, h - 0.0012, 0.205);
        uGroup.add(botStrip);
      } else if (isGardia) {
        // #26 SEGA T-13 metallic grey tabletop bezel with left/right ribbed SEGA pockets (calm matte, zero glare!)
        const segaTopPlate = new THREE.Mesh(
          new THREE.PlaneGeometry(w - 0.022, d - 0.022),
          new THREE.MeshStandardMaterial({
            map: segaT13TopTex,
            roughness: 0.76,
            metalness: 0.08,
            envMapIntensity: 0.22
          })
        );
        segaTopPlate.rotation.x = -Math.PI / 2;
        segaTopPlate.position.y = h - 0.003;
        uGroup.add(segaTopPlate);
      }

      // Real 1986-87 arcade gameplay screenshot beneath clearcoat glass
      const unitNum = typeof unit.num === 'number' ? unit.num : 1;
      const crtTex = loadUnitScreen(unitNum);
      const isPortrait = PORTRAIT_SCREEN_UNITS.has(unitNum);
      const isSegaAeroTop = isFantasyZone || isAlienSyn || isSegaT13Generic;
      const crtW = isSilver
        ? 0.360
        : isTehkanWC
          ? 0.410
          : isSegaAeroTop || isTaitoWood
            ? isPortrait
              ? 0.245
              : 0.375
            : isBubbleBobble
              ? 0.365
              : isPortrait
                ? 0.28
                : 0.45;
      const crtH = isSilver
        ? 0.270
        : isTehkanWC
          ? 0.315
          : isSegaAeroTop || isTaitoWood
            ? isPortrait
              ? 0.300
              : 0.288
            : isBubbleBobble
              ? 0.278
              : 0.35;
      let crtGeo: THREE.BufferGeometry;
      if (isSilver || isTehkanWC || isSegaAeroTop || isTaitoWood) {
        // Gently domed 18" CRT tube glass!
        const pGeo = new THREE.PlaneGeometry(crtW, crtH, 12, 10);
        const pos = pGeo.attributes.position;
        const maxBulge = isSilver ? 0.0018 : 0.0035;
        for (let i = 0; i < pos.count; i++) {
          const nx = pos.getX(i) / (crtW * 0.5);
          const ny = pos.getY(i) / (crtH * 0.5);
          const bulge = Math.max(0, 1 - (nx * nx * 0.65 + ny * ny * 0.65)) * maxBulge;
          pos.setZ(i, bulge);
        }
        pGeo.computeVertexNormals();
        crtGeo = pGeo;
      } else {
        crtGeo = new THREE.PlaneGeometry(crtW, crtH);
      }
      const crtGain = isSilver ? 1.02 : 1.15;
      const crt = new THREE.Mesh(
        crtGeo,
        new THREE.MeshBasicMaterial({
          map: crtTex,
          color: new THREE.Color(crtGain, crtGain, crtGain),
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1
        })
      );
      crt.rotation.x = -Math.PI / 2;
      crt.position.set(0, isSilver ? h - 0.0068 : h - 0.0018, isSilver ? -0.028 : isBubbleBobble ? -0.012 : 0);
      uGroup.add(crt);

      // Domestic Instruction Card(s) under glass flanking CRT (calm matte finish, zero glare/shimmer when moving!)
      if (unit.inst.length > 0) {
        const instW = isSilver ? 0.156 : isBubbleBobble ? 0.155 : isGardia ? 0.135 : 0.16;
        const instH = isSilver ? 0.205 : isBubbleBobble ? 0.235 : isGardia ? 0.255 : 0.24;
        const instX = isSilver ? 0.326 : isBubbleBobble ? 0.315 : isGardia ? 0.305 : w * 0.36;
        const instZ = isSilver ? -0.028 : isBubbleBobble ? -0.024 : isGardia ? 0.012 : 0;
        const instY = isSilver ? h - 0.0060 : h - 0.0012;
        const instTint = isSilver ? 0xcac6ba : 0xdedad0;

        const instTexL = loadTextureCached(`./textures/inst/${unit.inst[0]}`);
        const instPlaneL = new THREE.Mesh(
          new THREE.PlaneGeometry(instW, instH),
          new THREE.MeshStandardMaterial({
            map: instTexL,
            color: instTint,
            roughness: 0.74,
            metalness: 0.0,
            envMapIntensity: 0.30,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1
          })
        );
        instPlaneL.rotation.x = -Math.PI / 2;
        instPlaneL.position.set(-instX, instY, instZ);
        uGroup.add(instPlaneL);

        if (unit.inst.length > 1 || isTehkanWC || isFantasyZone) {
          const instTexR = isFantasyZone
            ? fzPowerupTex
            : isTehkanWC
              ? instTexL
              : loadTextureCached(`./textures/inst/${unit.inst[1]}`);
          const instPlaneR = new THREE.Mesh(
            new THREE.PlaneGeometry(instW, instH),
            new THREE.MeshStandardMaterial({
              map: instTexR,
              color: instTint,
              roughness: 0.74,
              metalness: 0.0,
              envMapIntensity: 0.30,
              polygonOffset: true,
              polygonOffsetFactor: -1,
              polygonOffsetUnits: -1
            })
          );
          instPlaneR.rotation.x = -Math.PI / 2;
          if (isTehkanWC) {
            instPlaneR.rotation.z = Math.PI; // Opposite player faces the opposite direction!
          }
          instPlaneR.position.set(instX, instY, instZ);
          uGroup.add(instPlaneR);
        }
      }

      // Stainless-steel Showa ashtray placed organically (untidy/lived-in) on 2, 4, 6, 8, 10, 13, 19, 21, 23, 25
      const ashOff = typeof unit.num === 'number' ? ashtrayOffsets[unit.num] : undefined;
      if (ashOff) {
        placeAshtray(uGroup, ashOff.x, h + 0.005, ashOff.z, ashOff.rotY);
      }

      // Dynamic manufacturer-styled control panel per unit & cp type (Hero tables have dedicated 3D CPs in their GLBs!)
      if (!isSilver && !isTehkanWC && !isFantasyZone && !isAlienSyn && !isBubbleBobble && !isGardia) {
        const useCompact2P = isTaitoWood || isSegaT13Generic;
        addControlPanel(
          uGroup,
          unit.num,
          unit.cp,
          d,
          h,
          1,
          cpMaterials,
          matRed,
          matWhite,
          matChrome,
          useCompact2P
        );
        if (
          unit.cp === 'DUAL_1P_2BTN' ||
          unit.cp === 'DUAL_1P_3BTN' ||
          unit.cp === 'DUAL_TRACKBALL_1BTN'
        ) {
          addControlPanel(
            uGroup,
            unit.num,
            unit.cp,
            d,
            h,
            -1,
            cpMaterials,
            matRed,
            matWhite,
            matChrome,
            useCompact2P
          );
        }
      }
    }

    tagPickable(uGroup, unit.id);
    uGroup.traverse((c) => {
      if ((c as THREE.Mesh).isMesh && c !== cabShadow) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    group.add(uGroup);
    pickables.push(uGroup);

    // World-space rotated AABB for collision
    const isRot90 = Math.abs(unit.angle_deg % 180) === 90;
    const halfX = (isRot90 ? d : w) / 2;
    const halfZ = (isRot90 ? w : d) / 2;
    const pad = 0.02;
    colliders.push({
      minX: cx - halfX + pad,
      maxX: cx + halfX - pad,
      minZ: cz - halfZ + pad,
      maxZ: cz + halfZ - pad,
      tag: unit.id
    });

    // Standing approach position in front of the cabinet
    let localApproach = new THREE.Vector3(0, 0, d / 2 + 0.72);
    if (unit.cp === 'COCKPIT_WHEEL') {
      localApproach = new THREE.Vector3(-0.9, 0, 0.1);
    } else if (unit.cp === 'UPRIGHT_WHEEL') {
      localApproach = new THREE.Vector3(0, 0, d / 2 + 0.75);
    } else if (unit.num === 'EX' || unit.num === 'TR' || unit.num === 'UC') {
      localApproach = new THREE.Vector3(0, 0, d / 2 + 0.75);
    }

    const approachPos = localApproach.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    approachPos.x += cx;
    approachPos.z += cz;

    const lookTarget = new THREE.Vector3(cx, Math.min(h * 0.88, 1.25), cz);
    interactiveUnits.push({ spec: unit, group: uGroup, approachPos, lookTarget });
  }

  // 32 BLENDER TC1-46M RED-MOQUETTE CHROME-PIPE ARCADE STOOLS (InstancedMesh per sub-mesh for mobile 60fps!)
  const moquetteTex = createMoquetteCushionTexture();
  const moquetteMat = new THREE.MeshStandardMaterial({
    map: moquetteTex,
    roughness: 0.84,
    metalness: 0.0,
    envMapIntensity: 0.30
  });
  const stoolChromeMat = new THREE.MeshStandardMaterial({
    color: 0xdce0e5,
    roughness: 0.22,
    metalness: 0.90,
    envMapIntensity: 0.62
  });
  stoolGLB.scene.updateMatrixWorld(true);
  const stoolParts: { geo: THREE.BufferGeometry; mat: THREE.Material; localMat: THREE.Matrix4 }[] =
    [];
  stoolGLB.scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      let mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (m.name.includes('SeatCushion')) {
        mat = moquetteMat;
      } else if (
        m.name.includes('PipeFrame') ||
        m.name.includes('SideBrace') ||
        m.name.includes('UnderRail')
      ) {
        mat = stoolChromeMat;
      }
      stoolParts.push({
        geo: m.geometry,
        mat,
        localMat: m.matrixWorld.clone()
      });
    }
  });

  // Deterministic organic lived-in jitter (matching 1987_photo.png: casually angled & slightly offset, not rigidly lined up!)
  const stoolTransforms: THREE.Matrix4[] = STOOLS_MM.map((stool, idx) => {
    let h = (idx + 1) * 2654435761;
    for (let i = 0; i < stool.id.length; i++) {
      h = Math.imul(h ^ stool.id.charCodeAt(i), 1597334677);
    }
    const r1 = ((h >>> 0) % 1000) / 1000;
    const r2 = (((h >>> 10) ^ (idx * 31337)) >>> 0) % 1000 / 1000;
    const r3 = (((h >>> 19) ^ (idx * 7919)) >>> 0) % 1000 / 1000;

    // Natural casual yaw (-24 deg .. +24 deg) + subtle X/Z push/pull (±48 mm)
    const yaw = (r1 - 0.5) * 0.84;
    const dx = (r2 - 0.5) * 0.095;
    const dz = (r3 - 0.5) * 0.090;

    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    m.compose(
      new THREE.Vector3(mmToM(stool.x_mm) + dx, 0, mmToM(stool.y_mm) + dz),
      q,
      new THREE.Vector3(1, 1, 1)
    );
    return m;
  });

  const stoolCount = STOOLS_MM.length;
  const instanceMat = new THREE.Matrix4();

  for (const part of stoolParts) {
    const inst = new THREE.InstancedMesh(part.geo, part.mat, stoolCount);
    stoolTransforms.forEach((worldMat, idx) => {
      instanceMat.multiplyMatrices(worldMat, part.localMat);
      inst.setMatrixAt(idx, instanceMat);
    });
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  }

  // Subtle floor contact shadow disc beneath every TC1-46M stool
  const stoolShadowGeo = new THREE.PlaneGeometry(0.56, 0.58);
  stoolShadowGeo.rotateX(-Math.PI / 2);
  const stoolShadows = new THREE.InstancedMesh(stoolShadowGeo, contactShadowMat, stoolCount);
  const shadowLift = new THREE.Matrix4().makeTranslation(0, 0.005, 0);
  stoolTransforms.forEach((worldMat, idx) => {
    instanceMat.multiplyMatrices(worldMat, shadowLift);
    stoolShadows.setMatrixAt(idx, instanceMat);
  });
  stoolShadows.instanceMatrix.needsUpdate = true;
  group.add(stoolShadows);

  // Black round steel-pipe stacking stool placed in the gap between #10 and the booth!
  const roundStool = roundStoolGLB.scene.clone(true);
  roundStool.position.set(mmToM(ROUND_STOOL_MM.x_mm), 0, mmToM(ROUND_STOOL_MM.y_mm));
  roundStool.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  group.add(roundStool);
  const roundShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), contactShadowMat);
  roundShadow.rotation.x = -Math.PI / 2;
  roundShadow.position.set(mmToM(ROUND_STOOL_MM.x_mm), 0.005, mmToM(ROUND_STOOL_MM.y_mm));
  group.add(roundShadow);

  return { group, interactiveUnits, pickables, colliders };
}
