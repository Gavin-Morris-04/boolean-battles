// Boolean Battles: pick the output of a logic gate before time runs out.

// What each gate outputs for inputs a and b (each 0 or 1).
const GATES = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  NOT: (a) => 1 - a,
  NAND: (a, b) => 1 - (a & b),
  NOR: (a, b) => 1 - (a | b),
  XOR: (a, b) => a ^ b,
  XNOR: (a, b) => 1 - (a ^ b),
};
const GATE_NAMES = Object.keys(GATES);

// Player stats (reset at the start of every game)
let hp, highestHp, score, streak, bestStreak, bestMultiplier;
let questionNumber, correctCount, wrongCount, timeoutCount;

// The current question
let gate, inputA, inputB, correctAnswer;

// Game mode: 'menu', 'playing', 'paused', 'waiting' (between questions) or 'over'
let mode = 'menu';

// Timer
let timeLimit, endTime, timeLeft, timerId, nextQuestionId;

function el(id) {
  return document.getElementById(id);
}

function showScreen(name) {
  el('menu').hidden = name !== 'menu';
  el('game').hidden = name !== 'game';
  el('over').hidden = name !== 'over';
}

// Seconds for question n (counting from 0): 10, 10, 9, 9, 8, 8 ... never below 2.
function secondsFor(n) {
  return Math.max(2, 10 - Math.floor(n / 2));
}

// Points multiplier: 2x at a streak of 3, 5x at a streak of 5.
function getMultiplier() {
  if (streak >= 5) return 5;
  if (streak >= 3) return 2;
  return 1;
}

function startGame() {
  clearInterval(timerId);
  clearTimeout(nextQuestionId);
  hp = 100;
  highestHp = 100;
  score = 0;
  streak = 0;
  bestStreak = 0;
  bestMultiplier = 1;
  questionNumber = 0;
  correctCount = 0;
  wrongCount = 0;
  timeoutCount = 0;
  gate = null;
  showScreen('game');
  nextQuestion();
}

function nextQuestion() {
  // Pick a random gate, but never the same one twice in a row.
  let newGate = gate;
  while (newGate === gate) {
    newGate = GATE_NAMES[Math.floor(Math.random() * GATE_NAMES.length)];
  }
  gate = newGate;

  inputA = Math.round(Math.random());
  inputB = gate === 'NOT' ? null : Math.round(Math.random()); // NOT only has input A
  correctAnswer = GATES[gate](inputA, inputB);

  el('gateName').textContent = gate;
  el('picture').innerHTML = drawGate(gate);
  if (gate === 'NOT') {
    el('inputs').innerHTML = `<tr><th>A</th><th>Y</th></tr><tr><td>${inputA}</td><td id="y">?</td></tr>`;
  } else {
    el('inputs').innerHTML = `<tr><th>A</th><th>B</th><th>Y</th></tr><tr><td>${inputA}</td><td>${inputB}</td><td id="y">?</td></tr>`;
  }
  el('message').textContent = '';
  updateStats();

  timeLimit = secondsFor(questionNumber) * 1000;
  timeLeft = timeLimit;
  mode = 'paused';
  if (!document.hidden) resumeTimer();
}

function resumeTimer() {
  if (mode !== 'paused') return;
  mode = 'playing';
  endTime = performance.now() + timeLeft;
  timerId = setInterval(updateTimer, 50);
  updateTimer();
}

function pauseTimer() {
  if (mode !== 'playing') return;
  mode = 'paused';
  clearInterval(timerId);
  timeLeft = endTime - performance.now();
}

function updateTimer() {
  const msLeft = endTime - performance.now();
  if (msLeft <= 0) {
    checkAnswer(null); // time ran out
    return;
  }
  el('time').textContent = Math.ceil(msLeft / 1000);
  el('timeBar').style.width = (msLeft / timeLimit) * 100 + '%';
  el('timeBar').style.background = msLeft <= 2000 ? '#d9534f' : '#5b3df5';
}

// choice is 0 or 1, or null when time ran out.
function checkAnswer(choice) {
  if (mode !== 'playing') return; // ignore extra clicks and key presses
  mode = 'waiting';
  clearInterval(timerId);

  const timedOut = choice === null || performance.now() >= endTime;
  let message;

  if (!timedOut && choice === correctAnswer) {
    streak++;
    correctCount++;
    const points = 100 * getMultiplier();
    score += points;
    message = `Correct! +${points}`;
    if (streak === 3) {
      hp += 25;
      message += ' | 3 STREAK! DOUBLE POINTS! +25 HP';
    }
    if (streak === 5) {
      hp += 25;
      message += ' | 5 STREAK! 5X POINTS! +25 HP';
    }
    bestStreak = Math.max(bestStreak, streak);
    bestMultiplier = Math.max(bestMultiplier, getMultiplier());
  } else {
    hp = Math.max(0, hp - 10);
    streak = 0;
    if (timedOut) {
      timeoutCount++;
      message = `TIME'S UP! The answer was ${correctAnswer}. -10 HP`;
    } else {
      wrongCount++;
      message = `Wrong! The answer was ${correctAnswer}. -10 HP`;
    }
  }

  questionNumber++;
  highestHp = Math.max(highestHp, hp);
  el('y').textContent = correctAnswer;
  el('message').textContent = message;
  updateStats();

  if (hp > 0) {
    nextQuestionId = setTimeout(nextQuestion, 600);
  } else {
    nextQuestionId = setTimeout(showGameOver, 1200);
  }
}

function updateStats() {
  el('hp').textContent = hp;
  el('hpBar').style.width = (hp / highestHp) * 100 + '%'; // bar grows past 100 HP
  el('score').textContent = score;
  el('multiplier').textContent = getMultiplier();
  el('streak').textContent = streak;
}

// Best results are saved in the browser.
function loadBest() {
  try {
    return JSON.parse(localStorage.getItem('booleanBattles')) || { score: 0, streak: 0, questions: 0 };
  } catch {
    return { score: 0, streak: 0, questions: 0 };
  }
}

function showGameOver() {
  mode = 'over';
  const oldBest = loadBest();
  const best = {
    score: Math.max(oldBest.score, score),
    streak: Math.max(oldBest.streak, bestStreak),
    questions: Math.max(oldBest.questions, questionNumber),
  };
  try {
    localStorage.setItem('booleanBattles', JSON.stringify(best));
  } catch {}

  el('newHighScore').hidden = score <= oldBest.score;
  const rows = [
    ['Final score', score],
    ['Questions attempted', questionNumber],
    ['Correct', correctCount],
    ['Incorrect', wrongCount],
    ['Timeouts', timeoutCount],
    ['Accuracy', Math.round((correctCount / questionNumber) * 100) + '%'],
    ['Longest streak', bestStreak],
    ['Highest multiplier', bestMultiplier + 'x'],
    ['Fastest timer reached', secondsFor(questionNumber - 1) + ' seconds'],
    ['Best score ever', best.score],
    ['Best streak ever', best.streak],
    ['Most questions survived', best.questions],
  ];
  el('results').innerHTML = rows.map((row) => `<tr><td>${row[0]}</td><td>${row[1]}</td></tr>`).join('');
  showScreen('over');
}

function showMenu() {
  clearInterval(timerId);
  clearTimeout(nextQuestionId);
  mode = 'menu';
  const best = loadBest();
  el('best').textContent = `Best score: ${best.score} | Best streak: ${best.streak} | Most questions: ${best.questions}`;
  showScreen('menu');
}

// Draws the gate symbol as SVG lines and shapes.
function drawGate(name) {
  const isNot = name === 'NOT';
  const isOrShape = name.includes('OR'); // OR, NOR, XOR, XNOR
  const hasExtraCurve = name.startsWith('X'); // XOR, XNOR
  const hasBubble = name.startsWith('N') || name === 'XNOR'; // NOT, NAND, NOR, XNOR

  let body, outputX, wireEndX;
  if (isNot) {
    body = 'M110 40 L110 120 L190 80 Z'; // triangle
    outputX = 190;
    wireEndX = 110;
  } else if (isOrShape) {
    body = 'M105 30 Q185 30 225 80 Q185 130 105 130 Q135 80 105 30 Z'; // curved shield
    outputX = 225;
    wireEndX = hasExtraCurve ? 104 : 116;
  } else {
    body = 'M110 30 H160 A50 50 0 0 1 160 130 H110 Z'; // D shape
    outputX = 210;
    wireEndX = 110;
  }

  let svg = '';
  if (isNot) {
    svg += `<text x="14" y="86">A</text><line x1="34" y1="80" x2="${wireEndX}" y2="80"/>`;
  } else {
    svg += `<text x="14" y="61">A</text><line x1="34" y1="55" x2="${wireEndX}" y2="55"/>`;
    svg += `<text x="14" y="111">B</text><line x1="34" y1="105" x2="${wireEndX}" y2="105"/>`;
  }
  if (hasExtraCurve) {
    svg += '<path class="open" d="M93 30 Q123 80 93 130"/>';
  }
  svg += `<path d="${body}"/>`;
  if (hasBubble) {
    svg += `<circle cx="${outputX + 6}" cy="80" r="6"/>`;
    outputX += 12;
  }
  svg += `<line x1="${outputX}" y1="80" x2="262" y2="80"/><text x="270" y="86">Y</text>`;
  return svg;
}
//test
// Buttons
el('playButton').onclick = startGame;
el('playAgainButton').onclick = startGame;
el('menuButton').onclick = showMenu;
el('howButton').onclick = () => {
  el('how').hidden = !el('how').hidden;
};
el('zeroButton').onclick = () => checkAnswer(0);
el('oneButton').onclick = () => checkAnswer(1);

// Keyboard: G = 1, H = 0. Holding a key down does not answer twice.
document.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === 'g') checkAnswer(1);
  if (key === 'h') checkAnswer(0);
});

// Pause the timer while the player is on another tab.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseTimer();
  else resumeTimer();
});

showMenu();