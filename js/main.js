import { SessionManager } from './auth/sessionManager.js';
import { ScreenTransition } from './ui/screenTransition.js';

class HydroApp {
  constructor() {
    this.transition = new ScreenTransition();
    this.loginForm = document.getElementById('login-form');
    this.feedbackBanner = document.getElementById('auth-feedback');
    this.logoutBtn = document.getElementById('logout-btn');
    this.uptimeInterval = null;

    this.init();
  }

  init() {
    // Check for existing valid session on boot
    const existingSession = SessionManager.getActiveSession();
    if (existingSession) {
      this.enterGame(existingSession, true);
    }

    this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    this.logoutBtn.addEventListener('click', () => this.handleLogout());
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
    if (skipAnimation) {
      document.getElementById('hud-operator').textContent = session.operatorId;
      document.getElementById('hud-sector').textContent = `SECTOR ${session.sector}`;
      document.getElementById('login-screen').classList.replace('active', 'hidden');
      document.getElementById('game-screen').classList.replace('hidden', 'active');
    } else {
      await this.transition.toGameView(session);
    }

    this.startShiftClock(session.loginTimestamp);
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
    clearInterval(this.uptimeInterval);
    SessionManager.clearSession();
    this.loginForm.reset();
    this.feedbackBanner.textContent = '';
    this.transition.toLoginView();
  }
}

window.addEventListener('DOMContentLoaded', () => new HydroApp());