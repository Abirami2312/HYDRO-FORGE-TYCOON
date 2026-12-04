# HYDRO-FORGE TYCOON // Sector 07 Dam Control Simulator

An industrial hydroelectric dam control and grid dispatch simulation built with vanilla HTML5, CSS3, ES6+ JavaScript modules, and the HTML5 Canvas API.

## Project Overview
Operators authenticate into a Hoover-class turbine control console, regulate main penstock intake valves, manage reservoir water capacity against dynamic weather events, match regional grid power contracts, and reinvest earned revenue into dam hardware upgrades.

## Architecture & File Structure
- `index.html` — Main control room & login terminal markup
- `README.md` — Project documentation
- `css/theme.css` — Industrial dark-steel design tokens & palette
- `css/login.css` — Operator authentication chassis styling
- `css/game.css` — Control deck, canvas, telemetry & upgrade UI
- `js/main.js` — Application state coordinator & UI bindings
- `js/auth/sessionManager.js` — Callsign validation & sessionStorage persistence
- `js/engine/gameLoop.js` — Fixed-cap requestAnimationFrame simulation loop
- `js/engine/hydroMath.js` — Turbine RPM, PSI, Hz & megawatt physics formulas
- `js/engine/reservoirManager.js` — Reservoir water balance, spillway & revenue ledger
- `js/engine/gridEventsManager.js` — Regional MW demand contracts, weather & upgrades
- `js/ui/screenTransition.js` — Animated boot telemetry transition
- `js/ui/damRenderer.js` — Live HTML5 Canvas dam & turbine cross-section

## Key Features
- **Operator Terminal & Session Management:** Validates operator callsigns, security clearance keys (`HYDRO` or 4+ characters), and turbine sectors (`ALPHA`, `BETA`, `GAMMA`) with persistent `sessionStorage`.
- **Real-Time Hydro-Physics Engine:** Simulates penstock flow rate (m3/s), head pressure (PSI), rotational inertia (RPM), grid frequency (Hz), and electrical power output (MW).
- **Live HTML5 Canvas Schematic:** Renders animated reservoir waves, intake gate aperture, pressurized penstock flow particles, spinning Francis turbine blades tied to live RPM, and cascading spillway discharge.
- **Reservoir & Spillway Management:** Balances natural river inflow against turbine consumption and emergency spillway release to prevent crest overflow fines or low-head shutdowns.
- **Grid Demand Contracts & Weather Events:** Cycles regional weather (Clear Skies, Monsoon Surge, Peak Heatwave, Dry Spell) and dynamic MW demand targets with a `1.5x` revenue multiplier for matched output.
- **Engineering Upgrade Bay:** Allows operators to reinvest shift earnings into three 3-tier upgrades (Hydro-Runner Blades, Magnetic Governor, and Hydraulic Spillway).

## How to Run Locally
1. Clone the repository: `git clone https://github.com/Abirami2312/HYDRO-FORGE-TYCOON.git`
2. Open the project folder in **VS Code** and launch `index.html` using **Live Server**.
3. Log in with any callsign (e.g., `ABI1234`), clearance key `HYDRO`, and your chosen turbine sector.

## Incremental Build History
- **Phase 1:** Project architecture, industrial login screen, session validation, and view transitions.
- **Phase 2:** Core hydro-physics engine, simulation loop, penstock valve controls, and live telemetry gauges.
- **Phase 3:** Reservoir water dynamics, spillway gate controls, and grid revenue economy.
- **Phase 4:** Animated HTML5 Canvas dam cross-section, spinning turbine, and spillway visualizer.
- **Phase 5:** Grid demand contracts, dynamic weather events, and engineering upgrade bay.