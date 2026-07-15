const audio = document.querySelector("[data-audio]");
const musicButton = document.querySelector("[data-music-button]");
const musicLabel = document.querySelector("[data-music-label]");
const stage = document.querySelector("[data-game-stage]");
const startButton = document.querySelector("[data-start]");
const restartButton = document.querySelector("[data-restart]");
const scoreText = document.querySelector("[data-score]");
const prize = document.querySelector("[data-prize]");

const targetScore = 12;
let score = 0;
let gameActive = false;
let spawnTimer = null;
let endTimer = null;

musicButton.addEventListener("click", async () => {
  if (audio.paused) {
    try {
      await audio.play();
      musicButton.classList.add("is-playing");
      musicLabel.textContent = "pause the song";
      musicButton.setAttribute("aria-label", "Pause On Melancholy Hill");
    } catch (error) {
      musicLabel.textContent = "tap once more";
    }
    return;
  }

  audio.pause();
  musicButton.classList.remove("is-playing");
  musicLabel.textContent = "play the song";
  musicButton.setAttribute("aria-label", "Play On Melancholy Hill");
});

audio.addEventListener("ended", () => {
  musicButton.classList.remove("is-playing");
  musicLabel.textContent = "play the song";
});

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);
stage.addEventListener("pointerdown", catchNearestPetal);

function startGame() {
  clearGame();
  score = 0;
  gameActive = true;
  scoreText.textContent = "0";
  prize.hidden = true;
  startButton.hidden = true;

  spawnPetal();
  spawnTimer = window.setInterval(spawnPetal, 780);
}

function spawnPetal() {
  if (!gameActive) {
    return;
  }

  const petal = document.createElement("button");
  const stageWidth = stage.clientWidth;
  const left = Math.max(8, Math.random() * (stageWidth - 84));
  const duration = 5.6 + Math.random() * 1.4;
  let caught = false;

  petal.type = "button";
  petal.className = "falling-petal";
  petal.style.left = `${left}px`;
  petal.style.animationDuration = `${duration}s`;
  petal.setAttribute("aria-label", "Catch petal");

  const collect = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (caught) {
      return;
    }
    caught = true;
    catchPetal(petal);
  };

  petal.addEventListener("pointerdown", collect);
  petal.addEventListener("click", collect);
  petal.addEventListener("animationend", () => petal.remove(), { once: true });

  stage.appendChild(petal);
}

function catchPetal(petal) {
  if (!gameActive) {
    return;
  }

  petal.remove();
  score += 1;
  scoreText.textContent = String(score);

  if (score >= targetScore) {
    winGame();
  }
}

function catchNearestPetal(event) {
  if (!gameActive || event.target.closest(".falling-petal")) {
    return;
  }

  const petals = Array.from(stage.querySelectorAll(".falling-petal"));
  const nearest = petals
    .map((petal) => {
      const rect = petal.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const distance = Math.hypot(event.clientX - x, event.clientY - y);
      return { petal, distance };
    })
    .sort((a, b) => a.distance - b.distance)[0];

  if (nearest && nearest.distance < 120) {
    catchPetal(nearest.petal);
  }
}

function winGame() {
  gameActive = false;
  window.clearInterval(spawnTimer);
  window.clearTimeout(endTimer);
  stage.querySelectorAll(".falling-petal").forEach((petal) => petal.remove());
  startButton.hidden = false;
  startButton.textContent = "play again";
  prize.hidden = false;
  prize.scrollIntoView({ behavior: "smooth", block: "center" });
}

function clearGame() {
  window.clearInterval(spawnTimer);
  window.clearTimeout(endTimer);
  stage.querySelectorAll(".falling-petal").forEach((petal) => petal.remove());
}
