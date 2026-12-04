export class DamRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.angle1 = 0;
    this.angle2 = 0;
    this.flowOffset = 0;
    this.wavePhase = 0;
  }

  drawRunner(ctx, x, y, angle, isOverspeed, label) {
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.strokeStyle = isOverspeed ? '#ff3d00' : '#00e5ff';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = isOverspeed ? '#ff3d00' : '#ffb300';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(19, 0);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#8fa3b8';
    ctx.font = '10px Consolas, monospace';
    ctx.fillText(label, x - 26, y - 31);
  }

  render(state, deltaSeconds) {
    if (!this.ctx || !this.canvas) return;
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;

    this.angle1 += ((state.rpm1 || 0) / 60) * Math.PI * 2 * deltaSeconds * 0.15;
    this.angle2 += ((state.rpm2 || 0) / 60) * Math.PI * 2 * deltaSeconds * 0.15;
    const combinedValve = (state.valve1 + state.valve2) / 2;
    this.flowOffset = (this.flowOffset + combinedValve * 2.2 * deltaSeconds) % 28;
    this.wavePhase += 2.6 * deltaSeconds;

    ctx.clearRect(0, 0, w, h);

    // Dynamic Day/Night Sky Gradient
    const day = state.daylight ?? 0.5;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h - 22);
    const topR = Math.round(6 + day * 16);
    const topG = Math.round(12 + day * 36);
    const topB = Math.round(20 + day * 58);
    skyGrad.addColorStop(0, `rgb(${topR}, ${topG}, ${topB})`);
    skyGrad.addColorStop(1, '#070e15');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Stars visible during night/twilight
    if (day < 0.45) {
      ctx.fillStyle = `rgba(224, 244, 255, ${(0.45 - day) * 1.4})`;
      [[42, 34], [118, 22], [195, 41], [250, 18], [470, 28], [610, 20], [715, 36]].forEach(([sx, sy]) => {
        ctx.fillRect(sx, sy, 2, 2);
      });
    }

    // Reservoir Water Basin
    const waterRatio = Math.max(0.05, Math.min(1, state.levelPercent / 100));
    const maxWaterHeight = h - 42;
    const waterTopY = h - 22 - waterRatio * maxWaterHeight;

    const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, h - 22);
    waterGrad.addColorStop(0, 'rgba(0, 229, 255, 0.58)');
    waterGrad.addColorStop(1, 'rgba(0, 95, 145, 0.88)');
    ctx.fillStyle = waterGrad;

    ctx.beginPath();
    ctx.moveTo(0, h - 22);
    ctx.lineTo(0, waterTopY);
    for (let x = 0; x <= 290; x += 10) {
      ctx.lineTo(x, waterTopY + Math.sin(x * 0.04 + this.wavePhase) * 3);
    }
    ctx.lineTo(290, h - 22);
    ctx.closePath();
    ctx.fill();

    // Concrete Dam Wall
    ctx.fillStyle = '#1e2c3a';
    ctx.strokeStyle = '#385068';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(275, h - 22);
    ctx.lineTo(290, 26);
    ctx.lineTo(345, 26);
    ctx.lineTo(415, h - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Main Penstock Manifold
    ctx.strokeStyle = '#4a6580';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(275, h - 55);
    ctx.lineTo(655, h - 55);
    ctx.stroke();

    if (combinedValve > 0 && state.levelPercent > 2) {
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 7;
      ctx.setLineDash([12, 16]);
      ctx.lineDashOffset = -this.flowOffset;
      ctx.beginPath();
      ctx.moveTo(275, h - 55);
      ctx.lineTo(655, h - 55);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Spillway Cascade
    if (state.spillwayOpen) {
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.78)';
      ctx.lineWidth = 9;
      ctx.setLineDash([10, 10]);
      ctx.lineDashOffset = -this.flowOffset * 1.6;
      ctx.beginPath();
      ctx.moveTo(345, 32);
      ctx.quadraticCurveTo(405, 45, 435, h - 22);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Dual-Turbine Powerhouse
    ctx.fillStyle = '#14202b';
    ctx.strokeStyle = '#385068';
    ctx.lineWidth = 2;
    ctx.fillRect(485, h - 122, 245, 100);
    ctx.strokeRect(485, h - 122, 245, 100);

    this.drawRunner(ctx, 545, h - 65, this.angle1, state.over1, `U1: ${state.rpm1}`);
    this.drawRunner(ctx, 665, h - 65, this.angle2, state.over2, `U2: ${state.rpm2}`);

    // Tailrace & Ground
    ctx.fillStyle = 'rgba(0, 180, 220, 0.45)';
    ctx.fillRect(415, h - 34, w - 415, 12);
    ctx.fillStyle = '#0d151d';
    ctx.fillRect(0, h - 22, w, 22);

    ctx.fillStyle = '#a5bacf';
    ctx.font = '11px Consolas, monospace';
    ctx.fillText(`HEAD: ${state.levelPercent}%`, 16, 22);
    ctx.fillText('DAM WALL', 292, 20);
    ctx.fillText('DUAL FRANCIS TURBINE BANK', 515, h - 128);
    ctx.fillText(state.spillwayOpen ? 'SPILLWAY: ACTIVE' : 'SPILLWAY: SEALED', 365, 20);
  }
}