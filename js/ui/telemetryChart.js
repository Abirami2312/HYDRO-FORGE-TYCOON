export class TelemetryChart {
  constructor(canvasId, maxPoints = 180) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.maxPoints = maxPoints;
    this.mwHistory = [];
    this.targetHistory = [];
    this.sampleTimer = 0;
  }

  reset() {
    this.mwHistory = [];
    this.targetHistory = [];
    this.sampleTimer = 0;
  }

  record(actualMw, targetMw, deltaSeconds) {
    this.sampleTimer += deltaSeconds;
    // Sample 10 times per second for a smooth 18-second rolling window
    if (this.sampleTimer >= 0.1) {
      this.sampleTimer = 0;
      this.mwHistory.push(Number(actualMw) || 0);
      this.targetHistory.push(Number(targetMw) || 0);

      if (this.mwHistory.length > this.maxPoints) {
        this.mwHistory.shift();
        this.targetHistory.shift();
      }
    }
    this.render();
  }

  render() {
    if (!this.ctx || !this.canvas) return;
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;
    const maxScaleMw = 65;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#070e15';
    ctx.fillRect(0, 0, w, h);

    // Horizontal grid lines (0, 20, 40, 60 MW)
    ctx.strokeStyle = 'rgba(56, 80, 104, 0.35)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#6f859b';
    ctx.font = '10px Consolas, monospace';

    [0, 20, 40, 60].forEach((mwTick) => {
      const y = h - 16 - (mwTick / maxScaleMw) * (h - 28);
      ctx.beginPath();
      ctx.moveTo(36, y);
      ctx.lineTo(w - 10, y);
      ctx.stroke();
      ctx.fillText(`${mwTick}`, 8, y + 3);
    });

    if (this.mwHistory.length < 2) return;

    const plotW = w - 48;
    const stepX = plotW / (this.maxPoints - 1);

    // 1. Target Grid Demand Line (Dashed Amber)
    ctx.save();
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 1.75;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    this.targetHistory.forEach((val, idx) => {
      const x = 38 + idx * stepX;
      const y = h - 16 - (Math.min(maxScaleMw, val) / maxScaleMw) * (h - 28);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();

    // 2. Actual Generator Output Line (Solid Hydro Cyan)
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    this.mwHistory.forEach((val, idx) => {
      const x = 38 + idx * stepX;
      const y = h - 16 - (Math.min(maxScaleMw, val) / maxScaleMw) * (h - 28);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
}