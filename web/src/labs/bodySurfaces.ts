import { BufferGeometry, BufferAttribute } from "three";
import type { Layer } from "./bodyParts";
import type { Surface } from "./bodyModel";
import surfaces from "./bodySurfaces.json";

// Adapted from BodyParts3D, © The Database Center for Life Science licensed
// under CC Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/).
// Each ids array lists DBCLS 4.0 ISA object numbers (FJnnnn). The data file
// also records the source, license, and the changes to the original meshes.
type Mesh = (typeof surfaces)["bones"][number];

function unpack(mesh: Mesh, mirrored: boolean): Surface {
  // Signed little-endian positions, then zigzag-encoded LEB128 deltas
  // between triangle indices. No runtime fetch or external decoder.
  const bytes = atob(mesh.data);
  const xyz = new Float32Array(mesh.vertices * 3);
  let at = 0;
  for (let i = 0; i < xyz.length; i++) {
    const u = bytes.charCodeAt(at++) | (bytes.charCodeAt(at++) << 8);
    const signed = (u << 16) >> 16;
    xyz[i] = signed / (mirrored && i % 3 === 0 ? -2400 : 2400);
  }
  const triangles = new Uint16Array(mesh.faces * 3);
  let prev = 0;
  for (let i = 0; i < triangles.length; i++) {
    let bits = 0, shift = 0, byte;
    do {
      byte = bytes.charCodeAt(at++);
      bits |= (byte & 127) << shift;
      shift += 7;
    } while (byte & 128);
    prev += (bits >>> 1) ^ -(bits & 1);
    triangles[i] = prev;
  }
  if (mirrored) {
    for (let i = 0; i < triangles.length; i += 3) {
      const first = triangles[i];
      triangles[i] = triangles[i+1];
      triangles[i+1] = first;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(xyz, 3));
  geometry.setIndex(new BufferAttribute(triangles, 1));
  geometry.computeVertexNormals();
  const normal = geometry.getAttribute("normal").array as Float32Array;
  geometry.dispose();
  const c = mesh.rgb;
  return { key: mesh.key, rgb: [c >> 16, (c >> 8) & 255, c & 255], xyz, normal, triangles };
}

export function atlasSurfaces(layer: Layer): Surface[] {
  return surfaces[layer].flatMap(mesh =>
    mesh.paired ? [unpack(mesh, false), unpack(mesh, true)] : [unpack(mesh, false)]
  );
}
