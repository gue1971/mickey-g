import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import layoutRaw from '../layout.json';
import type { LayoutData } from './types/layout';
import { CP_LABELS } from './types/layout';
import { buildArchitecture } from './scene/architecture';
import { buildCabinets, type InteractiveUnit } from './scene/cabinets';
import { FirstPersonNavigator } from './controls/navigation';
import { TOUR_DURATION, sampleTourPose } from './controls/tour';
import { Minimap } from './ui/minimap';

const layout = layoutRaw as unknown as LayoutData;

// 1. Renderer setup (60fps mobile-optimized)
const canvas = document.getElementById('scene-canvas') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// 2. Scene, Environment (for realistic chrome/glass reflections), & Camera
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x14110e);
scene.fog = new THREE.FogExp2(0x1a1510, 0.022);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(
  62,
  window.innerWidth / window.innerHeight,
  0.08,
  40
);

// Selective photographic bloom post-processing (fluorescent tubes & CRT glow, 60fps-tuned!)
const composer = new EffectComposer(renderer);
composer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.26, // subtle film halation strength
  0.42, // soft radius
  0.94  // threshold: only bright fluorescent tubes & emissive CRT highlights bloom
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// 3. Cozy, warm-dim 1987 Showa basement fluorescent lighting (matching colorized 1987 photo!)
const hemiLight = new THREE.HemisphereLight(0xfce6c2, 0x1e1610, 0.48);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffe7be, 0.34);
dirLight.position.set(7.5, 4.8, 3.2);
dirLight.target.position.set(6.5, 0, 3.3);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 0.5;
dirLight.shadow.camera.far = 18;
dirLight.shadow.camera.left = -9;
dirLight.shadow.camera.right = 9;
dirLight.shadow.camera.top = 5;
dirLight.shadow.camera.bottom = -5;
dirLight.shadow.bias = -0.0012;
dirLight.shadow.normalBias = 0.02;
scene.add(dirLight);
scene.add(dirLight.target);

// Natural warm 40W fluorescent lights positioned directly under the REAL ceiling fixture rows
// (zero phantom round light spots in the empty middle of the ceiling!)
const fluorLightPositions: [number, number, number][] = [
  [1.8, 1.50, 0.92],
  [4.7, 1.50, 0.92],
  [7.6, 1.50, 0.92],
  [1.8, 3.70, 0.92],
  [4.7, 3.70, 0.92],
  [7.6, 3.70, 0.92],
  [13.1, 3.45, 1.30]
];
for (const [lx, lz, intensity] of fluorLightPositions) {
  const pl = new THREE.PointLight(0xffefd4, intensity, 8.0, 1.5);
  pl.position.set(lx, 2.12, lz);
  scene.add(pl);
}

// 4. Build Architecture & All 28 Units + 32 Stools (Blender GLB assets!)
const arch = buildArchitecture(layout);
scene.add(arch.group);

const cabs = await buildCabinets(layout);
scene.add(cabs.group);

// 5. HUD elements
const unitActionBtn = document.getElementById('unit-action-btn') as HTMLButtonElement;
const unitActionNum = document.getElementById('unit-action-num') as HTMLElement;
const unitActionTitle = document.getElementById('unit-action-title') as HTMLElement;
const unitCard = document.getElementById('unit-card') as HTMLElement;
const unitNumEl = document.getElementById('unit-num') as HTMLElement;
const unitTitleEl = document.getElementById('unit-title') as HTMLElement;
const unitMetaEl = document.getElementById('unit-meta') as HTMLElement;
const unitInstWrap = document.getElementById('unit-inst-wrap') as HTMLElement;
const unitInstImg = document.getElementById('unit-inst-img') as HTMLImageElement;
const unitRotationEl = document.getElementById('unit-rotation') as HTMLElement;
const unitCardClose = document.getElementById('unit-card-close') as HTMLButtonElement;
const btnTour = document.getElementById('btn-tour') as HTMLButtonElement;
const btnDoor = document.getElementById('btn-door') as HTMLButtonElement;
const btnRosterToggle = document.getElementById('btn-roster-toggle') as HTMLButtonElement;
const btnMapToggle = document.getElementById('btn-map-toggle') as HTMLButtonElement;
const rosterModal = document.getElementById('roster-modal') as HTMLElement;
const rosterClose = document.getElementById('roster-close') as HTMLButtonElement;
const rosterTbody = document.getElementById('roster-tbody') as HTMLElement;
const minimapPanel = document.getElementById('minimap-panel') as HTMLElement;
const minimapCanvas = document.getElementById('minimap-canvas') as HTMLCanvasElement;
const hudCoords = document.getElementById('hud-coords') as HTMLElement;
const hudFps = document.getElementById('hud-fps') as HTMLElement;
const hudHintText = document.getElementById('hud-hint-text') as HTMLElement;

let selectedUnitId: string | null = null;
let clickedUnit: InteractiveUnit | null = null;
let activePromptUnit: InteractiveUnit | null = null;

function formatUnitNum(num: number | string): string {
  return typeof num === 'number' ? `#${String(num).padStart(2, '0')}` : `#${num}`;
}

function updateUnitActionButton(unit: InteractiveUnit | null) {
  activePromptUnit = unit;
  if (!unit || !unitCard.hidden || tourPlaying) {
    unitActionBtn.hidden = true;
    return;
  }
  unitActionNum.textContent = formatUnitNum(unit.spec.num);
  unitActionTitle.textContent = unit.spec.title;
  unitActionBtn.hidden = false;
}

function findNearbyUnit(): InteractiveUnit | null {
  // Only show B1F cabinet prompts when on the B1F floor
  if (navigator.position.y > 2.3) return null;

  // If the user explicitly clicked a cabinet, keep it as the prompt target while near or approaching it
  if (clickedUnit) {
    const cx = clickedUnit.spec.x_mm / 1000;
    const cz = clickedUnit.spec.y_mm / 1000;
    const dist = Math.hypot(navigator.position.x - cx, navigator.position.z - cz);
    if (dist <= 1.85) {
      return clickedUnit;
    }
    if (dist > 2.4) {
      clickedUnit = null;
    }
  }

  // Otherwise pick the closest cabinet within natural standing distance (1.35m)
  let best: InteractiveUnit | null = null;
  let bestDist = 1.35;
  for (const u of cabs.interactiveUnits) {
    const cx = u.spec.x_mm / 1000;
    const cz = u.spec.y_mm / 1000;
    const dist = Math.hypot(navigator.position.x - cx, navigator.position.z - cz);
    if (dist < bestDist) {
      bestDist = dist;
      best = u;
    }
  }
  return best;
}

function showUnitCard(unit: InteractiveUnit | null) {
  if (!unit) {
    selectedUnitId = null;
    unitCard.hidden = true;
    updateUnitActionButton(findNearbyUnit());
    return;
  }
  const s = unit.spec;
  selectedUnitId = s.id;
  unitNumEl.textContent = formatUnitNum(s.num);
  unitTitleEl.textContent = s.title;

  const cpLabel = s.cp ? CP_LABELS[s.cp] ?? s.cp : '什器・設備';
  const dimText = `${s.w_mm} × ${s.d_mm} × ${s.h_mm} mm / (${Math.round(s.x_mm)}, ${Math.round(s.y_mm)})`;
  unitMetaEl.textContent = `${cpLabel} ・ ${dimText}`;

  if (s.inst.length > 0) {
    unitInstImg.src = `./textures/inst/${s.inst[0]}`;
    unitInstWrap.hidden = false;
  } else {
    unitInstWrap.hidden = true;
  }

  if (s.drinks && s.drinks.length > 0) {
    unitRotationEl.textContent = `4本構成: ${s.drinks.join(' / ')}`;
    unitRotationEl.hidden = false;
  } else if (s.rotation.length > 0) {
    unitRotationEl.textContent = `当時の入替歴: ${s.rotation.join(' → ')}`;
    unitRotationEl.hidden = false;
  } else {
    unitRotationEl.hidden = true;
  }

  unitCard.hidden = false;
  unitActionBtn.hidden = true;
}

unitCardClose.addEventListener('click', () => showUnitCard(null));
unitActionBtn.addEventListener('click', () => {
  if (activePromptUnit) {
    showUnitCard(activePromptUnit);
  }
});

function updateDoorButton(isOpen: boolean) {
  btnDoor.textContent = isOpen ? '引き戸: 開' : '引き戸: 閉';
}

// 6. Navigation & Minimap
const navigator = new FirstPersonNavigator(
  camera,
  canvas,
  arch.floorMeshes,
  cabs.pickables,
  cabs.interactiveUnits,
  [...arch.colliders, ...cabs.colliders],
  arch.f1Colliders,
  arch.slidingDoor,
  {
    onSelectUnit: (u) => {
      clickedUnit = u;
      // Do NOT auto-open the detail window; just close any open card and show the open button once nearby
      if (u) {
        selectedUnitId = u.spec.id;
        unitCard.hidden = true;
      } else {
        showUnitCard(null);
      }
    },
    onDoorToggled: (isOpen) => updateDoorButton(isOpen)
  }
);
scene.add(navigator.reticle);

const minimap = new Minimap(minimapCanvas, layout, (wx, wz) => {
  navigator.teleportToXZ(wx, wz);
});

// Preset buttons
const presetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.preset-btn'));
let tourPlaying = false;
let tourTime = 0;
let manualTourMode = false;

function stopTour() {
  if (!tourPlaying) return;
  tourPlaying = false;
  btnTour.textContent = '▶ ツアー';
}

function applyTourTime(t: number) {
  const pose = sampleTourPose(t);
  navigator.position.copy(pose.pos);
  navigator.yaw = pose.yaw;
  navigator.pitch = pose.pitch;
  camera.position.copy(pose.pos);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = pose.yaw;
  camera.rotation.x = pose.pitch;
  camera.rotation.z = 0;
}

btnTour.addEventListener('click', () => {
  if (tourPlaying) {
    stopTour();
  } else {
    showUnitCard(null);
    arch.slidingDoor.setOpen(true);
    updateDoorButton(true);
    tourTime = 0;
    tourPlaying = true;
    btnTour.textContent = '■ 停止';
  }
});

// Expose deterministic frame-stepping hook for headless video capture
const params = new URLSearchParams(window.location.search);
if (params.get('tour') === 'manual') {
  manualTourMode = true;
  arch.slidingDoor.setOpen(true);
  arch.slidingDoor.openRatio = 1;
  applyTourTime(0);
}
(window as unknown as Record<string, unknown>).__setTourTime = (t: number) => {
  manualTourMode = true;
  applyTourTime(t);
  composer.render();
  if (!minimapPanel.classList.contains('is-hidden')) {
    minimap.render(navigator.position.x, navigator.position.z, navigator.yaw, selectedUnitId);
    hudCoords.textContent = `X: ${navigator.position.x.toFixed(1)}m / Y: ${navigator.position.z.toFixed(1)}m`;
    hudFps.textContent = '60 fps';
  }
};
(window as unknown as Record<string, unknown>).__tourDuration = TOUR_DURATION;

// Cancel auto-tour on manual input
window.addEventListener('keydown', () => stopTour());
canvas.addEventListener('pointerdown', () => stopTour());

presetBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = btn.dataset.preset;
    if (!preset) return;
    stopTour();
    clickedUnit = null;
    presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    navigator.jumpToPreset(preset);
    showUnitCard(null);
  });
});

btnDoor.addEventListener('click', () => {
  arch.slidingDoor.toggle();
  updateDoorButton(arch.slidingDoor.isOpen);
});

btnMapToggle.addEventListener('click', () => {
  minimapPanel.classList.toggle('is-hidden');
});

// Populate & wire interactive game placement roster table
function getUnitZoneLabel(num: number | string): string {
  if (typeof num === 'string') return '設備・自販機';
  if (num <= 10) return '北壁列（#01〜#10）';
  if (num <= 15) return '中央島（#11〜#15）';
  if (num <= 26) return '南壁列（#16〜#26）';
  return 'レース大型（#27〜#28）';
}

const unitById = new Map(cabs.interactiveUnits.map((u) => [u.spec.id, u]));
for (const s of layout.units) {
  const tr = document.createElement('tr');
  const isFixture = typeof s.num !== 'number';
  const cpLabel = s.cp ? CP_LABELS[s.cp] ?? s.cp : '什器・設備';
  const note =
    s.drinks && s.drinks.length > 0
      ? `4本: ${s.drinks.join(' / ')}`
      : s.rotation.length > 0
        ? s.rotation.join(' → ')
        : '—';

  tr.innerHTML = `
    <td><span class="roster-num${isFixture ? ' is-fixture' : ''}">${formatUnitNum(s.num)}</span></td>
    <td><strong>${s.title}</strong></td>
    <td class="roster-zone">${getUnitZoneLabel(s.num)}</td>
    <td class="roster-cp">${cpLabel}</td>
    <td class="roster-note">${note}</td>
  `;
  tr.addEventListener('click', () => {
    const unit = unitById.get(s.id);
    if (!unit) return;
    stopTour();
    rosterModal.hidden = true;
    clickedUnit = unit;
    selectedUnitId = s.id;
    unitCard.hidden = true;
    navigator.teleportToXZ(unit.approachPos.x, unit.approachPos.z);
    navigator.lookAt(unit.lookTarget);
  });
  rosterTbody.appendChild(tr);
}

btnRosterToggle.addEventListener('click', () => {
  rosterModal.hidden = !rosterModal.hidden;
});
rosterClose.addEventListener('click', () => {
  rosterModal.hidden = true;
});
rosterModal.addEventListener('click', (e) => {
  if (e.target === rosterModal) {
    rosterModal.hidden = true;
  }
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !rosterModal.hidden) {
    rosterModal.hidden = true;
  }
});

// 7. Touch device detection & Mobile Virtual Joystick
const isTouchDevice =
  window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const joystickZone = document.getElementById('joystick-zone') as HTMLElement;
const joystickBase = document.getElementById('joystick-base') as HTMLElement;
const joystickKnob = document.getElementById('joystick-knob') as HTMLElement;

if (isTouchDevice) {
  joystickZone.classList.add('is-visible');
  hudHintText.textContent = '左スティック: 移動 ・ スワイプ: 視点 ・ 床タップ: 移動 ・ 筐体タップ: 近づく';
}
// Keep minimap collapsed by default on narrow viewports so top HUD never overlaps
if (window.innerWidth < 720) {
  minimapPanel.classList.add('is-hidden');
}

let joyPointerId = -1;
const joyRadius = 34;

joystickBase.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  joyPointerId = e.pointerId;
  joystickBase.setPointerCapture(e.pointerId);
  updateJoystickFromEvent(e);
});

joystickBase.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  e.stopPropagation();
  updateJoystickFromEvent(e);
});

const resetJoystick = (e: PointerEvent) => {
  if (e.pointerId !== joyPointerId) return;
  joyPointerId = -1;
  joystickKnob.style.transform = 'translate3d(0px, 0px, 0px)';
  navigator.setJoystick(0, 0);
};
joystickBase.addEventListener('pointerup', resetJoystick);
joystickBase.addEventListener('pointercancel', resetJoystick);

function updateJoystickFromEvent(e: PointerEvent) {
  const rect = joystickBase.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = e.clientX - cx;
  let dy = e.clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > joyRadius) {
    dx = (dx / dist) * joyRadius;
    dy = (dy / dist) * joyRadius;
  }
  joystickKnob.style.transform = `translate3d(${dx}px, ${dy}px, 0px)`;
  navigator.setJoystick(dx / joyRadius, dy / joyRadius);
}

// 8. Resize handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  composer.setSize(window.innerWidth, window.innerHeight);
});

// 9. Main 60fps loop
let lastTime = performance.now();
let frames = 0;
let fpsAccum = 0;

function animate(now: number) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  arch.slidingDoor.update(dt);
  if (manualTourMode) {
    composer.render();
    return;
  }
  if (tourPlaying) {
    tourTime += dt;
    applyTourTime(tourTime);
    if (tourTime >= TOUR_DURATION) {
      stopTour();
    }
    updateUnitActionButton(null);
  } else {
    navigator.update(dt);
    updateUnitActionButton(findNearbyUnit());
  }

  composer.render();

  // Update minimap & coordinates
  if (!minimapPanel.classList.contains('is-hidden')) {
    minimap.render(navigator.position.x, navigator.position.z, navigator.yaw, selectedUnitId);
    hudCoords.textContent = `X: ${navigator.position.x.toFixed(1)}m / Y: ${navigator.position.z.toFixed(1)}m`;
  }

  frames++;
  fpsAccum += dt;
  if (fpsAccum >= 0.5) {
    hudFps.textContent = `${Math.round(frames / fpsAccum)} fps`;
    frames = 0;
    fpsAccum = 0;
  }
}

requestAnimationFrame(animate);
