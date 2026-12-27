import * as THREE from "three";

export const DEVICE_SPECS = {
  phone: {
    width: 1,
    height: 2.1,
    depth: 0.09,
    corner: 0.15,
    inset: 0.035,
    bevel: 0.012,
    cameraPill: { width: 0.24, height: 0.055, yOffset: 0.075 },
  },
  tablet: {
    width: 2.05,
    height: 1.32,
    depth: 0.075,
    corner: 0.1,
    inset: 0.04,
    bevel: 0.011,
    cameraPill: { width: 0.05, height: 0.05, yOffset: 0.045 },
  },
  tv: {
    width: 2.95,
    height: 1.68,
    depth: 0.08,
    corner: 0.05,
    inset: 0.05,
    bevel: 0.01,
    cameraPill: null,
  },
};

export function createRoundedRectShape(width, height, radius) {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w, h);
  const shape = new THREE.Shape();

  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  return shape;
}

export function createDeviceBodyGeometry(variant = "phone") {
  const spec = DEVICE_SPECS[variant] || DEVICE_SPECS.phone;
  const shape = createRoundedRectShape(spec.width, spec.height, spec.corner);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: spec.depth,
    bevelEnabled: true,
    bevelThickness: spec.bevel,
    bevelSize: spec.bevel,
    bevelSegments: 3,
    curveSegments: 16,
  });
  // Center depth around z = 0 so front face sits at +depth/2 + bevel.
  geometry.translate(0, 0, -spec.depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

export function createScreenGeometry(variant = "phone", extraScale = 1) {
  const spec = DEVICE_SPECS[variant] || DEVICE_SPECS.phone;
  const w = (spec.width - spec.inset * 2) * extraScale;
  const h = (spec.height - spec.inset * 2) * extraScale;
  const r = Math.max(0.02, (spec.corner - spec.inset) * extraScale);
  const shape = createRoundedRectShape(w, h, r);
  const geometry = new THREE.ShapeGeometry(shape, 16);

  // Remap planar UVs cleanly to [0, 1] across the screen area.
  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i += 1) {
    uv[i * 2] = (pos.getX(i) + w / 2) / w;
    uv[i * 2 + 1] = (pos.getY(i) + h / 2) / h;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

export function createRoundedOutlineGeometry(width, height, radius, z = 0) {
  const shape = createRoundedRectShape(width, height, radius);
  const pts = shape.getPoints(48).map((p) => new THREE.Vector3(p.x, p.y, z));
  return new THREE.BufferGeometry().setFromPoints(pts);
}

export function getScreenFrontZ(variant = "phone") {
  const spec = DEVICE_SPECS[variant] || DEVICE_SPECS.phone;
  return spec.depth / 2 + spec.bevel + 0.002;
}
