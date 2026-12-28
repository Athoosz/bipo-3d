import { CanvasTexture, DataTexture, RepeatWrapping, SRGBColorSpace } from "three";

const canvas2d = (width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext("2d")!];
};

const colorTexture = (canvas: HTMLCanvasElement): CanvasTexture => {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
};

/** The jet flame: strong near the nozzle, fading towards the tip. */
export function flameTexture(): CanvasTexture {
  const [canvas, g] = canvas2d(4, 128);
  const gradient = g.createLinearGradient(0, 0, 0, 128);
  gradient.addColorStop(0, "rgba(255,255,255,.85)");
  gradient.addColorStop(0.45, "rgba(255,255,255,.5)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 4, 128);
  return colorTexture(canvas);
}

/** The fine grain of the belly and legs. */
export function grainTexture(): DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  let seed = 7;
  for (let i = 0; i < size * size; i++) {
    seed = (seed * 16807) % 2147483647;
    const value = 128 + (seed / 2147483647 - 0.5) * 200;
    data.set([value, value, value, 255], i * 4);
  }
  const texture = new DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(5, 3);
  texture.magFilter = 1006; // LinearFilter
  texture.minFilter = 1008; // LinearMipmapLinearFilter
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** The light rings that appear beside the head. `side` is -1 or 1. */
export function hologramTexture(side: number): CanvasTexture {
  const [canvas, g] = canvas2d(512, 512);
  g.translate(256, 256);
  g.strokeStyle = "#fff";
  const ring = (radius: number, width: number, from: number, to: number, opacity: number): void => {
    g.globalAlpha = opacity;
    g.lineWidth = width;
    g.beginPath();
    g.arc(0, 0, radius, from, to);
    g.stroke();
  };
  ring(236, 3, 0, 7, 0.55);
  ring(216, 16, 0.3, 1.5, 0.75);
  ring(216, 16, 2.6, 3.3, 0.55);
  ring(216, 16, 4.0, 5.7, 0.8);
  ring(180, 4, 0, 7, 0.7);
  ring(150, 9, 1.1 * side, 1.1 * side + 3.6, 0.6);
  ring(118, 3, 0, 7, 0.4);
  for (let i = 0; i < 60; i++) {
    g.globalAlpha = 0.6;
    g.lineWidth = 2;
    g.beginPath();
    const angle = (i / 60) * Math.PI * 2;
    g.moveTo(Math.cos(angle) * 192, Math.sin(angle) * 192);
    g.lineTo(Math.cos(angle) * 202, Math.sin(angle) * 202);
    g.stroke();
  }
  return colorTexture(canvas);
}
