import * as THREE from "three";
import { mainVert, mainFrag } from "./shaders/mainShader";

export interface RenderParams {
  refractionStrength: number;
}

export class MainRenderer {
  renderer: THREE.WebGLRenderer;
  params: RenderParams;

  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private material: THREE.ShaderMaterial;

  constructor(renderer: THREE.WebGLRenderer, params: RenderParams) {
    this.renderer = renderer;
    this.params = params;

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.material = new THREE.ShaderMaterial({
      vertexShader: mainVert,
      fragmentShader: mainFrag,
      uniforms: {
        tVideo: { value: null },
        tRipple: { value: null },
        resolution: { value: new THREE.Vector2() },
        refractionStrength: { value: params.refractionStrength },
      },
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    this.scene.add(quad);
  }

  render(
    videoTexture: THREE.VideoTexture,
    rippleTexture: THREE.Texture
  ): void {
    const size = this.renderer.getSize(new THREE.Vector2());
    const pixelRatio = this.renderer.getPixelRatio();

    this.material.uniforms.tVideo.value = videoTexture;
    this.material.uniforms.tRipple.value = rippleTexture;
    this.material.uniforms.resolution.value.set(
      size.x * pixelRatio,
      size.y * pixelRatio
    );
    this.material.uniforms.refractionStrength.value = this.params.refractionStrength;

    this.renderer.setRenderTarget(null);
    this.renderer.render(this.scene, this.camera);
  }

  setSize(width: number, height: number): void {
    this.renderer.setSize(width, height);
  }

  dispose(): void {
    this.material.dispose();
  }
}
