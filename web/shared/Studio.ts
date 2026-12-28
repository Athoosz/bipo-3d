import {
  BackSide,
  CanvasTexture,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  VSMShadowMap,
  WebGLRenderer,
} from "three";

/** The studio: plain background, a big soft light, a shadow on the floor. Works for any robot. */
export class Studio {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(17, 1, 1, 200);
  readonly renderer: WebGLRenderer;
  private readonly shadow: ShadowMaterial;
  readonly blob: MeshBasicMaterial;
  constructor(canvas: HTMLCanvasElement) {
    const r = (this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    }));
    r.toneMapping = NeutralToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = VSMShadowMap;
    r.localClippingEnabled = true;
    // Softboxes reflected by the screen and the plastic.
    const s = new Scene(),
      room = new Mesh(
        new SphereGeometry(50, 32, 16),
        new MeshBasicMaterial({ color: new Color("#e6e8ee").multiplyScalar(0.7), side: BackSide }),
      );
    s.add(room);
    const softbox = (x: number, y: number, z: number, w: number, h: number, f: number): void => {
      const panel = new Mesh(
        new PlaneGeometry(w, h),
        new MeshBasicMaterial({ color: new Color(f, f, f), side: 2 }),
      );
      panel.position.set(x, y, z);
      panel.lookAt(0, 0, 0);
      s.add(panel);
    };
    softbox(14, 17, 21, 10, 9, 5);
    softbox(-22, 12, 9, 10, 16, 1.6);
    softbox(0, 28, 0, 20, 20, 2.2);
    softbox(20, 4, -14, 8, 18, 2.0);
    const floor = new Mesh(
      new PlaneGeometry(90, 90),
      new MeshBasicMaterial({ color: new Color("#c4cad8").multiplyScalar(0.34) }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -12;
    s.add(floor);
    this.scene.environment = new PMREMGenerator(r).fromScene(s, 0.015).texture;
    this.scene.environmentIntensity = 0.82;
    const sun = new DirectionalLight("#fffaf2", 1.7);
    sun.position.set(-6, 19, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(768, 768);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -6, near: 1, far: 40 });
    sun.shadow.radius = 16;
    sun.shadow.blurSamples = 25;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.04;
    this.scene.add(sun, new HemisphereLight("#ffffff", "#a4acbf", 0.62));
    this.shadow = new ShadowMaterial({ color: "#5b6a8f", opacity: 0.34 });
    const p = new Mesh(new PlaneGeometry(60, 60), this.shadow);
    p.rotation.x = -Math.PI / 2;
    p.receiveShadow = true;
    this.scene.add(p);
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!,
      d = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    d.addColorStop(0, "rgba(255,255,255,1)");
    d.addColorStop(0.45, "rgba(255,255,255,.55)");
    d.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = d;
    g.fillRect(0, 0, 256, 256);
    this.blob = new MeshBasicMaterial({
      color: "#4a5878",
      alphaMap: null,
      map: new CanvasTexture(c),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const contact = new Mesh(new PlaneGeometry(6.6, 3.6), this.blob);
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = 0.004;
    this.scene.add(contact);
    this.setBackdrop("light");
  }
  setBackdrop(backdrop: "light" | "dark"): void {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 512;
    const g = c.getContext("2d")!,
      d = g.createLinearGradient(0, 0, 0, 512);
    for (const [q, color] of backdrop === "light"
      ? ([
          [0, "#b9bfd1"],
          [0.55, "#c4cbdd"],
          [0.8, "#d3dcf0"],
          [1, "#dfe8fa"],
        ] as const)
      : ([
          [0, "#0d1120"],
          [0.6, "#151b2e"],
          [0.82, "#1d2540"],
          [1, "#232c4a"],
        ] as const)) {
      d.addColorStop(q, color);
    }
    g.fillStyle = d;
    g.fillRect(0, 0, 16, 512);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    this.scene.background = t;
    const dark = backdrop === "dark";
    this.shadow.color.set(dark ? "#000" : "#5b6a8f");
    this.shadow.opacity = dark ? 0.55 : 0.34;
    this.blob.color.set(dark ? "#000" : "#4a5878");
    this.blob.opacity = dark ? 0.6 : 0.42;
    this.scene.environmentIntensity = dark ? 0.55 : 0.82;
  }
  resize(w: number, h: number, pixelRatio = 1): void {
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  render(): void {
    this.renderer.render(this.scene, this.camera);
  }
}
