import * as THREE from 'three';
import type { AABB2D } from '../types/layout';
import type { SlidingDoorController } from '../scene/architecture';
import type { InteractiveUnit } from '../scene/cabinets';

export interface ViewPreset {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
  level?: 'B1F' | '1F';
  eyeHeight?: number;
  ignoreCollision?: boolean;
}

export const VIEW_PRESETS: Record<string, ViewPreset> = {
  f1Entry: { x: 19.05, z: 3.55, yaw: Math.PI, pitch: -0.08, level: '1F' },
  landing: { x: 15.0, z: 4.82, yaw: 0.0, pitch: -0.05, level: 'B1F' },
  toilet: { x: 18.02, z: 4.75, yaw: Math.PI / 2, pitch: -0.44, level: 'B1F' },
  photo1987: { x: 10.15, z: 2.75, yaw: Math.PI / 2 - 0.04, pitch: -0.06, level: 'B1F' },
  corridor: { x: 14.65, z: 3.75, yaw: Math.PI / 2 - 0.1, pitch: -0.06, level: 'B1F' },
  polePosSeat: {
    x: 12.76,
    z: 4.83,
    yaw: Math.PI / 2,
    pitch: -0.05,
    level: 'B1F',
    eyeHeight: 0.94,
    ignoreCollision: true
  },
  center: { x: 6.2, z: 1.55, yaw: Math.PI / 2, pitch: -0.05, level: 'B1F' }
};

export interface NavigationCallbacks {
  onSelectUnit: (unit: InteractiveUnit | null) => void;
  onDoorToggled: (isOpen: boolean) => void;
}

export class FirstPersonNavigator {
  public readonly camera: THREE.PerspectiveCamera;
  public readonly position = new THREE.Vector3(19.05, 2.75 + 1.56, 3.55);
  public yaw = Math.PI;
  public pitch = -0.08;

  private targetYaw = Math.PI;
  private targetPitch = -0.08;
  private prevDistToDoor = 99;
  private readonly eyeHeight = 1.56;
  private activeEyeHeight = 1.56;
  private isSeatedInCockpit = false;
  private readonly playerRadius = 0.22;
  private readonly f1Height = 2.75;
  private inUnderStairsToilet = false;

  private canvas: HTMLCanvasElement;
  private floorMeshes: THREE.Object3D[];
  private pickables: THREE.Object3D[];
  private unitById: Map<string, InteractiveUnit>;
  private staticColliders: AABB2D[];
  private f1Colliders: AABB2D[];
  private slidingDoor: SlidingDoorController;
  private callbacks: NavigationCallbacks;

  private keys = new Set<string>();
  private raycaster = new THREE.Raycaster();
  private pointerDown = false;
  private pointerMoved = false;
  private pointerId = -1;
  private lastX = 0;
  private lastY = 0;
  private downX = 0;
  private downY = 0;

  // Smooth point-to-point glide target
  private moveTarget: THREE.Vector3 | null = null;
  private lookAtAfterMove: THREE.Vector3 | null = null;

  // Mobile virtual joystick vector (-1..1)
  private joyX = 0;
  private joyY = 0;

  // Floor target reticle
  public readonly reticle: THREE.Mesh;
  private reticleTimer = 0;

  constructor(
    camera: THREE.PerspectiveCamera,
    canvas: HTMLCanvasElement,
    floorMeshes: THREE.Object3D[],
    pickables: THREE.Object3D[],
    interactiveUnits: InteractiveUnit[],
    staticColliders: AABB2D[],
    f1Colliders: AABB2D[],
    slidingDoor: SlidingDoorController,
    callbacks: NavigationCallbacks
  ) {
    this.camera = camera;
    this.canvas = canvas;
    this.floorMeshes = floorMeshes;
    this.pickables = pickables;
    this.unitById = new Map(interactiveUnits.map((u) => [u.spec.id, u]));
    this.staticColliders = staticColliders;
    this.f1Colliders = f1Colliders;
    this.slidingDoor = slidingDoor;
    this.callbacks = callbacks;

    // Reticle ring on floor for click/tap movement feedback
    const ringGeo = new THREE.RingGeometry(0.11, 0.16, 24);
    ringGeo.rotateX(-Math.PI / 2);
    this.reticle = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide
      })
    );
    this.reticle.visible = false;

    this.bindKeyboard();
    this.bindPointer();
    this.syncCamera();
  }

  public setJoystick(x: number, y: number) {
    this.joyX = x;
    this.joyY = y;
    if (Math.hypot(x, y) > 0.08) {
      this.moveTarget = null;
      this.lookAtAfterMove = null;
    }
  }

  public getFloorHeight(x: number, z: number, currentFloorY?: number): number {
    const curY = currentFloorY ?? this.position.y - this.eyeHeight;
    // Stay on B1F floor inside the under-stairs toilet!
    if (this.inUnderStairsToilet || (curY < 0.45 && x >= 16.9 && z >= 4.25)) {
      return 0;
    }
    // 1F entrance corridor & sidewalk (when upstairs)
    if (curY >= 1.4 && z < 4.35) {
      return this.f1Height;
    }
    // Stairwell ramp (x=15.8..18.5) and 1F stairwell landing (x>=18.5)
    if (z >= 4.25 && x >= 15.8) {
      if (x >= 18.5) return this.f1Height;
      return ((x - 15.8) / 2.7) * this.f1Height;
    }
    return 0;
  }

  public jumpToPreset(name: string) {
    const p = VIEW_PRESETS[name];
    if (!p) return;
    this.moveTarget = null;
    this.lookAtAfterMove = null;
    this.inUnderStairsToilet = name === 'toilet';
    this.isSeatedInCockpit = Boolean(p.ignoreCollision);
    this.activeEyeHeight = p.eyeHeight ?? this.eyeHeight;
    const baseH = p.level === '1F' ? this.f1Height : 0;
    this.position.set(p.x, baseH + this.activeEyeHeight, p.z);
    if (!this.isSeatedInCockpit) {
      this.resolveCollisions(this.position);
      this.position.y =
        this.getFloorHeight(this.position.x, this.position.z, baseH) + this.activeEyeHeight;
    }
    this.yaw = this.targetYaw = p.yaw;
    this.pitch = this.targetPitch = p.pitch;
    this.syncCamera();
  }

  public teleportToXZ(x: number, z: number) {
    this.isSeatedInCockpit = false;
    this.activeEyeHeight = this.eyeHeight;
    this.moveTarget = null;
    this.lookAtAfterMove = null;
    this.inUnderStairsToilet = x >= 16.95 && z >= 4.3;
    this.position.set(x, this.eyeHeight, z);
    this.resolveCollisions(this.position);
    this.position.y = this.getFloorHeight(this.position.x, this.position.z, 0) + this.eyeHeight;
    this.syncCamera();
  }

  public lookAt(target: THREE.Vector3) {
    const lx = target.x - this.position.x;
    const ly = target.y - this.position.y;
    const lz = target.z - this.position.z;
    const yaw = Math.atan2(-lx, -lz);
    const pitch = THREE.MathUtils.clamp(Math.atan2(ly, Math.hypot(lx, lz)), -0.7, 0.4);
    this.yaw = this.targetYaw = yaw;
    this.pitch = this.targetPitch = pitch;
    this.syncCamera();
  }

  private bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'ShiftLeft' ||
        code === 'ShiftRight'
      ) {
        this.keys.add(code);
        this.moveTarget = null;
        this.lookAtAfterMove = null;
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  private bindPointer() {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this.pointerDown = true;
      this.pointerMoved = false;
      this.pointerId = e.pointerId;
      this.lastX = this.downX = e.clientX;
      this.lastY = this.downY = e.clientY;
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.pointerDown || e.pointerId !== this.pointerId) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;

      if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > 6) {
        this.pointerMoved = true;
      }

      const sensitivity = e.pointerType === 'touch' ? 0.0052 : 0.0036;
      this.targetYaw += dx * sensitivity;
      this.targetPitch = THREE.MathUtils.clamp(
        this.targetPitch + dy * sensitivity,
        -Math.PI * 0.4,
        Math.PI * 0.4
      );
    });

    const endPointer = (e: PointerEvent) => {
      if (!this.pointerDown || e.pointerId !== this.pointerId) return;
      this.pointerDown = false;
      this.pointerId = -1;
      if (!this.pointerMoved) {
        this.handleTapOrClick(e.clientX, e.clientY);
      }
    };

    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);
  }

  private handleTapOrClick(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);

    // 1. Check sliding door first
    const doorHits = this.raycaster.intersectObject(this.slidingDoor.mesh, true);
    if (doorHits.length > 0 && doorHits[0].distance < 5.0) {
      this.slidingDoor.toggle();
      this.callbacks.onDoorToggled(this.slidingDoor.isOpen);
      return;
    }

    // 2. Check cabinets / fixtures
    const unitHits = this.raycaster.intersectObjects(this.pickables, true);
    if (unitHits.length > 0 && unitHits[0].distance < 10.0) {
      const unitId = unitHits[0].object.userData.unitId as string | undefined;
      if (unitId) {
        const unit = this.unitById.get(unitId);
        if (unit) {
          this.callbacks.onSelectUnit(unit);
          this.moveTarget = unit.approachPos.clone();
          this.moveTarget.y = this.eyeHeight;
          this.resolveCollisions(this.moveTarget);
          this.lookAtAfterMove = unit.lookTarget.clone();
          return;
        }
      }
    }

    // 3. Check floor for Matterport-style smooth walk
    const floorHits = this.raycaster.intersectObjects(this.floorMeshes, false);
    if (floorHits.length > 0) {
      const pt = floorHits[0].point;
      this.callbacks.onSelectUnit(null);
      this.moveTarget = new THREE.Vector3(pt.x, this.eyeHeight, pt.z);
      this.resolveCollisions(this.moveTarget);
      this.lookAtAfterMove = null;

      this.reticle.position.set(
        this.moveTarget.x,
        this.getFloorHeight(this.moveTarget.x, this.moveTarget.z) + 0.02,
        this.moveTarget.z
      );
      this.reticle.visible = true;
      this.reticleTimer = 1.0;
    }
  }

  public update(dt: number) {
    // Smooth look interpolation
    const lookLerp = Math.min(1, dt * 16);
    this.yaw += (this.targetYaw - this.yaw) * lookLerp;
    this.pitch += (this.targetPitch - this.pitch) * lookLerp;

    // Keyboard + Joystick movement
    let forward = 0;
    let right = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) right += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) right -= 1;

    forward -= this.joyY;
    right += this.joyX;

    const speed = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 3.2 : 2.15;

    if (Math.hypot(forward, right) > 0.02) {
      // Standing up cleanly if seated in Pole Position II cockpit
      if (this.isSeatedInCockpit) {
        this.isSeatedInCockpit = false;
        this.activeEyeHeight = this.eyeHeight;
        this.position.set(12.35, this.eyeHeight, 3.85);
      }
      const mag = Math.min(1, Math.hypot(forward, right));
      const fNorm = forward / Math.hypot(forward, right);
      const rNorm = right / Math.hypot(forward, right);

      // Camera forward on XZ plane is (-sin(yaw), -cos(yaw)), right is (cos(yaw), -sin(yaw))
      const sinY = Math.sin(this.yaw);
      const cosY = Math.cos(this.yaw);
      const dx = (-sinY * fNorm + cosY * rNorm) * speed * mag * dt;
      const dz = (-cosY * fNorm - sinY * rNorm) * speed * mag * dt;

      this.position.x += dx;
      this.position.z += dz;
      this.resolveCollisions(this.position);
    } else if (this.moveTarget) {
      // Smooth glide toward clicked floor or cabinet front
      const dx = this.moveTarget.x - this.position.x;
      const dz = this.moveTarget.z - this.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.04) {
        this.moveTarget = null;
      } else {
        const step = Math.min(dist, Math.max(1.4, dist * 3.8) * dt);
        this.position.x += (dx / dist) * step;
        this.position.z += (dz / dist) * step;
        this.resolveCollisions(this.position);
      }

      if (this.lookAtAfterMove) {
        const lx = this.lookAtAfterMove.x - this.position.x;
        const ly = this.lookAtAfterMove.y - this.position.y;
        const lz = this.lookAtAfterMove.z - this.position.z;
        const desiredYaw = Math.atan2(-lx, -lz);
        const horiz = Math.hypot(lx, lz);
        const desiredPitch = THREE.MathUtils.clamp(Math.atan2(ly, horiz), -0.7, 0.5);

        let diffYaw = desiredYaw - this.targetYaw;
        while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
        while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
        this.targetYaw += diffYaw * Math.min(1, dt * 6);
        this.targetPitch += (desiredPitch - this.targetPitch) * Math.min(1, dt * 6);

        if (!this.moveTarget && Math.abs(diffYaw) < 0.02) {
          this.lookAtAfterMove = null;
        }
      }
    }

    // Auto-open sliding door ONLY when walking from outside (>0.9m) into the doorway (<0.78m)
    // so manually clicking "引き戸: 閉" while standing nearby keeps the door closed.
    const distToDoor = Math.hypot(this.position.x - 15.0, this.position.z - 4.3);
    if (!this.slidingDoor.isOpen && this.prevDistToDoor >= 0.85 && distToDoor < 0.78) {
      this.slidingDoor.setOpen(true);
      this.callbacks.onDoorToggled(true);
    }
    this.prevDistToDoor = distToDoor;

    // Fade floor reticle
    if (this.reticleTimer > 0) {
      this.reticleTimer = Math.max(0, this.reticleTimer - dt * 1.4);
      (this.reticle.material as THREE.MeshBasicMaterial).opacity = this.reticleTimer * 0.85;
      const s = 1 + (1 - this.reticleTimer) * 0.35;
      this.reticle.scale.set(s, s, s);
      if (this.reticleTimer === 0) this.reticle.visible = false;
    }

    // Smooth vertical elevation follow on stairs / 1F / B1F toilet (skip when seated inside cockpit)
    if (!this.isSeatedInCockpit) {
      const curFloorY = this.position.y - this.activeEyeHeight;
      if (curFloorY < 0.45 && this.position.x >= 16.95 && this.position.z >= 4.3) {
        this.inUnderStairsToilet = true;
      } else if (this.position.z < 4.28) {
        this.inUnderStairsToilet = false;
      }
      const targetEyeY =
        this.getFloorHeight(this.position.x, this.position.z, curFloorY) + this.activeEyeHeight;
      this.position.y += (targetEyeY - this.position.y) * Math.min(1, dt * 12);
    }

    this.syncCamera();
  }

  private resolveCollisions(pos: THREE.Vector3) {
    const r = this.playerRadius;
    const floorY = pos.y - this.eyeHeight;

    // Upstairs (1F corridor z=3.1..4.3, sidewalk, 1F stairwell landing z=4.3..5.2, upper half of stairs)
    if (floorY >= 1.4 && !this.inUnderStairsToilet) {
      pos.x = THREE.MathUtils.clamp(pos.x, 15.8 + r, 22.7 - r);
      pos.z = THREE.MathUtils.clamp(pos.z, 3.1 + r, 5.2 - r);
      for (let pass = 0; pass < 2; pass++) {
        for (const box of this.f1Colliders) {
          this.pushOutOfAABB(pos, box, r);
        }
      }
      return;
    }

    // B1F + lower stairs + under-stairs toilet
    const inStairOrToilet = pos.z >= 4.3;
    const maxXBound = inStairOrToilet ? 19.55 - r : 18.5 - r - 0.04;
    pos.x = THREE.MathUtils.clamp(pos.x, r + 0.04, maxXBound);
    pos.z = THREE.MathUtils.clamp(pos.z, r + 0.04, 5.2 - r - 0.04);

    // Cutout rectangle in L-shape: x > 11.5 and z < 3.2 is outside the building!
    if (pos.x > 11.5 - r && pos.z < 3.2 + r) {
      const penX = pos.x - (11.5 - r);
      const penZ = 3.2 + r - pos.z;
      if (penX < penZ) {
        pos.x = 11.5 - r;
      } else {
        pos.z = 3.2 + r;
      }
    }

    // Circle vs AABB for all B1F static colliders + closed sliding door
    const doorCol = this.slidingDoor.getDoorCollider();
    for (let pass = 0; pass < 2; pass++) {
      for (const box of this.staticColliders) {
        // When walking on the stairs (floorY > 0.35), don't collide with the under-stairs toilet walls!
        if (floorY > 0.35 && box.tag?.startsWith('toilet-')) continue;
        this.pushOutOfAABB(pos, box, r);
      }
      if (doorCol) {
        this.pushOutOfAABB(pos, doorCol, r);
      }
    }
  }

  private pushOutOfAABB(pos: THREE.Vector3, box: AABB2D, r: number) {
    const closestX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
    const closestZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < r * r) {
      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const overlap = r - dist;
        pos.x += (dx / dist) * overlap;
        pos.z += (dz / dist) * overlap;
      } else {
        // Center is inside box; push out along minimum penetration axis
        const left = pos.x - box.minX;
        const right = box.maxX - pos.x;
        const top = pos.z - box.minZ;
        const bottom = box.maxZ - pos.z;
        const m = Math.min(left, right, top, bottom);
        if (m === left) pos.x = box.minX - r;
        else if (m === right) pos.x = box.maxX + r;
        else if (m === top) pos.z = box.minZ - r;
        else pos.z = box.maxZ + r;
      }
    }
  }

  private syncCamera() {
    this.camera.position.copy(this.position);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = 0;
  }
}
