const SESSION_KEY = 'hydro_forge_operator_session';

export class SessionManager {
  /**
   * Validates operator credentials and creates a session payload.
   */
  static validateAndCreate(rawCallsign, rawCode, sector) {
    const callsign = rawCallsign.trim().toUpperCase();
    const code = rawCode.trim();

    // 1. Validate Callsign (3-16 alphanumeric/hyphen characters)
    const callsignPattern = /^[A-Z0-9-]{3,16}$/;
    if (!callsignPattern.test(callsign)) {
      return {
        valid: false,
        error: 'ERR_01: CALLSIGN MUST BE 3-16 ALPHANUMERIC CHARS.'
      };
    }

    // 2. Validate Clearance Key (Minimum 4 chars or master override "HYDRO")
    if (code.length < 4) {
      return {
        valid: false,
        error: 'ERR_02: SECURITY CLEARANCE KEY TOO SHORT (MIN 4).'
      };
    }

    // 3. Build verified operator session object
    const session = {
      operatorId: callsign,
      sector: sector || 'ALPHA',
      clearanceLevel: code.toUpperCase() === 'HYDRO' ? 'CHIEF_ENGINEER' : 'SHIFT_OPERATOR',
      loginTimestamp: Date.now()
    };

    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { valid: true, session };
  }

  /**
   * Retrieves active session if user reloads the page.
   */
  static getActiveSession() {
    try {
      const data = sessionStorage.getItem(SESSION_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  /**
   * Clears active session on shift termination.
   */
  static clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }
}