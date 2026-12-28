import {
  CanvasTexture,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Material,
  Mesh,
  MeshPhysicalMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Shape,
  TorusGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lathe, tube, vec3 } from "../geometry/shapes3d";

/** What it can hold. Each prop stands upright, its handle running through the hand at (0, 0, 0), front facing +z. */
const metal = new MeshPhysicalMaterial({ color: "#c3c8d0", metalness: 0.85, roughness: 0.28 });
const dark = new MeshPhysicalMaterial({ color: "#2b2f38", roughness: 0.45, clearcoat: 0.4 });
const handle = new MeshPhysicalMaterial({ color: "#e4472f", roughness: 0.42, clearcoat: 0.5 });
const glass = new MeshPhysicalMaterial({
  color: "#bfefff",
  roughness: 0.03,
  transparent: true,
  opacity: 0.28,
  clearcoat: 1,
});
const ceramic = new MeshPhysicalMaterial({ color: "#f3f4f6", roughness: 0.25, clearcoat: 0.8 });
const coffee = new MeshPhysicalMaterial({ color: "#3a1d10", roughness: 0.15, clearcoat: 1 });
const assembleProp = (...p: [ConstructorParameters<typeof Mesh>[0], Material][]): Group => {
  const g = new Group();
  for (const [f, materials] of p) {
    const o = new Mesh(f, materials);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
  }
  return g;
};

function wrench(): Group {
  const s = new Shape();
  s.moveTo(-0.14, -0.95);
  s.lineTo(-0.14, 1.05);
  s.absarc(0, 1.52, 0.46, Math.PI * 1.4, Math.PI * 0.66, true);
  s.lineTo(-0.16, 1.55);
  s.lineTo(0, 1.4);
  s.lineTo(0.16, 1.55);
  s.lineTo(0.215, 1.927);
  s.absarc(0, 1.52, 0.46, Math.PI * 0.34, -Math.PI * 0.4, true);
  s.lineTo(0.14, 1.05);
  s.lineTo(0.14, -0.95);
  s.absarc(0, -0.95, 0.14, 0, Math.PI, true);
  return assembleProp([
    new ExtrudeGeometry(s, {
      depth: 0.12,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      bevelSegments: 5,
      curveSegments: 40,
    }).translate(0, 0, -0.06),
    metal,
  ]);
}
const magnifier = (): Group =>
  assembleProp(
    [new TorusGeometry(0.62, 0.085, 24, 80).translate(0, 1.62, 0), metal],
    [new CylinderGeometry(0.6, 0.6, 0.04, 64).rotateX(Math.PI / 2).translate(0, 1.62, 0), glass],
    [
      lathe(
        [
          [0, -0.85],
          [0.13, -0.82],
          [0.17, -0.65],
          [0.14, 0.1],
          [0.15, 0.62],
          [0.1, 0.72],
          [0, 0.73],
        ],
        40,
      ),
      handle,
    ],
    [new CylinderGeometry(0.075, 0.075, 0.34, 32).translate(0, 0.85, 0), metal],
  );
function tablet(): Group {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 704;
  const g = c.getContext("2d")!,
    t = "#22e6f5";
  g.fillStyle = "#07101f";
  g.fillRect(0, 0, 512, 704);
  g.fillStyle = g.strokeStyle = t;
  g.lineWidth = 7;
  g.lineCap = "round";
  g.beginPath();
  g.arc(256, 190, 104, 0.3, 5.2);
  g.stroke();
  g.globalAlpha = 0.5;
  g.lineWidth = 16;
  g.beginPath();
  g.arc(256, 190, 72, 2.4, 6.6);
  g.stroke();
  g.globalAlpha = 1;
  g.beginPath();
  g.arc(256, 190, 26, 0, 7);
  g.fill();
  [0.8, 0.55, 0.7, 0.35].forEach((w, i) => {
    g.globalAlpha = 0.25;
    g.beginPath();
    g.roundRect(60, 370 + i * 74, 392, 26, 13);
    g.fill();
    g.globalAlpha = 1;
    g.beginPath();
    g.roundRect(60, 370 + i * 74, 392 * w, 26, 13);
    g.fill();
  });
  const texture = new CanvasTexture(c);
  texture.colorSpace = SRGBColorSpace;
  const screen = new MeshPhysicalMaterial({
    color: "#000",
    emissive: "#fff",
    emissiveMap: texture,
    roughness: 0.1,
    clearcoat: 1,
  });
  const r = assembleProp(
    [new RoundedBoxGeometry(1.62, 2.16, 0.13, 6, 0.065).translate(0, 1.18, 0.3), dark],
    [new PlaneGeometry(1.42, 1.95).translate(0, 1.18, 0.368), screen],
  );
  return r;
}
function mug(): Group {
  const r = assembleProp(
    [
      lathe(
        [
          [0, 0.02],
          [0.4, 0.02],
          [0.47, 0.1],
          [0.49, 0.5],
          [0.49, 0.98],
          [0.465, 1.02],
          [0.43, 0.98],
          [0.43, 0.5],
          [0.4, 0.14],
          [0, 0.12],
        ],
        90,
      ).translate(-0.82, -0.4, 0),
      ceramic,
    ],
    [new CylinderGeometry(0.43, 0.43, 0.02, 48).translate(-0.82, 0.44, 0), coffee],
    [
      tube(
        [
          vec3(-0.36, 0.38),
          vec3(-0.12, 0.36),
          vec3(0.02, 0.14),
          vec3(-0.08, -0.1),
          vec3(-0.37, -0.18),
        ],
        () => 0.075,
        50,
      ),
      ceramic,
    ],
  );
  return r;
}
export const PROPS: Record<string, { name: string; build: () => Group }> = {
  wrench: { name: "Wrench", build: wrench },
  magnifier: { name: "Magnifier", build: magnifier },
  tablet: { name: "Tablet", build: tablet },
  mug: { name: "Coffee", build: mug },
};
