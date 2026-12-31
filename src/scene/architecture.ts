import * as THREE from 'three';
import type { AABB2D, LayoutData } from '../types/layout';
import { mmToM } from '../types/layout';
import {
  createBuntingFlagTexture,
  createCeilingTexture,
  createToiletMosaicTexture,
  createToiletWallTileTexture,
  loadTextureCached
} from './textures';
import {
  createAgedWallPBR,
  createContactShadowTexture,
  createGlowHaloTexture,
  createParquetPBR
} from './pbrTextures';

export interface SlidingDoorController {
  mesh: THREE.Group;
  isOpen: boolean;
  openRatio: number; // 0 = closed, 1 = open
  toggle: () => void;
  setOpen: (open: boolean) => void;
  update: (dt: number) => void;
  getDoorCollider: () => AABB2D | null;
}

export interface ArchitectureResult {
  group: THREE.Group;
  floorMeshes: THREE.Object3D[];
  colliders: AABB2D[];
  f1Colliders: AABB2D[];
  slidingDoor: SlidingDoorController;
}

const WALL_THICKNESS = 0.08;

function addWallBox(
  parent: THREE.Group,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  height: number,
  material: THREE.Material,
  yBottom = 0,
  thickness = WALL_THICKNESS
): THREE.Mesh {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, height, thickness), material);
  mesh.position.set((x1 + x2) / 2, yBottom + height / 2, (z1 + z2) / 2);
  mesh.rotation.y = -Math.atan2(dz, dx);
  parent.add(mesh);
  return mesh;
}

export function buildArchitecture(layout: LayoutData): ArchitectureResult {
  const group = new THREE.Group();
  group.name = 'Architecture';
  const floorMeshes: THREE.Object3D[] = [];
  const colliders: AABB2D[] = [];
  const f1Colliders: AABB2D[] = [];

  const H = mmToM(layout.store.ceiling_height_mm); // 2.5m

  // High-resolution PBR Materials
  const parquet = createParquetPBR();
  const floorMat = new THREE.MeshStandardMaterial({
    map: parquet.map,
    color: 0xbda992,
    normalMap: parquet.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: parquet.roughnessMap,
    roughness: 0.72,
    metalness: 0.06,
    envMapIntensity: 0.55
  });

  const concreteFloorMat = new THREE.MeshStandardMaterial({
    color: 0x7d7d76,
    roughness: 0.94,
    metalness: 0.02
  });

  const agedWall = createAgedWallPBR();
  const wallMat = new THREE.MeshStandardMaterial({
    map: agedWall.map,
    color: 0xe2d9c6,
    roughnessMap: agedWall.roughnessMap,
    roughness: 0.92,
    metalness: 0.0
  });

  const stairWallMat = new THREE.MeshStandardMaterial({
    color: 0xa6a49b,
    roughness: 0.95,
    metalness: 0.0
  });

  // Clean, uniform warm off-white acoustic ceiling (zero blocky L-cutout lightmap seams!)
  const ceilingMat = new THREE.MeshStandardMaterial({
    map: createCeilingTexture(),
    emissive: new THREE.Color(0x2a241c),
    roughness: 0.92,
    metalness: 0.0
  });

  const woodDarkMat = new THREE.MeshStandardMaterial({
    color: 0x6e4a2e,
    roughness: 0.7,
    metalness: 0.05
  });

  const woodMidMat = new THREE.MeshStandardMaterial({
    color: 0x8e623c,
    roughness: 0.65,
    metalness: 0.05
  });

  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0x3b352f,
    roughness: 0.8,
    metalness: 0.05
  });

  // Helper to assign exact 1:1 lightmap UV1 (u = x/18.5, v = 1 - z/5.2) to any horizontal plane
  const applyRoomLightmapUV = (mesh: THREE.Mesh, cx: number, cz: number, wM: number, dM: number) => {
    const geo = mesh.geometry as THREE.PlaneGeometry;
    const uv = geo.attributes.uv;
    const uv1Arr = new Float32Array(uv.count * 2);
    for (let i = 0; i < uv.count; i++) {
      const lu = uv.getX(i); // 0..1 along +X
      const lv = uv.getY(i); // 0..1 along local +Y
      const wx = cx - wM / 2 + lu * wM;
      // Plane rotated -PI/2 around X: local +Y maps to -Z (North); rotated +PI/2: local +Y maps to +Z (South)
      const wz = mesh.rotation.x < 0 ? cz + dM / 2 - lv * dM : cz - dM / 2 + lv * dM;
      uv1Arr[i * 2] = wx / 18.5;
      uv1Arr[i * 2 + 1] = 1.0 - wz / 5.2;
    }
    geo.setAttribute('uv1', new THREE.BufferAttribute(uv1Arr, 2));
    mesh.receiveShadow = mesh.rotation.x < 0;
  };

  // 1. L-SHAPED MAIN FLOOR & CEILING (5.2m photogrammetric width!)
  // Main hall: x=0..11.5, z=0..5.2
  const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 5.2), floorMat);
  mainFloor.rotation.x = -Math.PI / 2;
  mainFloor.position.set(5.75, 0, 2.6);
  applyRoomLightmapUV(mainFloor, 5.75, 2.6, 11.5, 5.2);
  mainFloor.name = 'floor-main';
  group.add(mainFloor);
  floorMeshes.push(mainFloor);

  // Entrance corridor floor: x=11.5..18.5, z=3.2..4.3 (and x=11.5..14.3, z=4.3..5.2)
  const corridorFloor1 = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 1.1), floorMat);
  corridorFloor1.rotation.x = -Math.PI / 2;
  corridorFloor1.position.set(15.0, 0, 3.75);
  applyRoomLightmapUV(corridorFloor1, 15.0, 3.75, 7.0, 1.1);
  corridorFloor1.name = 'floor-corridor-north';
  group.add(corridorFloor1);
  floorMeshes.push(corridorFloor1);

  const corridorFloor2 = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.9), floorMat);
  corridorFloor2.rotation.x = -Math.PI / 2;
  corridorFloor2.position.set(12.9, 0, 4.75);
  applyRoomLightmapUV(corridorFloor2, 12.9, 4.75, 2.8, 0.9);
  corridorFloor2.name = 'floor-corridor-south';
  group.add(corridorFloor2);
  floorMeshes.push(corridorFloor2);

  // Landing concrete floor: x=14.3..15.8, z=4.3..5.2 (narrow 900mm!)
  const landing = layout.architecture_mm.landing;
  const landingW = mmToM(landing.w);
  const landingD = mmToM(landing.d);
  const landingX = mmToM(landing.x);
  const landingZ = mmToM(landing.y);
  const landingFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(landingW, landingD),
    concreteFloorMat
  );
  landingFloor.rotation.x = -Math.PI / 2;
  landingFloor.position.set(landingX + landingW / 2, 0.002, landingZ + landingD / 2);
  landingFloor.receiveShadow = true;
  landingFloor.name = 'floor-landing';
  group.add(landingFloor);
  floorMeshes.push(landingFloor);

  // Ceiling (Main hall + entrance corridor; stairwell has its own taller ceiling)
  const mainCeiling = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 5.2), ceilingMat);
  mainCeiling.rotation.x = Math.PI / 2;
  mainCeiling.position.set(5.75, H, 2.6);
  applyRoomLightmapUV(mainCeiling, 5.75, 2.6, 11.5, 5.2);
  group.add(mainCeiling);

  const entryCorridorCeiling = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 1.1), ceilingMat);
  entryCorridorCeiling.rotation.x = Math.PI / 2;
  entryCorridorCeiling.position.set(15.0, H, 3.75);
  applyRoomLightmapUV(entryCorridorCeiling, 15.0, 3.75, 7.0, 1.1);
  group.add(entryCorridorCeiling);

  const entrySouthCeiling = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.9), ceilingMat);
  entrySouthCeiling.rotation.x = Math.PI / 2;
  entrySouthCeiling.position.set(12.9, H, 4.75);
  applyRoomLightmapUV(entrySouthCeiling, 12.9, 4.75, 2.8, 0.9);
  group.add(entrySouthCeiling);

  const landingCeiling = new THREE.Mesh(new THREE.PlaneGeometry(landingW, landingD), ceilingMat);
  landingCeiling.rotation.x = Math.PI / 2;
  landingCeiling.position.set(landingX + landingW / 2, H, landingZ + landingD / 2);
  applyRoomLightmapUV(landingCeiling, landingX + landingW / 2, landingZ + landingD / 2, landingW, landingD);
  group.add(landingCeiling);

  // 2. PERIMETER WALLS from room_polygon_mm
  const poly = layout.room_polygon_mm;
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i];
    const [bx, by] = poly[(i + 1) % poly.length];
    const x1 = mmToM(ax);
    const z1 = mmToM(ay);
    const x2 = mmToM(bx);
    const z2 = mmToM(by);
    // East dead-end wall only covers entrance corridor (z=3.2..4.3); stairwell continues east to 1F entrance
    if (Math.abs(x1 - 18.5) < 0.01 && Math.abs(x2 - 18.5) < 0.01) {
      addWallBox(group, 18.5, 3.2, 18.5, landingZ, H, wallMat);
      addWallBox(group, 18.5, 3.2, 18.5, landingZ, 0.08, baseboardMat, 0, WALL_THICKNESS + 0.01);
      continue;
    }
    addWallBox(group, x1, z1, x2, z2, H, wallMat);
    // Baseboard trim
    addWallBox(group, x1, z1, x2, z2, 0.08, baseboardMat, 0, WALL_THICKNESS + 0.01);
  }

  // 3. BOOTH (小部屋: x=10.35..12.0, z=0..2.0)
  // West face ONLY has upper glass & lower vertical wood paneling.
  // South face has solid wall + wooden hinged door (no glass).
  const booth = layout.architecture_mm.booth;
  const bx = mmToM(booth.x);
  const bz = mmToM(booth.y);
  const bw = mmToM(booth.w);
  const bd = mmToM(booth.d);

  // West wall lower vertical wood panel (0..1.05m)
  addWallBox(group, bx, bz, bx, bz + bd, 1.05, woodMidMat, 0, 0.07);
  // West wall upper lintel (2.10..2.50m)
  addWallBox(group, bx, bz, bx, bz + bd, H - 2.1, wallMat, 2.1, 0.07);
  // West wall glass pane (1.05..2.10m)
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x9ec5cc,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.38
  });
  const boothGlass = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.05, bd - 0.12), glassMat);
  boothGlass.position.set(bx, 1.575, bz + bd / 2);
  group.add(boothGlass);

  // Window frame mullions on west face
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.6 });
  for (const zOff of [0.04, bd / 2, bd - 0.04]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.08, 0.05), frameMat);
    mullion.position.set(bx, 1.575, bz + zOff);
    group.add(mullion);
  }

  // South wall of booth (solid wall + wooden hinged door x=10.6..11.4, no glass!)
  addWallBox(group, bx, bz + bd, bx + 0.25, bz + bd, H, wallMat, 0, 0.07);
  addWallBox(group, bx + 1.05, bz + bd, bx + bw, bz + bd, H, wallMat, 0, 0.07);
  addWallBox(group, bx + 0.25, bz + bd, bx + 1.05, bz + bd, H - 2.0, wallMat, 2.0, 0.07);

  // Wooden door leaf (closed)
  const boothDoor = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.0, 0.05), woodDarkMat);
  boothDoor.position.set(bx + 0.65, 1.0, bz + bd);
  group.add(boothDoor);

  // Door handle
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9a84c,
    roughness: 0.35,
    metalness: 0.8
  });
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), brassMat);
  knob.position.set(bx + 0.96, 0.98, bz + bd + 0.045);
  group.add(knob);

  // Booth interior desk & warm desk lamp glow visible through the west glass
  const boothDesk = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 1.4), woodMidMat);
  boothDesk.position.set(bx + 0.4, 0.36, bz + bd / 2);
  group.add(boothDesk);
  const boothLight = new THREE.PointLight(0xffcb80, 1.2, 3.2, 1.6);
  boothLight.position.set(bx + 0.75, 1.8, bz + bd / 2);
  group.add(boothLight);

  colliders.push({
    minX: bx - 0.05,
    maxX: bx + bw + 0.05,
    minZ: bz - 0.05,
    maxZ: bz + bd + 0.05,
    tag: 'booth'
  });

  // 4. CENTRAL PILLAR (x=4.9..5.6, z=2.8..3.8)
  const pillar = layout.architecture_mm.pillar;
  const px = mmToM(pillar.x);
  const pz = mmToM(pillar.y);
  const pw = mmToM(pillar.w);
  const pd = mmToM(pillar.d);

  const pillarMesh = new THREE.Mesh(new THREE.BoxGeometry(pw, H, pd), wallMat);
  pillarMesh.position.set(px + pw / 2, H / 2, pz + pd / 2);
  group.add(pillarMesh);

  // Pillar notice on EAST face ONLY (facing +X), scaled to match 1987_photo.png slender column
  const noticeTex = loadTextureCached('./textures/wall_decor/pillar_notice_hiroshima.png');
  const noticeMat = new THREE.MeshStandardMaterial({
    map: noticeTex,
    roughness: 0.85
  });
  const noticeMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.88), noticeMat);
  noticeMesh.position.set(px + pw + 0.005, 1.66, pz + pd / 2);
  noticeMesh.rotation.y = Math.PI / 2;
  group.add(noticeMesh);

  // Pillar baseboard wrap + subtle floor contact shadow
  const pillarBase = new THREE.Mesh(
    new THREE.BoxGeometry(pw + 0.015, 0.08, pd + 0.015),
    baseboardMat
  );
  pillarBase.position.set(px + pw / 2, 0.04, pz + pd / 2);
  group.add(pillarBase);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.75
  });
  const pillarShadow = new THREE.Mesh(new THREE.PlaneGeometry(pw + 0.55, pd + 0.55), shadowMat);
  pillarShadow.rotation.x = -Math.PI / 2;
  pillarShadow.position.set(px + pw / 2, 0.004, pz + pd / 2);
  group.add(pillarShadow);

  colliders.push({
    minX: px,
    maxX: px + pw,
    minZ: pz,
    maxZ: pz + pd,
    tag: 'pillar'
  });

  // 5. LANDING PARTITION WALLS & WOODEN SLIDING DOOR
  const sd = layout.architecture_mm.sliding_door;
  const doorX1 = mmToM(sd.x1); // 15.5
  const doorX2 = mmToM(sd.x2); // 16.5
  const doorZ = mmToM(sd.y1); // 5.1
  const doorW = doorX2 - doorX1; // 1.0
  const doorH = 2.02;

  // West wall of landing (x=14.3, z=4.3..5.2)
  addWallBox(group, landingX, landingZ, landingX, 5.2, H, wallMat);
  colliders.push({
    minX: landingX - 0.06,
    maxX: landingX + 0.06,
    minZ: landingZ - 0.04,
    maxZ: 5.2,
    tag: 'landing-west-wall'
  });

  // Partition wall along z=4.3 (B1F):
  // Segment left of sliding door: x=14.3..14.5
  addWallBox(group, landingX, doorZ, doorX1, doorZ, H, wallMat);
  // Segment between sliding door and toilet doorway: x=15.5..17.72
  const toiletDoorX1 = 17.72;
  const toiletDoorX2 = 18.42;
  const toiletDoorH = 1.88;
  addWallBox(group, doorX2, doorZ, toiletDoorX1, doorZ, H, wallMat);
  // Header above toilet doorway: x=17.72..18.42, y=1.88..2.5
  addWallBox(group, toiletDoorX1, doorZ, toiletDoorX2, doorZ, H - toiletDoorH, wallMat, toiletDoorH);
  // Segment right of toilet doorway to dead-end wall: x=18.42..18.5
  addWallBox(group, toiletDoorX2, doorZ, 18.5, doorZ, H, wallMat);
  // Header above sliding door: x=14.5..15.5, y=2.02..2.5
  addWallBox(group, doorX1, doorZ, doorX2, doorZ, H - doorH, wallMat, doorH);

  // Static B1F colliders for partition wall excluding the sliding door & toilet doorway
  colliders.push({
    minX: landingX,
    maxX: doorX1,
    minZ: doorZ - 0.06,
    maxZ: doorZ + 0.06,
    tag: 'door-wall-left'
  });
  colliders.push({
    minX: doorX2,
    maxX: toiletDoorX1,
    minZ: doorZ - 0.06,
    maxZ: doorZ + 0.06,
    tag: 'door-wall-mid'
  });
  colliders.push({
    minX: toiletDoorX2,
    maxX: 18.55,
    minZ: doorZ - 0.06,
    maxZ: doorZ + 0.06,
    tag: 'door-wall-east'
  });

  // Wooden sliding door frame & animated door leaf
  const doorGroup = new THREE.Group();
  doorGroup.name = 'sliding-door-leaf';
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.045), woodDarkMat);
  doorLeaf.position.set(0, doorH / 2, 0);
  doorLeaf.userData.interactiveType = 'sliding-door';
  doorGroup.add(doorLeaf);

  // Subtle wooden vertical slats & frosted upper pane on sliding door
  const doorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(doorW - 0.22, 0.72, 0.05),
    new THREE.MeshStandardMaterial({
      color: 0xd7ccb5,
      roughness: 0.35,
      transparent: true,
      opacity: 0.55
    })
  );
  doorGlass.position.set(0, 1.44, 0);
  doorGlass.userData.interactiveType = 'sliding-door';
  doorGroup.add(doorGlass);

  // Recessed handle
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.06), brassMat);
  doorHandle.position.set(-doorW / 2 + 0.12, 1.0, 0);
  doorHandle.userData.interactiveType = 'sliding-door';
  doorGroup.add(doorHandle);

  const closedX = doorX1 + doorW / 2;
  const openX = closedX + 0.92; // slides East along z=5.15
  doorGroup.position.set(openX, 0, doorZ + 0.055);
  group.add(doorGroup);

  const slidingDoor: SlidingDoorController = {
    mesh: doorGroup,
    isOpen: true, // Start open so user immediately sees into the shop and can walk smoothly
    openRatio: 1,
    toggle() {
      this.isOpen = !this.isOpen;
    },
    setOpen(open: boolean) {
      this.isOpen = open;
    },
    update(dt: number) {
      const target = this.isOpen ? 1 : 0;
      const diff = target - this.openRatio;
      if (Math.abs(diff) > 0.001) {
        this.openRatio += diff * Math.min(1, dt * 6.5);
        this.mesh.position.x = closedX + (openX - closedX) * this.openRatio;
      }
    },
    getDoorCollider(): AABB2D | null {
      if (this.openRatio > 0.65) return null;
      return {
        minX: doorX1,
        maxX: doorX2,
        minZ: doorZ - 0.06,
        maxZ: doorZ + 0.08,
        tag: 'sliding-door-closed'
      };
    }
  };

  // 6. NARROW STARK BASEMENT STAIRS (x=16.8..19.5, z=5.1..6.6)
  // 12 concrete steps rising East from B1F (y=0.0) to 1F floor (y=2.75m).
  const stairs = layout.architecture_mm.stairs;
  const sx = mmToM(stairs.x); // 16.8
  const sz = mmToM(stairs.y); // 5.1
  const sw = mmToM(stairs.w); // 2.7
  const sdM = mmToM(stairs.d); // 1.5
  const stepCount = 12;
  const tread = sw / stepCount; // 0.225m
  const F1_Y = 2.75; // 2.50m B1F ceiling + 0.25m slab thickness (zero clipping!)
  const rise = F1_Y / stepCount; // ~0.229m
  const F1_CEIL = F1_Y + 2.5; // 5.25m
  const slabThickness = 0.04;

  for (let i = 0; i < stepCount; i++) {
    const stepTop = (i + 1) * rise;
    const stepH = i < 3 ? stepTop : rise + slabThickness;
    const stepCenterY = i < 3 ? stepH / 2 : stepTop - stepH / 2;
    const stepMesh = new THREE.Mesh(
      new THREE.BoxGeometry(tread, stepH, sdM - 0.04),
      stairWallMat
    );
    stepMesh.position.set(sx + tread * (i + 0.5), stepCenterY, sz + sdM / 2);
    stepMesh.name = `stair-step-${i + 1}`;
    group.add(stepMesh);
    floorMeshes.push(stepMesh);

    // Dark nosing strip on each step
    const nosing = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.012, sdM - 0.06),
      baseboardMat
    );
    nosing.position.set(sx + tread * i + 0.014, stepTop + 0.005, sz + sdM / 2);
    group.add(nosing);
  }

  // Smooth sloped underside (階段裏スラブ / 傾斜天井) so looking up from the under-stairs toilet
  // shows a realistic flat angled RC ceiling rather than jagged step bottoms.
  const soffitLen = Math.hypot(sw, F1_Y);
  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(soffitLen, 0.1, sdM - 0.02),
    stairWallMat
  );
  soffit.position.set(sx + sw / 2, F1_Y / 2 - 0.18, sz + sdM / 2);
  soffit.rotation.z = Math.atan2(F1_Y, sw);
  group.add(soffit);

  // Handrail along south wall of stairs (left side when descending from 1F)
  // Cylinder starts along +Y; rotating by -atan2(sw, F1_Y) aligns it along (+sw, +F1_Y) parallel to the steps!
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x55585c,
    roughness: 0.4,
    metalness: 0.7
  });
  const railLen = Math.hypot(sw, F1_Y);
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, railLen, 8), railMat);
  rail.position.set(sx + sw / 2, 0.88 + F1_Y / 2, sz + sdM - 0.08);
  rail.rotation.z = -Math.atan2(sw, F1_Y);
  group.add(rail);

  // 6B. UNDER-STAIRS SHOWA SQUAT TOILET (x=16.95..18.50, z=4.3..5.16, y=0.0 -> authentic narrow 860mm!)
  const toiletMinX = 16.95;
  const toiletMaxX = 18.50;
  const toiletMinZ = doorZ; // 4.3
  const toiletMaxZ = 5.16;
  const toiletW = toiletMaxX - toiletMinX;
  const toiletD = toiletMaxZ - toiletMinZ; // 0.86m authentic narrow Showa toilet!
  const toiletCeilH = 2.15;

  const mosaicMat = new THREE.MeshStandardMaterial({
    map: createToiletMosaicTexture(),
    roughness: 0.65
  });
  const tileWallMat = new THREE.MeshStandardMaterial({
    map: createToiletWallTileTexture(),
    roughness: 0.55
  });
  const porcelainMat = new THREE.MeshStandardMaterial({
    color: 0xf6f5f0,
    roughness: 0.25,
    metalness: 0.05
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd0d4d8,
    roughness: 0.25,
    metalness: 0.85
  });

  // Toilet mosaic floor
  const toiletFloor = new THREE.Mesh(new THREE.PlaneGeometry(toiletW, toiletD), mosaicMat);
  toiletFloor.rotation.x = -Math.PI / 2;
  toiletFloor.position.set(toiletMinX + toiletW / 2, 0.004, toiletMinZ + toiletD / 2);
  toiletFloor.name = 'floor-toilet';
  group.add(toiletFloor);
  floorMeshes.push(toiletFloor);

  // Toilet tiled walls: West (under lower stairs, trimmed to stay below stair soffit), East (flush with corridor dead-end), South
  addWallBox(group, toiletMinX, toiletMinZ, toiletMinX, toiletMaxZ, 1.15, tileWallMat, 0, 0.06);
  addWallBox(group, toiletMaxX, toiletMinZ, toiletMaxX, toiletMaxZ, F1_Y - 0.18, tileWallMat, 0, 0.08);
  addWallBox(group, toiletMinX, toiletMaxZ, toiletMaxX, toiletMaxZ, toiletCeilH, tileWallMat, 0, 0.06);

  // Toilet wooden door hinged on the LEFT side when facing the toilet (x = toiletDoorX2, east dead-end side)
  // opening OUTWARD toward the corridor (-Z, 手前) so it rests neatly along the east wall.
  const toiletDoorPivot = new THREE.Group();
  toiletDoorPivot.position.set(toiletDoorX2, 0, toiletMinZ - 0.03);
  toiletDoorPivot.rotation.y = -Math.PI * 0.44; // ~80 deg outward toward corridor (-Z)
  const toiletDoorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(toiletDoorX2 - toiletDoorX1, toiletDoorH, 0.04),
    woodMidMat
  );
  toiletDoorLeaf.position.set(-(toiletDoorX2 - toiletDoorX1) / 2, toiletDoorH / 2, 0);
  toiletDoorPivot.add(toiletDoorLeaf);
  const toiletDoorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), brassMat);
  toiletDoorKnob.position.set(-(toiletDoorX2 - toiletDoorX1) + 0.09, 0.94, -0.04);
  toiletDoorPivot.add(toiletDoorKnob);
  group.add(toiletDoorPivot);

  const toiletSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.1, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x265985, roughness: 0.5 })
  );
  toiletSign.position.set((toiletDoorX1 + toiletDoorX2) / 2, toiletDoorH + 0.14, toiletMinZ - 0.05);
  group.add(toiletSign);

  // Raised mosaic step platform + Japanese squat toilet bowl on the RIGHT (West, -X side when entering!)
  const squatStep = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.22, toiletD - 0.12), mosaicMat);
  squatStep.position.set(toiletMinX + 0.43, 0.11, toiletMinZ + toiletD / 2);
  group.add(squatStep);

  // Porcelain squat bowl + front hood (金隠し facing West wall)
  const bowlRim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.28), porcelainMat);
  bowlRim.position.set(toiletMinX + 0.44, 0.23, toiletMinZ + toiletD / 2);
  group.add(bowlRim);
  const bowlHood = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.26), porcelainMat);
  bowlHood.position.set(toiletMinX + 0.24, 0.31, toiletMinZ + toiletD / 2);
  group.add(bowlHood);
  const bowlWell = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.02, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.7 })
  );
  bowlWell.position.set(toiletMinX + 0.5, 0.245, toiletMinZ + toiletD / 2);
  group.add(bowlWell);

  // Corner TOTO-style low flush tank + exposed chrome pipe on front-right (north-west) corner under stairs
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.30), porcelainMat);
  tank.position.set(toiletMinX + 0.18, 1.02, toiletMinZ + 0.20);
  group.add(tank);
  const pipeVert = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.64, 8), chromeMat);
  pipeVert.position.set(toiletMinX + 0.16, 0.60, toiletMinZ + 0.20);
  group.add(pipeVert);
  const pipeHoriz = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 8), chromeMat);
  pipeHoriz.rotation.x = Math.PI / 2;
  pipeHoriz.position.set(toiletMinX + 0.16, 0.3, toiletMinZ + 0.32);
  group.add(pipeHoriz);

  // Simple commercial toilet paper holder on south wall (no character cover per SPEC.md)
  const tpHolder = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.14), chromeMat);
  tpHolder.position.set(toiletMinX + 0.56, 0.74, toiletMaxZ - 0.07);
  group.add(tpHolder);

  // Soft warm toilet light
  const toiletLight = new THREE.PointLight(0xffe9c2, 0.9, 3.6, 1.5);
  toiletLight.position.set(toiletMaxX - 0.45, toiletCeilH - 0.2, toiletMinZ + toiletD / 2);
  group.add(toiletLight);

  // Toilet B1F colliders
  colliders.push(
    { minX: toiletMinX - 0.05, maxX: toiletMinX + 0.05, minZ: toiletMinZ, maxZ: toiletMaxZ, tag: 'toilet-west' },
    { minX: toiletMaxX - 0.05, maxX: toiletMaxX + 0.1, minZ: toiletMinZ, maxZ: toiletMaxZ, tag: 'toilet-east' },
    { minX: toiletMinX, maxX: toiletMaxX, minZ: toiletMaxZ - 0.05, maxZ: toiletMaxZ + 0.1, tag: 'toilet-south' },
    // Squat step platform on RIGHT (West) side slightly blocks walking onto the bowl itself
    { minX: toiletMinX, maxX: toiletMinX + 0.72, minZ: toiletMinZ, maxZ: toiletMaxZ, tag: 'toilet-bowl' }
  );

  // 6C. 1F STAIRWELL LANDING (x=18.5..19.6, z=4.3..5.2, y=2.75m)
  const topPlatformW = 1.1; // x=18.5..19.6
  const topPlatform = new THREE.Mesh(
    new THREE.BoxGeometry(topPlatformW, 0.18, sdM),
    concreteFloorMat
  );
  topPlatform.position.set(18.5 + topPlatformW / 2, F1_Y - 0.09, sz + sdM / 2);
  topPlatform.name = 'floor-f1-stair-landing';
  group.add(topPlatform);
  floorMeshes.push(topPlatform);

  // Stairwell walls above B1F (y=2.5..5.25m)
  addWallBox(group, sx, sz, 18.5, sz, F1_CEIL - H, stairWallMat, H);
  addWallBox(group, sx, sz + sdM, 19.6, sz + sdM, F1_CEIL - H, stairWallMat, H);
  addWallBox(group, 19.6, sz, 19.6, sz + sdM, F1_CEIL - F1_Y, stairWallMat, F1_Y);
  addWallBox(group, sx, sz, sx, sz + sdM, F1_CEIL - H, stairWallMat, H);

  const stairCeiling = new THREE.Mesh(
    new THREE.PlaneGeometry(sw + topPlatformW, sdM),
    ceilingMat
  );
  stairCeiling.rotation.x = Math.PI / 2;
  stairCeiling.position.set(sx + (sw + topPlatformW) / 2, F1_CEIL, sz + sdM / 2);
  group.add(stairCeiling);

  const stairTube = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.04, 0.1),
    new THREE.MeshBasicMaterial({ color: 0xf7f9ff })
  );
  stairTube.position.set(17.8, F1_CEIL - 0.04, sz + sdM / 2);
  group.add(stairTube);

  // 6D. 1F ENTRANCE CORRIDOR (x=15.8..21.6, z=3.1..4.3, y=2.75m -> authentic 1,200mm width!)
  const f1CorridorMinX = 15.8;
  const f1CorridorMaxX = 21.6;
  const f1CorridorMinZ = 3.1;
  const f1CorridorMaxZ = sz; // 4.3
  const f1W = f1CorridorMaxX - f1CorridorMinX;
  const f1D = f1CorridorMaxZ - f1CorridorMinZ;
  const f1H = F1_CEIL - F1_Y;

  const f1WallMat = new THREE.MeshStandardMaterial({ color: 0xe6e4de, roughness: 0.85 });
  const f1FloorMat = new THREE.MeshStandardMaterial({ color: 0x7c7a74, roughness: 0.9 });

  const f1Floor = new THREE.Mesh(new THREE.BoxGeometry(f1W, 0.16, f1D), f1FloorMat);
  f1Floor.position.set(f1CorridorMinX + f1W / 2, F1_Y - 0.08, f1CorridorMinZ + f1D / 2);
  f1Floor.name = 'floor-f1-corridor';
  group.add(f1Floor);
  floorMeshes.push(f1Floor);

  const f1Ceil = new THREE.Mesh(new THREE.PlaneGeometry(f1W, f1D), ceilingMat);
  f1Ceil.rotation.x = Math.PI / 2;
  f1Ceil.position.set(f1CorridorMinX + f1W / 2, F1_CEIL, f1CorridorMinZ + f1D / 2);
  group.add(f1Ceil);

  addWallBox(group, f1CorridorMinX, f1CorridorMinZ, f1CorridorMaxX, f1CorridorMinZ, f1H, f1WallMat, F1_Y);
  addWallBox(group, 19.6, f1CorridorMaxZ, f1CorridorMaxX, f1CorridorMaxZ, f1H, f1WallMat, F1_Y);
  const frameWhite = new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.6 });
  for (const fx of [18.5, 19.6]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.15, 0.12), frameWhite);
    post.position.set(fx, F1_Y + 1.075, f1CorridorMaxZ);
    group.add(post);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.36, 0.12), f1WallMat);
  lintel.position.set(19.05, F1_Y + 2.32, f1CorridorMaxZ);
  group.add(lintel);

  addWallBox(group, f1CorridorMinX, f1CorridorMinZ, f1CorridorMinX, f1CorridorMaxZ, f1H, f1WallMat, F1_Y);
  const shopDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.08, 0.96), woodMidMat);
  shopDoorFrame.position.set(f1CorridorMinX + 0.04, F1_Y + 1.04, f1CorridorMinZ + f1D / 2);
  group.add(shopDoorFrame);
  const shopDoorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.96, 0.72),
    new THREE.MeshBasicMaterial({ color: 0xffe4b0 })
  );
  shopDoorGlass.position.set(f1CorridorMinX + 0.045, F1_Y + 1.48, f1CorridorMinZ + f1D / 2);
  group.add(shopDoorGlass);

  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x9e9b93, roughness: 0.92 });
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x45474a, roughness: 0.95 });
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 6.0), sidewalkMat);
  sidewalk.position.set(f1CorridorMaxX + 1.0, F1_Y - 0.08, f1CorridorMinZ + f1D / 2);
  sidewalk.name = 'floor-f1-sidewalk';
  group.add(sidewalk);
  floorMeshes.push(sidewalk);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 10.0), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(f1CorridorMaxX + 4.75, F1_Y - 0.12, f1CorridorMinZ + f1D / 2);
  group.add(road);

  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe6e8eb });
  for (let s = -2; s <= 2; s++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.36), stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(f1CorridorMaxX + 3.6, F1_Y - 0.11, f1CorridorMinZ + f1D / 2 + s * 0.85);
    group.add(stripe);
  }

  const skyBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 8),
    new THREE.MeshBasicMaterial({ color: 0xcfe2f3, side: THREE.DoubleSide })
  );
  skyBackdrop.rotation.y = -Math.PI / 2;
  skyBackdrop.position.set(f1CorridorMaxX + 7.2, F1_Y + 3.2, f1CorridorMinZ + f1D / 2);
  group.add(skyBackdrop);

  for (const pz2 of [f1CorridorMinZ + 0.06, f1CorridorMaxZ - 0.06]) {
    const portalPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, f1H, 0.12), woodDarkMat);
    portalPost.position.set(f1CorridorMaxX, F1_Y + f1H / 2, pz2);
    group.add(portalPost);
  }

  const f1CorridorLight = new THREE.PointLight(0xfff1d6, 1.4, 8, 1.3);
  f1CorridorLight.position.set(18.6, F1_CEIL - 0.25, f1CorridorMinZ + f1D / 2);
  group.add(f1CorridorLight);

  const streetLight = new THREE.PointLight(0xeef6ff, 1.6, 9, 1.2);
  streetLight.position.set(f1CorridorMaxX + 1.2, F1_Y + 2.2, f1CorridorMinZ + f1D / 2);
  group.add(streetLight);

  f1Colliders.push(
    { minX: f1CorridorMinX - 0.2, maxX: f1CorridorMaxX + 0.1, minZ: f1CorridorMinZ - 0.1, maxZ: f1CorridorMinZ + 0.06, tag: 'f1-north' },
    { minX: f1CorridorMinX - 0.1, maxX: f1CorridorMinX + 0.08, minZ: f1CorridorMinZ, maxZ: f1CorridorMaxZ, tag: 'f1-shop-door' },
    { minX: f1CorridorMinX, maxX: 18.5, minZ: f1CorridorMaxZ - 0.06, maxZ: f1CorridorMaxZ + 0.06, tag: 'f1-south-west' },
    { minX: 19.6, maxX: f1CorridorMaxX + 0.1, minZ: f1CorridorMaxZ - 0.06, maxZ: f1CorridorMaxZ + 0.06, tag: 'f1-south-east' },
    { minX: 19.56, maxX: 19.7, minZ: f1CorridorMaxZ, maxZ: 5.25, tag: 'f1-stair-east' },
    { minX: 15.7, maxX: 19.7, minZ: 5.16, maxZ: 5.3, tag: 'f1-stair-south' },
    { minX: 22.7, maxX: 23.5, minZ: 1.0, maxZ: 6.0, tag: 'f1-street-limit' }
  );

  // 7. BACK WALL FIXTURES (x=0): Real 1987 framed woman portrait + wall clock + notice + dark commercial AC
  const posterSpec = layout.architecture_mm.back_wall_poster;
  const posterW = mmToM(posterSpec.w_mm); // 0.64m
  const posterH = 0.92;
  const backPortraitTex = loadTextureCached('./textures/wall_decor/back_portrait_1987.jpg');
  const backFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, posterH + 0.05, posterW + 0.05),
    new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.7 })
  );
  backFrame.position.set(0.048, 1.38, mmToM(posterSpec.y_center));
  group.add(backFrame);
  const backPoster = new THREE.Mesh(
    new THREE.PlaneGeometry(posterW, posterH),
    new THREE.MeshStandardMaterial({ map: backPortraitTex, roughness: 0.65, envMapIntensity: 0.3 })
  );
  backPoster.rotation.y = Math.PI / 2;
  backPoster.position.set(0.062, 1.38, mmToM(posterSpec.y_center));
  group.add(backPoster);

  // Square wooden-frame SEIKO wall clock (33.0 x 32.3 cm) under the AC, pointing cleanly to 5:40!
  const clockDialTex = loadTextureCached('./textures/wall_decor/seiko_clock_540.jpg');
  const clockWoodMat = new THREE.MeshStandardMaterial({
    color: 0x6b3a22,
    roughness: 0.44,
    metalness: 0.04,
    envMapIntensity: 0.34
  });
  const clockW = 0.330;
  const clockH = 0.323;
  const clockY = 2.04;
  const clockZ = mmToM(posterSpec.y_center);
  const clockBody = new THREE.Mesh(new THREE.BoxGeometry(0.036, clockH, clockW), clockWoodMat);
  clockBody.position.set(0.056, clockY, clockZ);
  group.add(clockBody);
  const clockFace = new THREE.Mesh(
    new THREE.PlaneGeometry(clockW - 0.056, clockH - 0.056),
    new THREE.MeshStandardMaterial({
      map: clockDialTex,
      roughness: 0.52,
      metalness: 0.02,
      envMapIntensity: 0.32
    })
  );
  clockFace.rotation.y = Math.PI / 2;
  clockFace.position.set(0.075, clockY, clockZ);
  group.add(clockFace);

  // Small framed notice sign to the left (East/+Z side) of the back portrait (matching 1987 photo!)
  const backNotice = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.42, 0.54),
    new THREE.MeshStandardMaterial({ color: 0xded6c4, roughness: 0.8 })
  );
  backNotice.position.set(0.052, 1.56, mmToM(posterSpec.y_center) + 0.85);
  group.add(backNotice);

  // Chunky 1980s ceiling-suspended commercial AC directly above the portrait poster (1987_photo.png)
  const acSpec = layout.architecture_mm.back_wall_ac;
  const acW = mmToM(acSpec.w_mm); // 1.55m
  const acZ = mmToM(acSpec.y_center);
  const acMat = new THREE.MeshStandardMaterial({ color: 0x76746c, roughness: 0.62 });
  const acDarkMat = new THREE.MeshStandardMaterial({ color: 0x222220, roughness: 0.85 });
  const acBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, acW), acMat);
  acBody.position.set(0.26, H - 0.16, acZ);
  group.add(acBody);

  // Front dark louver grille & top/bottom trim matching 1980s commercial unit
  const acVent = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, acW - 0.12), acDarkMat);
  acVent.position.set(0.482, H - 0.17, acZ);
  group.add(acVent);

  const acLouverBar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.018, acW - 0.14), acMat);
  acLouverBar.position.set(0.486, H - 0.17, acZ);
  group.add(acLouverBar);

  // 8. WALL DECOR MATCHING 1987 COLORIZED PHOTO (BOTH RIGHT/WEST WALL z=0 AND LEFT/EAST WALL z=5.2!)
  const addWallPoster = (url: string, x: number, y: number, z: number, rotY: number, wM: number, hM: number) => {
    const tex = loadTextureCached(url);
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(wM, hM),
      new THREE.MeshStandardMaterial({ map: tex, color: 0xe6e0d2, roughness: 0.62, envMapIntensity: 0.28 })
    );
    poster.rotation.y = rotY;
    poster.position.set(x, y, z);
    group.add(poster);
  };

  // Helper to mount a 3D glossy vintage Mickey blister panel with soft wall drop-shadow!
  const addBlisterPlaque = (
    url: string,
    x: number,
    y: number,
    z: number,
    rotY: number,
    wM: number,
    hM: number,
    nx: number,
    nz: number
  ) => {
    const tex = loadTextureCached(url);
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(wM, hM),
      new THREE.MeshBasicMaterial({
        map: tex,
        color: 0x000000,
        transparent: true,
        opacity: 0.28,
        depthWrite: false
      })
    );
    sh.rotation.y = rotY;
    sh.position.set(x - nx * 0.015, y - 0.014, z - nz * 0.015);
    group.add(sh);

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(wM, hM),
      new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.35,
        roughness: 0.28,
        metalness: 0.04,
        envMapIntensity: 0.38
      })
    );
    mesh.rotation.y = rotY;
    mesh.position.set(x, y, z);
    group.add(mesh);
  };

  // Back wall (x = 0.068, facing +X):
  // 1) Running yellow-shirt Mickey above white notice & below the AC!
  addBlisterPlaque('./textures/wall_decor/mickey_running_1987.png', 0.068, 1.98, mmToM(posterSpec.y_center) + 0.85, Math.PI / 2, 0.34, 0.41, 1, 0);
  // 2) Tuxedo Mickey to the right of the back portrait (facing back wall -> -Z side)!
  addBlisterPlaque('./textures/wall_decor/mickey_tuxedo_1987.png', 0.068, 1.46, mmToM(posterSpec.y_center) - 0.72, Math.PI / 2, 0.48, 0.64, 1, 0);

  // Right/North long wall (z=0.052, facing +Z): EMPIRE CITY 1931 -> Bell Mickey -> Pluto -> 2 retro posters -> Running Mickey!
  addWallPoster('./textures/wall_decor/poster_empire_city_1931.png', 8.55, 1.54, 0.052, 0, 0.86, 0.66);
  addBlisterPlaque('./textures/wall_decor/right_mickey_1987.png', 7.35, 1.56, 0.072, 0, 0.566, 0.92, 0, 1);
  addWallPoster('./textures/wall_decor/right_pluto_1987.jpg', 6.10, 1.55, 0.052, 0, 0.44, 0.72);
  addWallPoster('./textures/wall_decor/right_poster1_1987.jpg', 4.75, 1.56, 0.052, 0, 0.48, 0.64);
  addWallPoster('./textures/wall_decor/right_poster2_1987.jpg', 3.45, 1.54, 0.052, 0, 0.44, 0.72);
  // 3) North/West wall extra blister plaque (Running Mickey!)
  addBlisterPlaque('./textures/wall_decor/mickey_running_1987.png', 2.20, 1.56, 0.072, 0, 0.60, 0.72, 0, 1);

  // Left/South long wall (z=5.148, facing -Z): 4 retro posters + 1 Tuxedo Mickey blister plaque!
  addWallPoster('./textures/wall_decor/left_poster1_1987.jpg', 8.45, 1.52, 5.148, Math.PI, 0.50, 0.82);
  addWallPoster('./textures/wall_decor/left_poster2_1987.jpg', 6.95, 1.54, 5.148, Math.PI, 0.46, 0.68);
  // 4) South/East wall Tuxedo Mickey blister plaque!
  addBlisterPlaque('./textures/wall_decor/mickey_tuxedo_1987.png', 6.05, 1.56, 5.128, Math.PI, 0.56, 0.75, 0, -1);
  addWallPoster('./textures/wall_decor/right_poster1_1987.jpg', 4.95, 1.54, 5.148, Math.PI, 0.46, 0.66);
  addWallPoster('./textures/wall_decor/left_poster1_1987.jpg', 3.45, 1.52, 5.148, Math.PI, 0.46, 0.76);

  // 9. CEILING-HUNG 1984-1987 HISTORICAL BUNTING FLAGS
  // Strung taut along the top ceiling edge (y = H) with a single gentle gravity sag across the wall,
  // and each individual flag hanging down from the cord with subtle per-flag gravity droop/curl (matching 1987_photo.png).
  const buntingTex = createBuntingFlagTexture();
  const buntingMat = new THREE.MeshStandardMaterial({
    map: buntingTex,
    side: THREE.DoubleSide,
    roughness: 0.42,
    metalness: 0.02
  });
  const buntingCordMat = new THREE.MeshStandardMaterial({
    color: 0xe8e2d5,
    roughness: 0.75
  });

  const addBuntingRun = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    inwardNx: number,
    inwardNz: number,
    maxSag = 0.075,
    seedOffset = 0
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const ux = dx / len;
    const uz = dz / len;

    // Hand-tacked ceiling cord: pinned at 4 slightly uneven ceiling tack points with human-hung sag between tacks!
    const topY = H - 0.010;
    const tackTs = [0.0, 0.27, 0.53, 0.78, 1.0];
    const spanSags = [maxSag * 0.75, maxSag * 1.15, maxSag * 0.90, maxSag * 1.05];
    const cordYAt = (t: number) => {
      for (let s = 0; s < tackTs.length - 1; s++) {
        const a = tackTs[s];
        const b = tackTs[s + 1];
        if (t <= b || s === tackTs.length - 2) {
          const u = Math.max(0, Math.min(1, (t - a) / Math.max(1e-4, b - a)));
          return topY - 4 * u * (1 - u) * spanSags[s];
        }
      }
      return topY;
    };

    // Subtle white tape/tack pins holding the cord up at the ceiling edge
    const tackGeo = new THREE.BoxGeometry(0.022, 0.010, 0.016);
    for (const tt of tackTs) {
      const tack = new THREE.Mesh(tackGeo, buntingCordMat);
      tack.position.set(x1 + dx * tt, H - 0.006, z1 + dz * tt);
      group.add(tack);
    }

    // 1) Thin white hand-tacked 3D cord
    const cordPts: THREE.Vector3[] = [];
    const cordSegs = Math.max(24, Math.round(len * 5));
    for (let s = 0; s <= cordSegs; s++) {
      const t = s / cordSegs;
      cordPts.push(new THREE.Vector3(x1 + dx * t, cordYAt(t), z1 + dz * t));
    }
    const cordCurve = new THREE.CatmullRomCurve3(cordPts);
    const cordMesh = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, cordSegs, 0.0026, 5, false), buntingCordMat);
    group.add(cordMesh);

    // 2) Airy, naturally spaced human-hung 3D flags (wider pitch = 0.38m -> fewer flags, relaxed gaps, subtle hand-hung tilt!)
    const pitch = 0.38;
    const flagW = 0.175;
    const flagH = 0.235;
    const count = Math.max(2, Math.floor((len - 0.35) / pitch));
    const startOffset = (len - (count - 1) * pitch) * 0.5;
    const rows = 3;

    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    let vBase = 0;

    // Atlas layout in createBuntingFlagTexture(): 12 flags, flagW=50, gap=38, totalW=1056, h=64, y=8..52
    const atlasW = 12 * (50 + 38);
    const vTop = 1 - 8 / 64;
    const vBot = 1 - 52 / 64;

    for (let k = 0; k < count; k++) {
      const flagIdx = (k + seedOffset) % 12;
      const u0 = (flagIdx * 88 + 19) / atlasW;
      const u1 = (flagIdx * 88 + 69) / atlasW;

      // Deterministic human-hung imperfections (slight spacing jitter, roll tilt, yaw twist, curl!)
      const h1 = Math.sin((k + 1 + seedOffset * 7) * 12.9898) * 43758.5453;
      const rand1 = h1 - Math.floor(h1);
      const h2 = Math.sin((k + 1 + seedOffset * 13) * 78.233) * 43758.5453;
      const rand2 = h2 - Math.floor(h2);
      const h3 = Math.sin((k + 1 + seedOffset * 23) * 39.425) * 43758.5453;
      const rand3 = h3 - Math.floor(h3);

      const jitterPos = (rand3 - 0.5) * 0.036;
      const distCenter = startOffset + k * pitch + jitterPos;
      const tL = Math.max(0.005, Math.min(0.995, (distCenter - flagW * 0.5) / len));
      const tR = Math.max(0.005, Math.min(0.995, (distCenter + flagW * 0.5) / len));

      // Natural human-hung roll tilt (one corner hangs slightly lower/higher by up to ±1.4cm!) + gentle forward bow
      const forwardLean = 0.008 + rand1 * 0.024;
      const cornerTwist = (rand2 - 0.5) * 0.026;
      const rollSkew = (rand3 - 0.5) * 0.026; // ±1.3cm uneven left/right tilt!
      const extraDrop = rand2 * 0.012;

      const topLx = x1 + dx * tL;
      const topLz = z1 + dz * tL;
      const topLy = cordYAt(tL) - extraDrop + rollSkew * 0.5;

      const topRx = x1 + dx * tR;
      const topRz = z1 + dz * tR;
      const topRy = cordYAt(tR) - extraDrop - rollSkew * 0.5;

      // Build rows+1 horizontal pairs from top (attached to cord) to bottom (hanging free under gravity)
      for (let r = 0; r <= rows; r++) {
        const f = r / rows; // 0 = top at cord, 1 = bottom edge
        // Natural hanging gravity curve: top pinned at cord, middle bows softly, bottom hangs down
        const droopOut = Math.sin(f * Math.PI * 0.72) * forwardLean;
        const twist = f * f * cornerTwist;
        // Bottom hangs straight down vertically (x/z shifted subtly toward plumb line)
        const vDrop = f * flagH;
        const vCoord = vTop + (vBot - vTop) * f;

        // Left vertex
        positions.push(
          topLx + inwardNx * (droopOut + twist) - ux * (f * 0.002),
          topLy - vDrop,
          topLz + inwardNz * (droopOut + twist) - uz * (f * 0.002)
        );
        uvs.push(u0, vCoord);

        // Right vertex
        positions.push(
          topRx + inwardNx * (droopOut - twist) + ux * (f * 0.002),
          topRy - vDrop,
          topRz + inwardNz * (droopOut - twist) + uz * (f * 0.002)
        );
        uvs.push(u1, vCoord);
      }

      for (let r = 0; r < rows; r++) {
        const a = vBase + r * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
      vBase += (rows + 1) * 2;
    }

    const flagsGeo = new THREE.BufferGeometry();
    flagsGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    flagsGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    flagsGeo.setIndex(indices);
    flagsGeo.computeVertexNormals();

    const flagsMesh = new THREE.Mesh(flagsGeo, buntingMat);
    group.add(flagsMesh);
  };

  // Hung from the highest ceiling edge (~10cm off walls), taut with gentle gravity sag across left & right long walls (NO bunting on AC back wall!)
  addBuntingRun(0.12, 0.10, 9.75, 0.10, 0, 1, 0.075, 0);    // North wall (inward = +Z)
  addBuntingRun(0.12, 5.10, 10.55, 5.10, 0, -1, 0.085, 4);  // South wall (inward = -Z)

  // 10. CEILING FLUORESCENT 40W 2-TUBE FIXTURES (逆富士型) + GLOW HALOS & SHIMMERING FOIL STARBURST POM-POMS
  const housingMat = new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.45, metalness: 0.25 });
  // Emissive > 1.0 triggers crisp photographic bloom on UnrealBloomPass!
  const tubeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.32, 1.12), toneMapped: false });
  const haloMat = new THREE.MeshBasicMaterial({
    map: createGlowHaloTexture(),
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // Symmetrical 2-row ceiling fluorescent layout matching 1987_photo.png (3 per row along both narrow aisles + corridor + landing)
  const fixturePositions: [number, number, number][] = [
    [1.8, 1.50, 0],
    [4.7, 1.50, 0],
    [7.6, 1.50, 0],
    [1.8, 3.70, 0],
    [4.7, 3.70, 0],
    [7.6, 3.70, 0],
    [13.1, 3.45, 0],
    [15.05, 4.75, 0]
  ];

  const housingGeo = new THREE.BoxGeometry(1.24, 0.055, 0.18);
  const tubeGeo = new THREE.CylinderGeometry(0.016, 0.016, 1.18, 8);
  tubeGeo.rotateZ(Math.PI / 2);
  const haloGeo = new THREE.PlaneGeometry(1.65, 0.65);

  for (const [fx, fz, rot] of fixturePositions) {
    const fGroup = new THREE.Group();
    fGroup.position.set(fx, H - 0.03, fz);
    fGroup.rotation.y = rot;

    const housing = new THREE.Mesh(housingGeo, housingMat);
    fGroup.add(housing);

    const t1 = new THREE.Mesh(tubeGeo, tubeMat);
    t1.position.set(0, -0.035, -0.042);
    fGroup.add(t1);

    const t2 = new THREE.Mesh(tubeGeo, tubeMat);
    t2.position.set(0, -0.035, 0.042);
    fGroup.add(t2);

    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, -0.05, 0);
    fGroup.add(halo);

    group.add(fGroup);
  }

  // Authentic 1987 Showa metallic foil ribbon pom-poms (メッキテープ・ボンボン飾り, matching media_1798693292634_38051d87.jpg!)
  // Each pom-pom is built from 144 dense, curving, twisted metallic foil ribbon strips (Silver, Red, Gold, Emerald Green)
  // merged per color into 4 crisp DoubleSide BufferGeometries for effortless 60fps shimmering realism!
  const foilPaletteDefs = [
    { color: 0xf2f6fa, roughness: 0.14, metalness: 0.94, env: 1.35 }, // Bright Silver foil
    { color: 0xd91e26, roughness: 0.18, metalness: 0.86, env: 1.25 }, // Crimson Red foil
    { color: 0xeab934, roughness: 0.16, metalness: 0.90, env: 1.30 }, // Rich Gold foil
    { color: 0x1c8e48, roughness: 0.18, metalness: 0.84, env: 1.20 }  // Festive Emerald Green foil
  ];
  const foilMats = foilPaletteDefs.map(
    (d) =>
      new THREE.MeshStandardMaterial({
        color: d.color,
        roughness: d.roughness,
        metalness: d.metalness,
        envMapIntensity: d.env,
        side: THREE.DoubleSide
      })
  );
  const pomCoreMat = new THREE.MeshStandardMaterial({
    color: 0x8a181c,
    roughness: 0.35,
    metalness: 0.72,
    envMapIntensity: 0.9
  });
  const pomCoreGeo = new THREE.SphereGeometry(0.036, 12, 10);
  const pomCordMat = new THREE.MeshBasicMaterial({ color: 0xd8d4ca });

  // Build 1 reusable lush, chunky 112-ribbon metallic foil pom-pom prototype (wide 3.0-4.2cm strips, NOT skinny needles!)
  const buildFoilPomGeometries = (seed: number): THREE.BufferGeometry[] => {
    const colorPos: number[][] = [[], [], [], []];
    const colorIdx: number[][] = [[], [], [], []];
    const ribbonCount = 112;
    const segs = 5;
    const upRef = new THREE.Vector3(0, 1, 0);
    const altRef = new THREE.Vector3(1, 0, 0);
    const dir = new THREE.Vector3();
    const tang1 = new THREE.Vector3();
    const tang2 = new THREE.Vector3();
    const widthAxis = new THREE.Vector3();
    const center = new THREE.Vector3();

    for (let s = 0; s < ribbonCount; s++) {
      // Deterministic pseudo-random per ribbon
      const h1 = Math.sin((s + 1 + seed * 31) * 12.9898) * 43758.5453;
      const r1 = h1 - Math.floor(h1);
      const h2 = Math.sin((s + 1 + seed * 47) * 78.233) * 43758.5453;
      const r2 = h2 - Math.floor(h2);
      const h3 = Math.sin((s + 1 + seed * 19) * 39.425) * 43758.5453;
      const r3 = h3 - Math.floor(h3);

      const phi = Math.acos(1 - (2 * (s + 0.5)) / ribbonCount) + (r1 - 0.5) * 0.14;
      const theta = Math.PI * (1 + Math.sqrt(5)) * s + (r2 - 0.5) * 0.25;
      dir.set(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)).normalize();

      const ref = Math.abs(dir.y) > 0.9 ? altRef : upRef;
      tang1.crossVectors(dir, ref).normalize();
      tang2.crossVectors(dir, tang1).normalize();

      const len = 0.095 + r1 * 0.036;         // Compact lush 23-26cm ball diameter (matches 1987 photo!)
      const baseHalfW = 0.0155 + r2 * 0.006;  // Wide 3.1..4.3 cm metallic foil petals (NO skinny needles!)
      const twistStart = r3 * Math.PI * 2;
      const twistTotal = (r1 > 0.5 ? 1 : -1) * (0.45 + r2 * 0.75);
      const gravityDroop = 0.016 + r3 * 0.018;
      const curlAmp = (r2 - 0.5) * 0.022;

      const colSlot = s % 7 === 0 ? 3 : s % 4 === 0 ? 2 : s % 2 === 0 ? 0 : 1;
      const posArr = colorPos[colSlot];
      const idxArr = colorIdx[colSlot];
      const vBase = posArr.length / 3;

      for (let k = 0; k <= segs; k++) {
        const f = k / segs;
        const rDist = 0.022 + f * len;
        const droopY = -f * f * gravityDroop;
        const curlSide = Math.sin(f * Math.PI * 0.85) * curlAmp;

        center
          .copy(dir)
          .multiplyScalar(rDist)
          .addScaledVector(tang1, curlSide);
        center.y += droopY;

        // Broad petal-like metallic foil strip (full & bushy all the way to the outer rim!)
        const halfW = baseHalfW * (0.72 + Math.sin(f * Math.PI * 0.88) * 0.42) * (1 - f * 0.18);
        const ang = twistStart + f * twistTotal;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        widthAxis
          .set(0, 0, 0)
          .addScaledVector(tang1, ca)
          .addScaledVector(tang2, sa)
          .multiplyScalar(halfW);

        posArr.push(
          center.x - widthAxis.x,
          center.y - widthAxis.y,
          center.z - widthAxis.z,
          center.x + widthAxis.x,
          center.y + widthAxis.y,
          center.z + widthAxis.z
        );
      }

      for (let k = 0; k < segs; k++) {
        const a = vBase + k * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        idxArr.push(a, b, c, b, d, c);
      }
    }

    return colorPos.map((pos, ci) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(colorIdx[ci]);
      geo.computeVertexNormals();
      return geo;
    });
  };

  // Pre-build 2 organic variations of the wide-ribbon foil pom-pom
  const pomVariants = [buildFoilPomGeometries(1), buildFoilPomGeometries(2)];

  // Strictly collision-free ceiling placements (ZERO overlap with pillar [5.60..5.95, 2.25..2.60] or fluorescents [1.8/4.7/7.6 ±0.62 at z=1.50/3.70]!)
  const pomPlacements: [number, number, number, number][] = [
    // [x, z, dropBelowCeiling, scale]
    [8.55, 2.35, 0.16, 1.08], // Prominent foreground center-right pom-pom in 1987 photo (clear of z=1.50 & z=3.70 lights!)
    [6.30, 2.42, 0.16, 1.02], // Cleanly IN FRONT of central pillar (x=6.30 vs pillar x=5.95 -> 35cm clear, ZERO clipping!)
    [3.65, 2.45, 0.16, 0.94], // Mid-rear center aisle
    [6.15, 1.50, 0.15, 0.90], // Right/North row cleanly BETWEEN x=4.7 & x=7.6 fluorescents!
    [3.25, 1.50, 0.15, 0.88], // Right/North row cleanly BETWEEN x=1.8 & x=4.7 fluorescents!
    [6.15, 3.70, 0.15, 0.90], // Left/South row cleanly BETWEEN x=4.7 & x=7.6 fluorescents!
    [3.25, 3.70, 0.15, 0.88]  // Left/South row cleanly BETWEEN x=1.8 & x=4.7 fluorescents!
  ];

  pomPlacements.forEach(([px2, pz2, drop, scale], i) => {
    const pomGroup = new THREE.Group();
    pomGroup.position.set(px2, H - drop, pz2);
    pomGroup.rotation.y = (i * 1.37) % (Math.PI * 2);

    const cordH = drop;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, cordH, 4), pomCordMat);
    cord.position.y = cordH * 0.5;
    pomGroup.add(cord);

    const ballGroup = new THREE.Group();
    ballGroup.scale.setScalar(scale);
    ballGroup.add(new THREE.Mesh(pomCoreGeo, pomCoreMat));

    const geos = pomVariants[i % pomVariants.length];
    geos.forEach((geo, ci) => {
      ballGroup.add(new THREE.Mesh(geo, foilMats[ci]));
    });
    pomGroup.add(ballGroup);

    group.add(pomGroup);
  });

  return { group, floorMeshes, colliders, f1Colliders, slidingDoor };
}
