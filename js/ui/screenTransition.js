export class ScreenTransition {
  constructor() {
    this.loginScreen = document.getElementById('login-screen');
    this.gameScreen = document.getElementById('game-screen');
    this.bootOverlay = document.getElementById('boot-overlay');
    this.bootLog = document.getElementById('boot-log');
    this.bootBar = document.getElementById('boot-bar');
  }

  /**
   * Plays an industrial startup sequence before revealing the game view.
   */
  async toGameView(session) {
    const steps = [
      { text: `VERIFYING CLEARANCE [${session.clearanceLevel}]...`, pct: 30 },
      { text: `PRESSURIZING SECTOR ${session.sector} PENSTOCKS...`, pct: 70 },
      { text: 'SYNCHRONIZING TURBINE TELEMETRY...', pct: 100 }
    ];

    this.bootOverlay.classList.remove('hidden');

    for (const step of steps) {
      this.bootLog.textContent = step.text;
      this.bootBar.style.width = `${step.pct}%`;
      await this.#delay(320);
    }

    // Populate HUD metadata
    document.getElementById('hud-operator').textContent = session.operatorId;
    document.getElementById('hud-sector').textContent = `SECTOR ${session.sector}`;

    // Swap active screens
    this.loginScreen.classList.remove('active');
    this.loginScreen.classList.add('hidden');

    this.gameScreen.classList.remove('hidden');
    this.gameScreen.classList.add('active');

    this.bootOverlay.classList.add('hidden');
    this.bootBar.style.width = '0%';
  }

  toLoginView() {
    this.gameScreen.classList.remove('active');
    this.gameScreen.classList.add('hidden');

    this.loginScreen.classList.remove('hidden');
    this.loginScreen.classList.add('active');
  }

  #delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}