export class GridEventsManager {
  static WEATHER_STATES = [
    { id: 'CLEAR', label: 'CLEAR SKIES', inflowMult: 1.0, demandMult: 1.0 },
    { id: 'MONSOON', label: 'MONSOON SURGE (+85% INFLOW)', inflowMult: 1.85, demandMult: 0.9 },
    { id: 'HEATWAVE', label: 'PEAK HEATWAVE (+35% DEMAND)', inflowMult: 0.85, demandMult: 1.35 },
    { id: 'DROUGHT', label: 'DRY SPELL (-45% INFLOW)', inflowMult: 0.55, demandMult: 1.1 }
  ];

  constructor() {
    this.reset();
  }

  reset() {
    this.weatherIndex = 0;
    this.weatherTimer = 0;
    this.demandTimer = 0;
    this.baseDemandMw = 10.0;

    // Upgrade levels (0 = stock, max 3)
    this.upgrades = {
      runnerLevel: 0,    // Increases MW efficiency (+12% per level)
      governorLevel: 0,  // Increases safe max RPM (+400 RPM per level)
      spillwayLevel: 0   // Increases spillway discharge (+55 m³/s per level)
    };
  }

  getUpgradeCost(type) {
    const baseCosts = {
      runnerLevel: 120,
      governorLevel: 100,
      spillwayLevel: 90
    };
    const currentLvl = this.upgrades[type] || 0;
    return Math.round(baseCosts[type] * Math.pow(1.6, currentLvl));
  }

  purchaseUpgrade(type, reservoirManager) {
    const currentLvl = this.upgrades[type];
    if (currentLvl >= 3) return false;
    const cost = this.getUpgradeCost(type);
    if (!reservoirManager.spendCredits(cost)) return false;

    this.upgrades[type] += 1;
    return true;
  }

  getMultipliers() {
    const weather = GridEventsManager.WEATHER_STATES[this.weatherIndex];
    return {
      weather,
      inflowMult: weather.inflowMult,
      efficiencyMult: 1 + this.upgrades.runnerLevel * 0.12,
      bonusSafeRpm: this.upgrades.governorLevel * 400,
      bonusSpillwayFlow: this.upgrades.spillwayLevel * 55
    };
  }

  update(currentMw, sector, deltaSeconds) {
    this.weatherTimer += deltaSeconds;
    this.demandTimer += deltaSeconds;

    // Cycle weather every 28 seconds
    if (this.weatherTimer >= 28) {
      this.weatherTimer = 0;
      this.weatherIndex = (this.weatherIndex + 1) % GridEventsManager.WEATHER_STATES.length;
    }

    // Shift grid demand target every 16 seconds
    if (this.demandTimer >= 16) {
      this.demandTimer = 0;
      const sectorBase = sector === 'GAMMA' ? 24 : sector === 'BETA' ? 16 : 9;
      const randomSwing = (Math.random() * 0.6 + 0.7); // 70% to 130%
      this.baseDemandMw = sectorBase * randomSwing;
    }

    const weather = GridEventsManager.WEATHER_STATES[this.weatherIndex];
    const targetMw = this.baseDemandMw * weather.demandMult;
    const diff = Math.abs(Number(currentMw) - targetMw);
    const isMatched = Number(currentMw) > 0.5 && diff <= Math.max(1.8, targetMw * 0.18);

    return {
      weatherLabel: weather.label,
      weatherId: weather.id,
      targetMw: targetMw.toFixed(2),
      isMatched,
      bonusRate: isMatched ? 1.5 : 1.0,
      upgrades: { ...this.upgrades }
    };
  }
}