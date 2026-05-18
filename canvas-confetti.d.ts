declare module "canvas-confetti" {
  interface ConfettiOptions {
    particleCount?: number;
    spread?: number;
    origin?: { x?: number; y?: number };
    colors?: string[];
    [key: string]: unknown;
  }

  function confetti(options?: ConfettiOptions): void;
  export default confetti;
}
