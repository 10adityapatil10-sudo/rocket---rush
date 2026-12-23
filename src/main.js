import * as THREE from 'three';
import './style.css';

// ========================================
// 1. THREE.JS SCENE
// ========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020817);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(0, 0, 12);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// ========================================
// 2. GAME INTERFACE
// ========================================

document.body.insertAdjacentHTML('beforeend', `
  <div id="hud">
    <div class="logo">🚀 ROCKET RUSH</div>

    <div class="stats">
      <div>SCORE: <span id="score">0</span></div>
      <div>LEVEL: <span id="level">1</span></div>
      <div>COINS: 🪙 <span id="coins">0</span></div>
      <div>LIVES: <span id="lives">❤️ ❤️ ❤️</span></div>
    </div>
  </div>

  <button id="open-shop">🚀 ROCKET SHOP</button>

  <div id="game-controls">
    <button id="start-game">▶ START GAME</button>
    <button id="pause-game" class="hidden">Ⅱ PAUSE</button>
    <button id="resume-game" class="hidden">▶ RESUME</button>
    <button id="restart-game" class="hidden">↻ RESTART</button>
  </div>

  <div id="help">
    MOVE: WASD / ARROWS • GAS: HOLD SHIFT • BRAKE: HOLD CTRL
  </div>

  <div id="main-menu">
    <div class="menu-stars"></div>
    <div class="menu-glow"></div>

    <div class="menu-content">
      <div class="menu-tag">THE GALAXY IS WAITING</div>

      <h1 class="menu-title">
        ROCKET <span>RUSH</span>
      </h1>

      <p class="menu-subtitle">
        DODGE. SURVIVE. CONQUER THE GALAXY.
      </p>

      <div class="menu-rocket">🚀</div>

      <button id="menu-play">▶ PLAY NOW</button>
      <button id="menu-shop">🛒 ROCKET SHOP</button>

      <div class="menu-info">
        <span>W A S D / ARROW KEYS</span>
        <span>•</span>
        <span>COLLECT COINS</span>
        <span>•</span>
        <span>AVOID ASTEROIDS</span>
      </div>
    </div>

    <div class="menu-footer">
      ROCKET RUSH © SPACE SURVIVAL
    </div>
  </div>

  <div id="pause-screen" class="hidden">
    <div class="game-panel">
      <h1>GAME PAUSED</h1>
      <p>Your mission is waiting!</p>
      <button id="pause-resume">▶ RESUME GAME</button>
      <button id="pause-restart">↻ RESTART GAME</button>
      <button id="pause-menu">⌂ MAIN MENU</button>
    </div>
  </div>

  <div id="game-over" class="hidden">
    <div class="game-panel">
      <h1>MISSION FAILED</h1>
      <p>Your rocket has been destroyed!</p>

      <h2>FINAL SCORE: <span id="final-score">0</span></h2>
      <h3>COINS: 🪙 <span id="final-coins">0</span></h3>

      <button id="restart">PLAY AGAIN</button>
      <button id="game-over-menu">MAIN MENU</button>
    </div>
  </div>

  <div id="shop" class="hidden">
    <div class="shop-panel">
      <button id="close-shop">✕</button>

      <h1>🚀 ROCKET SHOP</h1>

      <p class="shop-balance">
        YOUR COINS: 🪙 <span id="shop-coins">0</span>
      </p>

      <div id="rocket-list"></div>
    </div>
  </div>

  <div id="mobile-controls" aria-label="Mobile game controls">
    <div class="dpad" aria-label="Rocket direction controls">
      <button class="direction-button up"
        data-direction="up" aria-label="Move up">▲</button>

      <button class="direction-button left"
        data-direction="left" aria-label="Move left">◀</button>

      <button class="direction-button down"
        data-direction="down" aria-label="Move down">▼</button>

      <button class="direction-button right"
        data-direction="right" aria-label="Move right">▶</button>
    </div>

    <div class="throttle-controls">
      <button id="brake-button"
        class="throttle-button brake-button"
        aria-label="Brake">BRAKE</button>

      <button id="gas-button"
        class="throttle-button gas-button"
        aria-label="Gas">GAS 🚀</button>
    </div>
  </div>
`);

// ========================================
// 3. LIGHTING
// ========================================

scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(5, 10, 7);
scene.add(directionalLight);

// ========================================
// 4. SPACE STARS
// ========================================

const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 1200; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 100,
    (Math.random() - 0.5) * 100,
    (Math.random() - 0.5) * 100
  );
}

starGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.12
  })
);

scene.add(stars);

// ========================================
// 5. PLAYER ROCKET
// ========================================

const rocket = new THREE.Group();
scene.add(rocket);

const bodyMaterial = new THREE.MeshStandardMaterial({
  color: 0x168cff,
  metalness: 0.5,
  roughness: 0.3
});

const body = new THREE.Mesh(
  new THREE.CylinderGeometry(0.35, 0.35, 1.8, 16),
  bodyMaterial
);

body.rotation.z = -Math.PI / 2;
rocket.add(body);

const nose = new THREE.Mesh(
  new THREE.ConeGeometry(0.35, 0.8, 16),
  new THREE.MeshStandardMaterial({ color: 0xff3333 })
);

nose.rotation.z = -Math.PI / 2;
nose.position.x = 1.3;
rocket.add(nose);

const engineMaterial = new THREE.MeshStandardMaterial({
  color: 0xff6600,
  emissive: 0xff6600
});

const engine = new THREE.Mesh(
  new THREE.CylinderGeometry(0.22, 0.3, 0.5, 12),
  engineMaterial
);

engine.rotation.z = -Math.PI / 2;
engine.position.x = -1;
rocket.add(engine);

const finMaterial = new THREE.MeshStandardMaterial({
  color: 0xcccccc
});

for (let i = 0; i < 2; i++) {
  const fin = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.12, 0.5),
    finMaterial
  );

  fin.position.x = -0.55;
  fin.position.y = i === 0 ? 0.35 : -0.35;
  rocket.add(fin);
}

rocket.position.set(0, 0, 0);

// ========================================
// 6. GAME VARIABLES
// ========================================

let score = 0;
let lives = 3;

let gameOver = false;
let gameStarted = false;
let isPaused = false;
let shopOpen = false;
let pausedBeforeShop = false;

let gameSpeed = 10;
let asteroidSpawnRate = 0.9;
let currentLevel = 1;

let spawnTimer = 0;
let coinSpawnTimer = 0;

let invulnerable = false;
let invulnerabilityTimer = 0;

let totalCoins = Number(localStorage.getItem('rocketCoins') || 0);

if (!Number.isFinite(totalCoins) || totalCoins < 0) {
  totalCoins = 0;
}

const asteroids = [];
const coins = [];
const keys = {};

const mobileDirections = {
  up: false,
  down: false,
  left: false,
  right: false
};

let gasPressed = false;
let brakePressed = false;

// ========================================
// 7. ENGINE SOUND
// ========================================

let audioContext = null;
let engineOscillator = null;
let engineHarmonic = null;
let engineGain = null;
let harmonicGain = null;

function ensureEngineAudio() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return false;

  if (!audioContext) {
    audioContext = new AudioContextClass();

    engineOscillator = audioContext.createOscillator();
    engineHarmonic = audioContext.createOscillator();

    engineGain = audioContext.createGain();
    harmonicGain = audioContext.createGain();

    const filter = audioContext.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.value = 420;

    engineOscillator.type = 'sawtooth';
    engineOscillator.frequency.value = 72;

    engineHarmonic.type = 'triangle';
    engineHarmonic.frequency.value = 145;

    engineGain.gain.value = 0;
    harmonicGain.gain.value = 0;

    engineOscillator.connect(engineGain);
    engineGain.connect(filter);

    engineHarmonic.connect(harmonicGain);
    harmonicGain.connect(filter);

    filter.connect(audioContext.destination);

    engineOscillator.start();
    engineHarmonic.start();
  }

  return true;
}

function startEngineSound() {
  if (!gasPressed || isPaused || shopOpen || gameOver || !gameStarted) {
    return;
  }

  if (!ensureEngineAudio()) return;

  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }

  const now = audioContext.currentTime;

  engineGain.gain.cancelScheduledValues(now);
  harmonicGain.gain.cancelScheduledValues(now);

  engineGain.gain.setTargetAtTime(0.075, now, 0.045);
  harmonicGain.gain.setTargetAtTime(0.025, now, 0.045);
}

function stopEngineSound() {
  if (!audioContext || !engineGain || !harmonicGain) return;

  const now = audioContext.currentTime;

  engineGain.gain.cancelScheduledValues(now);
  harmonicGain.gain.cancelScheduledValues(now);

  engineGain.gain.setTargetAtTime(0, now, 0.035);
  harmonicGain.gain.setTargetAtTime(0, now, 0.035);
}

function releaseAllControls() {
  gasPressed = false;
  brakePressed = false;

  Object.keys(mobileDirections).forEach(direction => {
    mobileDirections[direction] = false;
  });

  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });

  document.querySelectorAll('.is-pressed').forEach(button => {
    button.classList.remove('is-pressed');
  });

  stopEngineSound();
}

// ========================================
// 8. ROCKET SHOP DATA
// ========================================

const rocketData = [
  {
    id: 'explorer',
    name: 'Explorer',
    price: 0,
    color: 0x168cff,
    engine: 0xff6600
  },
  {
    id: 'firestorm',
    name: 'Firestorm',
    price: 500,
    color: 0xff3030,
    engine: 0xff8800
  },
  {
    id: 'galaxy',
    name: 'Galaxy',
    price: 1500,
    color: 0x9933ff,
    engine: 0x9900ff
  },
  {
    id: 'golden',
    name: 'Golden Phantom',
    price: 3000,
    color: 0xffd700,
    engine: 0xffaa00
  },
  {
    id: 'cyber',
    name: 'Cyber X',
    price: 5000,
    color: 0x00ffff,
    engine: 0x00ccff
  },
  {
    id: 'dark',
    name: 'Dark Nova',
    price: 10000,
    color: 0x333344,
    engine: 0x9900ff
  }
];

function loadArray(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

let unlockedRockets = loadArray(
  'unlockedRockets',
  ['explorer']
);

unlockedRockets = unlockedRockets.filter(id =>
  rocketData.some(item => item.id === id)
);

if (!unlockedRockets.includes('explorer')) {
  unlockedRockets.push('explorer');
}

let selectedRocket =
  localStorage.getItem('selectedRocket') || 'explorer';

if (
  !rocketData.some(item => item.id === selectedRocket) ||
  !unlockedRockets.includes(selectedRocket)
) {
  selectedRocket = 'explorer';
}

// ========================================
// 9. UI ELEMENTS
// ========================================

const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const coinElement = document.getElementById('coins');
const livesElement = document.getElementById('lives');

const gameOverScreen = document.getElementById('game-over');
const shopScreen = document.getElementById('shop');
const mainMenu = document.getElementById('main-menu');
const pauseScreen = document.getElementById('pause-screen');

// ========================================
// 10. CONTROL BUTTON VISIBILITY
// ========================================

function updateControlButtons() {
  document.getElementById('start-game')
    .classList.toggle('hidden', gameStarted);

  document.getElementById('pause-game')
    .classList.toggle(
      'hidden',
      !gameStarted || isPaused || gameOver
    );

  document.getElementById('resume-game')
    .classList.toggle(
      'hidden',
      !gameStarted || !isPaused || gameOver
    );

  document.getElementById('restart-game')
    .classList.toggle('hidden', !gameStarted);
}

// ========================================
// 11. START GAME
// ========================================

function startGame() {
  if (gameStarted || gameOver) return;

  document.body.classList.add('game-active');

  gameStarted = true;
  isPaused = false;

  mainMenu.classList.add('menu-hidden');
  pauseScreen.classList.add('hidden');

  updateControlButtons();
}

// ========================================
// 12. PAUSE GAME
// ========================================

function pauseGame() {
  if (!gameStarted || gameOver || shopOpen || isPaused) return;

  releaseAllControls();

  isPaused = true;

  pauseScreen.classList.remove('hidden');

  updateControlButtons();
}

// ========================================
// 13. RESUME GAME
// ========================================

function resumeGame() {
  if (!gameStarted || gameOver || shopOpen) return;

  isPaused = false;

  pauseScreen.classList.add('hidden');

  updateControlButtons();
}

// ========================================
// 14. RETURN TO MAIN MENU
// ========================================

function returnToMainMenu() {
  releaseAllControls();

  document.body.classList.remove('game-active');

  gameStarted = false;
  isPaused = false;
  gameOver = false;
  shopOpen = false;

  pausedBeforeShop = false;

  gameOverScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  shopScreen.classList.add('hidden');

  mainMenu.classList.remove('menu-hidden');

  updateControlButtons();
}

// ========================================
// 15. ASTEROIDS
// ========================================

function createAsteroid() {
  const size = Math.random() * 0.8 + 0.5;

  const asteroid = new THREE.Mesh(
    new THREE.IcosahedronGeometry(size, 1),
    new THREE.MeshStandardMaterial({
      color: 0x777777,
      roughness: 0.9
    })
  );

  asteroid.position.set(
    12,
    (Math.random() - 0.5) * 9,
    0
  );

  asteroid.rotation.set(
    Math.random() * 3,
    Math.random() * 3,
    Math.random() * 3
  );

  asteroid.userData.speed = gameSpeed + Math.random() * 3;

  scene.add(asteroid);
  asteroids.push(asteroid);
}

// ========================================
// 16. COINS
// ========================================

function createCoin() {
  const coin = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.12, 8, 16),
    new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0x996600,
      metalness: 0.8
    })
  );

  coin.position.set(
    12,
    (Math.random() - 0.5) * 8,
    0
  );

  coin.userData.speed = gameSpeed + 2;

  scene.add(coin);
  coins.push(coin);
}

function collectCoin(coin) {
  totalCoins += 10;

  localStorage.setItem('rocketCoins', totalCoins);

  coinElement.textContent = totalCoins;
  document.getElementById('shop-coins').textContent = totalCoins;

  scene.remove(coin);

  const index = coins.indexOf(coin);

  if (index !== -1) {
    coins.splice(index, 1);
  }

  coin.geometry.dispose();
  coin.material.dispose();
}

// ========================================
// 17. ROCKET APPEARANCE AND SHOP
// ========================================

function saveRocketShop() {
  localStorage.setItem(
    'unlockedRockets',
    JSON.stringify(unlockedRockets)
  );

  localStorage.setItem('selectedRocket', selectedRocket);
}

function updateRocketAppearance() {
  const info = rocketData.find(
    item => item.id === selectedRocket
  );

  if (!info) return;

  body.material.color.setHex(info.color);
  engine.material.color.setHex(info.engine);
  engine.material.emissive.setHex(info.engine);
}

function openRocketShop() {
  if (gameOver || shopOpen) return;

  releaseAllControls();

  pausedBeforeShop = isPaused;

  shopOpen = true;
  isPaused = true;

  mainMenu.classList.add('menu-hidden');
  pauseScreen.classList.add('hidden');

  document.getElementById('shop-coins').textContent = totalCoins;

  renderRocketShop();

  shopScreen.classList.remove('hidden');

  updateControlButtons();
}

function closeRocketShop() {
  shopOpen = false;

  shopScreen.classList.add('hidden');

  if (gameStarted && !gameOver) {
    isPaused = pausedBeforeShop;
  } else {
    isPaused = false;
    mainMenu.classList.remove('menu-hidden');
  }

  if (isPaused && gameStarted && !gameOver) {
    pauseScreen.classList.remove('hidden');
  }

  updateControlButtons();
}

function renderRocketShop() {
  const list = document.getElementById('rocket-list');

  list.innerHTML = '';

  rocketData.forEach(item => {
    const unlocked = unlockedRockets.includes(item.id);
    const selected = selectedRocket === item.id;

    const card = document.createElement('div');
    card.className = 'rocket-card';

    const preview = document.createElement('div');
    preview.className = 'rocket-preview';

    preview.style.color =
      `#${item.color.toString(16).padStart(6, '0')}`;

    preview.textContent = '🚀';

    const name = document.createElement('h3');
    name.textContent = item.name;

    const price = document.createElement('p');

    price.textContent =
      item.price === 0 ? 'FREE' : `🪙 ${item.price}`;

    const button = document.createElement('button');

    button.textContent = selected
      ? 'SELECTED'
      : unlocked
        ? 'SELECT'
        : 'BUY';

    button.disabled = selected;

    button.addEventListener('click', () => {
      if (unlocked) {
        selectedRocket = item.id;

        saveRocketShop();
        updateRocketAppearance();
        renderRocketShop();

        return;
      }

      if (totalCoins < item.price) {
        alert('Not enough coins! Collect more coins.');
        return;
      }

      totalCoins -= item.price;

      unlockedRockets.push(item.id);
      selectedRocket = item.id;

      localStorage.setItem('rocketCoins', totalCoins);

      saveRocketShop();
      updateRocketAppearance();

      coinElement.textContent = totalCoins;
      document.getElementById('shop-coins').textContent = totalCoins;

      renderRocketShop();
    });

    card.appendChild(preview);
    card.appendChild(name);
    card.appendChild(price);
    card.appendChild(button);

    list.appendChild(card);
  });
}

// ========================================
// 18. ROCKET MOVEMENT
// ========================================

function moveRocket(delta) {
  const baseSpeed = 8;

  // Brake takes priority if both buttons are held.
  const speedMultiplier = brakePressed
    ? 0.45
    : gasPressed
      ? 1.8
      : 1;

  const speed = baseSpeed * speedMultiplier;

  if (keys.ArrowUp || keys.w || keys.W || mobileDirections.up) {
    rocket.position.y += speed * delta;
  }

  if (keys.ArrowDown || keys.s || keys.S || mobileDirections.down) {
    rocket.position.y -= speed * delta;
  }

  if (keys.ArrowLeft || keys.a || keys.A || mobileDirections.left) {
    rocket.position.x -= speed * delta;
  }

  if (keys.ArrowRight || keys.d || keys.D || mobileDirections.right) {
    rocket.position.x += speed * delta;
  }

  rocket.position.x = THREE.MathUtils.clamp(
    rocket.position.x,
    -8,
    8
  );

  rocket.position.y = THREE.MathUtils.clamp(
    rocket.position.y,
    -4,
    4
  );
}

// ========================================
// 19. COLLISION AND LIVES
// ========================================

function checkCollision(asteroid) {
  return rocket.position.distanceTo(asteroid.position) < 1.3;
}

function loseLife() {
  if (invulnerable || gameOver) return;

  lives--;

  livesElement.textContent =
    '❤️ '.repeat(Math.max(0, lives)).trim();

  if (lives <= 0) {
    endGame();
    return;
  }

  invulnerable = true;
  invulnerabilityTimer = 1.5;
}

// ========================================
// 20. UPDATE ASTEROIDS
// ========================================

function updateAsteroids(delta) {
  for (let i = asteroids.length - 1; i >= 0; i--) {
    const asteroid = asteroids[i];

    asteroid.position.x -= asteroid.userData.speed * delta;

    asteroid.rotation.x += delta;
    asteroid.rotation.y += delta;

    if (checkCollision(asteroid)) {
      loseLife();

      scene.remove(asteroid);
      asteroid.geometry.dispose();
      asteroid.material.dispose();

      asteroids.splice(i, 1);

      continue;
    }

    if (asteroid.position.x < -12) {
      scene.remove(asteroid);
      asteroid.geometry.dispose();
      asteroid.material.dispose();

      asteroids.splice(i, 1);
    }
  }
}

// ========================================
// 21. UPDATE COINS
// ========================================

function updateCoins(delta) {
  for (let i = coins.length - 1; i >= 0; i--) {
    const coin = coins[i];

    coin.position.x -= coin.userData.speed * delta;
    coin.rotation.y += delta * 3;

    if (rocket.position.distanceTo(coin.position) < 1.2) {
      collectCoin(coin);
      continue;
    }

    if (coin.position.x < -12) {
      scene.remove(coin);
      coin.geometry.dispose();
      coin.material.dispose();

      coins.splice(i, 1);
    }
  }
}

// ========================================
// 22. LEVEL SYSTEM
// ========================================

function updateDifficulty() {
  const newLevel = Math.floor(score / 300) + 1;

  if (newLevel > currentLevel) {
    currentLevel = newLevel;

    gameSpeed += 2;

    asteroidSpawnRate = Math.max(
      0.3,
      asteroidSpawnRate - 0.08
    );

    levelElement.textContent = currentLevel;
  }
}

// ========================================
// 23. GAME OVER
// ========================================

function endGame() {
  releaseAllControls();

  gameOver = true;
  isPaused = true;

  rocket.visible = true;

  document.getElementById('final-score').textContent =
    Math.floor(score);

  document.getElementById('final-coins').textContent =
    totalCoins;

  gameOverScreen.classList.remove('hidden');

  updateControlButtons();
}

// ========================================
// 24. RESTART GAME
// ========================================

function restartGame() {
  releaseAllControls();

  document.body.classList.add('game-active');

  for (const asteroid of asteroids) {
    scene.remove(asteroid);
    asteroid.geometry.dispose();
    asteroid.material.dispose();
  }

  for (const coin of coins) {
    scene.remove(coin);
    coin.geometry.dispose();
    coin.material.dispose();
  }

  asteroids.length = 0;
  coins.length = 0;

  score = 0;
  lives = 3;

  gameSpeed = 10;
  asteroidSpawnRate = 0.9;
  currentLevel = 1;

  spawnTimer = 0;
  coinSpawnTimer = 0;

  invulnerable = false;
  invulnerabilityTimer = 0;

  gameOver = false;
  gameStarted = true;
  isPaused = false;
  shopOpen = false;

  pausedBeforeShop = false;

  rocket.position.set(0, 0, 0);
  rocket.visible = true;

  scoreElement.textContent = '0';
  levelElement.textContent = '1';
  coinElement.textContent = totalCoins;
  livesElement.textContent = '❤️ ❤️ ❤️';

  mainMenu.classList.add('menu-hidden');
  gameOverScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  shopScreen.classList.add('hidden');

  updateRocketAppearance();
  updateControlButtons();
}

// ========================================
// 25. EVENT LISTENERS
// ========================================

window.addEventListener('keydown', event => {
  keys[event.key] = true;

  if (event.key === 'Shift') {
    gasPressed = true;
    startEngineSound();
  }

  if (event.key === 'Control') {
    brakePressed = true;
  }

  if (
    [
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      ' ',
      'Shift',
      'Control'
    ].includes(event.key)
  ) {
    event.preventDefault();
  }

  if (event.key === 'Escape') {
    if (shopOpen) {
      closeRocketShop();
    } else if (gameStarted && !gameOver) {
      if (isPaused) {
        resumeGame();
      } else {
        pauseGame();
      }
    }
  }
});

window.addEventListener('keyup', event => {
  keys[event.key] = false;

  if (event.key === 'Shift') {
    gasPressed = false;
    stopEngineSound();
  }

  if (event.key === 'Control') {
    brakePressed = false;
  }
});

window.addEventListener('blur', releaseAllControls);

// ========================================
// 26. MOBILE BUTTON HANDLERS
// ========================================

function bindHoldButton(button, onPress, onRelease) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault();

    if (!gameStarted || isPaused || gameOver || shopOpen) {
      return;
    }

    button.setPointerCapture?.(event.pointerId);

    button.classList.add('is-pressed');

    onPress();
  });

  const release = event => {
    if (event) event.preventDefault();

    button.classList.remove('is-pressed');

    onRelease();
  };

  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
}

document.querySelectorAll('.direction-button').forEach(button => {
  const direction = button.dataset.direction;

  bindHoldButton(
    button,
    () => {
      mobileDirections[direction] = true;
    },
    () => {
      mobileDirections[direction] = false;
    }
  );
});

bindHoldButton(
  document.getElementById('gas-button'),
  () => {
    gasPressed = true;
    startEngineSound();
  },
  () => {
    gasPressed = false;
    stopEngineSound();
  }
);

bindHoldButton(
  document.getElementById('brake-button'),
  () => {
    brakePressed = true;
  },
  () => {
    brakePressed = false;
  }
);

// ========================================
// 27. GAME BUTTONS
// ========================================

// Main menu
document.getElementById('menu-play')
  .addEventListener('click', startGame);

document.getElementById('menu-shop')
  .addEventListener('click', openRocketShop);

// Game controls
document.getElementById('start-game')
  .addEventListener('click', startGame);

document.getElementById('pause-game')
  .addEventListener('click', pauseGame);

document.getElementById('resume-game')
  .addEventListener('click', resumeGame);

document.getElementById('restart-game')
  .addEventListener('click', restartGame);

// Pause screen
document.getElementById('pause-resume')
  .addEventListener('click', resumeGame);

document.getElementById('pause-restart')
  .addEventListener('click', restartGame);

document.getElementById('pause-menu')
  .addEventListener('click', returnToMainMenu);

// Game over screen
document.getElementById('restart')
  .addEventListener('click', restartGame);

document.getElementById('game-over-menu')
  .addEventListener('click', returnToMainMenu);

// Shop
document.getElementById('open-shop')
  .addEventListener('click', openRocketShop);

document.getElementById('close-shop')
  .addEventListener('click', closeRocketShop);

// ========================================
// 28. INITIAL VALUES
// ========================================

coinElement.textContent = totalCoins;

document.getElementById('shop-coins').textContent =
  totalCoins;

updateRocketAppearance();
updateControlButtons();

// ========================================
// 29. MAIN GAME LOOP
// ========================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  stars.rotation.y += delta * 0.02;

  if (
    gameStarted &&
    !isPaused &&
    !gameOver &&
    !shopOpen
  ) {
    if (invulnerable) {
      invulnerabilityTimer -= delta;

      rocket.visible =
        Math.floor(invulnerabilityTimer * 10) % 2 === 0;

      if (invulnerabilityTimer <= 0) {
        invulnerable = false;
        rocket.visible = true;
      }
    }

    moveRocket(delta);

    score += delta * 10;
    scoreElement.textContent = Math.floor(score);

    spawnTimer += delta;
    coinSpawnTimer += delta;

    if (spawnTimer >= asteroidSpawnRate) {
      createAsteroid();
      spawnTimer = 0;
    }

    if (coinSpawnTimer >= 3) {
      createCoin();
      coinSpawnTimer = 0;
    }

    updateAsteroids(delta);

    if (!gameOver) {
      updateCoins(delta);
      updateDifficulty();
    }
  }

  renderer.render(scene, camera);
}

animate();

// ========================================
// 30. WINDOW RESIZE
// ========================================

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );
});