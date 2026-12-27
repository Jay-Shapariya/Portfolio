import * as THREE from "three";

export const DEVICE_SPECS = {
  phone: {
    width: 1,
    height: 2.1,
    depth: 0.092,
    corner: 0.155,
    inset: 0.036,
    bevel: 0.015,
    // Sits squarely inside the 140px status band of the 1080×2360 screen (41px–99px).
    cameraPill: { width: 0.22, height: 0.05, yOffset: 0.06 },
  },
  tablet: {
    width: 2.05,
    height: 1.32,
    depth: 0.075,
    corner: 0.1,
    inset: 0.04,
    bevel: 0.012,
    cameraPill: { width: 0.046, height: 0.046, yOffset: 0.04 },
  },
  tabletPortrait: {
    width: 1.32,
    height: 2.05,
    depth: 0.075,
    corner: 0.1,
    inset: 0.04,
    bevel: 0.012,
    cameraPill: null,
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

export function createRoundedRingGeometry(width, height, radius, thickness = 0.014, depth = 0.012) {
  const outer = createRoundedRectShape(width + thickness * 2, height + thickness * 2, radius + thickness);
  const inner = createRoundedRectShape(width, height, radius);
  outer.holes.push(inner);
  const geometry = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: false,
    curveSegments: 18,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

export function createExtrudedRoundedPlate(width, height, radius, depth, bevel = 0.012) {
  const shape = createRoundedRectShape(width, height, radius);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

export function createDeviceBodyGeometry(variant = "phone") {
  const spec = DEVICE_SPECS[variant] || DEVICE_SPECS.phone;
  return createExtrudedRoundedPlate(
    spec.width,
    spec.height,
    spec.corner,
    spec.depth,
    spec.bevel
  );
}

export function createScreenGeometry(variant = "phone", extraScale = 1) {
  const spec = DEVICE_SPECS[variant] || DEVICE_SPECS.phone;
  const w = (spec.width - spec.inset * 2) * extraScale;
  const h = (spec.height - spec.inset * 2) * extraScale;
  const r = Math.max(0.02, (spec.corner - spec.inset) * extraScale);
  const shape = createRoundedRectShape(w, h, r);
  const geometry = new THREE.ShapeGeometry(shape, 20);

  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i += 1) {
    uv[i * 2] = (pos.getX(i) + w / 2) / w;
    uv[i * 2 + 1] = (pos.getY(i) + h / 2) / h;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

export function createPlanarRectGeometry(width, height, radius = 0.14) {
  const shape = createRoundedRectShape(width, height, radius);
  const geometry = new THREE.ShapeGeometry(shape, 18);
  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i += 1) {
    uv[i * 2] = (pos.getX(i) + width / 2) / width;
    uv[i * 2 + 1] = (pos.getY(i) + height / 2) / height;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

export function createRoundedOutlineGeometry(width, height, radius, z = 0) {
  const shape = createRoundedRectShape(width, height, radius);
  const pts = shape.getPoints(64).map((p) => new THREE.Vector3(p.x, p.y, z));
  return new THREE.BufferGeometry().setFromPoints(pts);
}

export function getScreenFrontZ(variant = "phone") {
  const spec = DEVICE_SPECS[variant] || DEVICE_SPECS.phone;
  return spec.depth / 2 + spec.bevel + 0.002;
}
