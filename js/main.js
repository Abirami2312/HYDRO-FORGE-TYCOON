import { SessionManager } from './auth/sessionManager.js';
import { CareerStorage } from './auth/careerStorage.js';
import { ScreenTransition } from './ui/screenTransition.js';
import { DamRenderer } from './ui/damRenderer.js';
import { TelemetryChart } from './ui/telemetryChart.js';
import { HydroMath } from './engine/hydroMath.js';
import { GameLoop } from './engine/gameLoop.js';
import { ReservoirManager } from './engine/reservoirManager.js';
import { GridEventsManager } from './engine/gridEventsManager.js';
import { MaintenanceManager } from './engine/maintenanceManager.js';
import { FaultManager } from './engine/faultManager.js';
import { ShiftClockManager } from './engine/shiftClockManager.js';
import { SubstationManager } from './engine/substationManager.js';
import { CAMPAIGN_LEVELS, getLevelConfig } from './engine/campaignLevels.js';
import { SoundEngine } from './audio/soundEngine.js';

class HydroApp {
  constructor() {
    this.transition = new ScreenTransition();
    this.reservoir = new ReservoirManager();
    this.gridEvents = new GridEventsManager();
    this.maintenance = new MaintenanceManager();
    this.faults = new FaultManager();
    this.shiftClock = new ShiftClockManager();
    this.substation = new SubstationManager();
    this.renderer = new DamRenderer('dam-canvas');
    this.chart = new TelemetryChart('telemetry-chart');
    this.sound = new SoundEngine();

    this.loginForm = document.getElementById('login-form');
    this.operatorInput = document.getElementById('operator-id');
    this.levelSelect = document.getElementById('sector-select');
    this.feedbackBanner = document.getElementById('auth-feedback');
    this.logoutBtn = document.getElementById('logout-btn');
    this.audioBtn = document.getElementById('audio-btn');
    this.valveSlider1 = document.getElementById('valve-slider-1');
    this.valveSlider2 = document.getElementById('valve-slider-2');
    this.spillwayBtn = document.getElementById('spillway-btn');
    this.coolingBtn = document.getElementById('cooling-btn');
    this.repairBtn = document.getElementById('repair-btn');
    this.drillFaultBtn = document.getElementById('drill-fault-btn');
    this.clearFaultBtn = document.getElementById('clear-fault-btn');
    this.resetCareerBtn = document.getElementById('reset-career-btn');
    this.nextLevelBtn = document.getElementById('next-level-btn');
    this.resultModal = document.getElementById('result-modal');
    this.modalRetryBtn = document.getElementById('modal-retry-btn');
    this.modalNextBtn = document.getElementById('modal-next-btn');

    this.activeSession = null;
    this.careerProfile = null;
    this.currentLevelCfg = CAMPAIGN_LEVELS[0];
    this.levelRemainingSec = 180;
    this.levelEnded = false;
    this.autoSaveTimer = 0;
    this.valve1Percent = 0;
    this.valve2Percent = 0;
    this.rpm1 = 0;
    this.rpm2 = 0;

    this.gameLoop = new GameLoop((dt) => this.updateSimulation(dt));
    this.init();
  }

  getOperatorRank(clearedCount) {
    if (clearedCount >= 8) return 'CHIEF GRID DIRECTOR';
    if (clearedCount >= 6) return 'MASTER HYDRO-ENGINEER';
    if (clearedCount >= 4) return 'SENIOR TURBINE LEAD';
    if (clearedCount >= 2) return 'GRID OPERATOR II';
    return 'JUNIOR ENGINEER';
  }

  init() {
    this.refreshLoginCampaignUI(this.operatorInput.value);

    this.operatorInput.addEventListener('input', (e) => {
      this.refreshLoginCampaignUI(e.target.value);
    });

    this.levelSelect.addEventListener('change', () => {
      this.updateLevelBriefing();
    });

    // Interactive Canvas Click Controls (Turbines #01/#02 & Spillway)
    this.renderer.setClickHandlers({
      onToggleUnit1: () => {
        const next = this.valve1Percent > 0 ? 0 : 65;
        this.sound.playClick(next > 0 ? 620 : 340);
        this.setValves(next, this.valve2Percent);
      },
      onToggleUnit2: () => {
        const next = this.valve2Percent > 0 ? 0 : 65;
        this.sound.playClick(next > 0 ? 620 : 340);
        this.setValves(this.valve1Percent, next);
      },
      onToggleSpillway: () => {
        const nextState = !this.reservoir.spillwayOpen;
        this.reservoir.setSpillway(nextState);
        this.syncSpillwayUI(nextState);
        this.sound.playClick(nextState ? 420 : 340);
      }
    });

    const existingSession = SessionManager.getActiveSession();
    if (existingSession) {
      this.enterGame(existingSession, true);
    }

    this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    this.logoutBtn.addEventListener('click', () => this.handleLogout());

    this.audioBtn.addEventListener('click', () => {
      const isLive = this.sound.toggle();
      this.syncAudioUI(isLive);
    });

    this.valveSlider1.addEventListener('input', (e) => {
      this.setValves(Number(e.target.value), this.valve2Percent);
    });

    this.valveSlider2.addEventListener('input', (e) => {
      this.setValves(this.valve1Percent, Number(e.target.value));
    });

    document.querySelectorAll('.preset-btn[data-v1]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.playClick(580);
        this.setValves(Number(btn.dataset.v1), Number(btn.dataset.v2));
      });
    });

    this.spillwayBtn.addEventListener('click', () => {
      const nextState = !this.reservoir.spillwayOpen;
      this.reservoir.setSpillway(nextState);
      this.syncSpillwayUI(nextState);
      this.sound.playClick(nextState ? 420 : 340);
    });

    this.coolingBtn.addEventListener('click', () => {
      const isCooling = this.maintenance.toggleCooling();
      this.syncCoolingUI(isCooling);
      this.sound.playClick(isCooling ? 640 : 390);
    });

    this.repairBtn.addEventListener('click', () => {
      if (this.maintenance.performOverhaul(this.reservoir)) {
        this.sound.playClick(920);
        this.persistCareer();
      }
    });

    this.drillFaultBtn.addEventListener('click', () => {
      this.faults.triggerRandomFault();
      this.sound.playAlarmPulse();
    });

    this.clearFaultBtn.addEventListener('click', () => {
      if (this.faults.clearFault()) {
        this.sound.playClick(880);
      }
    });

    const launchNext = () => {
      const nextNum = Math.min(8, this.currentLevelCfg.level + 1);
      const nextCfg = getLevelConfig(nextNum);
      this.activeSession.sector = nextCfg.code;
      SessionManager.saveSession(this.activeSession);
      this.sound.playClick(980);
      this.enterGame(this.activeSession, true);
    };

    this.nextLevelBtn.addEventListener('click', launchNext);
    this.modalNextBtn.addEventListener('click', launchNext);
    this.modalRetryBtn.addEventListener('click', () => {
      this.sound.playClick(620);
      this.enterGame(this.activeSession, true);
    });

    document.querySelectorAll('.feeder-card').forEach((card) => {
      card.addEventListener('click', () => {
        const key = card.dataset.feeder;
        const isEnergized = this.substation.toggleFeeder(key);
        this.sound.playClick(isEnergized ? 700 : 360);
      });
    });

    document.querySelectorAll('.upgrade-card').forEach((card) => {
      card.addEventListener('click', () => {
        const upgType = card.dataset.upgrade;
        if (this.gridEvents.purchaseUpgrade(upgType, this.reservoir)) {
          this.sound.playClick(860);
          this.refreshUpgradeUI();
          this.persistCareer();
        }
      });
    });

    this.resetCareerBtn.addEventListener('click', () => {
      if (!this.activeSession) return;
      CareerStorage.clearProfile(this.activeSession.operatorId);
      this.careerProfile = CareerStorage.loadProfile(this.activeSession.operatorId);
      this.reservoir.reset(0);
      this.gridEvents.reset();
      this.refreshUpgradeUI();
      document.getElementById('hud-rank').textContent = this.getOperatorRank(0);
      this.sound.playClick(300);
    });
  }

  refreshLoginCampaignUI(callsign) {
    const profile = CareerStorage.loadProfile(callsign || 'GUEST');
    const prevChoice = this.levelSelect.value;

    document.getElementById('login-rank').textContent = this.getOperatorRank(profile.completedLevels.length);
    document.getElementById('login-unlocked-lvl').textContent = `LVL 0${profile.unlockedLevel}/08`;
    document.getElementById('login-career-funds').textContent = `$${profile.savedFunds.toFixed(2)}`;
    document.getElementById('login-career-cleared').textContent = `${profile.completedLevels.length} / 8`;

    this.levelSelect.innerHTML = '';
    CAMPAIGN_LEVELS.forEach((lvl) => {
      const opt = document.createElement('option');
      opt.value = lvl.code;
      const isLocked = lvl.level > profile.unlockedLevel;
      const isDone = profile.completedLevels.includes(lvl.level);
      opt.disabled = isLocked;
      opt.textContent = isLocked
        ? `[LOCKED] ${lvl.name}`
        : isDone
        ? `[CLEARED] ${lvl.name}`
        : lvl.name;
      this.levelSelect.appendChild(opt);
    });

    if (prevChoice && [...this.levelSelect.options].some((o) => o.value === prevChoice && !o.disabled)) {
      this.levelSelect.value = prevChoice;
    } else {
      this.levelSelect.value = getLevelConfig(profile.unlockedLevel).code;
    }
    this.updateLevelBriefing();
  }

  updateLevelBriefing() {
    const cfg = getLevelConfig(this.levelSelect.value);
    document.getElementById('level-briefing-box').textContent =
      `GOAL: $${cfg.goalRevenue} & ${cfg.goalMwh.toFixed(2)} MWh (${Math.floor(cfg.timeLimitSec / 60)}m) — ${cfg.briefing}`;
  }

  persistCareer() {
    if (!this.activeSession || !this.careerProfile) return;
    this.careerProfile.savedFunds = this.reservoir.netRevenue;
    this.careerProfile.upgrades = { ...this.gridEvents.upgrades };
    CareerStorage.saveProfile(this.activeSession.operatorId, this.careerProfile);
  }

  showResultModal(isVictory, earnedVal, mwhVal, integrityVal) {
    const card = this.resultModal.querySelector('.result-card');
    card.classList.toggle('failed', !isVictory);

    let stars = '☆ ☆ ☆';
    if (isVictory) {
      const timeRatio = this.levelRemainingSec / this.currentLevelCfg.timeLimitSec;
      if (timeRatio >= 0.3 && integrityVal >= 85) stars = '★ ★ ★';
      else if (timeRatio >= 0.1 || integrityVal >= 65) stars = '★ ★ ☆';
      else stars = '★ ☆ ☆';
    }

    document.getElementById('modal-stars').textContent = stars;
    document.getElementById('modal-title').textContent = isVictory
      ? `LEVEL 0${this.currentLevelCfg.level} CLEARED!`
      : `LEVEL 0${this.currentLevelCfg.level} TIME EXPIRED`;
    document.getElementById('modal-subtitle').textContent = isVictory
      ? (this.currentLevelCfg.level < 8
          ? `Level 0${this.currentLevelCfg.level + 1} is now unlocked!`
          : 'All 8 levels mastered! You are Chief Hydro-Grid Director.')
      : 'Keep turbines spinning at 65% and clear faults quickly to hit both goals.';
    document.getElementById('modal-earned').textContent = `$${earnedVal.toFixed(2)} / $${this.currentLevelCfg.goalRevenue}`;
    document.getElementById('modal-mwh').textContent = `${mwhVal.toFixed(2)} / ${this.currentLevelCfg.goalMwh.toFixed(2)}`;

    const mins = String(Math.floor(this.levelRemainingSec / 60)).padStart(2, '0');
    const secs = String(Math.floor(this.levelRemainingSec % 60)).padStart(2, '0');
    document.getElementById('modal-time').textContent = `${mins}:${secs}`;

    this.modalNextBtn.classList.toggle('hidden', !isVictory || this.currentLevelCfg.level >= 8);
    this.resultModal.classList.remove('hidden');
  }

  updateCoachHint(faultState, resData, boostedMw, balance) {
    const coachEl = document.getElementById('coach-hint');
    if (faultState.activeFault) {
      coachEl.textContent = `EMERGENCY! Click the red "${faultState.activeFault.actionLabel}" button on the right!`;
    } else if (this.valve1Percent === 0 && this.valve2Percent === 0) {
      coachEl.textContent = 'Step 1: Click "BALANCED SYNC (65% / 65%)" or click the turbines on the dam!';
    } else if (Number(resData.levelPercent) >= 88 && !resData.spillwayOpen) {
      coachEl.textContent = 'Reservoir full! Click the Spillway on the dam to release excess water.';
    } else if (Number(boostedMw) >= 8.0 && !this.substation.feeders.industrial) {
      coachEl.textContent = 'Output > 8 MW! Click "SMELTER (+25% $)" in Section 2 for +25% bonus money!';
    } else if (balance >= 90 && this.gridEvents.upgrades.spillwayLevel === 0) {
      coachEl.textContent = 'You have $90+! Click a green upgrade card in Section 3 to boost your dam!';
    } else {
      coachEl.textContent = 'Turbines running smoothly! Earn $ & MWh to reach the level goal.';
    }
  }

  syncAudioUI(isLive) {
    this.audioBtn.classList.toggle('active', isLive);
    this.audioBtn.setAttribute('aria-pressed', String(isLive));
    this.audioBtn.textContent = isLive ? 'AUDIO: LIVE' : 'AUDIO: MUTED';
  }

  setValves(v1, v2) {
    this.valve1Percent = v1;
    this.valve2Percent = v2;
    this.valveSlider1.value = v1;
    this.valveSlider2.value = v2;
    document.getElementById('valve-pct-1').textContent = v1;
    document.getElementById('valve-pct-2').textContent = v2;
  }

  syncSpillwayUI(isOpen) {
    this.spillwayBtn.classList.toggle('open', isOpen);
    this.spillwayBtn.setAttribute('aria-pressed', String(isOpen));
    this.spillwayBtn.textContent = isOpen ? 'SPILLWAY: OPEN' : 'SPILLWAY: CLOSED';
  }

  syncCoolingUI(isActive) {
    this.coolingBtn.classList.toggle('active', isActive);
    this.coolingBtn.setAttribute('aria-pressed', String(isActive));
    this.coolingBtn.textContent = isActive ? 'COOLING: ON' : 'COOLING: OFF';
  }

  syncFaultUI(activeFault) {
    const bar = document.getElementById('fault-bar');
    const badge = document.getElementById('fault-badge');

    if (activeFault) {
      bar.classList.add('fault-active');
      badge.className = 'fault-badge trip';
      badge.textContent = `FAULT: ${activeFault.title}`;
      this.clearFaultBtn.textContent = activeFault.actionLabel;
      this.clearFaultBtn.classList.remove('hidden');
    } else {
      bar.classList.remove('fault-active');
      badge.className = 'fault-badge ok';
      badge.textContent = 'SYSTEMS OK';
      this.clearFaultBtn.classList.add('hidden');
    }
  }

  syncSubstationUI(subState) {
    document.getElementById('val-bus-kv').textContent = subState.busKv;
    document.getElementById('substation-status').textContent = subState.routeStatus;

    ['municipal', 'residential', 'industrial'].forEach((key) => {
      const isOn = subState.feeders[key];
      const card = document.querySelector(`.feeder-card[data-feeder="${key}"]`);
      const pill = document.getElementById(`state-${key}`);
      const loadEl = document.getElementById(`load-${key}`);

      card.classList.toggle('active', isOn);
      card.setAttribute('aria-pressed', String(isOn));
      pill.textContent = isOn ? 'ON' : 'OFF';
      pill.className = `feeder-pill ${isOn ? 'on' : 'off'}`;
      loadEl.textContent = isOn ? subState.perFeederMw : '0.00';
    });
  }

  refreshUpgradeUI() {
    const balance = this.reservoir.getAvailableBalance();
    ['runnerLevel', 'governorLevel', 'spillwayLevel'].forEach((type) => {
      const lvl = this.gridEvents.upgrades[type];
      const cost = this.gridEvents.getUpgradeCost(type);
      const btn = document.querySelector(`.upgrade-card[data-upgrade="${type}"]`);
      document.getElementById(`lvl-${type}`).textContent = `LV ${lvl}/3`;

      if (lvl >= 3) {
        document.getElementById(`cost-${type}`).textContent = 'MAXED';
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
    const levelCode = this.levelSelect.value;

    const result = SessionManager.validateAndCreate(callsign, accessCode, levelCode);

    if (!result.valid) {
      this.feedbackBanner.textContent = result.error;
      return;
    }

    this.feedbackBanner.classList.add('success');
    this.feedbackBanner.textContent = 'ACCESS GRANTED. INITIALIZING CAMPAIGN...';
    await this.enterGame(result.session, false);
  }

  async enterGame(session, skipAnimation = false) {
    this.activeSession = session;
    this.careerProfile = CareerStorage.loadProfile(session.operatorId);
    this.currentLevelCfg = getLevelConfig(session.sector);
    this.levelRemainingSec = this.currentLevelCfg.timeLimitSec;
    this.levelEnded = false;
    this.rpm1 = 0;
    this.rpm2 = 0;

    this.reservoir.reset(this.careerProfile.savedFunds);
    this.gridEvents.reset(this.careerProfile.upgrades);
    this.maintenance.reset();
    this.faults.reset();
    this.shiftClock.reset();
    this.substation.reset();
    this.chart.reset();

    this.setValves(0, 0);
    this.syncSpillwayUI(false);
    this.syncCoolingUI(false);
    this.syncFaultUI(null);
    this.refreshUpgradeUI();

    this.resultModal.classList.add('hidden');
    document.getElementById('mission-bar').classList.remove('completed');
    document.getElementById('mission-title').textContent = `LVL 0${this.currentLevelCfg.level}`;
    document.getElementById('hud-rank').textContent = this.getOperatorRank(this.careerProfile.completedLevels.length);
    this.nextLevelBtn.classList.add('hidden');

    if (skipAnimation) {
      document.getElementById('hud-operator').textContent = session.operatorId;
      document.getElementById('hud-sector').textContent = `LEVEL 0${this.currentLevelCfg.level} / 08`;
      document.getElementById('login-screen').classList.replace('active', 'hidden');
      document.getElementById('game-screen').classList.replace('hidden', 'active');
    } else {
      await this.transition.toGameView(session);
      document.getElementById('hud-sector').textContent = `LEVEL 0${this.currentLevelCfg.level} / 08`;
    }

    this.gameLoop.start();
  }

  updateSimulation(deltaSeconds) {
    if (!this.activeSession || this.levelEnded) return;

    this.autoSaveTimer += deltaSeconds;
    if (this.autoSaveTimer >= 5) {
      this.autoSaveTimer = 0;
      this.persistCareer();
    }

    this.levelRemainingSec = Math.max(0, this.levelRemainingSec - deltaSeconds);
    const remMins = String(Math.floor(this.levelRemainingSec / 60)).padStart(2, '0');
    const remSecs = String(Math.floor(this.levelRemainingSec % 60)).padStart(2, '0');
    document.getElementById('hud-timer').textContent = `${remMins}:${remSecs}`;

    const clock = this.shiftClock.update(deltaSeconds);
    const isGenerating = (this.valve1Percent + this.valve2Percent) > 0;
    const faultState = this.faults.update(isGenerating, deltaSeconds);
    this.syncFaultUI(faultState.activeFault);

    const hasWater = Number(this.reservoir.levelPercent) >= 2;
    const canRun = hasWater && !this.maintenance.thermalTripped;
    const effV1 = canRun ? Math.min(this.valve1Percent, faultState.unit1CapPercent) : 0;
    const effV2 = canRun ? this.valve2Percent : 0;
    const mults = this.gridEvents.getMultipliers();

    const bank = HydroMath.calculateBankTelemetry(
      effV1,
      effV2,
      this.rpm1,
      this.rpm2,
      this.currentLevelCfg.code,
      deltaSeconds,
      mults.bonusSafeRpm
    );
    this.rpm1 = bank.u1.rpm;
    this.rpm2 = bank.u2.rpm;

    const maint = this.maintenance.update(this.rpm1, this.rpm2, bank.anyOverspeed, deltaSeconds);

    const exportedRawMw = faultState.unit2Disconnected ? bank.u1.megawatts : Number(bank.megawatts);
    const boostedMw = (
      exportedRawMw * mults.efficiencyMult * maint.healthEfficiency * faultState.flowMultiplier
    ).toFixed(2);

    const subState = this.substation.update(boostedMw);
    this.syncSubstationUI(subState);

    const effectiveStatus = maint.thermalTripped
      ? 'THERMAL SCRAM'
      : faultState.activeFault
      ? 'FAULT INTERLOCK'
      : bank.anyOverspeed
      ? 'OVERSPEED'
      : (this.rpm1 === 0 && this.rpm2 === 0)
      ? 'STANDBY'
      : 'ONLINE';

    const dispatch = this.gridEvents.update(boostedMw, this.currentLevelCfg.code, deltaSeconds);
    const combinedPayoutMult = dispatch.bonusRate * clock.tariffMultiplier * subState.routeMultiplier;

    const resData = this.reservoir.update(
      bank.flowRate,
      boostedMw,
      this.currentLevelCfg.code,
      deltaSeconds,
      {
        inflowMult: mults.inflowMult,
        bonusSpillwayFlow: mults.bonusSpillwayFlow,
        bonusRate: combinedPayoutMult
      }
    );

    const earnedVal = Number(resData.levelEarned);
    const mwhVal = Number(resData.levelMwh);
    document.getElementById('goal-rev-progress').textContent =
      `$${Math.floor(earnedVal)} / $${this.currentLevelCfg.goalRevenue}`;
    document.getElementById('goal-mwh-progress').textContent =
      `${mwhVal.toFixed(2)} / ${this.currentLevelCfg.goalMwh.toFixed(2)}`;

    if (earnedVal >= this.currentLevelCfg.goalRevenue && mwhVal >= this.currentLevelCfg.goalMwh) {
      this.levelEnded = true;
      document.getElementById('mission-bar').classList.add('completed');
      if (!this.careerProfile.completedLevels.includes(this.currentLevelCfg.level)) {
        this.careerProfile.completedLevels.push(this.currentLevelCfg.level);
      }
      if (this.currentLevelCfg.level < 8) {
        this.careerProfile.unlockedLevel = Math.max(this.careerProfile.unlockedLevel, this.currentLevelCfg.level + 1);
        this.nextLevelBtn.classList.remove('hidden');
      }
      document.getElementById('hud-rank').textContent = this.getOperatorRank(this.careerProfile.completedLevels.length);
      this.persistCareer();
      this.sound.playClick(1040);
      this.showResultModal(true, earnedVal, mwhVal, Number(maint.integrityPercent));
      return;
    }

    if (this.levelRemainingSec === 0) {
      this.levelEnded = true;
      this.sound.playAlarmPulse();
      this.showResultModal(false, earnedVal, mwhVal, Number(maint.integrityPercent));
      return;
    }

    this.updateCoachHint(faultState, resData, boostedMw, this.reservoir.getAvailableBalance());

    document.getElementById('val-grid-time').textContent = clock.formattedTime;
    document.getElementById('val-tariff').textContent = clock.periodLabel;
    document.getElementById('val-weather').textContent = dispatch.weatherLabel;
    document.getElementById('val-target-mw').textContent = dispatch.targetMw;
    document.getElementById('val-contract-status').textContent = dispatch.isMatched ? '+50% MATCH' : 'STANDBY';

    document.getElementById('val-mw').textContent = boostedMw;
    document.getElementById('val-rpm1').textContent = this.rpm1;
    document.getElementById('val-rpm2').textContent = this.rpm2;
    document.getElementById('val-temp').textContent = maint.bearingTempC;
    document.getElementById('val-integrity').textContent = maint.integrityPercent;
    document.getElementById('val-psi').textContent = bank.pressurePsi;
    document.getElementById('val-hz').textContent = bank.gridHz;

    document.getElementById('val-reservoir').textContent = resData.levelPercent;
    document.getElementById('val-inflow').textContent = resData.riverInflow;
    document.getElementById('val-outflow').textContent = resData.totalOutflow;
    document.getElementById('val-mwh').textContent = resData.levelMwh;
    document.getElementById('hud-revenue').textContent = `$${resData.netRevenue}`;

    const isCritical = bank.anyOverspeed || maint.thermalTripped || Boolean(faultState.activeFault);
    const statusEl = document.getElementById('hud-status');
    statusEl.textContent = effectiveStatus;
    statusEl.classList.toggle('warning', isCritical);

    const activeAlert = maint.thermalAlert || resData.alert;
    const alertEl = document.getElementById('reservoir-alert');
    if (activeAlert) {
      alertEl.textContent = activeAlert;
      alertEl.classList.remove('hidden');
    } else {
      alertEl.classList.add('hidden');
    }

    document.getElementById('bar-mw').style.width = `${Math.min(100, (Number(boostedMw) / 65) * 100)}%`;
    const peakRatio = Math.max(this.rpm1 / bank.u1.safeCeiling, this.rpm2 / bank.u2.safeCeiling);
    const rpmBar = document.getElementById('bar-rpm');
    rpmBar.style.width = `${Math.min(100, peakRatio * 100)}%`;
    rpmBar.classList.toggle('danger', bank.anyOverspeed);

    const tempBar = document.getElementById('bar-temp');
    tempBar.style.width = `${Math.min(100, (Number(maint.bearingTempC) / 120) * 100)}%`;
    tempBar.classList.toggle('danger', Number(maint.bearingTempC) >= 95);

    document.getElementById('bar-hz').style.width = `${Math.min(100, (Number(bank.gridHz) / 65) * 100)}%`;
    document.getElementById('bar-mwh').style.width = `${Math.min(100, (mwhVal / this.currentLevelCfg.goalMwh) * 100)}%`;

    const balance = this.reservoir.getAvailableBalance();
    this.repairBtn.textContent = `REPAIR ($${maint.repairCost})`;
    this.repairBtn.disabled = (Number(maint.wearPercent) < 5 && !maint.thermalTripped) || balance < maint.repairCost;

    this.refreshUpgradeUI();
    this.chart.record(boostedMw, dispatch.targetMw, deltaSeconds);

    this.sound.update({
      rpm1: this.rpm1,
      rpm2: this.rpm2,
      totalOutflow: Number(resData.totalOutflow),
      spillwayOpen: resData.spillwayOpen,
      hasAlert: isCritical || Boolean(activeAlert)
    }, deltaSeconds);

    this.renderer.render({
      levelPercent: Number(resData.levelPercent),
      valve1: effV1,
      valve2: effV2,
      rpm1: this.rpm1,
      rpm2: this.rpm2,
      over1: bank.u1.isOverspeed,
      over2: bank.u2.isOverspeed,
      spillwayOpen: resData.spillwayOpen,
      daylight: clock.daylight
    }, deltaSeconds);
  }

  handleLogout() {
    this.persistCareer();
    const lastId = this.activeSession?.operatorId || '';
    this.gameLoop.stop();
    this.sound.stopAll();
    this.syncAudioUI(false);
    SessionManager.clearSession();
    this.activeSession = null;
    this.loginForm.reset();
    this.refreshLoginCampaignUI(lastId);
    this.feedbackBanner.textContent = '';
    this.transition.toLoginView();
  }
}

window.addEventListener('DOMContentLoaded', () => new HydroApp());