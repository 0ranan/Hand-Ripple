export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface HandData {
  landmarks: HandLandmark[][];
}

type HandCallback = (data: HandData) => void;

export class HandTracker {
  private hands: MediaPipeHands;
  private mtCamera: MTCamera | null = null;
  private callback: HandCallback | null = null;
  private _ready = false;

  constructor() {
    this.hands = new Hands({
      locateFile: (file: string) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      },
    });

    this.hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.5,
    });

    this.hands.onResults((results) => this.onResults(results));
  }

  get ready(): boolean {
    return this._ready;
  }

  async init(videoElement: HTMLVideoElement): Promise<void> {
    this.mtCamera = new Camera(videoElement, {
      onFrame: async () => {
        await this.hands.send({ image: videoElement });
      },
      width: videoElement.videoWidth || 1280,
      height: videoElement.videoHeight || 720,
    });

    await this.mtCamera.start();
    this._ready = true;
  }

  onResult(callback: HandCallback): void {
    this.callback = callback;
  }

  private onResults(results: MediaPipeResults): void {
    if (!this.callback) return;

    const landmarks: HandLandmark[][] = [];

    if (results.multiHandLandmarks) {
      for (const hand of results.multiHandLandmarks) {
        landmarks.push(
          hand.map((lm) => ({ x: lm.x, y: lm.y, z: lm.z }))
        );
      }
    }

    this.callback({ landmarks });
  }

  dispose(): void {
    this.mtCamera?.stop();
    this.hands.close();
  }
}
