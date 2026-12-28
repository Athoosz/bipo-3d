import { clamp } from "../geometry/shapes3d";

/** The antennas are damped springs, so they lag behind when the body moves. */
export class AntennaSprings {
  private readonly springs = [
    { angle: 0, speed: 0 },
    { angle: 0, speed: 0 },
  ];

  /** Advances both springs and returns their angles (right, left). */
  update(dt: number, targets: number[], push: number): [number, number] {
    this.springs.forEach((spring, i) => {
      const target = targets[i] * (i ? -1 : 1);
      // Small fixed steps keep the spring stable on slow frames.
      const steps = Math.max(1, Math.ceil(dt * 240));
      const step = dt / steps;
      for (let j = 0; j < steps; j++) {
        spring.speed +=
          ((target - spring.angle) * 190 - spring.speed * 7 + clamp(push, -14, 14) * 1.6) * step;
        spring.angle += spring.speed * step;
      }
    });
    return [this.springs[0].angle, this.springs[1].angle];
  }
}
