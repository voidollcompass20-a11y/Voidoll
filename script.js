const field = document.getElementById('field');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const bestEl = document.getElementById('best');
const startBtn = document.getElementById('startBtn');
const overlay = document.getElementById('overlay');
const resultText = document.getElementById('resultText');
const restartBtn = document.getElementById('restartBtn');

let score = 0;
let timeLeft = 30;
let running = false;
let spawnTimer = null;
let gameTimer = null;

let best = Number(localStorage.getItem('snowBest') || 0);
bestEl.textContent = best;

const symbols = ['❄️', '❄️', '❄️', '⭐', '🎁'];

// --- ЗВУК (Web Audio API) ---
let audioCtx = null;

function playSound() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  } catch (e) {
    console.log("Звук не сработал", e);
  }
}
// --- КОНЕЦ ЗВУКА ---

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function spawn() {
  if (!running) return;
  const flake = document.createElement('div');
  flake.className = 'snowflake';
  flake.textContent = symbols[Math.floor(Math.random() * symbols.length)];
  flake.style.left = random(0, 92) + '%';
  
  const duration = random(4, 7);
  flake.style.animationDuration = duration + 's';
  
  flake.style.fontSize = random(32, 48) + 'px';

  flake.addEventListener('click', () => {
    if (!running) return;
    playSound(); // Воспроизводим звук
    score++;
    scoreEl.textContent = score;
    flake.remove();
  });

  flake.addEventListener('animationend', () => flake.remove());

  field.appendChild(flake);
}

function startGame() {
  if (running) return;
  running = true;
  score = 0;
  timeLeft = 30;
  scoreEl.textContent = '0';
  timeEl.textContent = '30';
  field.innerHTML = '';
  startBtn.disabled = true;
  overlay.classList.add('hidden');

  spawnTimer = setInterval(spawn, 800);
  spawn();

  gameTimer = setInterval(() => {
    timeLeft--;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) endGame();
  }, 1000);
}

function endGame() {
  running = false;
  clearInterval(spawnTimer);
  clearInterval(gameTimer);
  startBtn.disabled = false;
  field.innerHTML = '';

  if (score > best) {
    best = score;
    localStorage.setItem('snowBest', best);
    bestEl.textContent = best;
    resultText.textContent = `🏆 Новый рекорд: ${score}! Молодец!`;
  } else {
    resultText.textContent = `Твой счёт: ${score}. Рекорд: ${best}. Попробуй ещё!`;
  }

  overlay.classList.remove('hidden');
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  startGame();
});