import * as T from 'three';
import type { WorldArt } from './world';
import { walkable, type Shot } from './match-view';

export type Framing = 'title' | 'opening' | 'seat' | 'foot' | 'memory' | 'inspect' | 'desk' | 'stove' | 'family' | 'empty';
const { clamp, degToRad, radToDeg } = T.MathUtils;

export function memoryView(roomX: number, eye: T.Vector3, at: T.Vector3, standing = false) {
  eye.set(roomX + 0.07, standing ? 1.65 : 2.13, standing ? 1.95 : 2.47);
  at.set(roomX, 1.16, -0.075);
}

export function fittedFov(vertical: number, aspect: number, preferredAspect: number) {
  if (aspect >= preferredAspect) return vertical;
  return Math.min(82, radToDeg(2 * Math.atan((Math.tan(degToRad(vertical) / 2) * preferredAspect) / aspect)));
}

export class CameraRig {
  readonly keys = new Set<string>();
  readonly walk = new T.Vector3();
  readonly mouse = new T.Vector2(0, 0);
  hasMouse = false;
  dragging = false;
  sensitivity = 1;
  private yaw = 0;
  private pitch = 0;
  private panX = 0;
  private panY = 0;
  private seatedArrival: (Shot & { room: number }) | null = null;
  private footFov = 54;
  private footRoll = 0;
  private distance = 0;
  private walkRoom = 0;
  private rise = 2;
  private openingEye = new T.Vector3(.54, 1.76, 1.20);
  private openingAt = new T.Vector3(.54, 1.033, .33);
  private openingRotation = new T.Quaternion();
  private eye = new T.Vector3();
  private at = new T.Vector3();
  private dir = new T.Vector3();
  private euler = new T.Euler(0, 0, 0, 'YXZ');
  private desired = new T.Quaternion();
  private matrix = new T.Matrix4();
  private up = new T.Vector3(0, 1, 0);

  constructor(
    private camera: T.PerspectiveCamera,
    private art: WorldArt,
    private footstep: () => void
  ) {
    this.reset();
  }

  reset() {
    const a = this.art.anchors;
    this.walkRoom = 0;
    this.rise = 2;
    this.walk.copy(a.seat);
    this.walk.y = 1.65;
    this.walk.z = clamp(this.walk.z, this.art.bounds.minZ + 0.2, this.art.bounds.maxZ - 0.2);
    this.dir.copy(a.seatLook).sub(this.walk).normalize();
    this.yaw = Math.atan2(-this.dir.x, -this.dir.z);
    this.pitch = Math.asin(this.dir.y);
    this.panX = 0;
    this.panY = 0;
    this.seatedArrival = null;
    this.footFov = 54;
    this.footRoll = 0;
    this.distance = 0;
    this.keys.clear();
  }

  /** Spawn at eye height, facing the desk, not at the menu camera. */
  spawnStanding(room = 0) {
    this.reset();
    this.walkRoom = room;
    if (room) {
      memoryView(this.art.rooms[room].position.x, this.walk, this.at, true);
    } else {
      const a = this.art.anchors;
      this.walk.copy(a.seat).setY(1.65);
      this.walk.z = clamp(a.seat.z - .65, this.art.bounds.minZ + .2, this.art.bounds.maxZ - .2);
      this.at.copy(a.seatLook);
    }
    this.dir.copy(this.at).sub(this.walk).normalize();
    this.yaw = Math.atan2(-this.dir.x, -this.dir.z);
    this.pitch = clamp(Math.asin(this.dir.y), -1.22, 1.14);
  }

  standFromCamera(room = 0) {
    this.walkRoom = room;
    this.footFov = 54;
    this.footRoll = 0;
    const { x, z } = this.camera.position;
    if (this.passable(x, z)) this.walk.set(x, 1.65, z);
    else if (room) this.walk.set(this.art.rooms[room].position.x + .07, 1.65, 1.95);
    else {
      this.walk.copy(this.art.anchors.seat).setY(1.65);
      this.walk.z = clamp(this.walk.z, this.art.bounds.minZ + .2, this.art.bounds.maxZ - .2);
    }
    this.camera.getWorldDirection(this.dir);
    this.yaw = Math.atan2(-this.dir.x, -this.dir.z);
    this.pitch = clamp(Math.asin(clamp(this.dir.y, -1, 1)), -1.22, 1.14);
    this.keys.clear();
    this.distance = 0;
  }

  look(dx: number, dy: number, foot: boolean) {
    const length = Math.hypot(dx, dy);
    // Browsers can emit a window-sized synthetic delta when pointer lock or focus changes.
    if (!Number.isFinite(length) || length > 240) return;
    if (foot) {
      const gain = 0.00105 * clamp(this.sensitivity, 0.35, 2) * Math.min(1, 80 / Math.max(length, 1));
      this.yaw -= dx * gain;
      this.pitch = clamp(this.pitch - dy * gain * 0.88, -1.22, 1.14);
    } else {
      this.panX = clamp(this.panX + dx * 0.0024, -0.95, 0.95);
      this.panY = clamp(this.panY + dy * 0.0021, -0.48, 0.48);
    }
  }
  resetPan() {
    this.panX = 0;
    this.panY = 0;
    this.hasMouse = false;
    this.seatedArrival = null;
  }
  /** Adopt the actual matched shot rather than re-spawning or fitting a preset. */
  adoptMatchView(room: number, standing: boolean) {
    this.resetPan();
    this.rise = 2;
    this.keys.clear();
    this.distance = 0;
    if (standing) {
      this.walkRoom = room;
      this.walk.copy(this.camera.position);
      this.euler.setFromQuaternion(this.camera.quaternion, 'YXZ');
      this.pitch = this.euler.x;
      this.yaw = this.euler.y;
      this.footRoll = this.euler.z;
      this.footFov = this.camera.fov;
    } else {
      this.seatedArrival = { room, eye: this.camera.position.clone(),
        rotation: this.camera.quaternion.clone(), fov: this.camera.fov };
    }
  }

  private passable(x: number, z: number) {
    return walkable(this.art, this.walkRoom, x, z);
  }
  private move(dt: number) {
    const f = Number(this.keys.has('KeyW')) - Number(this.keys.has('KeyS'));
    const s = Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA'));
    const n = Math.hypot(f, s);
    if (!n) return;
    const forward = (1.48 * dt * f) / n,
      side = (1.48 * dt * s) / n;
    const x = this.walk.x - Math.sin(this.yaw) * forward + Math.cos(this.yaw) * side;
    const z = this.walk.z - Math.cos(this.yaw) * forward - Math.sin(this.yaw) * side;
    const oldX = this.walk.x,
      oldZ = this.walk.z;
    if (this.passable(x, this.walk.z)) this.walk.x = x;
    if (this.passable(this.walk.x, z)) this.walk.z = z;
    const d = Math.hypot(this.walk.x - oldX, this.walk.z - oldZ);
    this.distance += d;
    if (this.distance > 0.82) {
      this.distance = 0;
      this.footstep();
    }
  }
  update(frame: Framing, dt: number, room: number, focus: T.Vector3 | null, force = false) {
    const a = this.art.anchors;
    const camera = this.camera;
    let fov = 48;
    const inherited = this.seatedArrival && this.seatedArrival.room === room &&
      (frame === 'seat' || frame === 'memory') ? this.seatedArrival : null;
    if (frame === 'foot') {
      if (this.walkRoom !== room) this.standFromCamera(room);
      this.move(dt);
      this.eye.copy(this.walk);
      this.desired.setFromEuler(this.euler.set(this.pitch, this.yaw, this.footRoll, 'YXZ'));
      fov = this.footFov;
    } else if (inherited) {
      this.eye.copy(inherited.eye);
      this.desired.copy(inherited.rotation).multiply(
        this.openingRotation.setFromEuler(this.euler.set(this.panY, this.panX, 0, 'YXZ')));
      fov = inherited.fov;
    } else {
      if (frame === 'title') {
        this.eye.copy(a.title);
        this.at.copy(a.titleLook);
        fov = 46;
      }
      if (frame === 'opening') {
        this.eye.copy(this.openingEye);
        this.at.copy(this.openingAt);
        this.rise = 0;
        fov = 43;
      }
      if (frame === 'seat') {
        this.eye.copy(a.seat);
        this.dir.copy(a.seatLook).sub(a.seat);
        this.dir.applyEuler(this.euler.set(this.panY, this.panX, 0, 'YXZ'));
        this.at.copy(this.eye).add(this.dir);
      }
      if (frame === 'memory') {
        memoryView(this.art.rooms[room].position.x, this.eye, this.at);
        fov = 40;
      }
      if (frame === 'empty') {
        // The notebook, covered plate and pale brass ring share the last shot.
        this.eye.set(1.10, 2.04, 2.06);
        this.at.set(.70, 1.01, -.12);
        fov = 54;
      }
      if (frame === 'memory' || frame === 'empty') {
        this.dir.copy(this.at).sub(this.eye).applyEuler(this.euler.set(this.panY, this.panX, 0, 'YXZ'));
        this.at.copy(this.eye).add(this.dir);
      }
      if (frame === 'inspect') {
        this.at.copy(focus ?? a.desk);
        this.eye.copy(this.at).add(this.dir.set(0.025, 0.84, 0.49));
        fov = 39;
        // Leave the physical lettering clear of the translation card alongside it.
        const wide = innerWidth > 680;
        const halfHeight = this.dir.length() * Math.tan(degToRad(fittedFov(fov, camera.aspect, 1.15) / 2));
        this.dir.set(wide ? halfHeight * camera.aspect * .25 : 0, wide ? 0 : -halfHeight * .14, wide ? 0 : halfHeight * .24);
        this.at.add(this.dir);
        this.eye.add(this.dir);
      }
      if (frame === 'desk') {
        this.at.copy(a.desk);
        this.eye.copy(this.at).add(this.dir.set(0, 2.43, 0.12));
        fov = 43;
      }
      if (frame === 'stove') {
        this.at.copy(a.stove);
        this.at.y -= 0.025;
        this.eye.copy(this.at).add(this.dir.set(0.115, 0.59, 1.04));
        fov = 37;
      }
      if (frame === 'family') {
        this.art.stove.getWorldPosition(this.at);
        const received = T.MathUtils.smoothstep((a.stove.z - this.at.z) / (a.stove.z - a.receive.z), 0, 1);
        this.at.y += 0.14 - 0.045 * received;
        this.eye.copy(this.at).add(
          this.dir.set(0.27, 0.42 - 0.345 * received, 2.48 - 1.43 * received)
        );
        fov = 47 - 15 * received;
      }
      this.matrix.lookAt(this.eye, this.at, this.up);
      this.desired.setFromRotationMatrix(this.matrix);
    }
    // Preserve both sides of the writing table on narrower desktop windows.
    const preferredAspect = frame === 'memory' ? 1.38 : frame === 'seat' ? 1.49 : 1.15;
    if (frame !== 'foot' && !inherited) fov = fittedFov(fov, camera.aspect, preferredAspect);
    const lifting = frame === 'seat' && !inherited && this.rise < 2;
    if (lifting) {
      this.rise = Math.min(2, this.rise + dt);
      const t = T.MathUtils.smootherstep(this.rise, 0, 2);
      this.openingRotation.setFromRotationMatrix(this.matrix.lookAt(this.openingEye, this.openingAt, this.up));
      this.eye.lerpVectors(this.openingEye, this.eye, t);
      this.desired.slerp(this.openingRotation, 1-t);
      fov = T.MathUtils.lerp(fittedFov(43, camera.aspect, 1.15), fov, t);
    }
    const k = force || lifting ? 1 : 1 - Math.exp(-dt * (frame === 'foot' ? 16 : 5.4));
    camera.position.lerp(this.eye, k);
    // Apply each relative mouse delta once. A delayed rotation makes stopping on a small clue difficult.
    if (frame === 'foot') camera.quaternion.copy(this.desired);
    else camera.quaternion.slerp(this.desired, k);
    const newFov = T.MathUtils.lerp(camera.fov, fov, k);
    if (Math.abs(camera.fov - newFov) > 0.0001) {
      camera.fov = newFov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld(true);
  }
}
