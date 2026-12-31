import './planner.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import layoutRaw from '../layout.json';
import type { LayoutData } from './types/layout';
import { ROUND_STOOL_MM, STOOLS_MM, angleDegToRotY, mmToM } from './types/layout';
import { createParquetFloorTexture } from './scene/textures';

const layout = layoutRaw as unknown as LayoutData;

interface PlannerItem {
  id: string;
  label: string;
  kind: 'unit' | 'stool' | 'roundStool' | 'pillar' | 'human';
  wM: number;
  dM: number;
  hM: number;
  angleDeg: number;
  group: THREE.Group;
  bodyMesh: THREE.Mesh;
  outlineMesh: THREE.LineSegments;
  labelEl: HTMLDivElement | null;
  showLabelByDefault: boolean;
}

const canvas = document.getElementById('planner-canvas') as HTMLCanvasElement;
const labelsLayer = document.getElementById('labels-layer') as HTMLElement;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdce2e8);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 80);
camera.position.set(14.5, 13.5, 11.8);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(8.2, 0.4, 2.6);
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.minDistance = 2.0;
controls.maxDistance = 32.0;
controls.update();

// Bright architectural daylight lighting (like a dollhouse floorplan viewer)
scene.add(new THREE.AmbientLight(0xffffff, 0.72));
const sun = new THREE.DirectionalLight(0xfff9ee, 0.95);
sun.position.set(14, 18, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -12;
sun.shadow.camera.right = 14;
sun.shadow.camera.top = 10;
sun.shadow.camera.bottom = -10;
sun.shadow.bias = -0.0008;
scene.add(sun);

// Infinite subtle architectural desk ground plane
const deskPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(80, 80),
  new THREE.MeshStandardMaterial({ color: 0xd2d8de, roughness: 0.95 })
);
deskPlane.rotation.x = -Math.PI / 2;
deskPlane.position.set(9, -0.04, 2.6);
deskPlane.receiveShadow = true;
scene.add(deskPlane);

// Build Cutaway Architectural Shell (L-shape 18.5m x 5.2m, cut walls at 1.45m height!)
const archGroup = new THREE.Group();
scene.add(archGroup);

const WALL_H = 1.45;
const WALL_T = 0.12;
const floorTex = createParquetFloorTexture();
floorTex.repeat.set(14, 6);
const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75 });
const cutWallMat = new THREE.MeshStandardMaterial({ color: 0xe6e2d8, roughness: 0.85 });
const wallTopMat = new THREE.MeshStandardMaterial({ color: 0x3b3f45, roughness: 0.7 });
const boothFloorMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c5, roughness: 0.9 });
const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9aa2a8, roughness: 0.9 });
const toiletFloorMat = new THREE.MeshStandardMaterial({ color: 0x8cc0a8, roughness: 0.7 });

// Main floor (0..11.5 x 0..5.2) + Corridor floor (11.5..18.5 x 3.2..5.2)
const fMain = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 5.2), floorMat);
fMain.rotation.x = -Math.PI / 2;
fMain.position.set(5.75, 0, 2.6);
fMain.receiveShadow = true;
archGroup.add(fMain);

const fCorr = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.0), floorMat);
fCorr.rotation.x = -Math.PI / 2;
fCorr.position.set(15.0, 0, 4.2);
fCorr.receiveShadow = true;
archGroup.add(fCorr);

// Subtle 50cm floor grid overlay
const gridLines: number[] = [];
for (let x = 0; x <= 18.5; x += 0.5) {
  const zMin = x <= 11.5 ? 0 : 3.2;
  gridLines.push(x, 0.004, zMin, x, 0.004, 5.2);
}
for (let z = 0; z <= 5.2; z += 0.5) {
  const xMax = z < 3.2 ? 11.5 : 18.5;
  gridLines.push(0, 0.004, z, xMax, 0.004, z);
}
const gridGeo = new THREE.BufferGeometry();
gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridLines, 3));
archGroup.add(
  new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.14 }))
);

function addCutWall(x1: number, z1: number, x2: number, z2: number, h = WALL_H, t = WALL_T) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  if (len < 0.01) return;
  const mats = [cutWallMat, cutWallMat, wallTopMat, cutWallMat, cutWallMat, cutWallMat];
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, t), mats);
  m.position.set((x1 + x2) / 2, h / 2, (z1 + z2) / 2);
  m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
  m.castShadow = true;
  m.receiveShadow = true;
  archGroup.add(m);
}

// Perimeter L-walls from layout.room_polygon_mm
const poly = layout.room_polygon_mm;
for (let i = 0; i < poly.length; i++) {
  const [ax, ay] = poly[i];
  const [bx, by] = poly[(i + 1) % poly.length];
  addCutWall(mmToM(ax), mmToM(ay), mmToM(bx), mmToM(by));
}

// Booth (小部屋)
const booth = layout.architecture_mm.booth;
const bx = mmToM(booth.x);
const bw = mmToM(booth.w);
const bd = mmToM(booth.d);
const boothFl = new THREE.Mesh(new THREE.PlaneGeometry(bw, bd), boothFloorMat);
boothFl.rotation.x = -Math.PI / 2;
boothFl.position.set(bx + bw / 2, 0.005, bd / 2);
archGroup.add(boothFl);
addCutWall(bx, 0, bx, bd, WALL_H, 0.08);
addCutWall(bx, bd, bx + bw, bd, WALL_H, 0.08);

// Landing, Sliding Door, Stairs, Toilet
const landing = layout.architecture_mm.landing;
const lx = mmToM(landing.x);
const lz = mmToM(landing.y);
const lw = mmToM(landing.w);
const ld = mmToM(landing.d);
const landFl = new THREE.Mesh(new THREE.PlaneGeometry(lw, ld), concreteMat);
landFl.rotation.x = -Math.PI / 2;
landFl.position.set(lx + lw / 2, 0.005, lz + ld / 2);
archGroup.add(landFl);
addCutWall(lx, lz, lx, 5.2, WALL_H, 0.08);
addCutWall(lx, lz, lx + 0.2, lz, WALL_H, 0.08);
addCutWall(lx + 1.2, lz, 17.72, lz, WALL_H, 0.08);

// Wooden sliding door indicator
const sdMesh = new THREE.Mesh(
  new THREE.BoxGeometry(1.0, 1.25, 0.05),
  new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 })
);
sdMesh.position.set(lx + 0.7, 0.625, lz);
archGroup.add(sdMesh);

// Stairs (12 treads)
const stairs = layout.architecture_mm.stairs;
const sx = mmToM(stairs.x);
const sz = mmToM(stairs.y);
const sw = mmToM(stairs.w);
const sdM = mmToM(stairs.d);
for (let s = 0; s < 12; s++) {
  const stepH = ((s + 1) / 12) * 1.4;
  const tread = new THREE.Mesh(new THREE.BoxGeometry(sw / 12 - 0.01, stepH, sdM - 0.04), concreteMat);
  tread.position.set(sx + (s + 0.5) * (sw / 12), stepH / 2, sz + sdM / 2);
  tread.castShadow = true;
  tread.receiveShadow = true;
  archGroup.add(tread);
}

// Under-stairs toilet floor marker
const tFl = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.86), toiletFloorMat);
tFl.rotation.x = -Math.PI / 2;
tFl.position.set(17.725, 0.006, 4.73);
archGroup.add(tFl);

// Compass markers matching user's convention: Top(-Z)=西, Right(+X)=北 N, Bottom(+Z)=東, Left(-X)=南
const compassPoints: { text: string; pos: THREE.Vector3; isNorth?: boolean }[] = [
  { text: '西', pos: new THREE.Vector3(5.8, 0.2, -0.8) },
  { text: '東', pos: new THREE.Vector3(5.8, 0.2, 6.0) },
  { text: '南（奥壁）', pos: new THREE.Vector3(-1.0, 0.2, 2.6) },
  { text: '北 N（入口側）', pos: new THREE.Vector3(19.6, 0.2, 4.2), isNorth: true }
];
const compassEls = compassPoints.map((cp) => {
  const el = document.createElement('div');
  el.className = `pl-label is-compass${cp.isNorth ? ' is-compass-n' : ''}`;
  el.textContent = cp.text;
  labelsLayer.appendChild(el);
  return { ...cp, el };
});

// Interactive draggable items
const items: PlannerItem[] = [];
const dragGroup = new THREE.Group();
scene.add(dragGroup);

let selectedItem: PlannerItem | null = null;
let snapEnabled = true;
let labelsVisible = true;
let itemSeq = 1;

function makeItemColor(kind: PlannerItem['kind'], id: string): number {
  if (kind === 'pillar') return 0xd4cec2;
  if (kind === 'stool') return 0xd6362e;
  if (kind === 'roundStool') return 0x26292e;
  if (kind === 'human') return 0x1d4ed8;
  if (id === 'unit-15') return 0xd93829;
  if (id === 'unit-14') return 0xb8c2cc;
  if (id === 'unit-27') return 0x2563eb;
  if (id === 'unit-28') return 0x16a34a;
  if (id === 'unit-UC') return 0xc9251e;
  if (id === 'unit-EX') return 0xe2e8f0;
  if (id === 'unit-TR') return 0x38bdf8;
  return 0x475569;
}

function createPlannerItem(opts: {
  id: string;
  label: string;
  kind: PlannerItem['kind'];
  xM: number;
  zM: number;
  wM: number;
  dM: number;
  hM: number;
  angleDeg: number;
  showLabelByDefault: boolean;
}): PlannerItem {
  const g = new THREE.Group();
  g.position.set(opts.xM, 0, opts.zM);
  g.rotation.y = angleDegToRotY(opts.angleDeg);

  const color = makeItemColor(opts.kind, opts.id);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.12 });

  let bodyMesh: THREE.Mesh;
  if (opts.kind === 'human') {
    // 170cm human scale figure (matching the user's reference JPEG!)
    bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(opts.wM, opts.hM * 0.65, opts.dM), mat);
    bodyMesh.position.y = opts.hM * 0.45;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.6 })
    );
    head.position.y = opts.hM - 0.11;
    g.add(head);
  } else if (opts.kind === 'roundStool') {
    bodyMesh = new THREE.Mesh(new THREE.CylinderGeometry(opts.wM / 2, opts.wM / 2, opts.hM, 16), mat);
    bodyMesh.position.y = opts.hM / 2;
  } else {
    bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(opts.wM, opts.hM, opts.dM), mat);
    bodyMesh.position.y = opts.hM / 2;
    // Front direction stripe on cabinets so facing orientation is obvious
    if (opts.kind === 'unit') {
      const frontBar = new THREE.Mesh(
        new THREE.BoxGeometry(opts.wM * 0.65, 0.04, 0.04),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      frontBar.position.set(0, opts.hM + 0.02, opts.dM / 2 - 0.03);
      g.add(frontBar);
    }
  }
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  g.add(bodyMesh);

  const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(opts.wM + 0.02, opts.hM + 0.02, opts.dM + 0.02));
  const outlineMesh = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: 0xd93829 })
  );
  outlineMesh.position.y = opts.hM / 2;
  outlineMesh.visible = false;
  g.add(outlineMesh);

  const labelEl = document.createElement('div');
  labelEl.className = 'pl-label';
  labelEl.textContent = opts.label;
  labelsLayer.appendChild(labelEl);

  const item: PlannerItem = {
    id: opts.id,
    label: opts.label,
    kind: opts.kind,
    wM: opts.wM,
    dM: opts.dM,
    hM: opts.hM,
    angleDeg: opts.angleDeg,
    group: g,
    bodyMesh,
    outlineMesh,
    labelEl,
    showLabelByDefault: opts.showLabelByDefault
  };

  g.traverse((c) => {
    c.userData.plannerItem = item;
  });
  dragGroup.add(g);
  items.push(item);
  return item;
}

function populateInitialItems() {
  // Clear existing
  for (const it of items) {
    dragGroup.remove(it.group);
    it.labelEl?.remove();
  }
  items.length = 0;

  // All 28 units + EX/TR/UC
  for (const u of layout.units) {
    const prefix = typeof u.num === 'number' ? `#${String(u.num).padStart(2, '0')}` : `#${u.num}`;
    createPlannerItem({
      id: u.id,
      label: `${prefix} ${u.title.replace(/（.*）/, '')}`,
      kind: 'unit',
      xM: mmToM(u.x_mm),
      zM: mmToM(u.y_mm),
      wM: mmToM(u.w_mm),
      dM: mmToM(u.d_mm),
      hM: mmToM(u.h_mm),
      angleDeg: u.angle_deg,
      showLabelByDefault: true
    });
  }

  // Central Pillar (draggable!)
  const p = layout.architecture_mm.pillar;
  createPlannerItem({
    id: 'pillar',
    label: '柱',
    kind: 'pillar',
    xM: mmToM(p.x + p.w / 2),
    zM: mmToM(p.y + p.d / 2),
    wM: mmToM(p.w),
    dM: mmToM(p.d),
    hM: 1.55,
    angleDeg: 0,
    showLabelByDefault: true
  });

  // Red stools
  for (const s of STOOLS_MM) {
    createPlannerItem({
      id: s.id,
      label: s.id,
      kind: 'stool',
      xM: mmToM(s.x_mm),
      zM: mmToM(s.y_mm),
      wM: 0.34,
      dM: 0.34,
      hM: 0.43,
      angleDeg: 0,
      showLabelByDefault: false
    });
  }

  // Black round pipe stool
  createPlannerItem({
    id: ROUND_STOOL_MM.id,
    label: '丸椅子',
    kind: 'roundStool',
    xM: mmToM(ROUND_STOOL_MM.x_mm),
    zM: mmToM(ROUND_STOOL_MM.y_mm),
    wM: 0.33,
    dM: 0.33,
    hM: 0.45,
    angleDeg: 0,
    showLabelByDefault: true
  });

  // 170cm Human scale figure standing in aisle (matching the reference JPEG!)
  createPlannerItem({
    id: 'human-170',
    label: '男性 170cm',
    kind: 'human',
    xM: 9.6,
    zM: 1.65,
    wM: 0.44,
    dM: 0.28,
    hM: 1.70,
    angleDeg: 90,
    showLabelByDefault: true
  });
}

populateInitialItems();

// Inspector UI elements
const selNameEl = document.getElementById('sel-name') as HTMLElement;
const selHintEl = document.getElementById('sel-hint') as HTMLElement;
const selControlsEl = document.getElementById('sel-controls') as HTMLElement;
const inpW = document.getElementById('inp-w') as HTMLInputElement;
const inpD = document.getElementById('inp-d') as HTMLInputElement;
const inpH = document.getElementById('inp-h') as HTMLInputElement;
const inpRot = document.getElementById('inp-rot') as HTMLInputElement;
const selClearanceEl = document.getElementById('sel-clearance') as HTMLElement;
const selPosEl = document.getElementById('sel-pos') as HTMLElement;

function updateInspector() {
  if (!selectedItem) {
    selNameEl.textContent = 'オブジェクトをクリックして選択';
    selHintEl.hidden = false;
    selControlsEl.hidden = true;
    return;
  }
  const it = selectedItem;
  selNameEl.textContent = it.label;
  selHintEl.hidden = true;
  selControlsEl.hidden = false;
  inpW.value = String(Math.round(it.wM * 100));
  inpD.value = String(Math.round(it.dM * 100));
  inpH.value = String(Math.round(it.hM * 100));
  inpRot.value = String(Math.round(it.angleDeg));

  const isRot90 = Math.abs(Math.round(it.angleDeg) % 180) === 90;
  const hx = (isRot90 ? it.dM : it.wM) / 2;
  const hz = (isRot90 ? it.wM : it.dM) / 2;
  const cx = it.group.position.x;
  const cz = it.group.position.z;
  const southGap = Math.max(0, Math.round((cx - hx) * 100));
  const westGap = Math.max(0, Math.round((cz - hz) * 100));
  const eastGap = Math.max(0, Math.round((5.2 - (cz + hz)) * 100));
  selClearanceEl.textContent = `壁空き(cm): 南(奥)${southGap} / 西(上)${westGap} / 東(下)${eastGap}`;
  selPosEl.textContent = `位置 x=${cx.toFixed(2)}m, z=${cz.toFixed(2)}m (${Math.round(cx * 1000)}, ${Math.round(cz * 1000)} mm)`;
}

function selectItem(it: PlannerItem | null) {
  if (selectedItem) {
    selectedItem.outlineMesh.visible = false;
    selectedItem.labelEl?.classList.remove('is-selected');
  }
  selectedItem = it;
  if (selectedItem) {
    selectedItem.outlineMesh.visible = true;
    selectedItem.labelEl?.classList.add('is-selected');
  }
  updateInspector();
}

function applyDimensionsFromInputs() {
  if (!selectedItem) return;
  const wM = Math.max(0.1, Number(inpW.value) / 100);
  const dM = Math.max(0.1, Number(inpD.value) / 100);
  const hM = Math.max(0.1, Number(inpH.value) / 100);
  const rot = Number(inpRot.value) || 0;
  selectedItem.wM = wM;
  selectedItem.dM = dM;
  selectedItem.hM = hM;
  selectedItem.angleDeg = ((rot % 360) + 360) % 360;
  selectedItem.group.rotation.y = angleDegToRotY(selectedItem.angleDeg);

  if (selectedItem.kind !== 'human' && selectedItem.kind !== 'roundStool') {
    selectedItem.bodyMesh.geometry.dispose();
    selectedItem.bodyMesh.geometry = new THREE.BoxGeometry(wM, hM, dM);
    selectedItem.bodyMesh.position.y = hM / 2;
  }
  selectedItem.outlineMesh.geometry.dispose();
  selectedItem.outlineMesh.geometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(wM + 0.02, hM + 0.02, dM + 0.02));
  selectedItem.outlineMesh.position.y = hM / 2;
  updateInspector();
}

for (const inp of [inpW, inpD, inpH, inpRot]) {
  inp.addEventListener('change', applyDimensionsFromInputs);
}

document.getElementById('btn-rot90')!.addEventListener('click', () => {
  if (!selectedItem) return;
  inpRot.value = String((selectedItem.angleDeg + 90) % 360);
  applyDimensionsFromInputs();
});

document.getElementById('btn-dup')!.addEventListener('click', () => {
  if (!selectedItem) return;
  const copy = createPlannerItem({
    id: `${selectedItem.id}-copy-${itemSeq++}`,
    label: `${selectedItem.label} (複製)`,
    kind: selectedItem.kind,
    xM: selectedItem.group.position.x + 0.45,
    zM: selectedItem.group.position.z + 0.45,
    wM: selectedItem.wM,
    dM: selectedItem.dM,
    hM: selectedItem.hM,
    angleDeg: selectedItem.angleDeg,
    showLabelByDefault: selectedItem.showLabelByDefault
  });
  selectItem(copy);
});

document.getElementById('btn-del')!.addEventListener('click', () => {
  if (!selectedItem) return;
  const idx = items.indexOf(selectedItem);
  if (idx >= 0) items.splice(idx, 1);
  dragGroup.remove(selectedItem.group);
  selectedItem.labelEl?.remove();
  selectItem(null);
});

document.getElementById('btn-desel')!.addEventListener('click', () => selectItem(null));

document.getElementById('add-table')!.addEventListener('click', () => {
  const it = createPlannerItem({
    id: `custom-table-${itemSeq++}`,
    label: `追加テーブル`,
    kind: 'unit',
    xM: 6.0,
    zM: 1.6,
    wM: 0.86,
    dM: 0.56,
    hM: 0.63,
    angleDeg: 0,
    showLabelByDefault: true
  });
  selectItem(it);
});

document.getElementById('add-stool')!.addEventListener('click', () => {
  const it = createPlannerItem({
    id: `custom-stool-${itemSeq++}`,
    label: `追加椅子`,
    kind: 'stool',
    xM: 6.0,
    zM: 2.2,
    wM: 0.34,
    dM: 0.34,
    hM: 0.43,
    angleDeg: 0,
    showLabelByDefault: false
  });
  selectItem(it);
});

document.getElementById('add-human')!.addEventListener('click', () => {
  const it = createPlannerItem({
    id: `custom-human-${itemSeq++}`,
    label: `男性 170cm`,
    kind: 'human',
    xM: 8.5,
    zM: 3.6,
    wM: 0.44,
    dM: 0.28,
    hM: 1.7,
    angleDeg: 90,
    showLabelByDefault: true
  });
  selectItem(it);
});

document.getElementById('btn-reset')!.addEventListener('click', () => {
  selectItem(null);
  populateInitialItems();
});

document.getElementById('btn-export')!.addEventListener('click', () => {
  const exported = {
    exported_at: new Date().toISOString(),
    items: items.map((it) => ({
      id: it.id,
      label: it.label,
      kind: it.kind,
      x_mm: Math.round(it.group.position.x * 1000),
      y_mm: Math.round(it.group.position.z * 1000),
      w_mm: Math.round(it.wM * 1000),
      d_mm: Math.round(it.dM * 1000),
      h_mm: Math.round(it.hM * 1000),
      angle_deg: Math.round(it.angleDeg)
    }))
  };
  const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mickey_custom_layout.json';
  a.click();
  URL.revokeObjectURL(a.href);
});

// Camera shortcuts & toggles
document.getElementById('cam-iso')!.addEventListener('click', () => {
  camera.position.set(14.5, 13.5, 11.8);
  controls.target.set(8.2, 0.4, 2.6);
  controls.update();
});
document.getElementById('cam-top')!.addEventListener('click', () => {
  camera.position.set(9.0, 21.0, 2.65);
  controls.target.set(9.0, 0, 2.6);
  controls.update();
});
document.getElementById('cam-1987')!.addEventListener('click', () => {
  camera.position.set(10.8, 2.3, 2.8);
  controls.target.set(3.0, 0.8, 2.6);
  controls.update();
});

const btnSnap = document.getElementById('btn-snap') as HTMLButtonElement;
btnSnap.addEventListener('click', () => {
  snapEnabled = !snapEnabled;
  btnSnap.classList.toggle('is-on', snapEnabled);
  btnSnap.textContent = snapEnabled ? 'スナップ: 5cm' : 'スナップ: OFF';
});

const btnLabels = document.getElementById('btn-labels') as HTMLButtonElement;
btnLabels.addEventListener('click', () => {
  labelsVisible = !labelsVisible;
  btnLabels.classList.toggle('is-on', labelsVisible);
});

// Pointer drag-on-floorplane interaction
const raycaster = new THREE.Raycaster();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const dragOffset = new THREE.Vector3();
const hitPt = new THREE.Vector3();
let draggingItem: PlannerItem | null = null;

function getNDC(e: PointerEvent): THREE.Vector2 {
  const r = canvas.getBoundingClientRect();
  return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
}

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  raycaster.setFromCamera(getNDC(e), camera);
  const hits = raycaster.intersectObjects(dragGroup.children, true);
  if (hits.length > 0) {
    const it = hits[0].object.userData.plannerItem as PlannerItem | undefined;
    if (it) {
      selectItem(it);
      draggingItem = it;
      controls.enabled = false;
      if (raycaster.ray.intersectPlane(floorPlane, hitPt)) {
        dragOffset.copy(it.group.position).sub(hitPt);
      }
      canvas.setPointerCapture(e.pointerId);
    }
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!draggingItem) return;
  raycaster.setFromCamera(getNDC(e), camera);
  if (raycaster.ray.intersectPlane(floorPlane, hitPt)) {
    let nx = hitPt.x + dragOffset.x;
    let nz = hitPt.z + dragOffset.z;
    if (snapEnabled) {
      nx = Math.round(nx / 0.05) * 0.05;
      nz = Math.round(nz / 0.05) * 0.05;
    }
    draggingItem.group.position.x = THREE.MathUtils.clamp(nx, 0.1, 18.4);
    draggingItem.group.position.z = THREE.MathUtils.clamp(nz, 0.1, 5.1);
    updateInspector();
  }
});

const stopDrag = () => {
  if (draggingItem) {
    draggingItem = null;
    controls.enabled = true;
  }
};
canvas.addEventListener('pointerup', stopDrag);
canvas.addEventListener('pointercancel', stopDrag);

window.addEventListener('keydown', (e) => {
  if ((e.key === 'r' || e.key === 'R') && selectedItem && document.activeElement?.tagName !== 'INPUT') {
    inpRot.value = String((selectedItem.angleDeg + 90) % 360);
    applyDimensionsFromInputs();
  } else if (e.key === 'Escape') {
    selectItem(null);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const projVec = new THREE.Vector3();
function updateLabels() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (const cp of compassEls) {
    projVec.copy(cp.pos).project(camera);
    if (projVec.z > 1) {
      cp.el.style.display = 'none';
    } else {
      cp.el.style.display = 'block';
      cp.el.style.left = `${(projVec.x * 0.5 + 0.5) * w}px`;
      cp.el.style.top = `${(-projVec.y * 0.5 + 0.5) * h}px`;
    }
  }
  for (const it of items) {
    if (!it.labelEl) continue;
    const visible = labelsVisible && (it.showLabelByDefault || it === selectedItem);
    if (!visible) {
      it.labelEl.style.display = 'none';
      continue;
    }
    projVec.set(it.group.position.x, it.hM + 0.14, it.group.position.z).project(camera);
    if (projVec.z > 1) {
      it.labelEl.style.display = 'none';
    } else {
      it.labelEl.style.display = 'block';
      it.labelEl.style.left = `${(projVec.x * 0.5 + 0.5) * w}px`;
      it.labelEl.style.top = `${(-projVec.y * 0.5 + 0.5) * h}px`;
    }
  }
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
  updateLabels();
}
animate();
