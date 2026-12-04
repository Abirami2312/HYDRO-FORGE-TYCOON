export class MaintenanceManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.bearingTempC = 38.0; // Ambient baseline (°C)
    this.wearPercent = 0.0;   // 0% = pristine, 100% = worn out
    this.coolingActive = false;
    this.thermalTripped = false;
  }

  toggleCooling() {
    this.coolingActive = !this.coolingActive;
    return this.coolingActive;
  }

  getRepairCost() {
    return Math.max(25, Math.round(this.wearPercent * 2.4));
  }

  performOverhaul(reservoirManager) {
    if (this.wearPercent < 5 && !this.thermalTripped) return false;
    const cost = this.getRepairCost();
    if (!reservoirManager.spendCredits(cost)) return false;

    this.wearPercent = 0;
    this.thermalTripped = false;
    this.bearingTempC = Math.min(this.bearingTempC, 55);
    return true;
  }

  update(rpm1, rpm2, isOverspeed, deltaSeconds) {
    const avgRpm = ((rpm1 || 0) + (rpm2 || 0)) / 2;
    const loadRatio = Math.min(1.3, avgRpm / 3600);

    // Heat rises under turbine RPM load; cooling loop removes heat faster
    const heatGeneration = loadRatio * 4.8 + (isOverspeed ? 5.5 : 0);
    const passiveCooling = (this.bearingTempC - 36) * 0.065;
    const activeCooling = this.coolingActive ? 4.4 : 0;

    this.bearingTempC = Math.max(
      36,
      Math.min(125, this.bearingTempC + (heatGeneration - passiveCooling - activeCooling) * deltaSeconds)
    );

    // Auto-reset thermal trip once bearings cool below 75°C
    if (this.bearingTempC >= 115) {
      this.thermalTripped = true;
    } else if (this.thermalTripped && this.bearingTempC <= 75) {
      this.thermalTripped = false;
    }

    // Mechanical wear accumulates slowly during operation and faster when hot/overspeeding
    if (avgRpm > 50) {
      const heatFactor = this.bearingTempC > 85 ? 2.4 : 1.0;
      const overspeedFactor = isOverspeed ? 3.0 : 1.0;
      this.wearPercent = Math.min(
        100,
        this.wearPercent + 0.14 * loadRatio * heatFactor * overspeedFactor * deltaSeconds
      );
    }

    // Worn bearings reduce generator output efficiency up to -35%
    const healthEfficiency = Math.max(0.65, 1 - (this.wearPercent / 100) * 0.35);

    let thermalAlert = null;
    if (this.thermalTripped) {
      thermalAlert = 'THERMAL SCRAM: BEARING OVERHEAT (>115°C) — ENGAGE COOLING LOOP';
    } else if (this.bearingTempC >= 95) {
      thermalAlert = 'WARNING: HIGH BEARING TEMPERATURE — ACTIVATE AUXILIARY COOLING';
    }

    return {
      bearingTempC: this.bearingTempC.toFixed(1),
      wearPercent: this.wearPercent.toFixed(1),
      integrityPercent: (100 - this.wearPercent).toFixed(1),
      coolingActive: this.coolingActive,
      thermalTripped: this.thermalTripped,
      healthEfficiency,
      repairCost: this.getRepairCost(),
      thermalAlert
    };
  }
}