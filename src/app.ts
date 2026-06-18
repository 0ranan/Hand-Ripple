import * as THREE from "three";
import { CameraCapture } from "./camera";
import { HandTracker, HandData } from "./handTracker";
import { RippleSimulator, RippleParams } from "./rippleSimulator";
import { MainRenderer, RenderParams } from "./mainRenderer";

const FINGER_TIPS = [4, 8, 12, 16, 20];

type StatusListener = (text: string, type: "loading" | "ready" | "error") => void;

export class App {
  private container: HTMLElement;
  private cameraCapture: CameraCapture;
  private handTracker: HandTracker;
  private rippleSim: RippleSimulator | null = null;
  private mainRenderer: MainRenderer | null = null;
  private renderer: THREE.WebGLRenderer | null = null;

  private rippleParams: RippleParams = {
    damping: 0.97,
    dropRadius: 6,
    dropStrength: 0.4,
  };

  private renderParams: RenderParams = {
    refractionStrength: 0.05,
  };

  private prevFingerPos: Map<string, { x: number; y: number }> = new Map();
  private statusListener: StatusListener | null = null;
  private animFrameId = 0;

  constructor(container: HTMLElement) {
    this.container = container;
    this.cameraCapture = new CameraCapture();
    this.handTracker = new HandTracker();
  }

  onStatus(listener: StatusListener): void {
    this.statusListener = listener;
  }

  private setStatus(text: string, type: "loading" | "ready" | "error"): void {
    this.statusListener?.(text, type);
  }

  async init(): Promise<void> {
    this.setStatus("正在请求摄像头...", "loading");

    try {
      await this.cameraCapture.init();
    } catch (err) {
      this.setStatus("摄像头访问被拒绝", "error");
      throw err;
    }

    this.setStatus("正在加载手势追踪模型...", "loading");

    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
    this.renderer.setClearColor(0x000000, 1);
    this.container.appendChild(this.renderer.domElement);
    this.handleResize();

    this.rippleSim = new RippleSimulator(this.renderer, this.rippleParams);
    this.mainRenderer = new MainRenderer(this.renderer, this.renderParams);

    this.handTracker.onResult((data) => this.onHandData(data));

    try {
      await this.handTracker.init(this.cameraCapture.video);
    } catch (err) {
      this.setStatus("手势追踪加载失败", "error");
      throw err;
    }

    this.setStatus("就绪", "ready");
    this.animate();
  }

  private onHandData(data: HandData): void {
    if (!this.rippleSim) return;

    for (let h = 0; h < data.landmarks.length; h++) {
      const hand = data.landmarks[h];

      for (const tipIdx of FINGER_TIPS) {
        const lm = hand[tipIdx];
        if (!lm) continue;

        const x = 1.0 - lm.x;
        const y = lm.y;

        const key = `${h}-${tipIdx}`;
        const prev = this.prevFingerPos.get(key);

        if (prev) {
          const dx = x - prev.x;
          const dy = y - prev.y;
          const speed = Math.sqrt(dx * dx + dy * dy);

          if (speed > 0.002) {
            const strength = Math.min(speed * this.rippleParams.dropStrength * 10, 1.0);
            this.rippleSim.addDrop(x, y, strength);

            const steps = Math.ceil(speed * 20);
            for (let s = 1; s <= steps; s++) {
              const t = s / (steps + 1);
              this.rippleSim.addDrop(
                prev.x + dx * t,
                prev.y + dy * t,
                strength * 0.6
              );
            }
          }
        }

        this.prevFingerPos.set(key, { x, y });
      }
    }
  }

  private animate = (): void => {
    this.animFrameId = requestAnimationFrame(this.animate);

    if (this.rippleSim && this.mainRenderer) {
      this.rippleSim.update();
      this.mainRenderer.render(
        this.cameraCapture.texture,
        this.rippleSim.getTexture()
      );
    }
  };

  handleResize(): void {
    if (!this.renderer) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  updateRippleParams(params: Partial<RippleParams>): void {
    Object.assign(this.rippleParams, params);
  }

  updateRenderParams(params: Partial<RenderParams>): void {
    Object.assign(this.renderParams, params);
  }

  dispose(): void {
    cancelAnimationFrame(this.animFrameId);
    this.handTracker.dispose();
    this.cameraCapture.dispose();
    this.rippleSim?.dispose();
    this.mainRenderer?.dispose();
    this.renderer?.dispose();
  }
}
