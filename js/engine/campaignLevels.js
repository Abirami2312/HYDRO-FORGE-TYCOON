export const CAMPAIGN_LEVELS = [
  {
    level: 1,
    code: 'LVL_01',
    name: 'Level 01 — Creekside Starter Weir',
    baseInflow: 110,
    ratePerMwh: 95,
    initialLevel: 65,
    baseDemandMw: 8,
    pressureFactor: 1.0,
    goalRevenue: 150,
    goalMwh: 1.2,
    timeLimitSec: 180,
    briefing: 'Generate $150 and export 1.20 MWh before shift timer expires.'
  },
  {
    level: 2,
    code: 'LVL_02',
    name: 'Level 02 — Valley Municipal Tie-In',
    baseInflow: 125,
    ratePerMwh: 105,
    initialLevel: 60,
    baseDemandMw: 11,
    pressureFactor: 1.05,
    goalRevenue: 320,
    goalMwh: 2.5,
    timeLimitSec: 210,
    briefing: 'Keep Municipal grid energized and reach $320 + 2.50 MWh.'
  },
  {
    level: 3,
    code: 'LVL_03',
    name: 'Level 03 — Twin-Penstock Gorge',
    baseInflow: 140,
    ratePerMwh: 115,
    initialLevel: 58,
    baseDemandMw: 14,
    pressureFactor: 1.12,
    goalRevenue: 550,
    goalMwh: 4.0,
    timeLimitSec: 240,
    briefing: 'Run balanced dual turbines to achieve $550 and 4.00 MWh.'
  },
  {
    level: 4,
    code: 'LVL_04',
    name: 'Level 04 — Smelter Industrial Corridor',
    baseInflow: 150,
    ratePerMwh: 120,
    initialLevel: 62,
    baseDemandMw: 16,
    pressureFactor: 1.18,
    goalRevenue: 850,
    goalMwh: 5.8,
    timeLimitSec: 240,
    briefing: 'Energize Heavy Smelter Bus (>8 MW) to hit $850 + 5.80 MWh.'
  },
  {
    level: 5,
    code: 'LVL_05',
    name: 'Level 05 — Alpine Snowmelt Surge',
    baseInflow: 185,
    ratePerMwh: 130,
    initialLevel: 74,
    baseDemandMw: 18,
    pressureFactor: 1.24,
    goalRevenue: 1200,
    goalMwh: 7.5,
    timeLimitSec: 270,
    briefing: 'Manage heavy snowmelt inflow without cresting 95% while earning $1,200.'
  },
  {
    level: 6,
    code: 'LVL_06',
    name: 'Level 06 — High-Head Canyon Vault',
    baseInflow: 165,
    ratePerMwh: 140,
    initialLevel: 55,
    baseDemandMw: 20,
    pressureFactor: 1.32,
    goalRevenue: 1650,
    goalMwh: 9.5,
    timeLimitSec: 270,
    briefing: 'High penstock pressure! Watch bearing heat and earn $1,650 + 9.50 MWh.'
  },
  {
    level: 7,
    code: 'LVL_07',
    name: 'Level 07 — Peak Tariff Mega-Grid',
    baseInflow: 195,
    ratePerMwh: 150,
    initialLevel: 64,
    baseDemandMw: 22,
    pressureFactor: 1.38,
    goalRevenue: 2200,
    goalMwh: 12.0,
    timeLimitSec: 300,
    briefing: 'Capitalize on Evening Peak (1.75x) to reach $2,200 and 12.00 MWh.'
  },
  {
    level: 8,
    code: 'LVL_08',
    name: 'Level 08 — Hoover-Class Grand Finale',
    baseInflow: 225,
    ratePerMwh: 165,
    initialLevel: 70,
    baseDemandMw: 25,
    pressureFactor: 1.45,
    goalRevenue: 3000,
    goalMwh: 15.0,
    timeLimitSec: 300,
    briefing: 'Master all dam systems under extreme inflow to earn $3,000 + 15.00 MWh.'
  }
];

export function getLevelConfig(levelCodeOrNum) {
  if (typeof levelCodeOrNum === 'number') {
    return CAMPAIGN_LEVELS.find((l) => l.level === levelCodeOrNum) || CAMPAIGN_LEVELS[0];
  }
  return CAMPAIGN_LEVELS.find((l) => l.code === levelCodeOrNum) || CAMPAIGN_LEVELS[0];
}