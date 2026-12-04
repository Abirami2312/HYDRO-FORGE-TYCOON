export class DamRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.angle1 = 0;
    this.angle2 = 0;
    this.flowOffset = 0;
    this.clickHandlers = null;
    this.bindCanvasClicks();
  }

  setClickHandlers(handlers) {
    this.clickHandlers = handlers;
  }

  bindCanvasClicks() {
    if (!this.canvas) return;
    this.canvas.style.cursor = 'pointer';
    this.canvas.title = 'Click Turbines #01/#02 to toggle intake, or Spillway Crest to toggle flood gate';

    this.canvas.addEventListener('click', (e) => {
      if (!this.clickHandlers) return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;

      const damX = 270;
      // Spillway crest hit zone
      if (x >= damX - 10 && x <= damX + 95 && y <= 75) {
        this.clickHandlers.onToggleSpillway?.();
        return;
      }
      // Turbine #01 hit zone
      if (Math.hypot(x - (damX + 128), y - 100) <= 32) {
        this.clickHandlers.onToggleUnit1?.();
        return;
      }
      // Turbine #02 hit zone
      if (Math.hypot(x - (damX + 128), y - 156) <= 32) {
        this.clickHandlers.onToggleUnit2?.();
      }
    });
  }

  render(state, deltaSeconds) {
    if (!this.ctx) return;
    const { width, height } = this.canvas;
    const ctx = this.ctx;

    const r1 = Number(state.rpm1) || 0;
    const r2 = Number(state.rpm2) || 0;
    const daylight = state.daylight ?? 1.0;

    this.angle1 = (this.angle1 + (r1 / 60) * Math.PI * 2 * deltaSeconds * 0.25) % (Math.PI * 2);
    this.angle2 = (this.angle2 + (r2 / 60) * Math.PI * 2 * deltaSeconds * 0.25) % (Math.PI * 2);
    this.flowOffset = (this.flowOffset + ((Number(state.valve1) + Number(state.valve2)) * 1.1) * deltaSeconds) % 24;

    ctx.clearRect(0, 0, width, height);

    // Dynamic Day / Dusk / Night Sky Backdrop
    const skyTop = daylight > 0.65 ? '#0f273d' : daylight > 0.35 ? '#1b1d36' : '#050911';
    const skyBot = daylight > 0.65 ? '#183d59' : daylight > 0.35 ? '#2d233c' : '#09111a';
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, skyTop);
    skyGrad.addColorStop(1, skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Moon / Stars at Night
    if (daylight < 0.45) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      [[55, 24], [120, 18], [190, 32], [540, 22], [630, 35], [705, 19]].forEach(([sx, sy]) => {
        ctx.fillRect(sx, sy, 2, 2);
      });
    }

    const damX = 270;
    const damTopY = 26;
    const floorY = height - 18;

    // 1. Upstream Reservoir Water
    const maxWaterH = floorY - damTopY - 6;
    const waterH = Math.max(8, (Number(state.levelPercent) / 100) * maxWaterH);
    const waterY = floorY - waterH;

    const waterGrad = ctx.createLinearGradient(0, waterY, 0, floorY);
    waterGrad.addColorStop(0, 'rgba(0, 229, 255, 0.58)');
    waterGrad.addColorStop(1, 'rgba(2, 136, 209, 0.85)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(16, waterY, damX - 16, waterH);

    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, waterY);
    ctx.lineTo(damX, waterY);
    ctx.stroke();

    // 2. Concrete Dam Wall
    ctx.fillStyle = '#263442';
    ctx.strokeStyle = '#455a6e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(damX, damTopY);
    ctx.lineTo(damX + 46, damTopY);
    ctx.lineTo(damX + 95, floorY);
    ctx.lineTo(damX, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Spillway Crest Discharge (Clickable)
    ctx.fillStyle = state.spillwayOpen ? '#ffb300' : '#4a6075';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(state.spillwayOpen ? '[SPILLWAY: OPEN]' : '[SPILLWAY: CLICK]', damX - 6, damTopY - 7);

    if (state.spillwayOpen) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -this.flowOffset * 1.6;
      ctx.beginPath();
      ctx.moveTo(damX + 42, damTopY + 6);
      ctx.quadraticCurveTo(damX + 95, damTopY + 25, damX + 125, floorY - 8);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 4. Dual Penstock Pipes & Turbines (Clickable)
    const units = [
      { y: 100, valve: Number(state.valve1), angle: this.angle1, over: state.over1, label: '#01' },
      { y: 156, valve: Number(state.valve2), angle: this.angle2, over: state.over2, label: '#02' }
    ];

    units.forEach((u) => {
      ctx.fillStyle = '#121b24';
      ctx.fillRect(damX - 8, u.y - 7, 135, 14);

      if (u.valve > 0) {
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = Math.max(2, (u.valve / 100) * 9);
        ctx.setLineDash([12, 12]);
        ctx.lineDashOffset = -this.flowOffset;
        ctx.beginPath();
        ctx.moveTo(damX - 4, u.y);
        ctx.lineTo(damX + 122, u.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const turbX = damX + 128;
      ctx.fillStyle = '#19242e';
      ctx.strokeStyle = u.over ? '#ff3d00' : '#ffb300';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(turbX, u.y, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(turbX, u.y);
      ctx.rotate(u.angle);
      ctx.strokeStyle = u.over ? '#ff3d00' : '#00e5ff';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(15, 0);
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#e0ebf5';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`UNIT ${u.label} (${u.valve}%)`, turbX + 28, u.y + 4);
    });

    // 5. Tailrace Riverbed & Downstream Flow
    ctx.fillStyle = '#0d151d';
    ctx.fillRect(0, floorY, width, height - floorY);

    const activeFlow = units.some((u) => u.valve > 0) || state.spillwayOpen;
    ctx.fillStyle = activeFlow ? 'rgba(0, 229, 255, 0.45)' : 'rgba(2, 136, 209, 0.25)';
    ctx.fillRect(damX + 95, floorY - 10, width - (damX + 95), 10);

    ctx.fillStyle = '#8fa4b8';
    ctx.font = '10px monospace';
    ctx.fillText(`HEAD: ${state.levelPercent}%`, 24, 20);
    ctx.fillText('CLICK TURBINES OR SPILLWAY TO TOGGLE', width - 255, 20);
  }
}