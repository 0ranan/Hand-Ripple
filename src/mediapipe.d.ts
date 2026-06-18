interface MediaPipeLandmark {
  x: number;
  y: number;
  z: number;
}

interface MediaPipeResults {
  multiHandLandmarks: MediaPipeLandmark[][];
}

interface MediaPipeHandsOptions {
  maxNumHands?: number;
  modelComplexity?: number;
  minDetectionConfidence?: number;
  minTrackingConfidence?: number;
}

interface MediaPipeHands {
  setOptions(options: MediaPipeHandsOptions): void;
  onResults(callback: (results: MediaPipeResults) => void): void;
  send(inputs: { image: HTMLVideoElement }): Promise<void>;
  close(): void;
}

interface MediaPipeHandsConstructor {
  new (config: {
    locateFile: (file: string) => string;
  }): MediaPipeHands;
}

interface MTCameraOptions {
  onFrame: () => Promise<void> | void;
  width?: number;
  height?: number;
  facingMode?: string;
}

interface MTCamera {
  start(): Promise<void>;
  stop(): void;
}

interface MTCameraConstructor {
  new (videoElement: HTMLVideoElement, options: MTCameraOptions): MTCamera;
}

declare var Hands: MediaPipeHandsConstructor;
declare var Camera: MTCameraConstructor;
