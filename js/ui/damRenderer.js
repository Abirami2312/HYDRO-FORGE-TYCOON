export class DamRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.turbineAngle = 0;
    this.flowOffset = 0;
    this.wavePhase = 0;
  }

  render(state, deltaSeconds) {
    if (!this.ctx || !this.canvas) return;
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;

    // Advance animations based on real telemetry
    const rps = (state.rpm || 0) / 60;
    this.turbineAngle += rps * Math.PI * 2 * deltaSeconds * 0.15;
    this.flowOffset = (this.flowOffset + (state.valvePercent * 2.2) * deltaSeconds) % 28;
    this.wavePhase += 2.6 * deltaSeconds;

    ctx.clearRect(0, 0, w, h);

    // 1. Background sky/cavern grid
    ctx.fillStyle = '#070e15';
    ctx.fillRect(0, 0, w, h);

    // 2. Reservoir Water Basin (Left side: x = 0 to 310)
    const waterRatio = Math.max(0.05, Math.min(1, state.levelPercent / 100));
    const maxWaterHeight = h - 42;
    const waterTopY = h - 22 - waterRatio * maxWaterHeight;

    const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, h - 22);
    waterGrad.addColorStop(0, 'rgba(0, 229, 255, 0.55)');
    waterGrad.addColorStop(1, 'rgba(0, 95, 145, 0.85)');
    ctx.fillStyle = waterGrad;

    ctx.beginPath();
    ctx.moveTo(0, h - 22);
    ctx.lineTo(0, waterTopY);
    for (let x = 0; x <= 310; x += 10) {
      const waveY = waterTopY + Math.sin(x * 0.04 + this.wavePhase) * 3;
      ctx.lineTo(x, waveY);
    }
    ctx.lineTo(310, h - 22);
    ctx.closePath();
    ctx.fill();

    // 3. Concrete Gravity Dam Structure
    ctx.fillStyle = '#1e2c3a';
    ctx.strokeStyle = '#385068';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(295, h - 22);
    ctx.lineTo(310, 26);
    ctx.lineTo(365, 26);
    ctx.lineTo(435, h - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Penstock Pipe & Animated Water Flow Particles
    ctx.strokeStyle = '#4a6580';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(295, h - 55);
    ctx.lineTo(540, h - 55);
    ctx.stroke();

    if (state.valvePercent > 0 && state.levelPercent > 2) {
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 8;
      ctx.setLineDash([12, 16]);
      ctx.lineDashOffset = -this.flowOffset;
      ctx.beginPath();
      ctx.moveTo(295, h - 55);
      ctx.lineTo(540, h - 55);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Intake Gate Indicator inside dam wall
    const gateHeight = 20 * (1 - state.valvePercent / 100);
    ctx.fillStyle = state.valvePercent > 0 ? '#00e676' : '#ff3d00';
    ctx.fillRect(326, h - 65, 10, Math.max(3, gateHeight));

    // 5. Spillway Cascade (when spillway gate is open)
    if (state.spillwayOpen) {
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.78)';
      ctx.lineWidth = 9;
      ctx.setLineDash([10, 10]);
      ctx.lineDashOffset = -this.flowOffset * 1.6;
      ctx.beginPath();
      ctx.moveTo(365, 32);
      ctx.quadraticCurveTo(425, 45, 455, h - 22);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 6. Powerhouse & Spinning Francis Turbine (Right side)
    const tx = 565;
    const ty = h - 62;
    ctx.fillStyle = '#14202b';
    ctx.strokeStyle = '#385068';
    ctx.lineWidth = 2;
    ctx.fillRect(515, h - 115, 195, 93);
    ctx.strokeRect(515, h - 115, 195, 93);

    // Turbine Housing Ring
    ctx.beginPath();
    ctx.arc(tx, ty, 28, 0, Math.PI * 2);
    ctx.strokeStyle = state.isOverspeed ? '#ff3d00' : '#00e5ff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Rotating Turbine Blades
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(this.turbineAngle);
    ctx.strokeStyle = state.isOverspeed ? '#ff3d00' : '#ffb300';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(22, 0);
      ctx.stroke();
    }
    ctx.restore();

    // 7. Tailrace Discharge Channel & Ground Base
    ctx.fillStyle = 'rgba(0, 180, 220, 0.45)';
    ctx.fillRect(435, h - 34, w - 435, 12);

    ctx.fillStyle = '#0d151d';
    ctx.fillRect(0, h - 22, w, 22);

    // Schematic Labels
    ctx.fillStyle = '#8fa3b8';
    ctx.font = '11px Consolas, monospace';
    ctx.fillText(`HEAD: ${state.levelPercent}%`, 16, 22);
    ctx.fillText('DAM WALL', 312, 20);
    ctx.fillText(`TURBINE #01 (${state.rpm} RPM)`, 522, h - 122);
    ctx.fillText(state.spillwayOpen ? 'SPILLWAY: ACTIVE' : 'SPILLWAY: SEALED', 385, 20);
  }
}