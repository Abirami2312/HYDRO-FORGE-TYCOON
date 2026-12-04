export class ReservoirManager {
  constructor() {
    this.reset();
  }

  reset() {
    // Reservoir level in percentage (0% = empty, 100% = dam crest overflow)
    this.levelPercent = 62.0;
    this.spillwayOpen = false;
    this.totalMwh = 0;
    this.credits = 0;
    this.fines = 0;
  }

  setSpillway(isOpen) {
    this.spillwayOpen = Boolean(isOpen);
  }

  /**
   * Advances reservoir water volume and grid revenue over deltaSeconds.
   */
  update(flowRateM3s, megawatts, sector, deltaSeconds) {
    // Natural river inflow varies slightly by sector difficulty (m³/s)
    const baseInflow = sector === 'GAMMA' ? 145 : sector === 'BETA' ? 110 : 85;
    const riverInflow = baseInflow + Math.sin(performance.now() / 3000) * 12;

    // Outflow = turbine penstock draw + optional emergency spillway discharge
    const spillwayDischarge = this.spillwayOpen ? 160 : 0;
    const totalOutflow = Number(flowRateM3s) + spillwayDischarge;

    // Net water delta scaled so changes are observable in real time
    const netFlow = riverInflow - totalOutflow;
    const levelDelta = (netFlow / 450) * deltaSeconds;
    this.levelPercent = Math.max(0, Math.min(100, this.levelPercent + levelDelta));

    // Accumulate energy sold (accelerated simulation clock: 1 real sec = 1 sim minute)
    const simHours = deltaSeconds / 60;
    const mwhDelta = Number(megawatts) * simHours;
    this.totalMwh += mwhDelta;

    // Revenue rate: $85 per MWh, minus environmental/overflow fines if dam hits extremes
    this.credits += mwhDelta * 85;

    let alert = null;
    if (this.levelPercent >= 95) {
      this.fines += 15 * deltaSeconds;
      alert = 'CRITICAL: RESERVOIR CREST OVERFLOW — OPEN SPILLWAY';
    } else if (this.levelPercent <= 10) {
      alert = 'WARNING: LOW WATER HEAD — REDUCE INTAKE VALVE';
    }

    const netRevenue = Math.max(0, this.credits - this.fines);

    return {
      levelPercent: this.levelPercent.toFixed(1),
      riverInflow: riverInflow.toFixed(1),
      totalOutflow: totalOutflow.toFixed(1),
      spillwayOpen: this.spillwayOpen,
      totalMwh: this.totalMwh.toFixed(2),
      netRevenue: netRevenue.toFixed(2),
      alert
    };
  }
}