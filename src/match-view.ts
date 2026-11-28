import * as T from 'three';
import type { WorldArt } from './world';

export type Shot = { eye: T.Vector3; rotation: T.Quaternion; fov: number };
type NavigationArt = Pick<WorldArt, 'rooms' | 'bounds' | 'colliders'>;
const radius = .19;

export function walkable(art: NavigationArt, room: number, x: number, z: number) {
  if (room) {
    const localX = x - art.rooms[room].position.x;
    if (Math.abs(localX) > 3.12 || z < -1.62 || z > 2.87) return false;
    // The memories have open aisles on both sides of their desks.
    // Berlin's visible desktop ends at z=.795. The older 1.13 limit
    // also rejected eyes in the clear aisle and forced a false camera jump.
    const front = room === 1 ? .795 + radius : 1.13;
    if (Math.abs(localX) < 1.455 + radius && z > -.795 - radius && z < front) return false;
    if (room === 1 && Math.abs(localX - 1.65) < .5 && Math.abs(z + 1.02) < .5) return false;
    return true;
  }
  const b = art.bounds;
  return x >= b.minX + radius && x <= b.maxX - radius &&
    z >= b.minZ + radius && z <= b.maxZ - radius &&
    !art.colliders.some(c => Math.abs(x - c.x) < c.w * .5 + radius &&
      Math.abs(z - c.z) < c.d * .5 + radius);
}

/** The camera stays in the same coordinate system relative to the real prop.
 * Cloned matching props have equal scale, so their projections coincide. */
export function matchView(camera: T.PerspectiveCamera, source: T.Object3D, target: T.Object3D) {
  source.updateWorldMatrix(true, true);
  target.updateWorldMatrix(true, true);
  camera.updateMatrixWorld(true);
  const start: Shot = { eye: camera.position.clone(), rotation: camera.quaternion.clone(), fov: camera.fov };
  const local = source.worldToLocal(start.eye.clone());
  const rotation = target.getWorldQuaternion(new T.Quaternion())
    .multiply(source.getWorldQuaternion(new T.Quaternion()).invert())
    .multiply(start.rotation).normalize();
  const arrival: Shot = { eye: target.localToWorld(local), rotation, fov: start.fov };
  const hit = new T.Raycaster();
  hit.setFromCamera(new T.Vector2(), camera);
  const contact = hit.intersectObject(source, true)[0]?.point ??
    new T.Box3().setFromObject(source).getCenter(new T.Vector3());
  const anchor = contact.project(camera);
  return { start, arrival, anchor: new T.Vector2(
    T.MathUtils.clamp(.5 + .5 * anchor.x, .02, .98),
    T.MathUtils.clamp(.5 + .5 * anchor.y, .02, .98)
  ) };
}

/** A few oblique views map outside the smaller destination's playable floor.
 * Resolve only the position during the hidden world swap, never the rotation/FOV. */
export function safeMatchArrival(shot: Shot, art: NavigationArt, room: number) {
  if (walkable(art, room, shot.eye.x, shot.eye.z)) return false;
  const origin = shot.eye.clone();
  const x0 = art.rooms[room].position.x;
  const b = room ? { minX: -3.12, maxX: 3.12, minZ: -1.62, maxZ: 2.87 } : art.bounds;
  let best = Infinity;
  for (let x = b.minX; x <= b.maxX; x += .08) {
    for (let z = b.minZ; z <= b.maxZ; z += .08) {
      const worldX = x0 + x;
      if (!walkable(art, room, worldX, z)) continue;
      const distance = (worldX - origin.x) ** 2 + (z - origin.z) ** 2;
      if (distance < best) {
        best = distance;
        shot.eye.set(worldX, origin.y, z);
      }
    }
  }
  return Number.isFinite(best);
}

export const MATCH_TIMING = { meltStart: .24, enterEnd: 1.94, returnEnd: 1.74, settle: .22 } as const;
