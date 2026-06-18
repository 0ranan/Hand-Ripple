import * as THREE from "three";
import { rippleSimVert, rippleSimFrag } from "./shaders/rippleSim";
import { rippleDropVert, rippleDropFrag } from "./shaders/rippleDrop";

const SIM_RESOLUTION = 512;
const MAX_DROPS = 10;

export interface RippleParams {
  damping: number;
  dropRadius: number;
  dropStrength: number;
}

export class RippleSimulator {
  renderer: THREE.WebGLRenderer;
  params: RippleParams;

  private rtA: THREE.WebGLRenderTarget;
  private rtB: THREE.WebGLRenderTarget;
  private dropScene: THREE.Scene;
  private simScene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private quad: THREE.Mesh;

  private dropMaterial: THREE.ShaderMaterial;
  private simMaterial: THREE.ShaderMaterial;

  private pendingDrops: { x: number; y: number; strength: number }[] = [];

  constructor(renderer: THREE.WebGLRenderer, params: RippleParams) {
    this.renderer = renderer;
    this.params = params;

    const opts: THREE.RenderTargetOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.FloatType,
      depthBuffer: false,
      stencilBuffer: false,
    };

    this.rtA = new THREE.WebGLRenderTarget(SIM_RESOLUTION, SIM_RESOLUTION, opts);
    this.rtB = new THREE.WebGLRenderTarget(SIM_RESOLUTION, SIM_RESOLUTION, opts);

    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));

    this.dropMaterial = new THREE.ShaderMaterial({
      vertexShader: rippleDropVert,
      fragmentShader: rippleDropFrag,
      uniforms: {
        tPrevious: { value: null },
        resolution: { value: new THREE.Vector2(SIM_RESOLUTION, SIM_RESOLUTION) },
        drops: { value: this.initDropUniforms() },
        dropCount: { value: 0 },
        dropRadius: { value: params.dropRadius },
      },
    });

    this.simMaterial = new THREE.ShaderMaterial({
      vertexShader: rippleSimVert,
      fragmentShader: rippleSimFrag,
      uniforms: {
        tPrevious: { value: null },
        resolution: { value: new THREE.Vector2(SIM_RESOLUTION, SIM_RESOLUTION) },
        damping: { value: params.damping },
      },
    });

    this.dropScene = new THREE.Scene();
    this.dropScene.add(this.quad);

    this.simScene = new THREE.Scene();
    const simQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    simQuad.material = this.simMaterial;
    this.simScene.add(simQuad);
  }

  private initDropUniforms(): THREE.Vector3[] {
    const arr: THREE.Vector3[] = [];
    for (let i = 0; i < MAX_DROPS; i++) {
      arr.push(new THREE.Vector3(0, 0, 0));
    }
    return arr;
  }

  addDrop(x: number, y: number, strength?: number): void {
    const s = strength ?? this.params.dropStrength;
    this.pendingDrops.push({ x, y, strength: s });
  }

  update(): void {
    this.processDrops();
    this.simulate();
  }

  getTexture(): THREE.Texture {
    return this.rtA.texture;
  }

  private processDrops(): void {
    if (this.pendingDrops.length === 0) return;

    const drops = this.pendingDrops.splice(0, MAX_DROPS);
    const uniformDrops = this.dropMaterial.uniforms.drops.value as THREE.Vector3[];

    for (let i = 0; i < MAX_DROPS; i++) {
      if (i < drops.length) {
        uniformDrops[i].set(drops[i].x, drops[i].y, drops[i].strength);
      } else {
        uniformDrops[i].set(0, 0, 0);
      }
    }

    this.dropMaterial.uniforms.tPrevious.value = this.rtA.texture;
    this.dropMaterial.uniforms.dropCount.value = drops.length;
    this.dropMaterial.uniforms.dropRadius.value = this.params.dropRadius;

    (this.quad.material as THREE.Material) = this.dropMaterial;
    this.renderer.setRenderTarget(this.rtB);
    this.renderer.render(this.dropScene, this.camera);

    const temp = this.rtA;
    this.rtA = this.rtB;
    this.rtB = temp;
  }

  private simulate(): void {
    this.simMaterial.uniforms.tPrevious.value = this.rtA.texture;
    this.simMaterial.uniforms.damping.value = this.params.damping;

    this.renderer.setRenderTarget(this.rtB);
    this.renderer.render(this.simScene, this.camera);

    const temp = this.rtA;
    this.rtA = this.rtB;
    this.rtB = temp;

    this.renderer.setRenderTarget(null);
  }

  dispose(): void {
    this.rtA.dispose();
    this.rtB.dispose();
    this.dropMaterial.dispose();
    this.simMaterial.dispose();
  }
}
