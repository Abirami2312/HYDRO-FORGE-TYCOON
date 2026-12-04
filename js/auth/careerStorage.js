export class CareerStorage {
  static STORAGE_PREFIX = 'hydro_forge_campaign_v1_';

  static getKey(operatorId) {
    const cleanId = (operatorId || 'GUEST').trim().toUpperCase();
    return `${this.STORAGE_PREFIX}${cleanId}`;
  }

  static loadProfile(operatorId) {
    const fallback = {
      operatorId: (operatorId || 'GUEST').toUpperCase(),
      unlockedLevel: 1,
      completedLevels: [],
      savedFunds: 0,
      lifetimeMwh: 0,
      upgrades: {
        runnerLevel: 0,
        governorLevel: 0,
        spillwayLevel: 0
      }
    };

    try {
      const raw = localStorage.getItem(this.getKey(operatorId));
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        unlockedLevel: Math.max(1, Math.min(8, Number(parsed.unlockedLevel) || 1)),
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
        upgrades: {
          runnerLevel: parsed.upgrades?.runnerLevel || 0,
          governorLevel: parsed.upgrades?.governorLevel || 0,
          spillwayLevel: parsed.upgrades?.spillwayLevel || 0
        }
      };
    } catch {
      return fallback;
    }
  }

  static saveProfile(operatorId, data) {
    if (!operatorId) return;
    try {
      localStorage.setItem(this.getKey(operatorId), JSON.stringify({
        operatorId: operatorId.toUpperCase(),
        unlockedLevel: Math.max(1, Math.min(8, Number(data.unlockedLevel) || 1)),
        completedLevels: Array.isArray(data.completedLevels) ? data.completedLevels : [],
        savedFunds: Number(data.savedFunds) || 0,
        lifetimeMwh: Number(data.lifetimeMwh) || 0,
        upgrades: {
          runnerLevel: data.upgrades?.runnerLevel || 0,
          governorLevel: data.upgrades?.governorLevel || 0,
          spillwayLevel: data.upgrades?.spillwayLevel || 0
        }
      }));
    } catch {
      // Ignore storage limits in private mode
    }
  }

  static clearProfile(operatorId) {
    if (!operatorId) return;
    localStorage.removeItem(this.getKey(operatorId));
  }
}