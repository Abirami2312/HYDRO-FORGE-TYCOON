export class GameLoop {
  constructor(onTick) {
    this.onTick = onTick;
    this.running = false;
    this.lastTime = 0;
    this.rafId = null;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    const step = (now) => {
      if (!this.running) return;
      const deltaSeconds = Math.min(0.1, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.onTick(deltaSeconds);
      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
