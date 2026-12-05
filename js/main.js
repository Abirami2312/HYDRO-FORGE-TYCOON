const SIZE = 5;
const DIRECTIONS = [
  { bit: 1, opposite: 4, dx: 0, dy: -1 },
  { bit: 2, opposite: 8, dx: 1, dy: 0 },
  { bit: 4, opposite: 1, dx: 0, dy: 1 },
  { bit: 8, opposite: 2, dx: -1, dy: 0 }
];
const SHAPES = { straight: 5, elbow: 3, tee: 11, cross: 15 };

const LEVELS = {
  1: {
    title: 'Wake the old mill.',
    chapter: 'CHAPTER 01 · SPRING MEADOW',
    kicker: 'LEVEL 01 · STARTER RUN',
    description: 'The meadow mill has fallen silent. Guide the spring through its old stone pipes and wake the wheel.',
    objective: 'Wake the meadow waterwheel',
    briefing: 'A quiet mill. A thirsty meadow. One stream can bring it all back.',
    outlet: 'MILL WHEEL',
    seconds: 180,
    reserve: null,
    hint: 'Start with the glowing pipe.',
    pieces: [
      { x: 0, y: 2, type: 'elbow', target: 3, rotation: 2, route: true },
      { x: 0, y: 1, type: 'elbow', target: 1, rotation: 0, route: true },
      { x: 1, y: 1, type: 'straight', target: 1, rotation: 0, route: true },
      { x: 2, y: 1, type: 'elbow', target: 2, rotation: 1, route: true },
      { x: 2, y: 2, type: 'elbow', target: 0, rotation: 3, route: true },
      { x: 3, y: 2, type: 'straight', target: 1, rotation: 0, route: true },
      { x: 1, y: 0, type: 'elbow', rotation: 3 }, { x: 3, y: 0, type: 'straight', rotation: 1 },
      { x: 4, y: 0, type: 'elbow', rotation: 0 }, { x: 1, y: 3, type: 'straight', rotation: 0 },
      { x: 3, y: 3, type: 'elbow', rotation: 2 }, { x: 4, y: 3, type: 'elbow', rotation: 1 },
      { x: 0, y: 4, type: 'tee', rotation: 2 }, { x: 2, y: 4, type: 'straight', rotation: 0 },
      { x: 4, y: 4, type: 'elbow', rotation: 1 }
    ],
    gates: []
  },
  2: {
    title: 'Whispers in the reeds.',
    chapter: 'CHAPTER 02 · REED MARSH',
    kicker: 'LEVEL 02 · THE REED MARSH',
    description: 'The marsh paths are flooded and tangled. Open both ancient sluices, then guide the current home.',
    objective: 'Open both sluices · free the marsh',
    briefing: 'The reeds remember the river. Open the gates and let it sing again.',
    outlet: 'MARSH POOL',
    seconds: 150,
    reserve: 12,
    hint: 'Open the sluices, then follow the pipe turns.',
    pieces: [
      { x: 0, y: 2, type: 'elbow', target: 3, rotation: 2, route: true },
      { x: 0, y: 1, type: 'elbow', target: 1, rotation: 0, route: true },
      { x: 1, y: 1, type: 'straight', target: 1, rotation: 0, route: true },
      { x: 2, y: 1, type: 'elbow', target: 2, rotation: 1, route: true },
      { x: 2, y: 2, type: 'elbow', target: 0, rotation: 3, route: true },
      { x: 3, y: 2, type: 'straight', target: 1, rotation: 0, route: true },
      { x: 1, y: 0, type: 'elbow', rotation: 3 }, { x: 3, y: 0, type: 'straight', rotation: 1 },
      { x: 4, y: 0, type: 'elbow', rotation: 0 }, { x: 1, y: 3, type: 'straight', rotation: 0 },
      { x: 3, y: 3, type: 'elbow', rotation: 2 }, { x: 4, y: 3, type: 'elbow', rotation: 1 },
      { x: 0, y: 4, type: 'tee', rotation: 2 }, { x: 2, y: 4, type: 'straight', rotation: 0 },
      { x: 4, y: 4, type: 'elbow', rotation: 1 }
    ],
    gates: [
      { x: 1, y: 1, name: 'NORTH SLUICE' },
      { x: 2, y: 1, name: 'REED GATE' }
    ]
  },
  3: {
    title: 'The quarry remembers.',
    chapter: 'CHAPTER 03 · SUNKEN QUARRY',
    kicker: 'LEVEL 03 · THE SUNKEN QUARRY',
    description: 'Three old spillways hold the quarry spring behind a maze of stone channels.',
    objective: 'Open all three spillways · wake the quarry wheel',
    briefing: 'Deep below the pines, the quarry wheel waits for a careful hand.',
    outlet: 'QUARRY WHEEL',
    seconds: 180,
    reserve: 20,
    hint: 'Open the spillways, then follow the pipe turns.',
    pieces: [
      { x: 0, y: 2, type: 'elbow', target: 3, rotation: 2, route: true },
      { x: 0, y: 1, type: 'elbow', target: 1, rotation: 0, route: true },
      { x: 1, y: 1, type: 'straight', target: 1, rotation: 0, route: true },
      { x: 2, y: 1, type: 'elbow', target: 2, rotation: 1, route: true },
      { x: 2, y: 2, type: 'elbow', target: 0, rotation: 3, route: true },
      { x: 3, y: 2, type: 'straight', target: 1, rotation: 0, route: true },
      { x: 1, y: 0, type: 'elbow', rotation: 3 }, { x: 3, y: 0, type: 'straight', rotation: 1 },
      { x: 4, y: 0, type: 'elbow', rotation: 0 }, { x: 1, y: 3, type: 'straight', rotation: 0 },
      { x: 3, y: 3, type: 'elbow', rotation: 2 }, { x: 4, y: 3, type: 'elbow', rotation: 1 },
      { x: 0, y: 4, type: 'tee', rotation: 2 }, { x: 2, y: 4, type: 'straight', rotation: 0 },
      { x: 4, y: 4, type: 'elbow', rotation: 1 }
    ],
    gates: [
      { x: 1, y: 1, name: 'NORTH SLUICE' },
      { x: 2, y: 1, name: 'REED GATE' },
      { x: 2, y: 2, name: 'QUARRY SPILLWAY' }
    ]
  }
};

const canvas = document.getElementById('pipe-board');
const ctx = canvas.getContext('2d');
const ui = {
  loginScreen: document.getElementById('login-screen'),
  briefingScreen: document.getElementById('briefing-screen'),
  gameShell: document.getElementById('game-shell'),
  loginForm: document.getElementById('login-form'),
  operatorName: document.getElementById('operator-name'),
  loginFeedback: document.getElementById('login-feedback'),
  briefingOperator: document.getElementById('briefing-operator'),
  operatorDisplay: document.getElementById('operator-display'),
  beginGame: document.getElementById('begin-game'),
  dailyChallenge: document.getElementById('daily-challenge'),
  backToLogin: document.getElementById('back-to-login'),
  rotateControl: document.getElementById('rotate-control'),
  undoControl: document.getElementById('undo-control'),
  restartControl: document.getElementById('restart-control'),
  score: document.getElementById('score'),
  timer: document.getElementById('timer'),
  title: document.getElementById('level-title'),
  kicker: document.getElementById('level-kicker'),
  description: document.getElementById('level-description'),
  objective: document.getElementById('objective'),
  briefing: document.getElementById('briefing'),
  boardLabel: document.getElementById('board-level-label'),
  riverWeather: document.getElementById('river-weather'),
  hint: document.getElementById('board-hint'),
  boardWrap: document.querySelector('.board-wrap'),
  outletName: document.getElementById('outlet-name'),
  routeLight: document.querySelector('.route-state'),
  routeStatus: document.getElementById('route-status'),
  routeMessage: document.getElementById('route-message'),
  personalBest: document.getElementById('personal-best'),
  reserveCount: document.getElementById('reserve-count'),
  reserveUnit: document.getElementById('reserve-unit'),
  reserveFill: document.getElementById('reserve-meter-fill'),
  reserveNote: document.getElementById('reserve-note'),
  resourceCard: document.getElementById('resource-card'),
  switchesCard: document.getElementById('switches-card'),
  switchButtons: [...document.querySelectorAll('.switch-button')],
  overlay: document.getElementById('result-overlay'),
  resultArt: document.getElementById('result-art'),
  resultEyebrow: document.getElementById('result-eyebrow'),
  resultTitle: document.getElementById('result-title'),
  resultCopy: document.getElementById('result-copy'),
  resultScore: document.getElementById('result-score'),
  resultRestart: document.getElementById('result-restart'),
  resultNext: document.getElementById('result-next'),
  resultTurns: document.getElementById('result-turns'),
  resultWater: document.getElementById('result-water'),
  reportFlavor: document.getElementById('report-flavor'),
  rewardChapter: document.getElementById('reward-chapter'),
  starRating: document.getElementById('star-rating'),
  rewardPrize: document.getElementById('reward-prize'),
  rewardName: document.getElementById('reward-name'),
  rewardClaimed: document.getElementById('reward-claimed'),
  claimReward: document.getElementById('claim-reward'),
  pauseButton: document.getElementById('pause-button'),
  pauseOverlay: document.getElementById('pause-overlay'),
  resumeButton: document.getElementById('resume-button'),
  helpControl: document.getElementById('help-control'),
  soundControl: document.getElementById('sound-control'),
  helpOverlay: document.getElementById('help-overlay'),
  helpClose: document.getElementById('help-close'),
  helpReady: document.getElementById('help-ready'),
  hintControl: document.getElementById('hint-control'),
  timerStat: document.querySelector('.timer-stat strong'),
  levelNode1: document.getElementById('level-node-1'),
  levelNode2: document.getElementById('level-node-2'),
  levelNode3: document.getElementById('level-node-3')
};

let levelNumber = 1;
let level;
let pieces = [];
let gates = [];
let reserve = null;
let secondsLeft = 0;
let score = 0;
let selectedPiece = null;
let gameState = 'menu';
let lastReward = 0;
let animationFrame = 0;
let boardGeometry = null;
let pointerCell = null;
let operatorName = '';
let turnsUsed = 0;
let hintScans = 3;
let highlightedPiece = null;
let turnHistory = [];
let dailyChallenge = false;
let soundEnabled = localStorage.getItem('hydro-forge-sound') !== 'off';
let audioContext = null;
let riverEvent = 0;
let riverEventElapsed = 0;
let riverClock = 0;
const RIVER_EVENTS = ['CALM CURRENT', 'RAINFALL', 'VALLEY FOG'];

function dailySeed() {
  const stamp = new Date().toISOString().slice(0, 10);
  return [...stamp].reduce((seed, char) => ((seed * 31) + char.charCodeAt(0)) >>> 0, 7);
}

function playSound(kind) {
  if (!soundEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioContext ||= new AudioContextClass();
    if (audioContext.state === 'suspended') audioContext.resume();
    const notes = { turn: [440, .045], gate: [620, .12], win: [740, .24], lose: [170, .2] };
    const [frequency, duration] = notes[kind] || notes.turn;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.08, audioContext.currentTime + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch {
    // Sound is optional; unsupported audio devices do not interrupt play.
  }
}

function syncSoundControl() {
  ui.soundControl.setAttribute('aria-pressed', String(soundEnabled));
  ui.soundControl.querySelector('.control-button-label').textContent = soundEnabled ? 'SOUND EFFECTS' : 'SOUND MUTED';
  ui.soundControl.querySelector('kbd').textContent = soundEnabled ? 'ON' : 'OFF';
}

function clonePieces(source) {
  return source.map(piece => ({ ...piece }));
}

function startLevel(number) {
  levelNumber = number;
  level = LEVELS[number];
  pieces = clonePieces(level.pieces);
  if (dailyChallenge) {
    let seed = dailySeed();
    pieces.forEach(piece => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      piece.rotation = seed % 4;
    });
  }
  gates = level.gates.map(gate => ({ ...gate, open: false }));
  reserve = dailyChallenge ? 14 : level.reserve;
  secondsLeft = dailyChallenge ? 120 : level.seconds;
  riverEvent = 0;
  riverEventElapsed = 0;
  riverClock = 0;
  selectedPiece = null;
  turnsUsed = 0;
  turnHistory = [];
  hintScans = 3;
  highlightedPiece = pieces.find(piece => piece.route && piece.rotation !== piece.target) || null;
  ui.hintControl.innerHTML = '<span class="control-icon">H</span><span class="control-button-label">SCAN FOR NEXT PIPE</span><kbd>3</kbd>';
  pointerCell = null;
  gameState = 'playing';
  lastReward = 0;
  ui.overlay.classList.add('hidden');
  ui.pauseOverlay.classList.add('hidden');
  ui.helpOverlay.classList.add('hidden');
  ui.pauseButton.setAttribute('aria-label', 'Pause game');
  ui.title.textContent = dailyChallenge ? 'Race the daily rapids.' : level.title;
  ui.kicker.textContent = dailyChallenge ? `DAILY RAPIDS · ${new Date().toISOString().slice(0, 10)}` : level.kicker;
  ui.description.textContent = level.description;
  ui.objective.textContent = dailyChallenge ? 'Solve today’s route in 120 seconds' : level.objective;
  ui.briefing.textContent = level.briefing;
  ui.boardLabel.textContent = `0${number} / 03`;
  ui.hint.textContent = level.hint;
  showPersonalBest();
  ui.rewardChapter.textContent = level.chapter;
  ui.outletName.textContent = level.outlet;
  ui.boardWrap.dataset.biome = ['meadow', 'marsh', 'quarry'][number - 1];
  ui.switchesCard.classList.toggle('hidden', gates.length === 0);
  ui.switchButtons.forEach((button, index) => button.classList.toggle('hidden', !gates[index]));
  ui.resourceCard.classList.toggle('unlimited', reserve === null);
  ui.levelNode1.classList.toggle('active', number === 1);
  ui.levelNode1.classList.toggle('complete', number > 1);
  ui.levelNode2.classList.toggle('active', number === 2);
  ui.levelNode2.classList.toggle('complete', number > 2);
  ui.levelNode3.classList.toggle('active', number === 3);
  ui.levelNode3.classList.remove('complete');
  syncSwitchButtons();
  updateHud();
  updateRoute();
  drawBoard();
}

function personalBestKey() {
  const category = dailyChallenge ? `daily-${new Date().toISOString().slice(0, 10)}` : `level-${levelNumber}`;
  return `hydro-forge-best-${operatorName || 'GUEST'}-${category}`;
}

function showPersonalBest() {
  try {
    const best = JSON.parse(localStorage.getItem(personalBestKey()) || 'null');
    ui.personalBest.textContent = best ? `${best.turns} turns · ${best.score} pts` : 'No clear yet';
  } catch {
    ui.personalBest.textContent = 'No clear yet';
  }
}

function savePersonalBest() {
  try {
    const key = personalBestKey();
    const previous = JSON.parse(localStorage.getItem(key) || 'null');
    const best = { turns: turnsUsed, score: lastReward, date: new Date().toISOString().slice(0, 10) };
    if (!previous || best.score > previous.score || (best.score === previous.score && best.turns < previous.turns)) {
      localStorage.setItem(key, JSON.stringify(best));
    }
  } catch {
    // Personal bests are optional when browser storage is unavailable.
  }
}

function getPiece(x, y) {
  return pieces.find(piece => piece.x === x && piece.y === y);
}

function getGate(x, y) {
  return gates.find(gate => gate.x === x && gate.y === y);
}

function connections(piece) {
  let mask = SHAPES[piece.type];
  for (let turn = 0; turn < piece.rotation; turn += 1) {
    mask = ((mask << 1) & 15) | ((mask >> 3) & 1);
  }
  return mask;
}

function hasConnector(piece, direction) {
  return Boolean(connections(piece) & direction);
}

function getReachable() {
  const reached = new Set();
  const parents = new Map();
  const first = getPiece(0, 2);
  if (!first || !hasConnector(first, 8)) return { reached, parents, solved: false, blocked: false };

  const queue = [first];
  reached.add('0,2');
  let solved = false;
  let blocked = false;

  while (queue.length) {
    const piece = queue.shift();
    for (const direction of DIRECTIONS) {
      if (!hasConnector(piece, direction.bit)) continue;
      const x = piece.x + direction.dx;
      const y = piece.y + direction.dy;
      if (x === 4 && y === 2 && direction.bit === 2) {
        solved = true;
        continue;
      }
      if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) continue;
      const neighbor = getPiece(x, y);
      if (!neighbor || !hasConnector(neighbor, direction.opposite)) continue;
      const gate = getGate(x, y);
      if (gate && !gate.open) {
        blocked = true;
        continue;
      }
      const key = `${x},${y}`;
      if (!reached.has(key)) {
        reached.add(key);
        parents.set(key, `${piece.x},${piece.y}`);
        queue.push(neighbor);
      }
    }
  }
  return { reached, parents, solved, blocked };
}

function wetConnectors(piece, reached) {
  if (!reached.has(`${piece.x},${piece.y}`)) return 0;
  let mask = 0;
  for (const direction of DIRECTIONS) {
    if (!hasConnector(piece, direction.bit)) continue;
    const x = piece.x + direction.dx;
    const y = piece.y + direction.dy;
    if ((piece.x === 0 && piece.y === 2 && direction.bit === 8) || (piece.x === 3 && piece.y === 2 && direction.bit === 2)) mask |= direction.bit;
    else if (x === 4 && y === 2 && direction.bit === 2) mask |= direction.bit;
    else {
      const neighbor = getPiece(x, y);
      const gate = getGate(x, y);
      if (neighbor && hasConnector(neighbor, direction.opposite) && (!gate || gate.open)) mask |= direction.bit;
    }
  }
  return mask;
}

function updateRoute() {
  const flow = getReachable();
  const routeState = ui.routeLight;
  routeState.classList.toggle('active', flow.reached.size > 0);
  if (flow.solved) {
    ui.routeStatus.textContent = 'FLOW CONNECTED';
    ui.routeMessage.textContent = 'A clear run from the spring to the drain.';
    document.querySelectorAll('.route-diagram i').forEach(line => line.classList.add('lit'));
    return;
  }
  document.querySelectorAll('.route-diagram i').forEach((line, index) => {
    line.classList.toggle('lit', index < Math.min(3, Math.floor(flow.reached.size / 2)));
  });
  if (flow.blocked) {
    ui.routeStatus.textContent = 'GATE BLOCKING FLOW';
    ui.routeMessage.textContent = 'A sluice is in the way. Open the matching switch.';
  } else if (flow.reached.size) {
    ui.routeStatus.textContent = 'FLOW IN PROGRESS';
    ui.routeMessage.textContent = 'Good start. Keep turning the next pipe in the route.';
  } else {
    ui.routeStatus.textContent = 'NO FLOW YET';
    ui.routeMessage.textContent = 'Connect each turn. Water will find its way through.';
  }
}

function updateHud() {
  ui.score.textContent = String(score).padStart(6, '0');
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  ui.timer.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  ui.timerStat.classList.toggle('urgent', secondsLeft <= 20);
  const weatherLabel = riverEvent === 1 ? 'RAINFALL · +2 DROPS' : riverEvent === 2 ? 'VALLEY FOG · SLOW TIMER' : RIVER_EVENTS[riverEvent];
  ui.riverWeather.textContent = `${weatherLabel} · ${25 - riverEventElapsed}s`;
  if (reserve === null) {
    ui.reserveCount.textContent = '∞';
    ui.reserveUnit.textContent = 'UNLIMITED';
    ui.reserveFill.style.width = '100%';
    ui.reserveNote.textContent = 'Take your time. Rotate the pipes to guide the current.';
  } else {
    ui.reserveCount.textContent = String(reserve).padStart(2, '0');
    ui.reserveUnit.textContent = 'DROPS LEFT';
    ui.reserveFill.style.width = `${Math.max(0, reserve / level.reserve * 100)}%`;
    ui.reserveFill.classList.toggle('low', reserve <= 4);
    ui.reserveNote.textContent = reserve <= 4 ? 'Careful — only a few drops remain.' : 'Turns and sluice switches spend your reserve.';
  }
}

function syncSwitchButtons() {
  ui.switchButtons.forEach((button, index) => {
    const gate = gates[index];
    if (!gate) return;
    const open = gate.open;
    button.classList.toggle('open', open);
    button.setAttribute('aria-pressed', String(open));
    button.querySelector('.switch-status').textContent = open ? 'OPEN' : 'CLOSED';
    button.disabled = open || gameState !== 'playing' || (reserve !== null && reserve < 2);
  });
}

function setHint() {
  highlightedPiece = null;
  if (levelNumber === 1) {
    const firstUnturned = pieces.find(piece => piece.route && piece.rotation !== piece.target);
    ui.hint.textContent = firstUnturned
      ? 'Follow the glowing water. Scan for a marker on the next pipe.'
      : 'Route ready — send the water!';
  } else {
    const closedGate = gates.find(gate => !gate.open);
    const firstUnturned = pieces.find(piece => piece.route && piece.rotation !== piece.target);
    ui.hint.textContent = closedGate
      ? `Open ${closedGate.name.toLowerCase()} with its switch.`
      : firstUnturned
        ? 'Follow the glowing water. Scan for a marker on the next pipe.'
        : 'Route ready — send the water!';
  }
}

function rotatePiece(piece) {
  if (gameState !== 'playing' || !piece) return;
  if (reserve !== null && reserve < 1) {
    finishLevel(false, 'Your water reserve ran dry before the route was complete.');
    return;
  }
  piece.rotation = (piece.rotation + 1) % 4;
  playSound('turn');
  turnHistory.push({ piece, rotation: (piece.rotation + 3) % 4 });
  if (highlightedPiece === piece) highlightedPiece = null;
  turnsUsed += 1;
  selectedPiece = piece;
  if (reserve !== null) reserve -= 1;
  updateRoute();
  updateHud();
  setHint();
  drawBoard();
  const flow = getReachable();
  if (flow.solved) finishLevel(true);
  else if (reserve === 0) finishLevel(false, 'Your last drop is gone. Restart and plan each turn carefully.');
}

function undoTurn() {
  if (gameState !== 'playing' || !turnHistory.length) return;
  if (reserve !== null && reserve < 1) {
    ui.routeMessage.textContent = 'Not enough drops left to undo a turn.';
    return;
  }
  const previous = turnHistory.pop();
  previous.piece.rotation = previous.rotation;
  selectedPiece = previous.piece;
  if (reserve !== null) reserve -= 1;
  turnsUsed += 1;
  updateRoute();
  updateHud();
  syncSwitchButtons();
  setHint();
  drawBoard();
}

function toggleGate(index) {
  const gate = gates[index];
  if (!gate || gate.open || gameState !== 'playing') return;
  if (reserve !== null && reserve < 2) {
    ui.routeMessage.textContent = 'Not enough drops to open this sluice.';
    return;
  }
  if (reserve !== null) reserve -= 2;
  gate.open = true;
  playSound('gate');
  syncSwitchButtons();
  updateHud();
  updateRoute();
  setHint();
  drawBoard();
  const flow = getReachable();
  if (flow.solved) finishLevel(true);
  else if (reserve === 0) finishLevel(false, 'Your last drop is gone. Restart and plan each turn carefully.');
}

function finishLevel(won, message = '') {
  if (gameState !== 'playing') return;
  gameState = won ? 'won' : 'lost';
  playSound(won ? 'win' : 'lose');
  const stars = won
    ? (turnsUsed <= 6 && secondsLeft >= level.seconds * .35 ? 3 : turnsUsed <= 8 && secondsLeft >= 20 ? 2 : 1)
    : 0;
  lastReward = won ? 700 + secondsLeft * 4 + (reserve === null ? 0 : reserve * 30) + stars * 250 : 0;
  if (won) score += lastReward;
  if (won) savePersonalBest();
  ui.resultArt.classList.toggle('failed', !won);
  ui.resultArt.querySelector('span').textContent = won ? '≈' : '×';
  ui.resultEyebrow.textContent = won ? (levelNumber === 3 ? 'CAMPAIGN COMPLETE' : 'REGION RESTORED') : 'FLOW LOST';
  ui.resultTitle.textContent = won ? (levelNumber === 3 ? 'The quarry is singing!' : levelNumber === 2 ? 'The marsh is singing!' : 'The mill is turning!') : 'The water ran dry.';
  ui.resultCopy.textContent = won
    ? (levelNumber === 3 ? 'All three spillways are open. Water spins the quarry wheel once more.' : levelNumber === 2 ? 'Both sluices are open. The reed beds shimmer as the river returns.' : 'The old wheel creaks to life, and fresh water spills into the meadow.')
    : message || 'Time ran out before the route was complete.';
  ui.resultScore.textContent = won ? `+${String(lastReward).padStart(4, '0')}` : 'NO SCORE';
  ui.resultTurns.textContent = String(turnsUsed).padStart(2, '0');
  ui.resultWater.textContent = reserve === null ? '∞' : `${reserve} DROPS`;
  ui.starRating.querySelectorAll('span').forEach((star, index) => {
    star.textContent = index < stars ? '★' : '☆';
    star.classList.toggle('earned', index < stars);
  });
  ui.reportFlavor.textContent = won
    ? (stars === 3 ? 'A flawless restoration! The whole valley is celebrating.' : stars === 2 ? 'A strong current. The valley is greener already.' : 'The water is flowing again. Every drop helped.')
    : 'The river can still be restored. Adjust your route and try again.';
  ui.resultRestart.textContent = won ? 'PLAY AGAIN' : 'TRY AGAIN';
  ui.rewardPrize.classList.toggle('hidden', !won);
  ui.claimReward.classList.toggle('hidden', !won);
  ui.rewardName.textContent = ['Springkeeper · Meadow Crest', 'Marshwarden · Reed Crest', 'Quarrykeeper · Stone Crest'][levelNumber - 1];
  const claimed = won && localStorage.getItem(`hydro-forge-award-${levelNumber}`) === 'claimed';
  ui.rewardClaimed.classList.toggle('hidden', !claimed);
  ui.claimReward.disabled = claimed;
  ui.claimReward.textContent = claimed ? 'AWARD CLAIMED' : 'CLAIM AWARD';
  ui.resultNext.innerHTML = levelNumber === 3 ? 'PLAY AGAIN <span>↻</span>' : 'NEXT LEVEL <span>→</span>';
  ui.resultNext.classList.toggle('hidden', !won || dailyChallenge);
  ui.resultNext.disabled = won && levelNumber === 1 && !claimed;
  ui.resultNext.dataset.action = levelNumber === 3 ? 'again' : 'next';
  syncSwitchButtons();
  updateHud();
  updateRoute();
  showPersonalBest();
  drawBoard();
  ui.overlay.classList.remove('hidden');
  ui.resultRestart.focus();
}

function drawBoard() {
  if (!ctx) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * ratio);
  canvas.height = Math.round(rect.height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const width = rect.width;
  const height = rect.height;
  const cellSize = Math.min((width - 72) / SIZE, (height - 28) / SIZE);
  const boardWidth = cellSize * SIZE;
  const left = Math.round((width - boardWidth) / 2);
  const top = Math.round((height - boardWidth) / 2);
  boardGeometry = { left, top, cellSize };
  ctx.clearRect(0, 0, width, height);

  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (x === 4 && y === 2) continue;
      const px = left + x * cellSize;
      const py = top + y * cellSize;
      ctx.beginPath();
      ctx.roundRect(px + 3, py + 3, cellSize - 6, cellSize - 6, Math.max(7, cellSize * .13));
      ctx.fillStyle = 'rgba(23, 55, 61, .28)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(94, 139, 128, .10)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  drawTerminal(-1, 2, 'source');
  drawTerminal(4, 2, 'drain');
  const flow = getReachable();
  const hintPiece = gameState === 'playing' ? highlightedPiece : null;
  pieces.forEach(piece => drawPiece(piece, flow.reached, hintPiece, flow.parents));
}

function drawTerminal(x, y, kind) {
  const { left, top, cellSize } = boardGeometry;
  const centerY = top + (y + .5) * cellSize;
  const terminalX = kind === 'source' ? left - 4 : left + (x + .5) * cellSize;
  const inner = kind === 'source' ? left + 14 : terminalX - cellSize * .55;
  ctx.beginPath();
  ctx.moveTo(terminalX, centerY);
  ctx.lineTo(inner, centerY);
  ctx.strokeStyle = kind === 'source' ? '#51d9d4' : '#f2d579';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(terminalX, centerY, Math.max(4, cellSize * .075), 0, Math.PI * 2);
  ctx.fillStyle = kind === 'source' ? 'rgba(81, 217, 212, .20)' : 'rgba(242, 213, 121, .16)';
  ctx.fill();
  ctx.strokeStyle = kind === 'source' ? '#51d9d4' : '#f2d579';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawPiece(piece, reached, hintPiece, parents) {
  const { left, top, cellSize } = boardGeometry;
  const cx = left + (piece.x + .5) * cellSize;
  const cy = top + (piece.y + .5) * cellSize;
  const size = cellSize * .7;
  const gate = getGate(piece.x, piece.y);
  const wet = wetConnectors(piece, reached);
  const isSelected = selectedPiece === piece || (pointerCell && pointerCell.x === piece.x && pointerCell.y === piece.y);
  const isHint = piece === hintPiece;

  if (isHint && gameState === 'playing') {
    ctx.beginPath();
    ctx.arc(cx, cy, cellSize * .46, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(242, 213, 121, ${.06 + Math.sin(animationFrame / 11) * .025})`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 213, 121, .43)';
    ctx.setLineDash([3, 5]);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.beginPath();
  ctx.roundRect(cx - size / 2, cy - size / 2, size, size, Math.max(8, cellSize * .16));
  ctx.fillStyle = isSelected ? '#24494a' : '#17353b';
  ctx.fill();
  ctx.strokeStyle = isSelected ? '#7ec8a9' : '#426b65';
  ctx.lineWidth = isSelected ? 1.5 : 1;
  ctx.stroke();

  const mask = connections(piece);
  for (const direction of DIRECTIONS) {
    if (!(mask & direction.bit)) continue;
    const endX = cx + direction.dx * cellSize * .37;
    const endY = cy + direction.dy * cellSize * .37;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = '#0a2026';
    ctx.lineWidth = cellSize * .21;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = '#668b7d';
    ctx.lineWidth = cellSize * .115;
    ctx.lineCap = 'round';
    ctx.stroke();
    if (wet & direction.bit) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = '#24c9f1';
      ctx.lineWidth = cellSize * .105;
      ctx.shadowColor = '#24c9f1';
      ctx.shadowBlur = 15;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = '#d7ffff';
      ctx.lineWidth = cellSize * .035;
      ctx.stroke();
      const key = `${piece.x},${piece.y}`;
      const neighborKey = `${piece.x + direction.dx},${piece.y + direction.dy}`;
      const incoming = (piece.x === 0 && piece.y === 2 && direction.bit === 8) || parents.get(key) === neighborKey;
      const phase = ((animationFrame * 0.045 + piece.x * .31 + piece.y * .19) % 1);
      const travel = incoming ? 1 - phase : phase;
      const dropX = cx + direction.dx * cellSize * .36 * travel;
      const dropY = cy + direction.dy * cellSize * .36 * travel;
      ctx.beginPath();
      ctx.arc(dropX, dropY, Math.max(2.5, cellSize * .045), 0, Math.PI * 2);
      ctx.fillStyle = '#d7ffff';
      ctx.shadowColor = '#4cf7ff';
      ctx.shadowBlur = 11;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  ctx.beginPath();
  ctx.arc(cx, cy, cellSize * .075, 0, Math.PI * 2);
  ctx.fillStyle = '#729a89';
  ctx.fill();

  if (gate) {
    const badgeX = cx + cellSize * .29;
    const badgeY = cy - cellSize * .29;
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, cellSize * .12, 0, Math.PI * 2);
    ctx.fillStyle = gate.open ? '#a1e9c5' : '#d6a960';
    ctx.fill();
    ctx.fillStyle = '#0a1a1e';
    ctx.font = `600 ${Math.max(7, cellSize * .09)}px "DM Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(gates.indexOf(gate) === 0 ? 'A' : 'B', badgeX, badgeY);
    if (!gate.open) {
      ctx.strokeStyle = '#e2ba6c';
      ctx.lineWidth = Math.max(2, cellSize * .035);
      ctx.beginPath();
      ctx.moveTo(cx - cellSize * .13, cy - cellSize * .13);
      ctx.lineTo(cx + cellSize * .13, cy + cellSize * .13);
      ctx.moveTo(cx + cellSize * .13, cy - cellSize * .13);
      ctx.lineTo(cx - cellSize * .13, cy + cellSize * .13);
      ctx.stroke();
    }
  }
}

function onCanvasClick(event) {
  if (gameState !== 'playing' || !boardGeometry) return;
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left - boardGeometry.left) / boardGeometry.cellSize);
  const y = Math.floor((event.clientY - rect.top - boardGeometry.top) / boardGeometry.cellSize);
  const piece = getPiece(x, y);
  if (!piece) return;
  selectedPiece = piece;
  rotatePiece(piece);
}

function restartLevel() {
  startLevel(levelNumber);
}

function togglePause() {
  if (gameState === 'playing') {
    gameState = 'paused';
    ui.pauseOverlay.classList.remove('hidden');
    ui.pauseButton.setAttribute('aria-label', 'Resume game');
  } else if (gameState === 'paused' && ui.helpOverlay.classList.contains('hidden')) {
    gameState = 'playing';
    ui.pauseOverlay.classList.add('hidden');
    ui.pauseButton.setAttribute('aria-label', 'Pause game');
  }
}

function openInstructions() {
  if (gameState !== 'playing') return;
  gameState = 'paused';
  ui.helpOverlay.classList.remove('hidden');
  ui.helpClose.focus();
}

function closeInstructions() {
  ui.helpOverlay.classList.add('hidden');
  if (gameState === 'paused') gameState = 'playing';
}

function scanRoute() {
  if (gameState !== 'playing') return;
  if (hintScans <= 0) {
    ui.hint.textContent = 'No scans left. Follow the glowing water to find the next turn.';
    return;
  }
  const nextPiece = pieces.find(piece => piece.route && piece.rotation !== piece.target);
  if (!nextPiece) {
    ui.hint.textContent = 'The route is set. Connect the last pipe to the drain!';
    return;
  }
  hintScans -= 1;
  highlightedPiece = nextPiece;
  ui.hint.textContent = `SCAN ${3 - hintScans}/3 · Turn the ${nextPiece.type} at column ${nextPiece.x + 1}, row ${nextPiece.y + 1}.`;
  ui.hintControl.innerHTML = `<span class="control-icon">✦</span><span class="control-button-label">SCAN FOR NEXT PIPE</span><kbd>${hintScans}</kbd>`;
  drawBoard();
}

function showGame() {
  ui.briefingScreen.classList.add('hidden');
  ui.gameShell.classList.remove('hidden');
  ui.operatorDisplay.textContent = operatorName;
  startLevel(1);
  canvas.focus();
}

function tick() {
  if (gameState !== 'playing') return;
  riverClock += 1;
  riverEventElapsed += 1;
  if (riverEventElapsed >= 25) {
    riverEventElapsed = 0;
    riverEvent = (riverEvent + 1) % RIVER_EVENTS.length;
    if (riverEvent === 1 && reserve !== null) {
      const reserveCap = dailyChallenge ? 14 : level.reserve;
      reserve = Math.min(reserveCap, reserve + 2);
    }
  }
  if (riverEvent !== 2 || riverClock % 2 === 0) secondsLeft = Math.max(0, secondsLeft - 1);
  updateHud();
  if (riverEvent === 1) updateRoute();
  if (secondsLeft === 0) finishLevel(false);
}

canvas.addEventListener('click', onCanvasClick);
canvas.addEventListener('pointermove', event => {
  if (!boardGeometry) return;
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left - boardGeometry.left) / boardGeometry.cellSize);
  const y = Math.floor((event.clientY - rect.top - boardGeometry.top) / boardGeometry.cellSize);
  const next = getPiece(x, y);
  if (pointerCell?.piece !== next) {
    pointerCell = next ? { x, y, piece: next } : null;
    drawBoard();
  }
});
canvas.addEventListener('pointerleave', () => {
  if (pointerCell) {
    pointerCell = null;
    drawBoard();
  }
});
ui.switchButtons.forEach((button, index) => button.addEventListener('click', () => toggleGate(index)));
ui.loginForm.addEventListener('submit', event => {
  event.preventDefault();
  const enteredName = ui.operatorName.value.trim();
  if (enteredName.length < 3) {
    ui.loginFeedback.textContent = 'Choose a trail name with at least 3 characters.';
    return;
  }
  operatorName = enteredName.toUpperCase();
  ui.briefingOperator.textContent = operatorName;
  ui.loginFeedback.textContent = '';
  ui.loginScreen.classList.add('hidden');
  ui.briefingScreen.classList.remove('hidden');
});
ui.backToLogin.addEventListener('click', () => {
  ui.briefingScreen.classList.add('hidden');
  ui.loginScreen.classList.remove('hidden');
});
  ui.beginGame.addEventListener('click', () => { dailyChallenge = false; showGame(); });
ui.dailyChallenge.addEventListener('click', () => { dailyChallenge = true; showGame(); });
ui.rotateControl.addEventListener('click', () => {
  const piece = selectedPiece || pieces.find(item => item.route && item.rotation !== item.target) || pieces.find(item => item.route);
  rotatePiece(piece);
});
ui.undoControl.addEventListener('click', undoTurn);
ui.restartControl.addEventListener('click', restartLevel);
document.getElementById('restart-button').addEventListener('click', restartLevel);
ui.pauseButton.addEventListener('click', togglePause);
ui.resumeButton.addEventListener('click', togglePause);
ui.helpControl.addEventListener('click', openInstructions);
ui.soundControl.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem('hydro-forge-sound', soundEnabled ? 'on' : 'off');
  syncSoundControl();
  if (soundEnabled) playSound('gate');
});
ui.helpClose.addEventListener('click', closeInstructions);
ui.helpReady.addEventListener('click', closeInstructions);
ui.hintControl.addEventListener('click', scanRoute);
ui.resultRestart.addEventListener('click', restartLevel);
ui.claimReward.addEventListener('click', () => {
  if (gameState !== 'won') return;
  localStorage.setItem(`hydro-forge-award-${levelNumber}`, 'claimed');
  ui.rewardClaimed.classList.remove('hidden');
  ui.claimReward.disabled = true;
  ui.claimReward.textContent = 'AWARD CLAIMED';
  if (levelNumber === 1) ui.resultNext.disabled = false;
});
ui.resultNext.addEventListener('click', () => {
  if (ui.resultNext.dataset.action === 'next') startLevel(levelNumber + 1);
  else startLevel(1);
});
document.addEventListener('keydown', event => {
  const target = event.target;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
  const isInteractiveTarget = Boolean(target.closest('button, a'));
  const key = event.key.toLowerCase();
  if (key === 'r' && ['playing', 'won', 'lost'].includes(gameState)) {
    event.preventDefault();
    restartLevel();
  } else if (key === '1' && gameState === 'playing') {
    toggleGate(0);
  } else if (key === '2' && gameState === 'playing') {
    toggleGate(1);
  } else if (key === '3' && gameState === 'playing') {
    toggleGate(2);
  } else if (key === 'p' && ['playing', 'paused'].includes(gameState) && ui.helpOverlay.classList.contains('hidden')) {
    togglePause();
  } else if (key === 'i' && gameState === 'playing') {
    openInstructions();
  } else if (key === 'h' && gameState === 'playing') {
    scanRoute();
  } else if (key === 'u' && gameState === 'playing') {
    undoTurn();
  } else if (event.key === ' ' && gameState === 'playing' && !isInteractiveTarget) {
    event.preventDefault();
    const piece = selectedPiece || pieces.find(item => item.route && item.rotation !== item.target) || pieces.find(item => item.route);
    rotatePiece(piece);
  }
});
window.addEventListener('resize', drawBoard);
window.setInterval(tick, 1000);
window.setInterval(() => {
  animationFrame += 1;
  if (gameState === 'playing') drawBoard();
}, 90);
syncSoundControl();
