import { getLevelConfig } from './campaignLevels.js';

export class GridEventsManager {
  static WEATHER_STATES = [
    { id: 'CLEAR',    label: 'CLEAR SKIES',          inflowMult: 1.0,  demandBonus: 0 },
    { id: 'MONSOON',  label: 'MONSOON SURGE (+65%)', inflowMult: 1.65, demandBonus: 4 },
    { id: 'HEATWAVE', label: 'PEAK HEATWAVE (+MW)',  inflowMult: 0.85, demandBonus: 12 },
    { id: 'DRYSPELL', label: 'DRY SPELL (-35% FLOW)', inflowMult: 0.65, demandBonus: 2 }
  ];

  static UPGRADE_COSTS = {
    runnerLevel:   [120, 260, 480],
    governorLevel: [100, 220, 400],
    spillwayLevel: [90,  190, 350]
  };

  constructor() {
    this.reset();
  }

  reset(savedUpgrades = null) {
    this.weatherIndex = 0;
    this.weatherTimer = 0;
    this.contractTimer = 0;
    this.targetMw = 10.0;
    this.upgrades = {
      runnerLevel: savedUpgrades?.runnerLevel || 0,
      governorLevel: savedUpgrades?.governorLevel || 0,
      spillwayLevel: savedUpgrades?.spillwayLevel || 0
    };
  }

  getUpgradeCost(type) {
    const lvl = this.upgrades[type] ?? 0;
    const tiers = GridEventsManager.UPGRADE_COSTS[type];
    if (!tiers || lvl >= tiers.length) return null;
    return tiers[lvl];
  }

  purchaseUpgrade(type, reservoirManager) {
    const cost = this.getUpgradeCost(type);
    if (cost === null) return false;
    if (!reservoirManager.spendCredits(cost)) return false;
    this.upgrades[type] += 1;
    return true;
  }

  getMultipliers() {
    const weather = GridEventsManager.WEATHER_STATES[this.weatherIndex];
    return {
      inflowMult: weather.inflowMult,
      efficiencyMult: 1 + this.upgrades.runnerLevel * 0.12,
      bonusSafeRpm: this.upgrades.governorLevel * 400,
      bonusSpillwayFlow: this.upgrades.spillwayLevel * 55
    };
  }

  update(currentMw, levelCode, deltaSeconds) {
    this.weatherTimer += deltaSeconds;
    if (this.weatherTimer >= 25) {
      this.weatherTimer = 0;
      this.weatherIndex = (this.weatherIndex + 1) % GridEventsManager.WEATHER_STATES.length;
    }

    const weather = GridEventsManager.WEATHER_STATES[this.weatherIndex];
    const cfg = getLevelConfig(levelCode);

    this.contractTimer += deltaSeconds;
    if (this.contractTimer >= 18 || this.contractTimer === deltaSeconds) {
      if (this.contractTimer >= 18) this.contractTimer = 0;
      const swing = Math.sin(performance.now() / 4000) * 3.5;
      this.targetMw = Math.max(4, Number((cfg.baseDemandMw + weather.demandBonus + swing).toFixed(1)));
    }

    const mwVal = Number(currentMw);
    const isMatched = mwVal > 0.5 && Math.abs(mwVal - this.targetMw) <= 3.0;

    return {
      weatherId: weather.id,
      weatherLabel: weather.label,
      targetMw: this.targetMw.toFixed(2),
      isMatched,
      bonusRate: isMatched ? 1.5 : 1.0
    };
  }
}