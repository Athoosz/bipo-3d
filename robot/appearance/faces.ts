/** Faces are drawn on the screen every frame. Body units: x to the right, y down, 0 at the screen centre. */
export type Pen = CanvasRenderingContext2D;
export type Gaze = { x: number; y: number; voice: number };
type Drawing = (g: Pen, t: number, o: Gaze) => void;
export type Face = {
  name: string;
  color?: string;
  holo?: boolean;
  blinks?: boolean;
  draw: Drawing;
  /** the same face for a single-eyed screen */ singleEye?: Drawing;
};

const TAU = Math.PI * 2,
  X = 0.635,
  Y = -0.07;
const pill = (g: Pen, x: number, y: number, w: number, h: number, r = Math.min(w, h) / 2): void => {
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, Math.min(r, w / 2, h / 2));
  g.fill();
};
const stroke = (g: Pen, p: number[][], w = 0.13): void => {
  g.lineWidth = w;
  g.beginPath();
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const arc = (g: Pen, x: number, y: number, r: number, a: number, b: number, w = 0.13): void => {
  g.lineWidth = w;
  g.beginPath();
  g.arc(x, y, r, a, b);
  g.stroke();
};
const faded = (g: Pen, k: number, f: () => void): void => {
  const a = g.globalAlpha;
  g.globalAlpha = a * k;
  f();
  g.globalAlpha = a;
};
const heart = (g: Pen, x: number, y: number, s: number): void => {
  g.beginPath();
  g.moveTo(x, y + s * 0.9);
  g.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.15, x, y - s * 0.35);
  g.bezierCurveTo(x + s * 0.8, y - s * 1.15, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
  g.fill();
};
const noise = (n: number): number => {
  const s = Math.sin(n * 127.1) * 43758.5;
  return s - Math.floor(s);
};

//# The face
const eyes = (g: Pen, o: Gaze, height = 1.25, w = 0.41) => {
  pill(g, -X + o.x, Y + o.y, w, height);
  pill(g, X + o.x, Y + o.y, w, height);
};
const happy = (g: Pen, o: Gaze) => {
  for (const x of [-X, X])
    stroke(g, [
      [x - 0.27 + o.x, 0.02 + o.y],
      [x + o.x, -0.3 + o.y],
      [x + 0.27 + o.x, 0.02 + o.y],
    ]);
  arc(g, o.x, 0.28 + o.y, 0.24, 0.35, Math.PI - 0.35);
};
//#

/** The heartbeat line from the art sheet, running across the screen. */
const heartbeat = (x: number, t: number): number => {
  let s = 0;
  for (let k = 0; k < 3; k++) {
    const c = ((((k * 1.3 - t * 0.55) % 3.9) + 3.9) % 3.9) - 1.95,
      d = x - c;
    s += Math.exp(-d * d * 14) * Math.sin(d * 24) * 0.62;
  }
  return s * Math.exp(-x * x * 0.5);
};

export const FACES: Record<string, Face> = {
  normal: { name: "Normal", blinks: true, draw: (g, _t, o) => eyes(g, o) },
  happy: { name: "Happy", draw: (g, _t, o) => happy(g, o) },
  wink: {
    name: "Wink",
    draw: (g, _t, o) => {
      pill(g, -X + o.x, Y + o.y, 0.43, 1.1);
      stroke(g, [
        [X - 0.24 + o.x, -0.26 + o.y],
        [X + 0.18 + o.x, -0.06 + o.y],
        [X - 0.24 + o.x, 0.14 + o.y],
      ]);
      arc(g, 0.05 + o.x, 0.5 + o.y, 0.22, 0.25, Math.PI - 0.55);
    },
  },
  surprised: {
    name: "Surprised",
    draw: (g, t, o) => {
      const s = 1 + 0.03 * Math.sin(t * 9);
      for (const x of [-X, X]) {
        arc(g, x + o.x, -0.2 + o.y, 0.33 * s, 0, TAU, 0.14);
      }
      g.beginPath();
      g.ellipse(o.x, 0.62 + o.y, 0.13, 0.18, 0, 0, TAU);
      g.fill();
    },
  },
  sad: {
    name: "Sad",
    draw: (g, t, o) => {
      for (const s of [-1, 1]) {
        g.save();
        g.beginPath();
        g.moveTo(s * 0.2, -0.74);
        g.lineTo(s * 1.25, 0.16);
        g.lineTo(s * 1.25, 1.2);
        g.lineTo(s * 0.2, 1.2);
        g.clip();
        pill(g, s * X + o.x, 0.06 + o.y, 0.43, 0.92);
        g.restore();
      }
      arc(g, o.x, 0.92 + o.y, 0.24, Math.PI + 0.5, TAU - 0.5, 0.11);
      const q = (t * 0.6) % 1;
      faded(g, 1 - q, () => {
        g.beginPath();
        g.ellipse(X + 0.36, 0.4 + q * 0.5, 0.055, 0.085, 0, 0, TAU);
        g.fill();
      });
    },
  },
  angry: {
    name: "Angry",
    draw: (g, _t, o) => {
      for (const s of [-1, 1]) {
        g.save();
        g.beginPath();
        g.moveTo(s * 0.15, -0.16);
        g.lineTo(s * 1.25, -0.72);
        g.lineTo(s * 1.25, 1.2);
        g.lineTo(s * 0.15, 1.2);
        g.clip();
        pill(g, s * X + o.x, 0.0 + o.y, 0.46, 0.96);
        g.restore();
      }
      stroke(
        g,
        [
          [-0.2 + o.x, 0.72 + o.y],
          [0.2 + o.x, 0.72 + o.y],
        ],
        0.11,
      );
    },
  },
  love: {
    name: "In love",
    color: "#ff5c8f",
    draw: (g, t, o) => {
      const s = 0.36 * (1 + 0.1 * Math.pow(Math.abs(Math.sin(t * 3.4)), 6));
      heart(g, -X + o.x, -0.12 + o.y, s);
      heart(g, X + o.x, -0.12 + o.y, s);
      arc(g, o.x, 0.42 + o.y, 0.24, 0.35, Math.PI - 0.35, 0.12);
    },
  },
  listening: {
    name: "Listening",
    holo: true,
    blinks: true,
    draw: (g, t, o) => {
      eyes(g, { ...o, y: o.y - 0.22 }, 0.92);
      for (let i = -4; i <= 4; i++) {
        pill(
          g,
          i * 0.17,
          0.72,
          0.075,
          0.08 + 0.3 * Math.abs(Math.sin(t * 5 + i * 1.7)) * Math.exp(-i * i * 0.07),
        );
      }
    },
  },
  thinking: {
    name: "Thinking",
    holo: true,
    draw: (g, t, o) => {
      const d = 0.1 * Math.sin(t * 0.9);
      for (const x of [-X, X]) {
        pill(g, x + 0.12 + d + o.x, -0.36 + o.y, 0.43, 0.62);
      }
      for (let i = 0; i < 3; i++) {
        const q = Math.max(0, Math.sin(t * 4.2 - i * 0.8));
        faded(g, 0.35 + 0.65 * q, () => {
          g.beginPath();
          g.arc((i - 1) * 0.36, 0.52 - 0.09 * q, 0.1, 0, TAU);
          g.fill();
        });
      }
    },
  },
  talking: {
    name: "Talking",
    blinks: true,
    draw: (g, _t, o) => {
      eyes(g, { ...o, y: o.y - 0.2 }, 0.96);
      pill(g, o.x * 0.7, 0.7 + o.y, 0.52 - 0.16 * o.voice, 0.09 + 0.34 * o.voice, 0.2);
    },
  },
  signal: {
    name: "Signal",
    holo: true,
    draw: (g, t) => {
      const p: number[][] = [];
      for (let i = 0; i <= 180; i++) {
        const x = -1.38 + (i / 180) * 2.76;
        p.push([x, -0.05 - heartbeat(x, t)]);
      }
      stroke(g, p, 0.055);
      faded(g, 0.55, () => {
        for (let i = 0; i < 5; i++) {
          pill(g, -1.15 + noise(i) * 0.14, -1.02 + i * 0.085, 0.36 + noise(i + 5) * 0.28, 0.022);
          pill(
            g,
            -1.12 + noise(i + 9) * 0.1,
            0.7 + i * 0.085,
            0.36 + 0.3 * Math.abs(Math.sin(t * 1.3 + i * 2)),
            0.022,
          );
        }
        for (const [r, w] of [
          [0.24, 0.018],
          [0.16, 0.03],
        ]) {
          arc(g, 1.02, 0.8, r, t * (r > 0.2 ? 0.8 : -1.4), t * (r > 0.2 ? 0.8 : -1.4) + 4.6, w);
        }
      });
    },
  },
  loading: {
    name: "Loading",
    holo: true,
    draw: (g, t) => {
      for (let i = 0; i < 12; i++) {
        const q = (((i / 12 - t * 0.9) % 1) + 1) % 1,
          a = (i / 12) * TAU;
        faded(g, 0.12 + 0.88 * Math.pow(q, 2.2), () => {
          g.beginPath();
          g.arc(Math.cos(a) * 0.62, -0.05 + Math.sin(a) * 0.62, 0.095, 0, TAU);
          g.fill();
        });
      }
    },
  },
  done: {
    name: "Done",
    color: "#4dff9a",
    draw: (g, t) => {
      const q = Math.min(1, t * 2.4),
        a = [
          [-0.42, 0.0],
          [-0.1, 0.32],
          [0.48, -0.34],
        ],
        p =
          q < 0.4
            ? [a[0], [a[0][0] + (0.32 * q) / 0.4, (0.32 * q) / 0.4]]
            : [
                a[0],
                a[1],
                [a[1][0] + (0.58 * (q - 0.4)) / 0.6, a[1][1] - (0.66 * (q - 0.4)) / 0.6],
              ];
      arc(g, 0, -0.03, 0.88, -Math.PI / 2, -Math.PI / 2 + TAU * q, 0.085);
      stroke(g, p, 0.17);
    },
  },
  warning: {
    name: "Warning",
    color: "#ffc23d",
    draw: (g, t) => {
      faded(g, 0.65 + 0.35 * Math.sin(t * 5 + 3), () => {
        stroke(
          g,
          [
            [0, -0.92],
            [0.98, 0.76],
            [-0.98, 0.76],
            [0, -0.92],
            [0.05, -0.83],
          ],
          0.12,
        );
        pill(g, 0, -0.02, 0.17, 0.66);
        pill(g, 0, 0.5, 0.18, 0.18);
      });
    },
  },
  error: {
    name: "Error",
    color: "#ff4b4b",
    draw: (g, t, o) => {
      const j = noise(Math.floor(t * 14)) > 0.86 ? 0.06 : 0;
      for (const x of [-X, X]) {
        stroke(
          g,
          [
            [x - 0.25 + j + o.x, -0.4],
            [x + 0.25 + j + o.x, 0.1],
          ],
          0.14,
        );
        stroke(
          g,
          [
            [x + 0.25 + o.x, -0.4],
            [x - 0.25 + o.x, 0.1],
          ],
          0.14,
        );
      }
      const p: number[][] = [];
      for (let i = 0; i <= 6; i++) {
        p.push([-0.42 + i * 0.14, 0.62 + (i % 2 ? 0.07 : -0.07)]);
      }
      stroke(g, p, 0.09);
    },
  },
  sleeping: {
    name: "Sleeping",
    draw: (g, t) => {
      const r = 0.03 * Math.sin(t * 1.4);
      for (const x of [-X, X]) {
        arc(g, x, -0.12 + r, 0.27, 0.25, Math.PI - 0.25, 0.115);
      }
      g.font = "700 0.34px Bahnschrift, sans-serif";
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.28 + i / 3) % 1;
        faded(g, Math.sin(q * Math.PI), () => {
          g.save();
          g.translate(0.72 + q * 0.42, -0.42 - q * 0.62);
          g.scale(0.5 + q * 0.6, 0.5 + q * 0.6);
          g.fillText("z", 0, 0);
          g.restore();
        });
      }
    },
  },
};

const lens = (g: Pen, o: Gaze, r = 0.66, p = 0.27, dx = 0, dy = 0): void => {
  arc(g, o.x, o.y, r, 0, TAU, 0.17);
  g.beginPath();
  g.arc(o.x * 2.4 + dx, o.y * 2.4 + dy, p, 0, TAU);
  g.fill();
};
const masked = (g: Pen, p: number[][], f: () => void): void => {
  g.save();
  g.beginPath();
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.lineTo(1.7, 1.7);
  g.lineTo(-1.7, 1.7);
  g.clip();
  f();
  g.restore();
};
const cheerful = (g: Pen, o: Gaze): void => {
  arc(g, o.x, 0.1 + o.y, 0.6, Math.PI + 0.3, TAU - 0.3, 0.19);
  arc(g, o.x, 0.34 + o.y, 0.3, 0.35, Math.PI - 0.35, 0.13);
};
const SINGLE_EYE: Record<string, Drawing> = {
  normal: (g, _t, o) => lens(g, o),
  surprised: (g, t, o) => lens(g, o, 0.84 + 0.02 * Math.sin(t * 9), 0.15),
  happy: (g, _t, o) => cheerful(g, o),
  wink: (g, t, o) =>
    t % 1.6 < 0.55
      ? (stroke(
          g,
          [
            [-0.62 + o.x, -0.12 + o.y],
            [0.62 + o.x, -0.12 + o.y],
          ],
          0.18,
        ),
        arc(g, o.x, 0.34 + o.y, 0.3, 0.35, Math.PI - 0.35, 0.13))
      : cheerful(g, o),
  sad: (g, t, o) => {
    masked(
      g,
      [
        [-1.7, 0.42],
        [0, -0.42],
        [1.7, 0.42],
      ],
      () => lens(g, { ...o, y: o.y + 0.08 }),
    );
    const q = (t * 0.6) % 1;
    faded(g, 1 - q, () => {
      g.beginPath();
      g.ellipse(0.52, 0.72 + q * 0.4, 0.07, 0.11, 0, 0, TAU);
      g.fill();
    });
  },
  angry: (g, _t, o) => {
    masked(
      g,
      [
        [-1.7, -0.95],
        [0, -0.05],
        [1.7, -0.95],
      ],
      () => lens(g, { ...o, y: o.y + 0.06 }, 0.7, 0.24, 0, 0.12),
    );
    stroke(
      g,
      [
        [-0.74, -0.5],
        [0, -0.11],
        [0.74, -0.5],
      ],
      0.15,
    );
  },
  love: (g, t, o) =>
    heart(g, o.x, 0.02 + o.y, 0.72 * (1 + 0.08 * Math.pow(Math.abs(Math.sin(t * 3.4)), 6))),
  listening: (g, t, o) => {
    lens(g, o, 0.5, 0.24);
    for (let i = 0; i < 2; i++) {
      const q = (t * 0.7 + i / 2) % 1;
      faded(g, 0.8 * (1 - q), () => arc(g, o.x, o.y, 0.62 + 0.55 * q, 0, TAU, 0.06));
    }
  },
  thinking: (g, t, o) => {
    lens(g, { ...o, x: 0, y: 0 }, 0.66, 0.2, 0.27 * Math.cos(t * 2.2), 0.27 * Math.sin(t * 2.2));
    arc(g, 0, 0, 0.95, t * 1.6, t * 1.6 + 1.5, 0.07);
  },
  talking: (g, _t, o) => {
    lens(g, o, 0.62 + 0.1 * o.voice, 0.16 + 0.26 * o.voice);
  },
  error: (g, t, o) => {
    const j = noise(Math.floor(t * 14)) > 0.86 ? 0.08 : 0;
    stroke(
      g,
      [
        [-0.5 + j + o.x, -0.5],
        [0.5 + j + o.x, 0.5],
      ],
      0.21,
    );
    stroke(
      g,
      [
        [0.5 + o.x, -0.5],
        [-0.5 + o.x, 0.5],
      ],
      0.21,
    );
  },
  sleeping: (g, t) => {
    const r = 0.03 * Math.sin(t * 1.4);
    arc(g, 0, -0.95 + r, 1.15, 0.95, Math.PI - 0.95, 0.15);
    for (const a of [-0.42, 0, 0.42]) {
      stroke(
        g,
        [
          [Math.sin(a) * 1.2, -0.95 + r + Math.cos(a) * 1.2],
          [Math.sin(a) * 1.42, -0.95 + r + Math.cos(a) * 1.42],
        ],
        0.11,
      );
    }
    g.font = "700 0.34px Bahnschrift, sans-serif";
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.28 + i / 3) % 1;
      faded(g, Math.sin(q * Math.PI), () => {
        g.save();
        g.translate(0.36 + q * 0.34, -0.28 - q * 0.55);
        g.scale(0.5 + q * 0.6, 0.5 + q * 0.6);
        g.fillText("z", 0, 0);
        g.restore();
      });
    }
  },
};
for (const [k, f] of Object.entries(SINGLE_EYE)) {
  FACES[k].singleEye = f;
}

/** Paints a face on a square of `size` pixels. The light is white: the screen material gives it colour. */
export function paintFace(
  g: Pen,
  size: number,
  r: Face,
  t: number,
  o: Gaze,
  closed = 0,
  color = "#fff",
  glowAmount = 1,
  background = "",
  singleEye = false,
): void {
  const k = size / 3.6;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (background) {
    g.globalAlpha = 1;
    g.shadowBlur = 0;
    g.fillStyle = background;
    g.fillRect(0, 0, size, size);
  } else {
    g.clearRect(0, 0, size, size);
  }
  g.setTransform(k, 0, 0, k * Math.max(0.03, 1 - closed), size / 2, size / 2 - 0.09 * k * closed);
  g.fillStyle = g.strokeStyle = color;
  g.lineCap = g.lineJoin = "round";
  g.globalAlpha = 1;
  g.shadowColor = color;
  g.shadowBlur = 0.13 * k * glowAmount;
  (singleEye && r.singleEye ? r.singleEye : r.draw)(g, t, o);
  g.shadowBlur = 0;
}
