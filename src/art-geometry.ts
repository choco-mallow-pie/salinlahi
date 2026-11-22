import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const vec = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
export function group(parent?: T.Object3D, x = 0, y = 0, z = 0) {
  const object = new T.Group();
  object.position.set(x, y, z);
  parent?.add(object);
  return object;
}
export function mesh(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  x = 0,
  y = 0,
  z = 0
) {
  const object = new T.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = !material.transparent;
  object.receiveShadow = !material.transparent;
  parent.add(object);
  return object;
}
const cube = new T.BoxGeometry();
const boardCache = new Map<string, T.BufferGeometry>();
export function block(
  parent: T.Object3D,
  w: number,
  h: number,
  d: number,
  material: T.Material,
  x = 0,
  y = 0,
  z = 0,
  round = 0
) {
  let geo: T.BufferGeometry = cube;
  if (round > 0) {
    const key = [w, h, d, round].join('|');
    if (!boardCache.has(key))
      boardCache.set(key, new RoundedBoxGeometry(w, h, d, 1, Math.min(w / 3, h / 3, d / 3, round)));
    geo = boardCache.get(key)!;
  }
  const object = mesh(parent, geo, material, x, y, z);
  if (!round) object.scale.set(w, h, d);
  return object;
}
export function lathe(
  parent: T.Object3D,
  profile: number[][],
  material: T.Material,
  x = 0,
  y = 0,
  z = 0,
  segments = 36
) {
  return mesh(
    parent,
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      segments
    ),
    material,
    x,
    y,
    z
  );
}
export function tube(
  parent: T.Object3D,
  coords: number[][],
  radius: number,
  material: T.Material,
  detail = 12
) {
  const curve = new T.CatmullRomCurve3(coords.map(([x, y, z]) => vec(x, y, z)));
  return mesh(parent, new T.TubeGeometry(curve, detail, radius, 6, false), material);
}
export function rod(
  parent: T.Object3D,
  a: number[],
  b: number[],
  radius: number,
  material: T.Material,
  ends = 10,
  radiusA = radius
) {
  const p = vec(a[0], a[1], a[2]),
    q = vec(b[0], b[1], b[2]);
  const direction = q.clone().sub(p);
  const geom = new T.CylinderGeometry(radius, radiusA, direction.length(), ends);
  const object = mesh(parent, geom, material);
  object.position.addVectors(p, q).multiplyScalar(0.5);
  object.quaternion.setFromUnitVectors(vec(0, 1, 0), direction.normalize());
  return object;
}
export function loop(
  parent: T.Object3D,
  radius: number,
  wire: number,
  material: T.Material,
  x = 0,
  y = 0,
  z = 0
) {
  const object = mesh(parent, new T.TorusGeometry(radius, wire, 6, 40), material, x, y, z);
  object.rotation.x = Math.PI / 2;
  return object;
}
const ovalDetail = new T.SphereGeometry(1, 20, 12),
  ovalTrim = new T.SphereGeometry(1, 10, 6);
export function oval(
  parent: T.Object3D,
  rx: number,
  ry: number,
  rz: number,
  material: T.Material,
  x = 0,
  y = 0,
  z = 0
) {
  const object = mesh(parent, Math.max(rx, ry, rz) > 0.067 ? ovalDetail : ovalTrim, material, x, y, z);
  object.scale.set(rx, ry, rz);
  return object;
}
export function face(parent: T.Object3D, w: number, d: number, material: T.Material, x = 0, y = 0, z = 0) {
  const object = mesh(parent, new T.PlaneGeometry(w, d), material, x, y, z);
  object.rotation.x = -Math.PI / 2;
  object.castShadow = false;
  return object;
}
export function surfaceGeometry(sx: number, sz: number, S: (u: number, v: number) => number[]) {
  const p: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  for (let z = 0; z <= sz; z++)
    for (let x = 0; x <= sx; x++) {
      p.push(...S(x / sx, z / sz));
      uv.push(x / sx, 1 - z / sz);
      if (x < sx && z < sz) {
        const a = z * (sx + 1) + x,
          b = a + sx + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Bake directly into each physical target's own space. Picking and animation
// keep their original roots, while hundreds of rivets and bindings cost a few draws.
export function bake(root: T.Object3D, keep: T.Object3D[] = []) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const buckets = new Map<
    string,
    { material: T.Material; geos: T.BufferGeometry[]; cast: boolean; receive: boolean }
  >();
  const removals: T.Mesh[] = [];
  const visit = (child: T.Object3D) => {
    if (keep.includes(child)) return;
    if (
      child instanceof T.Mesh &&
      !(child instanceof T.InstancedMesh) &&
      !Array.isArray(child.material) &&
      !child.material.transparent
    ) {
      const material = child.material as T.Material;
      const geo = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, child.matrixWorld));
      // Imported addons may attach a uv1 or tangent that these shared materials do not sample.
      for (const key of Object.keys(geo.attributes))
        if (!['position', 'normal', 'uv'].includes(key)) geo.deleteAttribute(key);
      const key = material.uuid + Number(child.castShadow) + Number(child.receiveShadow);
      if (!buckets.has(key))
        buckets.set(key, { material, geos: [], cast: child.castShadow, receive: child.receiveShadow });
      buckets.get(key)!.geos.push(geo);
      removals.push(child);
    }
    for (const nested of child.children) visit(nested);
  };
  for (const child of root.children) visit(child);
  for (const item of removals) item.removeFromParent();
  for (const { material, geos, cast, receive } of buckets.values()) {
    const result = geos.length === 1 ? geos[0] : mergeGeometries(geos)!;
    const item = mesh(root, result, material);
    item.castShadow = cast;
    item.receiveShadow = receive;
    if (geos.length > 1) geos.forEach((g) => g.dispose());
  }
}
