export class ReservoirManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.levelPercent = 62.0;
    this.spillwayOpen = false;
    this.totalMwh = 0;
    this.credits = 0;
    this.fines = 0;
  }

  setSpillway(isOpen) {
    this.spillwayOpen = Boolean(isOpen);
  }

  getAvailableBalance() {
    return Math.max(0, this.credits - this.fines);
  }

  spendCredits(amount) {
    if (this.getAvailableBalance() < amount) return false;
    this.credits -= amount;
    return true;
  }

  /**
   * Advances reservoir water volume and grid revenue over deltaSeconds.
   */
  update(flowRateM3s, megawatts, sector, deltaSeconds, modifiers = {}) {
    const inflowMult = modifiers.inflowMult ?? 1.0;
    const bonusSpillway = modifiers.bonusSpillwayFlow ?? 0;
    const revenueMult = modifiers.bonusRate ?? 1.0;

    // Natural river inflow varies by sector and active weather
    const baseInflow = sector === 'GAMMA' ? 145 : sector === 'BETA' ? 110 : 85;
    const riverInflow = (baseInflow + Math.sin(performance.now() / 3000) * 12) * inflowMult;

    // Outflow = turbine penstock draw + optional emergency spillway discharge
    const spillwayDischarge = this.spillwayOpen ? (160 + bonusSpillway) : 0;
    const totalOutflow = Number(flowRateM3s) + spillwayDischarge;

    // Net water delta
    const netFlow = riverInflow - totalOutflow;
    const levelDelta = (netFlow / 450) * deltaSeconds;
    this.levelPercent = Math.max(0, Math.min(100, this.levelPercent + levelDelta));

    // Accumulate energy sold (1 real sec = 1 sim minute)
    const simHours = deltaSeconds / 60;
    const mwhDelta = Number(megawatts) * simHours;
    this.totalMwh += mwhDelta;

    // Base $85/MWh multiplied by 1.5x when matching Grid Demand Contract
    this.credits += mwhDelta * 85 * revenueMult;

    let alert = null;
    if (this.levelPercent >= 95) {
      this.fines += 15 * deltaSeconds;
      alert = 'CRITICAL: RESERVOIR CREST OVERFLOW — OPEN SPILLWAY';
    } else if (this.levelPercent <= 10) {
      alert = 'WARNING: LOW WATER HEAD — REDUCE INTAKE VALVE';
    }

    return {
      levelPercent: this.levelPercent.toFixed(1),
      riverInflow: riverInflow.toFixed(1),
      totalOutflow: totalOutflow.toFixed(1),
      spillwayOpen: this.spillwayOpen,
      totalMwh: this.totalMwh.toFixed(2),
      netRevenue: this.getAvailableBalance().toFixed(2),
      alert
    };
  }
}