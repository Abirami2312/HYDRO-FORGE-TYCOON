import { getLevelConfig } from './campaignLevels.js';

export class HydroMath {
  static calculateUnitTelemetry(valvePercent, currentRpm, levelCode, deltaSeconds, bonusSafeRpm = 0) {
    const cfg = getLevelConfig(levelCode);
    const maxRpm = 3200 * cfg.pressureFactor;
    const safeCeiling = 2750 + bonusSafeRpm;

    const targetRpm = (valvePercent / 100) * maxRpm;
    const lerpSpeed = 2.4;
    const nextRpm = currentRpm + (targetRpm - currentRpm) * Math.min(1, lerpSpeed * deltaSeconds);

    const flowRate = (valvePercent / 100) * 145 * cfg.pressureFactor;
    const pressurePsi = valvePercent === 0 ? 0 : Math.round(92 * cfg.pressureFactor + (valvePercent / 100) * 65);
    const megawatts = Math.pow(nextRpm / 1000, 1.85) * 3.15 * cfg.pressureFactor;
    const gridHz = nextRpm < 120 ? 0 : Number((58.5 + (nextRpm / maxRpm) * 3.0).toFixed(2));
    const isOverspeed = nextRpm > safeCeiling;

    return {
      rpm: Math.round(nextRpm),
      safeCeiling,
      flowRate,
      pressurePsi,
      megawatts,
      gridHz,
      isOverspeed
    };
  }

  static calculateBankTelemetry(v1, v2, rpm1, rpm2, levelCode, deltaSeconds, bonusSafeRpm = 0) {
    const u1 = this.calculateUnitTelemetry(v1, rpm1, levelCode, deltaSeconds, bonusSafeRpm);
    const u2 = this.calculateUnitTelemetry(v2, rpm2, levelCode, deltaSeconds, bonusSafeRpm);

    const totalFlow = u1.flowRate + u2.flowRate;
    const totalMw = u1.megawatts + u2.megawatts;
    const avgPressure = Math.round((u1.pressurePsi + u2.pressurePsi) / 2);

    const activeCount = (u1.gridHz > 0 ? 1 : 0) + (u2.gridHz > 0 ? 1 : 0);
    const avgHz = activeCount === 0
      ? '0.00'
      : ((u1.gridHz + u2.gridHz) / activeCount).toFixed(2);

    const anyOverspeed = u1.isOverspeed || u2.isOverspeed;

    return {
      u1,
      u2,
      flowRate: totalFlow.toFixed(1),
      pressurePsi: avgPressure,
      megawatts: totalMw.toFixed(2),
      gridHz: avgHz,
      anyOverspeed
    };
  }
}