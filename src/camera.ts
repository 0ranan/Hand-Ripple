import * as THREE from "three";

export class CameraCapture {
  video: HTMLVideoElement;
  texture: THREE.VideoTexture;
  width = 1280;
  height = 720;
  private stream: MediaStream | null = null;

  constructor() {
    this.video = document.createElement("video");
    this.video.autoplay = true;
    this.video.playsInline = true;
    this.video.muted = true;
    this.video.setAttribute("playsinline", "");

    this.texture = new THREE.VideoTexture(this.video);
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.format = THREE.RGBAFormat;
  }

  async init(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: this.width },
          height: { ideal: this.height },
          facingMode: "user",
        },
        audio: false,
      });

      this.video.srcObject = this.stream;
      await this.video.play();

      this.width = this.video.videoWidth || this.width;
      this.height = this.video.videoHeight || this.height;
    } catch (err) {
      throw new Error(
        `Camera access failed: ${err instanceof Error ? err.message : err}`
      );
    }
  }

  get aspect(): number {
    return this.width / this.height;
  }

  dispose(): void {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
    }
    this.texture.dispose();
  }
}
