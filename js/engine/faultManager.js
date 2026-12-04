export class FaultManager {
  static FAULT_CATALOG = [
    {
      id: 'DEBRIS_CLOG',
      title: 'PENSTOCK TRASH-RACK DEBRIS CLOG',
      detail: 'Intake flow restricted by 35%. Flush intake screens immediately.',
      actionLabel: 'FLUSH TRASH RACK'
    },
    {
      id: 'BREAKER_TRIP',
      title: 'UNIT #02 GRID TIE BREAKER TRIP',
      detail: 'Turbine #02 isolated from bus (0 MW export). Re-synchronize breaker.',
      actionLabel: 'RESET TIE BREAKER'
    },
    {
      id: 'SERVO_JAM',
      title: 'UNIT #01 HYDRAULIC SERVO LAG',
      detail: 'Unit #01 gate capped at 40% aperture. Purge hydraulic line.',
      actionLabel: 'PURGE HYDRAULIC SERVO'
    }
  ];

  constructor() {
    this.reset();
  }

  reset() {
    this.activeFault = null;
    this.cooldownTimer = 22;
    this.faultsCleared = 0;
  }

  triggerRandomFault() {
    if (this.activeFault) return this.activeFault;
    const idx = Math.floor(Math.random() * FaultManager.FAULT_CATALOG.length);
    this.activeFault = { ...FaultManager.FAULT_CATALOG[idx] };
    return this.activeFault;
  }

  clearFault() {
    if (!this.activeFault) return false;
    this.activeFault = null;
    this.faultsCleared += 1;
    this.cooldownTimer = 34;
    return true;
  }

  update(isGenerating, deltaSeconds) {
    if (!this.activeFault && isGenerating) {
      this.cooldownTimer -= deltaSeconds;
      if (this.cooldownTimer <= 0) {
        this.triggerRandomFault();
      }
    }

    const id = this.activeFault ? this.activeFault.id : null;
    return {
      activeFault: this.activeFault,
      faultsCleared: this.faultsCleared,
      flowMultiplier: id === 'DEBRIS_CLOG' ? 0.65 : 1.0,
      unit2Disconnected: id === 'BREAKER_TRIP',
      unit1CapPercent: id === 'SERVO_JAM' ? 40 : 100
    };
  }
}