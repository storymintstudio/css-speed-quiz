/* ============ QUESTION BANK ============ */
/* Each question tests ONE property. `options` holds 4 CSS values for that
   property; `answer` is the value that matches the prompt shown to the player.
   `demo` describes how to visually render each option. */

const QUESTIONS = [
  {
    property: 'borderRadius', answer: '50%',
    options: ['4px', '50%', '999px', '0px'],
    demo: { type: 'box', w: 60, h: 60 }
  },
  {
    property: 'borderRadius', answer: '999px',
    options: ['0px', '999px', '4px', '16px'],
    demo: { type: 'box', w: 90, h: 34 }
  },
  {
    property: 'opacity', answer: '0.3',
    options: ['1', '0.3', '0.7', '0.05'],
    demo: { type: 'box', w: 60, h: 60 }
  },
  {
    property: 'transform', answer: 'rotate(45deg)',
    options: ['rotate(0deg)', 'rotate(90deg)', 'rotate(45deg)', 'rotate(-30deg)'],
    demo: { type: 'box', w: 70, h: 40, content: '➤' }
  },
  {
    property: 'filter', answer: 'blur(4px)',
    options: ['blur(0px)', 'blur(4px)', 'blur(1px)', 'blur(9px)'],
    demo: { type: 'text', content: 'CODE' }
  },
  {
    property: 'boxShadow', answer: '0 0 30px #c8ff00',
    options: ['0 0 0px #c8ff00', '0 0 6px #c8ff00', '0 0 30px #c8ff00', 'inset 0 0 10px #c8ff00'],
    demo: { type: 'box', w: 50, h: 50 }
  },
  {
    property: 'justifyContent', answer: 'space-between',
    options: ['flex-start', 'center', 'space-between', 'flex-end'],
    demo: { type: 'flex-dots' }
  },
  {
    property: 'alignItems', answer: 'flex-end',
    options: ['flex-start', 'center', 'stretch', 'flex-end'],
    demo: { type: 'flex-dots-vertical' }
  },
  {
    property: 'flexDirection', answer: 'column-reverse',
    options: ['row', 'column', 'row-reverse', 'column-reverse'],
    demo: { type: 'order' }
  },
  {
    property: 'letterSpacing', answer: '6px',
    options: ['0px', '6px', '-1px', '2px'],
    demo: { type: 'text', content: 'AB' }
  },
  {
    property: 'fontWeight', answer: '800',
    options: ['300', '400', '800', '500'],
    demo: { type: 'text', content: 'Aa' }
  },
  {
    property: 'textTransform', answer: 'uppercase',
    options: ['none', 'lowercase', 'capitalize', 'uppercase'],
    demo: { type: 'text', content: 'css is fun' }
  },
  {
    property: 'transform', answer: 'scale(1.4)',
    options: ['scale(1)', 'scale(0.6)', 'scale(1.4)', 'scaleX(1.6)'],
    demo: { type: 'box', w: 55, h: 55 }
  },
  {
    property: 'flexDirection', answer: 'row-reverse',
    options: ['row', 'column', 'row-reverse', 'column-reverse'],
    demo: { type: 'order' }
  },
];

/* ============ STATE ============ */
const ROUND_COUNT = 10;
const BASE_TIME = 6000;
const MIN_TIME = 2400;
const STEP_DOWN = 350;

let roundOrder = [];
let roundIndex = 0;
let score = 0;
let lives = 3;
let streak = 0;
let bestStreak = 0;
let correctCount = 0;
let timerInterval = null;
let timerStart = 0;
let timerDuration = BASE_TIME;
let locked = false;

/* ============ DOM ============ */
const screens = {
  start: document.getElementById('screen-start'),
  game: document.getElementById('screen-game'),
  end: document.getElementById('screen-end'),
};
const startBtn = document.getElementById('startBtn');
const replayBtn = document.getElementById('replayBtn');
const bestScoreDisplay = document.getElementById('bestScoreDisplay');
const bestScoreVal = document.getElementById('bestScoreVal');
const livesEl = document.getElementById('lives');
const scoreVal = document.getElementById('scoreVal');
const streakWrap = document.getElementById('streakWrap');
const streakVal = document.getElementById('streakVal');
const timerFill = document.getElementById('timerFill');
const roundNum = document.getElementById('roundNum');
const codeText = document.getElementById('codeText');
const optionsGrid = document.getElementById('optionsGrid');
const gradeVal = document.getElementById('gradeVal');
const finalScore = document.getElementById('finalScore');
const finalStreak = document.getElementById('finalStreak');
const finalCorrect = document.getElementById('finalCorrect');
const newBestTag = document.getElementById('newBestTag');

function showScreen(name){
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

/* ============ INIT ============ */
function loadBest(){
  const best = parseInt(localStorage.getItem('cssQuizBestScore') || '0', 10);
  if(best > 0){
    bestScoreDisplay.style.display = 'block';
    bestScoreVal.textContent = best;
  }
  return best;
}
loadBest();

/* ============ GAME FLOW ============ */
function shuffle(arr){
  const a = [...arr];
  for(let i = a.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startGame(){
  roundOrder = shuffle(QUESTIONS).slice(0, ROUND_COUNT);
  roundIndex = 0;
  score = 0;
  lives = 3;
  streak = 0;
  bestStreak = 0;
  correctCount = 0;
  updateHud();
  showScreen('game');
  nextRound();
}

function updateHud(){
  livesEl.textContent = '❤️'.repeat(Math.max(lives,0)) + '🖤'.repeat(3 - Math.max(lives,0));
  scoreVal.textContent = score;
  if(streak >= 2){
    streakWrap.style.display = 'block';
    streakVal.textContent = streak;
  } else {
    streakWrap.style.display = 'none';
  }
}

function nextRound(){
  if(roundIndex >= ROUND_COUNT || lives <= 0){
    endGame();
    return;
  }
  locked = false;
  roundNum.textContent = roundIndex + 1;
  const q = roundOrder[roundIndex];
  codeText.textContent = `${camelToKebab(q.property)}: ${q.answer};`;

  const shuffledOptions = shuffle(q.options);
  optionsGrid.innerHTML = '';
  shuffledOptions.forEach(value => {
    const btn = document.createElement('div');
    btn.className = 'option';
    btn.appendChild(renderDemo(q, value));
    btn.addEventListener('click', () => handleAnswer(btn, value, q.answer));
    optionsGrid.appendChild(btn);
  });

  timerDuration = Math.max(MIN_TIME, BASE_TIME - STEP_DOWN * roundIndex);
  startTimer(timerDuration);
}

function camelToKebab(str){
  return str.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
}

function renderDemo(q, value){
  const wrap = document.createElement('div');
  const d = q.demo;

  if(d.type === 'box'){
    const box = document.createElement('div');
    box.className = 'demo-box';
    box.style.width = d.w + 'px';
    box.style.height = d.h + 'px';
    box.style.display = 'flex';
    box.style.alignItems = 'center';
    box.style.justifyContent = 'center';
    box.style.fontSize = '18px';
    box.style[q.property] = value;
    if(d.content) box.textContent = d.content;
    wrap.appendChild(box);
  }

  if(d.type === 'text'){
    const t = document.createElement('div');
    t.className = 'demo-text';
    t.textContent = d.content;
    t.style[q.property] = value;
    wrap.appendChild(t);
  }

  if(d.type === 'order'){
    const flex = document.createElement('div');
    flex.className = 'demo-order';
    flex.style.display = 'flex';
    flex.style[q.property] = value;
    ['1','2','3'].forEach((n,i) => {
      const chip = document.createElement('div');
      chip.className = 'chip c' + (i+1);
      chip.textContent = n;
      flex.appendChild(chip);
    });
    wrap.appendChild(flex);
  }

  if(d.type === 'flex-dots'){
    const flex = document.createElement('div');
    flex.className = 'demo-flex';
    flex.style[q.property] = value;
    flex.style.alignItems = 'center';
    for(let i=0;i<3;i++){
      const dot = document.createElement('div');
      dot.className = 'dotmark';
      flex.appendChild(dot);
    }
    wrap.appendChild(flex);
  }

  if(d.type === 'flex-dots-vertical'){
    const flex = document.createElement('div');
    flex.className = 'demo-flex';
    flex.style.flexDirection = 'row';
    flex.style.justifyContent = 'space-between';
    flex.style.height = '70px';
    flex.style[q.property] = value;
    for(let i=0;i<3;i++){
      const dot = document.createElement('div');
      dot.className = 'dotmark';
      flex.appendChild(dot);
    }
    wrap.appendChild(flex);
  }

  return wrap;
}

function startTimer(duration){
  clearInterval(timerInterval);
  timerFill.classList.remove('warn');
  timerFill.style.transition = 'none';
  timerFill.style.width = '100%';
  void timerFill.offsetWidth;
  timerFill.style.transition = `width ${duration}ms linear`;
  timerFill.style.width = '0%';
  timerStart = Date.now();

  const warnTimeout = setTimeout(() => timerFill.classList.add('warn'), duration * 0.6);
  timerInterval = setTimeout(() => {
    clearTimeout(warnTimeout);
    if(!locked) handleTimeout();
  }, duration);
}

function handleAnswer(btn, value, correctAnswer){
  if(locked) return;
  locked = true;
  clearInterval(timerInterval);

  const isCorrect = value === correctAnswer;
  const elapsed = Date.now() - timerStart;
  const remainingFrac = Math.max(0, 1 - elapsed / timerDuration);

  [...optionsGrid.children].forEach(opt => {
    if(opt === btn){
      opt.classList.add(isCorrect ? 'correct' : 'wrong');
    }
  });

  if(isCorrect){
    streak++;
    bestStreak = Math.max(bestStreak, streak);
    correctCount++;
    const speedBonus = Math.round(remainingFrac * 50);
    score += 100 + streak * 10 + speedBonus;
  } else {
    streak = 0;
    lives--;
    highlightCorrect(correctAnswer);
  }

  updateHud();

  setTimeout(() => {
    roundIndex++;
    nextRound();
  }, 850);
}

function highlightCorrect(correctAnswer){
  // Find the option whose rendered value matches and outline it lime
  [...optionsGrid.children].forEach(opt => {
    if(!opt.classList.contains('wrong')){
      opt.style.borderColor = 'var(--lime)';
    }
  });
}

function handleTimeout(){
  if(locked) return;
  locked = true;
  streak = 0;
  lives--;
  updateHud();
  [...optionsGrid.children].forEach(opt => opt.style.borderColor = 'var(--danger)');
  setTimeout(() => {
    roundIndex++;
    nextRound();
  }, 700);
}

function endGame(){
  clearInterval(timerInterval);
  const best = loadBest();
  const isNewBest = score > best;
  if(isNewBest) localStorage.setItem('cssQuizBestScore', score);

  let grade = 'C';
  if(score >= 1300) grade = 'S';
  else if(score >= 950) grade = 'A';
  else if(score >= 600) grade = 'B';

  gradeVal.textContent = grade;
  finalScore.textContent = score;
  finalStreak.textContent = bestStreak;
  finalCorrect.textContent = `${correctCount}/${ROUND_COUNT}`;
  newBestTag.style.display = isNewBest ? 'block' : 'none';

  showScreen('end');
}

/* ============ EVENTS ============ */
startBtn.addEventListener('click', startGame);
replayBtn.addEventListener('click', startGame);