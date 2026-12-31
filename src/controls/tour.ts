import * as THREE from 'three';

export interface TourKeyframe {
  t: number; // seconds
  x: number;
  y: number; // eye height in world coords
  z: number;
  yaw: number;
  pitch: number;
}

const EYE = 1.56;
const F1_Y = 2.75;

/**
 * Curated 18-second walkthrough tour:
 * 1F corridor (street left, shop right) -> 1F stairwell landing -> concrete stairs descent ->
 * B1F landing -> wooden sliding door -> under-stairs Showa toilet peek ->
 * entrance corridor (UCC, Pole Position II, OutRun) -> 1987 photo perspective -> main aisle.
 */
export const TOUR_KEYFRAMES: TourKeyframe[] = [
  // 0.0s: Start in 1F corridor (z=3.7) looking toward street (left)
  { t: 0.0, x: 19.05, y: F1_Y + EYE, z: 3.7, yaw: -Math.PI * 0.55, pitch: -0.04 },
  // 1.8s: Pan right across 1F stairwell opening toward other 1F shop
  { t: 1.8, x: 19.05, y: F1_Y + EYE, z: 3.7, yaw: Math.PI * 0.96, pitch: -0.06 },
  // 3.0s: Step into narrow 900mm 1F stairwell landing & turn right toward basement stairs
  { t: 3.0, x: 19.0, y: F1_Y + EYE, z: 4.75, yaw: Math.PI * 0.52, pitch: -0.34 },
  // 6.2s: Descend the 12 narrow concrete basement stairs down to B1F landing
  { t: 6.2, x: 15.25, y: EYE, z: 4.75, yaw: Math.PI * 0.45, pitch: -0.1 },
  // 7.4s: Turn right through the open wooden sliding door
  { t: 7.4, x: 15.05, y: EYE, z: 4.15, yaw: 0.0, pitch: -0.05 },
  // 8.4s: Step into B1F entrance corridor and glance right toward under-stairs toilet
  { t: 8.4, x: 16.8, y: EYE, z: 3.45, yaw: -Math.PI * 0.68, pitch: -0.1 },
  // 9.8s: Peek into the narrow right-side under-stairs Showa squat toilet
  { t: 9.8, x: 18.12, y: EYE, z: 4.72, yaw: Math.PI * 0.5, pitch: -0.44 },
  // 11.2s: Step back into corridor facing West toward UCC & racing cabinets
  { t: 11.2, x: 15.3, y: EYE, z: 3.75, yaw: Math.PI * 0.5, pitch: -0.05 },
  // 13.5s: Glide past UCC 4-drink vending machine, #28 Pole Position II, and #27 OutRun
  { t: 13.5, x: 12.1, y: EYE, z: 3.45, yaw: Math.PI * 0.5, pitch: -0.05 },
  // 15.2s: Arrive at the iconic 1987 photo perspective (#15 Red Tent + slender pillar + AC)
  { t: 15.2, x: 9.15, y: EYE, z: 2.75, yaw: Math.PI * 0.48, pitch: -0.06 },
  // 16.5s: Hold briefly on 1987 photo perspective while gently panning across the room
  { t: 16.5, x: 8.4, y: EYE, z: 3.45, yaw: Math.PI * 0.51, pitch: -0.06 },
  // 18.0s: Glide down the cozy south aisle toward the back wall
  { t: 18.0, x: 5.5, y: EYE, z: 3.65, yaw: Math.PI * 0.5, pitch: -0.05 }
];

export const TOUR_DURATION = TOUR_KEYFRAMES[TOUR_KEYFRAMES.length - 1].t;

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export function sampleTourPose(timeSec: number): {
  pos: THREE.Vector3;
  yaw: number;
  pitch: number;
} {
  const t = THREE.MathUtils.clamp(timeSec, 0, TOUR_DURATION);
  let i = 0;
  while (i < TOUR_KEYFRAMES.length - 2 && TOUR_KEYFRAMES[i + 1].t < t) {
    i++;
  }
  const k0 = TOUR_KEYFRAMES[i];
  const k1 = TOUR_KEYFRAMES[i + 1];
  const span = Math.max(0.0001, k1.t - k0.t);
  const u = smoothstep((t - k0.t) / span);

  return {
    pos: new THREE.Vector3(
      THREE.MathUtils.lerp(k0.x, k1.x, u),
      THREE.MathUtils.lerp(k0.y, k1.y, u),
      THREE.MathUtils.lerp(k0.z, k1.z, u)
    ),
    yaw: lerpAngle(k0.yaw, k1.yaw, u),
    pitch: THREE.MathUtils.lerp(k0.pitch, k1.pitch, u)
  };
}
