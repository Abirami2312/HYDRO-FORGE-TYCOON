import { SessionManager } from './auth/sessionManager.js';
import { ScreenTransition } from './ui/screenTransition.js';
import { DamRenderer } from './ui/damRenderer.js';
import { HydroMath } from './engine/hydroMath.js';
import { GameLoop } from './engine/gameLoop.js';
import { ReservoirManager } from './engine/reservoirManager.js';
import { GridEventsManager } from './engine/gridEventsManager.js';

class HydroApp {
  constructor() {
    this.transition = new ScreenTransition();
    this.reservoir = new ReservoirManager();
    this.gridEvents = new GridEventsManager();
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

    document.querySelectorAll('.upgrade-card').forEach((card) => {
      card.addEventListener('click', () => {
        const upgType = card.dataset.upgrade;
        if (this.gridEvents.purchaseUpgrade(upgType, this.reservoir)) {
          this.refreshUpgradeUI();
        }
      });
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

  refreshUpgradeUI() {
    const balance = this.reservoir.getAvailableBalance();
    ['runnerLevel', 'governorLevel', 'spillwayLevel'].forEach((type) => {
      const lvl = this.gridEvents.upgrades[type];
      const cost = this.gridEvents.getUpgradeCost(type);
      const btn = document.querySelector(`.upgrade-card[data-upgrade="${type}"]`);
      document.getElementById(`lvl-${type}`).textContent = `LV ${lvl}/3`;

      if (lvl >= 3) {
        document.getElementById(`cost-${type}`).textContent = 'MAXED OUT';
        btn.disabled = true;
      } else {
        document.getElementById(`cost-${type}`).textContent = `COST: $${cost}`;
        btn.disabled = balance < cost;
      }
    });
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
    this.gridEvents.reset();
    this.setValve(0);
    this.syncSpillwayUI(false);
    this.refreshUpgradeUI();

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
    const mults = this.gridEvents.getMultipliers();

    const baseData = HydroMath.calculateTelemetry(
      effectiveValve,
      this.currentRpm,
      this.activeSession.sector,
      deltaSeconds
    );
    this.currentRpm = baseData.rpm;

    // Apply turbine runner efficiency and governor RPM ceiling upgrades
    const boostedMw = (Number(baseData.megawatts) * mults.efficiencyMult).toFixed(2);
    const boostedMaxRpm = baseData.maxSafeRpm + mults.bonusSafeRpm;
    const isOverspeed = baseData.rpm > boostedMaxRpm;
    const effectiveStatus = isOverspeed
      ? 'OVERSPEED WARNING'
      : baseData.rpm === 0
      ? 'IDLE / STANDBY'
      : Number(boostedMw) < 5
      ? 'LOW OUTPUT'
      : 'OPTIMAL';

    const dispatch = this.gridEvents.update(boostedMw, this.activeSession.sector, deltaSeconds);

    const resData = this.reservoir.update(
      baseData.flowRate,
      boostedMw,
      this.activeSession.sector,
      deltaSeconds,
      {
        inflowMult: mults.inflowMult,
        bonusSpillwayFlow: mults.bonusSpillwayFlow,
        bonusRate: dispatch.bonusRate
      }
    );

    // Update turbine & dispatch readouts
    document.getElementById('val-mw').textContent = boostedMw;
    document.getElementById('val-rpm').textContent = baseData.rpm;
    document.getElementById('val-psi').textContent = baseData.pressurePsi;
    document.getElementById('val-hz').textContent = baseData.gridHz;

    const weatherEl = document.getElementById('val-weather');
    weatherEl.textContent = dispatch.weatherLabel;
    weatherEl.classList.toggle('storm', dispatch.weatherId !== 'CLEAR');

    document.getElementById('val-target-mw').textContent = dispatch.targetMw;
    const contractEl = document.getElementById('val-contract-status');
    contractEl.textContent = dispatch.isMatched ? 'MATCHED (+50% PAYOUT)' : 'ADJUST VALVE TO MATCH';
    contractEl.className = `dispatch-val ${dispatch.isMatched ? 'contract-active' : 'contract-miss'}`;

    // Update reservoir & economy readouts
    document.getElementById('val-reservoir').textContent = resData.levelPercent;
    document.getElementById('val-inflow').textContent = resData.riverInflow;
    document.getElementById('val-outflow').textContent = resData.totalOutflow;
    document.getElementById('val-mwh').textContent = resData.totalMwh;
    document.getElementById('hud-revenue').textContent = `$${resData.netRevenue}`;

    const statusEl = document.getElementById('hud-status');
    statusEl.textContent = effectiveStatus;
    statusEl.classList.toggle('warning', isOverspeed);

    const alertEl = document.getElementById('reservoir-alert');
    if (resData.alert) {
      alertEl.textContent = resData.alert;
      alertEl.classList.remove('hidden');
    } else {
      alertEl.classList.add('hidden');
    }

    // Progress bars
    document.getElementById('bar-mw').style.width = `${Math.min(100, (Number(boostedMw) / 50) * 100)}%`;
    const rpmBar = document.getElementById('bar-rpm');
    rpmBar.style.width = `${Math.min(100, (baseData.rpm / boostedMaxRpm) * 100)}%`;
    rpmBar.classList.toggle('danger', isOverspeed);

    const resBar = document.getElementById('bar-reservoir');
    resBar.style.width = `${resData.levelPercent}%`;
    resBar.classList.toggle('danger', Number(resData.levelPercent) >= 90 || Number(resData.levelPercent) <= 15);

    document.getElementById('bar-flow').style.width = `${Math.min(100, (Number(resData.totalOutflow) / 350) * 100)}%`;
    document.getElementById('bar-hz').style.width = `${Math.min(100, (Number(baseData.gridHz) / 65) * 100)}%`;
    document.getElementById('bar-mwh').style.width = `${Math.min(100, (Number(resData.totalMwh) / 25) * 100)}%`;

    this.refreshUpgradeUI();

    // Render live animated dam cross-section
    this.renderer.render({
      levelPercent: Number(resData.levelPercent),
      valvePercent: effectiveValve,
      rpm: baseData.rpm,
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