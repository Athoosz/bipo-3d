import { Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import type { Assembly } from "../assemble";
import { hologramTexture } from "../appearance/textures";

/** The two light rings beside the head, shown by the faces that ask for them. */
export class Holograms {
  private readonly rings: Mesh<PlaneGeometry, MeshBasicMaterial>[] = [-1, 1].map((side) => {
    const ring = new Mesh(
      new PlaneGeometry(1.9, 1.9),
      new MeshBasicMaterial({
        map: hologramTexture(side),
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        opacity: 0,
        toneMapped: false,
      }),
    );
    ring.rotation.y = 0.35 * side;
    ring.renderOrder = 5;
    return ring;
  });
  private visibility = 0;

  attach(assembly: Assembly): void {
    const shell = assembly.shell;
    const screenHeight = shell.bodyShape.screen[0];
    this.rings.forEach((ring, i) => {
      const side = i ? 1 : -1;
      ring.position.set(
        (shell.widthAt(screenHeight) + 0.27) * side,
        screenHeight + 0.4 + 0.35 * side,
        1.1,
      );
      assembly.torso.add(ring);
    });
  }

  setColor(color: Color | string): void {
    for (const ring of this.rings) ring.material.color.set(color);
  }

  update(dt: number, time: number, wanted: boolean): void {
    this.visibility += ((wanted ? 1 : 0) - this.visibility) * (1 - Math.exp(-dt * 7));
    this.rings.forEach((ring, i) => {
      ring.visible = this.visibility > 0.01;
      ring.material.opacity = this.visibility * 0.85;
      ring.rotation.z = time * (i ? -0.5 : 0.7);
      ring.scale.setScalar(0.6 + 0.4 * this.visibility);
    });
  }
}
