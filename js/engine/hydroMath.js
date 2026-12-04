export class HydroMath {
  static SECTOR_CONFIG = {
    ALPHA: { maxHead: 120, efficiency: 0.88, maxSafeRpm: 3600 },
    BETA:  { maxHead: 185, efficiency: 0.92, maxSafeRpm: 4200 },
    GAMMA: { maxHead: 240, efficiency: 0.95, maxSafeRpm: 4800 }
  };

  /**
   * Calculates physics for a single turbine unit.
   */
  static calculateUnit(valvePercent, currentRpm, sector, deltaSeconds, bonusSafeRpm = 0) {
    const config = this.SECTOR_CONFIG[sector] || this.SECTOR_CONFIG.ALPHA;
    const safeCeiling = config.maxSafeRpm + bonusSafeRpm;
    const valveRatio = Math.max(0, Math.min(100, valvePercent)) / 100;

    const flowRate = valveRatio * (config.maxHead * 0.95);
    const targetRpm = valveRatio * (config.maxSafeRpm * 1.08);
    const rpm = currentRpm + (targetRpm - currentRpm) * Math.min(1, deltaSeconds * 2.5);
    const megawatts = (flowRate * config.maxHead * config.efficiency) / 1450;

    return {
      flowRate,
      rpm: Math.round(rpm),
      megawatts,
      safeCeiling,
      isOverspeed: Math.round(rpm) > safeCeiling
    };
  }

  /**
   * Aggregates Dual-Turbine Bank telemetry (Unit #01 + Unit #02).
   */
  static calculateBankTelemetry(valve1, valve2, rpm1, rpm2, sector, deltaSeconds, bonusSafeRpm = 0) {
    const config = this.SECTOR_CONFIG[sector] || this.SECTOR_CONFIG.ALPHA;
    const u1 = this.calculateUnit(valve1, rpm1, sector, deltaSeconds, bonusSafeRpm);
    const u2 = this.calculateUnit(valve2, rpm2, sector, deltaSeconds, bonusSafeRpm);

    const totalFlow = u1.flowRate + u2.flowRate;
    const totalMw = u1.megawatts + u2.megawatts;
    const avgValveRatio = (valve1 + valve2) / 200;
    const pressurePsi = Math.round(config.maxHead * (1.18 - avgValveRatio * 0.24));

    const activeUnits = (u1.rpm > 0 ? 1 : 0) + (u2.rpm > 0 ? 1 : 0);
    const avgRpm = activeUnits > 0 ? (u1.rpm + u2.rpm) / activeUnits : 0;
    const optimalRpm = config.maxSafeRpm * 0.82;
    const freqOffset = activeUnits === 0 ? -60 : ((avgRpm - optimalRpm) / optimalRpm) * 2.4;
    const gridHz = Math.max(0, 60 + freqOffset);

    const anyOverspeed = u1.isOverspeed || u2.isOverspeed;
    let status = 'OPTIMAL';
    if (activeUnits === 0) status = 'IDLE / STANDBY';
    else if (anyOverspeed) status = 'OVERSPEED WARNING';
    else if (totalMw < 5) status = 'LOW OUTPUT';

    return {
      u1,
      u2,
      flowRate: totalFlow.toFixed(1),
      pressurePsi,
      megawatts: totalMw.toFixed(2),
      gridHz: gridHz.toFixed(2),
      anyOverspeed,
      status
    };
  }
}