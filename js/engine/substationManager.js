export class SubstationManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.feeders = {
      municipal: true,   // Essential hospital/city grid (always starts energized)
      residential: true, // Standard suburban distribution
      industrial: false  // High-yield heavy smelter line
    };
  }

  toggleFeeder(feederKey) {
    if (!(feederKey in this.feeders)) return false;
    this.feeders[feederKey] = !this.feeders[feederKey];
    return this.feeders[feederKey];
  }

  update(currentMw) {
    const mw = Number(currentMw) || 0;
    const activeCount = Object.values(this.feeders).filter(Boolean).length;

    // Step-up transformer bus voltage (nominal 230 kV when generating)
    const busKv = mw <= 0.1 || activeCount === 0
      ? 0.0
      : Math.max(212, Math.min(242, 230 + (mw - activeCount * 6) * 0.25));

    // Calculate routing multiplier and split MW across energized feeders
    let routeMultiplier = 1.0;
    let routeStatus = 'BALANCED DISTRIBUTION';

    if (activeCount === 0 && mw > 0.5) {
      routeMultiplier = 0.0;
      routeStatus = 'OPEN CIRCUIT — NO FEEDERS ENERGIZED';
    } else {
      if (!this.feeders.municipal && mw > 1.0) {
        routeMultiplier -= 0.20;
        routeStatus = 'WARNING: MUNICIPAL PRIORITY OFFLINE (-20%)';
      }
      if (this.feeders.industrial) {
        if (mw >= 8.0) {
          routeMultiplier += 0.25;
          routeStatus = this.feeders.municipal
            ? 'INDUSTRIAL SMELTER ONLINE (+25% YIELD)'
            : 'INDUSTRIAL ONLINE / MUNICIPAL DROPPED';
        } else {
          routeMultiplier -= 0.10;
          routeStatus = 'LOW MW FOR INDUSTRIAL BUS (<8 MW)';
        }
      }
    }

    const perFeederMw = activeCount > 0 ? (mw / activeCount).toFixed(2) : '0.00';

    return {
      feeders: { ...this.feeders },
      activeCount,
      busKv: busKv.toFixed(1),
      perFeederMw,
      routeMultiplier: Math.max(0, routeMultiplier),
      routeStatus
    };
  }
}