const STORAGE_KEY = "celebra_2027_wishes_v1";

const splashScreen = document.getElementById("splash-screen");
const splashParallax = document.getElementById("splash-parallax");
const enterSiteBtn = document.getElementById("enter-site-btn");
const mainExperience = document.getElementById("main-experience");

const heroBg = document.getElementById("hero-bg");
const toggleSceneBtn = document.getElementById("toggle-scene-btn");
const sceneLabel = document.getElementById("scene-label");
const applyBgBtns = document.querySelectorAll(".apply-bg-btn");

const soundToggleBtn = document.getElementById("sound-toggle-btn");
const soundLabel = document.getElementById("sound-label");
const launchSalvoBtn = document.getElementById("launch-salvo-btn");

const wishForm = document.getElementById("wish-form");
const wishesList = document.getElementById("wishes-list");

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");

const canvas = document.getElementById("fireworks-canvas");
const ctx = canvas.getContext("2d");

let soundEnabled = true;
let audioCtx = null;
let currentBg = "fundo_2.jpeg";
let particles = [];

// Resolução segura de entrada_2.jpeg e fundo_2.jpeg (com fallback para .jpg se necessário)
const resolvedAssets = {
  "entrada_2.jpeg": "entrada_2.jpeg",
  "fundo_2.jpeg": "fundo_2.jpeg"
};

function resolveImagePath(preferredName) {
  return new Promise((resolve) => {
    const baseName = preferredName.replace(/\.(jpeg|jpg)$/i, "");
    const uniqueCandidates = [...new Set([preferredName, `${baseName}.jpg`, `${baseName}.jpeg`])];
    let index = 0;

    function tryNext() {
      if (index >= uniqueCandidates.length) {
        resolve(preferredName);
        return;
      }

      const candidate = uniqueCandidates[index++];
      const img = new Image();
      img.onload = () => resolve(candidate);
      img.onerror = tryNext;
      img.src = candidate;
    }

    tryNext();
  });
}

function showAssetWarning(missingFiles) {
  if (!missingFiles.length || document.getElementById("asset-warning-banner")) return;

  const banner = document.createElement("div");
  banner.id = "asset-warning-banner";
  banner.setAttribute("role", "status");
  banner.style.cssText = [
    "position:fixed",
    "bottom:14px",
    "left:50%",
    "transform:translateX(-50%)",
    "z-index:80",
    "max-width:92vw",
    "padding:10px 16px",
    "border-radius:12px",
    "background:rgba(24,18,10,0.95)",
    "border:1px solid rgba(242,196,114,0.55)",
    "color:#fff0c2",
    "font-size:0.85rem",
    "box-shadow:0 12px 28px rgba(0,0,0,0.5)",
    "text-align:center"
  ].join(";");

  banner.textContent = `Coloca ${missingFiles.join(" e ")} na mesma pasta do index.html para exibir as imagens.`;
  document.body.appendChild(banner);
}

async function initImages() {
  const [entradaPath, fundoPath] = await Promise.all([
    resolveImagePath("entrada_2.jpeg"),
    resolveImagePath("fundo_2.jpeg")
  ]);

  resolvedAssets["entrada_2.jpeg"] = entradaPath;
  resolvedAssets["fundo_2.jpeg"] = fundoPath;

  if (splashParallax) {
    splashParallax.style.backgroundImage = `url("${entradaPath}")`;
  }

  currentBg = fundoPath;
  if (heroBg) {
    heroBg.style.backgroundImage = `url("${fundoPath}")`;
  }

  document.querySelectorAll('img[src="fundo_2.jpeg"]').forEach((img) => {
    img.src = fundoPath;
  });
  document.querySelectorAll('img[src="entrada_2.jpeg"]').forEach((img) => {
    img.src = entradaPath;
  });

  const missing = [];

  await Promise.all([
    new Promise((res) => {
      const checkEntrada = new Image();
      checkEntrada.onload = res;
      checkEntrada.onerror = () => {
        missing.push("entrada_2.jpeg");
        res();
      };
      checkEntrada.src = entradaPath;
    }),
    new Promise((res) => {
      const checkFundo = new Image();
      checkFundo.onload = res;
      checkFundo.onerror = () => {
        missing.push("fundo_2.jpeg");
        res();
      };
      checkFundo.src = fundoPath;
    })
  ]);

  if (missing.length) {
    showAssetWarning(missing);
  }
}

initImages();

// Parallax suave na tela inicial (entrada_2.jpeg)
window.addEventListener("mousemove", (event) => {
  if (!splashParallax || splashScreen.classList.contains("is-leaving")) return;
  const xNorm = (event.clientX / window.innerWidth - 0.5) * -18;
  const yNorm = (event.clientY / window.innerHeight - 0.5) * -18;
  splashParallax.style.transform = `scale(1.06) translate(${xNorm}px, ${yNorm}px)`;
});

// Áudio sintetizado leve via Web Audio API
function playFireworkSound() {
  if (!soundEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(220 + Math.random() * 140, now);
  osc.frequency.exponentialRampToValueAtTime(52, now + 0.35);

  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 0.38);
}

soundToggleBtn.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
  soundLabel.textContent = soundEnabled ? "Ligado" : "Mudo";
});

// Entrar no site principal
enterSiteBtn.addEventListener("click", () => {
  splashScreen.classList.add("is-leaving");
  mainExperience.classList.remove("is-hidden");
  resizeCanvas();
  launchSalvo(4);
  playFireworkSound();
});

// Alternar entre fundo_2.jpeg e entrada_2.jpeg
function setHeroBackground(imageKey, labelText) {
  const resolved = resolvedAssets[imageKey] || imageKey;
  currentBg = resolved;
  heroBg.style.backgroundImage = `url("${resolved}")`;
  sceneLabel.textContent = labelText;
}

toggleSceneBtn.addEventListener("click", () => {
  if (currentBg === resolvedAssets["fundo_2.jpeg"]) {
    setHeroBackground("entrada_2.jpeg", "Virada 2027");
  } else {
    setHeroBackground("fundo_2.jpeg", "Fundo Oficial");
  }
});

applyBgBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const bg = btn.dataset.bg;
    const name = btn.dataset.name;
    setHeroBackground(bg, name);
    document.querySelector(".hero-section").scrollIntoView({ behavior: "smooth" });
    launchSalvo(3);
  });
});

// Contagem regressiva para 1 de janeiro de 2027 (00:00:00 -03:00)
const target2027 = new Date("2027-01-01T00:00:00-03:00").getTime();

function updateCountdown() {
  const now = Date.now();
  const diff = Math.max(0, target2027 - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  daysEl.textContent = String(days).padStart(2, "0");
  hoursEl.textContent = String(hours).padStart(2, "0");
  minutesEl.textContent = String(minutes).padStart(2, "0");
  secondsEl.textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);

// Fogos de artifício no canvas
function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);

const palette = ["#fff0c2", "#e5b254", "#ffd166", "#5ce1e6", "#ff9f1c", "#ffffff"];

function spawnFirework(x, y) {
  const count = 42;
  const color = palette[Math.floor(Math.random() * palette.length)];

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
    const speed = 1.6 + Math.random() * 4.4;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: 0.014 + Math.random() * 0.014,
      size: 1.8 + Math.random() * 2.2,
      color: i % 5 === 0 ? "#fff0c2" : color
    });
  }

  playFireworkSound();
}

function launchSalvo(bursts = 5) {
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;

  for (let i = 0; i < bursts; i++) {
    setTimeout(() => {
      const x = width * (0.18 + Math.random() * 0.64);
      const y = height * (0.16 + Math.random() * 0.36);
      spawnFirework(x, y);
    }, i * 220);
  }
}

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  spawnFirework(x, y);
});

launchSalvoBtn.addEventListener("click", () => launchSalvo(5));

function renderFireworks() {
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;

  ctx.clearRect(0, 0, width, height);

  particles = particles.filter((p) => p.alpha > 0.02);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.045;
    p.vx *= 0.988;
    p.alpha -= p.decay;

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  }

  requestAnimationFrame(renderFireworks);
}

resizeCanvas();
renderFireworks();

// Mural de desejos com localStorage
const defaultWishes = [
  {
    name: "Equipe AvançaTech",
    theme: "Inovação",
    message: "Que 2027 traga novos projetos, aprendizagem contínua e conquistas compartilhadas!"
  },
  {
    name: "Fundação Paulistana",
    theme: "Conhecimento",
    message: "Seguimos juntos por educação, tecnologia e cultura transformando futuros."
  }
];

function getWishes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return defaultWishes;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length ? parsed : defaultWishes;
  } catch {
    return defaultWishes;
  }
}

function saveWishes(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignora caso o armazenamento local esteja indisponível
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderWishes() {
  const wishes = getWishes();
  wishesList.innerHTML = wishes
    .map(
      (item) => `
        <article class="wish-card">
          <div class="wish-top">
            <span class="wish-author">${escapeHtml(item.name)}</span>
            <span class="wish-badge">${escapeHtml(item.theme)}</span>
          </div>
          <p class="wish-text">${escapeHtml(item.message)}</p>
        </article>
      `
    )
    .join("");
}

wishForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const nameInput = document.getElementById("wish-name");
  const themeInput = document.getElementById("wish-theme");
  const messageInput = document.getElementById("wish-message");

  const name = nameInput.value.trim();
  const theme = themeInput.value;
  const message = messageInput.value.trim();

  if (!name || !message) return;

  const updated = [{ name, theme, message }, ...getWishes()];
  saveWishes(updated);
  renderWishes();
  launchSalvo(2);

  nameInput.value = "";
  messageInput.value = "";
  nameInput.focus();
});

renderWishes();