// ===== 1. Minimalist Snowfall & Sparkle Burst =====
const canvas = document.getElementById("snowCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

let width = window.innerWidth;
let height = window.innerHeight;

if (canvas && ctx) {
  canvas.width = width;
  canvas.height = height;
}

const flakeCount = window.innerWidth < 520 ? 50 : 85;
const snowflakes = Array.from({ length: flakeCount }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  r: Math.random() * 2.4 + 0.8,
  vy: Math.random() * 0.9 + 0.35,
  vx: (Math.random() - 0.5) * 0.4,
  a: Math.random() * 0.55 + 0.2,
}));

window.addEventListener("resize", () => {
  width = window.innerWidth;
  height = window.innerHeight;
  if (canvas) {
    canvas.width = width;
    canvas.height = height;
  }
  snowflakes.forEach((f) => {
    if (f.x > width) f.x = Math.random() * width;
    if (f.y > height) f.y = Math.random() * height;
  });
});

const sparkles = [];

function burstSparkles(cx, cy, count = 55) {
  const palette = ["#F5D061", "#FFF3B0", "#FFFFFF", "#8CE99A"];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 4.5 + 1.2;
    sparkles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      r: Math.random() * 3 + 1.2,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1,
      decay: Math.random() * 0.016 + 0.01,
    });
  }
}

function animate() {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, width, height);

  snowflakes.forEach((f) => {
    f.y += f.vy;
    f.x += f.vx;
    if (f.y > height) {
      f.y = -5;
      f.x = Math.random() * width;
    }
    if (f.x > width) f.x = 0;
    if (f.x < 0) f.x = width;

    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${f.a})`;
    ctx.fill();
  });

  for (let i = sparkles.length - 1; i >= 0; i--) {
    const s = sparkles[i];
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.06;
    s.alpha -= s.decay;

    if (s.alpha <= 0) {
      sparkles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = s.alpha;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  requestAnimationFrame(animate);
}
animate();

// ===== 2. Music Control + Mobile Autoplay Unlock =====
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const trackTitle = bgMusic?.dataset.trackLabel || "Santa Tell Me";
let audioUnavailable = false;
let userPaused = false;

function syncMusicUI(playing) {
  if (!musicToggle || !musicLabel) return;
  musicToggle.classList.toggle("playing", playing);
  if (audioUnavailable) {
    musicLabel.textContent = "Audio unavailable";
    return;
  }
  musicLabel.textContent = playing
    ? `${trackTitle} • Playing`
    : `Tap to Play: ${trackTitle}`;
}

async function playMusic() {
  if (!bgMusic || audioUnavailable) return;
  try {
    await bgMusic.play();
    userPaused = false;
    syncMusicUI(true);
  } catch (err) {
    syncMusicUI(false);
  }
}

function pauseMusic() {
  if (!bgMusic) return;
  userPaused = true;
  bgMusic.pause();
  syncMusicUI(false);
}

function toggleMusic() {
  if (!bgMusic) return;
  if (bgMusic.paused) {
    playMusic();
  } else {
    pauseMusic();
  }
}

if (bgMusic) {
  syncMusicUI(false);
  bgMusic.addEventListener("error", () => {
    audioUnavailable = true;
    syncMusicUI(false);
  });
  bgMusic.addEventListener("pause", () => syncMusicUI(false));
  bgMusic.addEventListener("play", () => {
    userPaused = false;
    syncMusicUI(true);
  });

  // Attempt autoplay on load (works on some desktop browsers)
  window.addEventListener("DOMContentLoaded", () => {
    playMusic();
  });

  // Unlock playback on first touch/click on mobile if browser blocked autoplay
  const unlockAudio = () => {
    if (!userPaused && bgMusic.paused && !audioUnavailable) {
      playMusic();
    }
  };
  document.addEventListener("pointerdown", unlockAudio, { once: true, passive: true });
}

if (musicToggle) {
  musicToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMusic();
  });
}

// ===== 3. Card Open / Close (Main Page) =====
const introBox = document.getElementById("introBox");
const greetingCard = document.getElementById("greetingCard");
const openCardBtn = document.getElementById("openCardBtn");
const closeCardBtn = document.getElementById("closeCardBtn");

if (openCardBtn && introBox && greetingCard) {
  openCardBtn.addEventListener("click", () => {
    introBox.classList.add("hidden");
    greetingCard.classList.remove("hidden");
    const rect = greetingCard.getBoundingClientRect();
    burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 65);
    playMusic();
  });
}

if (closeCardBtn && introBox && greetingCard) {
  closeCardBtn.addEventListener("click", () => {
    greetingCard.classList.add("hidden");
    introBox.classList.remove("hidden");
  });
}

// ===== 4. Single Mode Card Interaction =====
const singleCard = document.getElementById("singleCard");
if (singleCard) {
  const rect = singleCard.getBoundingClientRect();
  burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 35);

  singleCard.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    if (bgMusic && bgMusic.paused && !audioUnavailable && !userPaused) {
      playMusic();
    }
  });
}