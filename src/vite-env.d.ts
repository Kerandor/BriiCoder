/// <reference types="vite/client" />

declare module 'hydra-synth' {
  interface HydraOptions {
    canvas?: HTMLCanvasElement;
    width?: number;
    height?: number;
    makeGlobal?: boolean;
    detectAudio?: boolean;
    numSources?: number;
    numOutputs?: number;
    precision?: 'highp' | 'mediump' | 'lowp';
  }
  export default class Hydra {
    synth: Record<string, any>;
    canvas: HTMLCanvasElement;
    regl: any;
    constructor(options?: HydraOptions);
    setResolution(width: number, height: number): void;
    tick(dt: number): void;
    hush(): void;
  }
}
