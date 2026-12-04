import { SessionManager } from './auth/sessionManager.js';
import { ScreenTransition } from './ui/screenTransition.js';
import { DamRenderer } from './ui/damRenderer.js';
import { HydroMath } from './engine/hydroMath.js';
import { GameLoop } from './engine/gameLoop.js';
import { ReservoirManager } from './engine/reservoirManager.js';

class HydroApp {
  constructor() {
    this.transition = new ScreenTransition();
    this.reservoir = new ReservoirManager();
    this.renderer = new DamRenderer('dam-canvas');

    this.loginForm = document.getElementById('login-form');
    this.feedbackBanner = document.getElementById('auth-feedback');
    this.logoutBtn = document.getElementById('logout-btn');
    this.valveSlider = document.getElementById('valve-slider');
    this.spillwayBtn = document.getElementById('spillway-btn');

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

    this.spillwayBtn.addEventListener('click', () => {
      const nextState = !this.reservoir.spillwayOpen;
      this.reservoir.setSpillway(nextState);
      this.syncSpillwayUI(nextState);
    });
  }

  setValve(percent) {
    this.valvePercent = percent;
    this.valveSlider.value = percent;
    document.getElementById('valve-pct').textContent = percent;
  }

  syncSpillwayUI(isOpen) {
    this.spillwayBtn.classList.toggle('open', isOpen);
    this.spillwayBtn.setAttribute('aria-pressed', String(isOpen));
    this.spillwayBtn.textContent = isOpen ? 'SPILLWAY GATE: OPEN' : 'SPILLWAY GATE: CLOSED';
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
    this.reservoir.reset();
    this.setValve(0);
    this.syncSpillwayUI(false);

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

    const effectiveValve = Number(this.reservoir.levelPercent) < 2 ? 0 : this.valvePercent;

    const data = HydroMath.calculateTelemetry(
      effectiveValve,
      this.currentRpm,
      this.activeSession.sector,
      deltaSeconds
    );
    this.currentRpm = data.rpm;

    const resData = this.reservoir.update(
      data.flowRate,
      data.megawatts,
      this.activeSession.sector,
      deltaSeconds
    );

    // Update turbine readouts
    document.getElementById('val-mw').textContent = data.megawatts;
    document.getElementById('val-rpm').textContent = data.rpm;
    document.getElementById('val-psi').textContent = data.pressurePsi;
    document.getElementById('val-hz').textContent = data.gridHz;

    // Update reservoir & economy readouts
    document.getElementById('val-reservoir').textContent = resData.levelPercent;
    document.getElementById('val-inflow').textContent = resData.riverInflow;
    document.getElementById('val-outflow').textContent = resData.totalOutflow;
    document.getElementById('val-mwh').textContent = resData.totalMwh;
    document.getElementById('hud-revenue').textContent = `$${resData.netRevenue}`;

    const isOverspeed = data.status === 'OVERSPEED WARNING';
    const statusEl = document.getElementById('hud-status');
    statusEl.textContent = data.status;
    statusEl.classList.toggle('warning', isOverspeed);

    const alertEl = document.getElementById('reservoir-alert');
    if (resData.alert) {
      alertEl.textContent = resData.alert;
      alertEl.classList.remove('hidden');
    } else {
      alertEl.classList.add('hidden');
    }

    // Progress bars
    document.getElementById('bar-mw').style.width = `${Math.min(100, (Number(data.megawatts) / 50) * 100)}%`;
    const rpmBar = document.getElementById('bar-rpm');
    rpmBar.style.width = `${Math.min(100, (data.rpm / data.maxSafeRpm) * 100)}%`;
    rpmBar.classList.toggle('danger', isOverspeed);

    const resBar = document.getElementById('bar-reservoir');
    resBar.style.width = `${resData.levelPercent}%`;
    resBar.classList.toggle('danger', Number(resData.levelPercent) >= 90 || Number(resData.levelPercent) <= 15);

    document.getElementById('bar-flow').style.width = `${Math.min(100, (Number(resData.totalOutflow) / 350) * 100)}%`;
    document.getElementById('bar-hz').style.width = `${Math.min(100, (Number(data.gridHz) / 65) * 100)}%`;
    document.getElementById('bar-mwh').style.width = `${Math.min(100, (Number(resData.totalMwh) / 25) * 100)}%`;

    // Render live animated dam cross-section
    this.renderer.render({
      levelPercent: Number(resData.levelPercent),
      valvePercent: effectiveValve,
      rpm: data.rpm,
      spillwayOpen: resData.spillwayOpen,
      isOverspeed
    }, deltaSeconds);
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