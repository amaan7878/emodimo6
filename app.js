/**
 * emodimo6 — Arcade Controller (UI, Audio, High Scores)
 */
(function () {
  const STORAGE_KEY = "emodimo6_scores_v1";
  const games = window.EMODIMO6_GAMES || [];

  const gamesGrid = document.getElementById("gamesGrid");
  const scoresGrid = document.getElementById("scoresGrid");
  const gameStage = document.getElementById("gameStage");
  const stageGameTitle = document.getElementById("stageGameTitle");
  const stageScore = document.getElementById("stageScore");
  const stageBest = document.getElementById("stageBest");
  const stageHint = document.getElementById("stageHint");
  const stageMount = document.getElementById("stageMount");
  const midPageBannerWrap = document.getElementById("midPageBannerWrap");

  const backToGridBtn = document.getElementById("backToGridBtn");
  const restartGameBtn = document.getElementById("restartGameBtn");
  const playRandomBtn = document.getElementById("playRandomBtn");
  const resetScoresBtn = document.getElementById("resetScoresBtn");
  const soundToggle = document.getElementById("soundToggle");
  const soundIcon = document.getElementById("soundIcon");
  const closeSocialBar = document.getElementById("closeSocialBar");
  const socialBarSlot = document.getElementById("ad-slot-social-bar");

  let activeGame = null;
  let activeCleanup = null;
  let soundEnabled = true;
  let audioCtx = null;

  function loadScores() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveScores(scores) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
    } catch {
      // Ignore storage quota errors
    }
  }

  function formatBest(game, value) {
    if (value === undefined || value === null) return "—";
    return `${value} ${game.scoreUnit}`;
  }

  function updateBest(game, score) {
    const scores = loadScores();
    const prev = scores[game.id];
    const isBetter =
      prev === undefined ||
      (game.higherIsBetter ? score > prev : score < prev && score > 0);
    if (isBetter) {
      scores[game.id] = score;
      saveScores(scores);
    }
    stageBest.textContent = formatBest(game, scores[game.id]);
    renderGamesGrid();
    renderScoresGrid();
  }

  function playSfx(type) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const presets = {
        coin: { freq: 620, end: 980, dur: 0.09, wave: "sine" },
        tap: { freq: 340, end: 420, dur: 0.05, wave: "triangle" },
        flap: { freq: 280, end: 520, dur: 0.08, wave: "sine" },
        hit: { freq: 180, end: 90, dur: 0.16, wave: "sawtooth" },
        lose: { freq: 240, end: 110, dur: 0.28, wave: "square" },
        win: { freq: 520, end: 1040, dur: 0.24, wave: "triangle" }
      };
      const p = presets[type] || presets.tap;
      osc.type = p.wave;
      osc.frequency.setValueAtTime(p.freq, now);
      osc.frequency.exponentialRampToValueAtTime(p.end, now + p.dur);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + p.dur);
      osc.start(now);
      osc.stop(now + p.dur);
    } catch {
      // Audio blocked or unsupported
    }
  }

  function renderGamesGrid() {
    const scores = loadScores();
    gamesGrid.innerHTML = "";
    games.forEach((game) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "game-card";
      card.innerHTML = `
        <div class="game-card-top">
          <span class="game-icon" aria-hidden="true">${game.icon}</span>
          <span class="game-tag">${game.tag}</span>
        </div>
        <h3>${game.name}</h3>
        <p>${game.description}</p>
        <div class="game-card-footer">
          <span class="best-pill">Best: ${formatBest(game, scores[game.id])}</span>
          <span class="play-cta">Play →</span>
        </div>
      `;
      card.addEventListener("click", () => launchGame(game));
      gamesGrid.appendChild(card);
    });
  }

  function renderScoresGrid() {
    const scores = loadScores();
    scoresGrid.innerHTML = "";
    games.forEach((game) => {
      const row = document.createElement("div");
      row.className = "score-row";
      row.innerHTML = `
        <span class="score-row-left">
          <span>${game.icon}</span>
          <span>${game.name}</span>
        </span>
        <span class="score-row-val">${formatBest(game, scores[game.id])}</span>
      `;
      scoresGrid.appendChild(row);
    });
  }

  function unmountCurrentGame() {
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
    stageMount.innerHTML = "";
  }

  function launchGame(game) {
    unmountCurrentGame();
    activeGame = game;

    const scores = loadScores();
    stageGameTitle.textContent = `${game.icon} ${game.name}`;
    stageHint.textContent = game.hint;
    stageScore.textContent = "0";
    stageBest.textContent = formatBest(game, scores[game.id]);

    gameStage.classList.remove("hidden");
    midPageBannerWrap.classList.add("hidden");

    activeCleanup = game.mount(stageMount, {
      sfx: playSfx,
      setScore(val) {
        stageScore.textContent = String(val);
      },
      finishScore(val) {
        updateBest(game, val);
      }
    });

    gameStage.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function closeStage() {
    unmountCurrentGame();
    activeGame = null;
    gameStage.classList.add("hidden");
    midPageBannerWrap.classList.remove("hidden");
  }

  backToGridBtn.addEventListener("click", closeStage);
  restartGameBtn.addEventListener("click", () => {
    if (activeGame) launchGame(activeGame);
  });
  playRandomBtn.addEventListener("click", () => {
    const pick = games[Math.floor(Math.random() * games.length)];
    if (pick) launchGame(pick);
  });
  resetScoresBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    renderGamesGrid();
    renderScoresGrid();
    if (activeGame) stageBest.textContent = "—";
  });
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
  });
  if (closeSocialBar && socialBarSlot) {
    closeSocialBar.addEventListener("click", () => {
      socialBarSlot.classList.add("hidden");
    });
  }

  renderGamesGrid();
  renderScoresGrid();
})();
