import { SessionManager } from './auth/sessionManager.js';
import { ScreenTransition } from './ui/screenTransition.js';
import { HydroMath } from './engine/hydroMath.js';
import { GameLoop } from './engine/gameLoop.js';

class HydroApp {
  constructor() {
    this.transition = new ScreenTransition();
    this.loginForm = document.getElementById('login-form');
    this.feedbackBanner = document.getElementById('auth-feedback');
    this.logoutBtn = document.getElementById('logout-btn');
    this.valveSlider = document.getElementById('valve-slider');

    this.uptimeInterval = null;
    this.activeSession = null;
    this.valvePercent = 0;
    this.currentRpm = 0;

    this.gameLoop = new GameLoop((dt) => this.updateSimulation(dt));
    this.init();
  }

  init() {
    const existingSession = SessionManager.getActiveSession();
    if (existingSession) {
      this.enterGame(existingSession, true);
    }

    this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    this.logoutBtn.addEventListener('click', () => this.handleLogout());

    this.valveSlider.addEventListener('input', (e) => {
      this.setValve(Number(e.target.value));
    });

    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setValve(Number(btn.dataset.valve));
      });
    });
  }

  setValve(percent) {
    this.valvePercent = percent;
    this.valveSlider.value = percent;
    document.getElementById('valve-pct').textContent = percent;
  }

  async handleLogin(event) {
    event.preventDefault();
    this.feedbackBanner.textContent = '';
    this.feedbackBanner.classList.remove('success');

    const callsign = document.getElementById('operator-id').value;
    const accessCode = document.getElementById('access-code').value;
    const sector = document.getElementById('sector-select').value;

    const result = SessionManager.validateAndCreate(callsign, accessCode, sector);

    if (!result.valid) {
      this.feedbackBanner.textContent = result.error;
      return;
    }

    this.feedbackBanner.classList.add('success');
    this.feedbackBanner.textContent = 'ACCESS GRANTED. ENGAGING CONSOLE...';
    await this.enterGame(result.session, false);
  }

  async enterGame(session, skipAnimation = false) {
    this.activeSession = session;
    this.currentRpm = 0;
    this.setValve(0);

    if (skipAnimation) {
      document.getElementById('hud-operator').textContent = session.operatorId;
      document.getElementById('hud-sector').textContent = `SECTOR ${session.sector}`;
      document.getElementById('login-screen').classList.replace('active', 'hidden');
      document.getElementById('game-screen').classList.replace('hidden', 'active');
    } else {
      await this.transition.toGameView(session);
    }

    this.startShiftClock(session.loginTimestamp);
    this.gameLoop.start();
  }

  updateSimulation(deltaSeconds) {
    if (!this.activeSession) return;

    const data = HydroMath.calculateTelemetry(
      this.valvePercent,
      this.currentRpm,
      this.activeSession.sector,
      deltaSeconds
    );
    this.currentRpm = data.rpm;

    document.getElementById('val-mw').textContent = data.megawatts;
    document.getElementById('val-rpm').textContent = data.rpm;
    document.getElementById('val-flow').textContent = data.flowRate;
    document.getElementById('val-psi').textContent = data.pressurePsi;
    document.getElementById('val-hz').textContent = data.gridHz;

    const statusEl = document.getElementById('hud-status');
    statusEl.textContent = data.status;
    statusEl.classList.toggle('warning', data.status === 'OVERSPEED WARNING');

    document.getElementById('bar-mw').style.width = `${Math.min(100, (Number(data.megawatts) / 50) * 100)}%`;
    const rpmBar = document.getElementById('bar-rpm');
    rpmBar.style.width = `${Math.min(100, (data.rpm / data.maxSafeRpm) * 100)}%`;
    rpmBar.classList.toggle('danger', data.rpm > data.maxSafeRpm);

    document.getElementById('bar-flow').style.width = `${this.valvePercent}%`;
    document.getElementById('bar-hz').style.width = `${Math.min(100, (Number(data.gridHz) / 65) * 100)}%`;
  }

  startShiftClock(startTime) {
    clearInterval(this.uptimeInterval);
    const timerEl = document.getElementById('hud-timer');

    const update = () => {
      const elapsedSec = Math.floor((Date.now() - startTime) / 1000);
      const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
      const secs = String(elapsedSec % 60).padStart(2, '0');
      timerEl.textContent = `${mins}:${secs}`;
    };

    update();
    this.uptimeInterval = setInterval(update, 1000);
  }

  handleLogout() {
    this.gameLoop.stop();
    clearInterval(this.uptimeInterval);
    SessionManager.clearSession();
    this.activeSession = null;
    this.loginForm.reset();
    this.feedbackBanner.textContent = '';
    this.transition.toLoginView();
  }
}

window.addEventListener('DOMContentLoaded', () => new HydroApp());
  