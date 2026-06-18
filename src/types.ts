export type { HandLandmark, HandData } from "./handTracker";

type StatusListener = (text: string, type: "loading" | "ready" | "error") => void;

export type { StatusListener };
