import { getLevelConfig } from './campaignLevels.js';

export class ReservoirManager {
  constructor() {
    this.reset();
  }

  reset(savedFunds = 0) {
    this.levelPercent = 62.0;
    this.spillwayOpen = false;
    this.levelMwh = 0;
    this.levelEarned = 0;
    this.netRevenue = Number(savedFunds) || 0;
    this.initializedLevel = null;
  }

  setSpillway(isOpen) {
    this.spillwayOpen = Boolean(isOpen);
  }

  getAvailableBalance() {
    return this.netRevenue;
  }

  spendCredits(amount) {
    if (this.netRevenue < amount) return false;
    this.netRevenue -= amount;
    return true;
  }

  update(turbineFlowM3s, megawatts, levelCode, deltaSeconds, modifiers = {}) {
    const cfg = getLevelConfig(levelCode);

    if (this.initializedLevel !== cfg.code) {
      this.levelPercent = cfg.initialLevel;
      this.initializedLevel = cfg.code;
    }

    const inflowMult = modifiers.inflowMult ?? 1.0;
    const bonusSpillway = modifiers.bonusSpillwayFlow ?? 0;
    const bonusRate = modifiers.bonusRate ?? 1.0;

    const wave = Math.sin(performance.now() / 3500) * 12;
    const riverInflow = Math.max(20, (cfg.baseInflow + wave) * inflowMult);
    const spillwayFlow = this.spillwayOpen ? 185 + bonusSpillway : 0;
    const totalOutflow = Number(turbineFlowM3s) + spillwayFlow;

    const netFlow = riverInflow - totalOutflow;
    this.levelPercent += (netFlow / 140) * deltaSeconds;
    this.levelPercent = Math.max(0, Math.min(100, this.levelPercent));

    const mwhDelta = (Number(megawatts) * deltaSeconds) / 3600;
    const revenueDelta = mwhDelta * cfg.ratePerMwh * bonusRate;

    this.levelMwh += mwhDelta;
    this.levelEarned += revenueDelta;
    this.netRevenue += revenueDelta;

    let alert = null;
    if (this.levelPercent >= 95) {
      this.netRevenue = Math.max(0, this.netRevenue - 18 * deltaSeconds);
      alert = 'CREST OVERFLOW PENALTY (-$18/s) — OPEN SPILLWAY GATE';
    } else if (this.levelPercent >= 88) {
      alert = 'HIGH RESERVOIR WARNING — PREPARE SPILLWAY RELEASE';
    } else if (this.levelPercent <= 8) {
      alert = 'CRITICAL LOW HEAD — REDUCE TURBINE INTAKE TO REFILL';
    }

    return {
      levelPercent: this.levelPercent.toFixed(1),
      riverInflow: riverInflow.toFixed(1),
      spillwayFlow,
      totalOutflow: totalOutflow.toFixed(1),
      levelMwh: this.levelMwh.toFixed(2),
      levelEarned: this.levelEarned.toFixed(2),
      netRevenue: Math.max(0, this.netRevenue).toFixed(2),
      spillwayOpen: this.spillwayOpen,
      alert
    };
  }
}