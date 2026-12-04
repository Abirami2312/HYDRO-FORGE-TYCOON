export class HydroMath {
  // Sector multipliers based on operator's selected difficulty
  static SECTOR_CONFIG = {
    ALPHA: { maxHead: 120, efficiency: 0.88, maxSafeRpm: 3600 },
    BETA:  { maxHead: 185, efficiency: 0.92, maxSafeRpm: 4200 },
    GAMMA: { maxHead: 240, efficiency: 0.95, maxSafeRpm: 4800 }
  };

  /**
   * Computes real-time turbine physics from valve opening (0-100%) and sector specs.
   */
  static calculateTelemetry(valvePercent, currentRpm, sector, deltaSeconds) {
    const config = this.SECTOR_CONFIG[sector] || this.SECTOR_CONFIG.ALPHA;
    const valveRatio = Math.max(0, Math.min(100, valvePercent)) / 100;

    // Volumetric flow rate in cubic meters per second (m³/s)
    const flowRate = valveRatio * (config.maxHead * 1.45);

    // Penstock pressure in PSI (drops slightly as flow opens up)
    const pressurePsi = Math.round(config.maxHead * (1.18 - valveRatio * 0.22));

    // Target turbine RPM & smooth rotational inertia
    const targetRpm = valveRatio * (config.maxSafeRpm * 1.08);
    const rpm = currentRpm + (targetRpm - currentRpm) * Math.min(1, deltaSeconds * 2.5);

    // Electrical output in Megawatts (MW): P = ρ * g * Q * H * η
    const megawatts = (flowRate * config.maxHead * config.efficiency) / 1450;

    // Grid frequency stabilizes around 60.00 Hz near optimal RPM
    const optimalRpm = config.maxSafeRpm * 0.82;
    const freqOffset = rpm === 0 ? -60 : ((rpm - optimalRpm) / optimalRpm) * 2.4;
    const gridHz = Math.max(0, 60 + freqOffset);

    // Status alert thresholds
    let status = 'OPTIMAL';
    if (rpm === 0) status = 'IDLE / STANDBY';
    else if (rpm > config.maxSafeRpm) status = 'OVERSPEED WARNING';
    else if (megawatts < 5) status = 'LOW OUTPUT';

    return {
      flowRate: flowRate.toFixed(1),
      pressurePsi,
      rpm: Math.round(rpm),
      maxSafeRpm: config.maxSafeRpm,
      megawatts: megawatts.toFixed(2),
      gridHz: gridHz.toFixed(2),
      status
    };
  }
}