/**
 * emodimo6 — 6 Fun Playable Mini-Games
 * Each game returns a cleanup() function so switching or restarting never leaks loops or listeners.
 */
window.EMODIMO6_GAMES = [
  {
    id: "emoji-catch",
    name: "Emoji Catch",
    icon: "🧺",
    tag: "Arcade",
    description: "Catch falling treats to build combos and dodge the bombs before your lives run out.",
    hint: "Move with Mouse, Touch/Drag, or Arrow Keys / A & D. Catch emojis, avoid 💣!",
    scoreUnit: "pts",
    higherIsBetter: true,
    mount(container, api) {
      const wrap = document.createElement("div");
      wrap.className = "game-canvas-wrap";

      const canvas = document.createElement("canvas");
      canvas.className = "game-canvas";
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext("2d");

      const status = document.createElement("div");
      status.className = "status-banner";

      wrap.appendChild(canvas);
      wrap.appendChild(status);
      container.appendChild(wrap);

      const goodEmojis = ["🍕", "🍩", "🍓", "⭐", "💎", "🎮", "🍉"];
      let basketX = canvas.width / 2;
      const basketW = 84;
      const basketH = 18;
      let items = [];
      let score = 0;
      let lives = 3;
      let combo = 0;
      let spawnTimer = 0;
      let running = true;
      let keys = { left: false, right: false };
      let rafId = null;
      let lastTime = performance.now();

      function spawnItem() {
        const isBomb = Math.random() < Math.min(0.32, 0.14 + score * 0.002);
        items.push({
          x: 24 + Math.random() * (canvas.width - 48),
          y: -24,
          speed: 135 + Math.random() * 85 + Math.min(180, score * 1.8),
          emoji: isBomb ? "💣" : goodEmojis[Math.floor(Math.random() * goodEmojis.length)],
          isBomb,
          size: 28
        });
      }

      function onKeyDown(e) {
        if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = true;
        if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = true;
      }
      function onKeyUp(e) {
        if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = false;
        if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = false;
      }
      function setBasketFromClientX(clientX) {
        const rect = canvas.getBoundingClientRect();
        const scale = canvas.width / rect.width;
        basketX = Math.max(basketW / 2, Math.min(canvas.width - basketW / 2, (clientX - rect.left) * scale));
      }
      function onPointerMove(e) {
        setBasketFromClientX(e.clientX);
      }

      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerdown", onPointerMove);

      function endGame() {
        running = false;
        status.textContent = `Game Over! Final score: ${score} — Hit Restart to play again.`;
        api.sfx("lose");
        api.finishScore(score);
      }

      function loop(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        ctx.fillStyle = "#0a1020";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Subtle grid lines
        ctx.strokeStyle = "rgba(99,102,241,0.08)";
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 40) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 40) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }

        if (running) {
          const moveSpeed = 360;
          if (keys.left) basketX -= moveSpeed * dt;
          if (keys.right) basketX += moveSpeed * dt;
          basketX = Math.max(basketW / 2, Math.min(canvas.width - basketW / 2, basketX));

          spawnTimer -= dt;
          if (spawnTimer <= 0) {
            spawnItem();
            spawnTimer = Math.max(0.28, 0.72 - score * 0.005);
          }

          const basketY = canvas.height - 34;
          for (let i = items.length - 1; i >= 0; i--) {
            const it = items[i];
            it.y += it.speed * dt;

            const hitX = Math.abs(it.x - basketX) < basketW / 2 + 12;
            const hitY = it.y + 12 >= basketY && it.y - 12 <= basketY + basketH;

            if (hitX && hitY) {
              items.splice(i, 1);
              if (it.isBomb) {
                lives -= 1;
                combo = 0;
                api.sfx("hit");
                status.textContent = lives > 0 ? "Boom! Watch out for bombs!" : "";
                if (lives <= 0) endGame();
              } else {
                combo += 1;
                const gain = 10 + Math.min(20, combo * 2);
                score += gain;
                api.setScore(score);
                api.sfx("coin");
                if (combo >= 3) {
                  status.textContent = `${combo}x Combo! +${gain}`;
                } else {
                  status.textContent = "";
                }
              }
              continue;
            }

            if (it.y > canvas.height + 24) {
              items.splice(i, 1);
              if (!it.isBomb) {
                combo = 0;
              }
            }
          }
        }

        // Draw falling items
        ctx.font = "28px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        items.forEach((it) => {
          ctx.fillText(it.emoji, it.x, it.y);
        });

        // Draw basket
        const bx = basketX - basketW / 2;
        const by = canvas.height - 34;
        const grad = ctx.createLinearGradient(bx, by, bx + basketW, by);
        grad.addColorStop(0, "#6366f1");
        grad.addColorStop(1, "#22d3ee");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(bx, by, basketW, basketH, 9);
        ctx.fill();

        // Draw HUD
        ctx.fillStyle = "#f1f5f9";
        ctx.font = "700 15px 'Outfit', sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("Lives: " + "❤️".repeat(Math.max(0, lives)), 14, 22);

        if (running) {
          rafId = requestAnimationFrame(loop);
        }
      }

      api.setScore(0);
      rafId = requestAnimationFrame(loop);

      return () => {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerdown", onPointerMove);
      };
    }
  },

  {
    id: "neon-snake",
    name: "Neon Snake",
    icon: "🐍",
    tag: "Classic",
    description: "Eat glowing energy orbs to grow your snake. Fast, smooth, and mobile-friendly.",
    hint: "Use Arrow Keys / WASD on desktop or the D-pad buttons on mobile.",
    scoreUnit: "pts",
    higherIsBetter: true,
    mount(container, api) {
      const wrap = document.createElement("div");
      wrap.className = "game-canvas-wrap";

      const canvas = document.createElement("canvas");
      canvas.className = "game-canvas";
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext("2d");

      const dpad = document.createElement("div");
      dpad.className = "dpad";
      dpad.innerHTML = `
        <button type="button" class="up" data-dir="up" aria-label="Up">▲</button>
        <button type="button" class="left" data-dir="left" aria-label="Left">◀</button>
        <button type="button" class="down" data-dir="down" aria-label="Down">▼</button>
        <button type="button" class="right" data-dir="right" aria-label="Right">▶</button>
      `;

      const status = document.createElement("div");
      status.className = "status-banner";

      wrap.appendChild(canvas);
      wrap.appendChild(dpad);
      wrap.appendChild(status);
      container.appendChild(wrap);

      const grid = 20;
      const cell = canvas.width / grid;
      let snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
      let dir = { x: 1, y: 0 };
      let nextDir = { x: 1, y: 0 };
      let food = spawnFood();
      let score = 0;
      let speedMs = 125;
      let alive = true;
      let timerId = null;

      function spawnFood() {
        while (true) {
          const p = {
            x: Math.floor(Math.random() * grid),
            y: Math.floor(Math.random() * grid)
          };
          if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p;
        }
      }

      function setDirection(name) {
        if (name === "up" && dir.y === 0) nextDir = { x: 0, y: -1 };
        if (name === "down" && dir.y === 0) nextDir = { x: 0, y: 1 };
        if (name === "left" && dir.x === 0) nextDir = { x: -1, y: 0 };
        if (name === "right" && dir.x === 0) nextDir = { x: 1, y: 0 };
      }

      function onKeyDown(e) {
        const k = e.key.toLowerCase();
        if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
          e.preventDefault();
        }
        if (k === "arrowup" || k === "w") setDirection("up");
        if (k === "arrowdown" || k === "s") setDirection("down");
        if (k === "arrowleft" || k === "a") setDirection("left");
        if (k === "arrowright" || k === "d") setDirection("right");
      }

      function onDpadClick(e) {
        const btn = e.target.closest("button[data-dir]");
        if (btn) setDirection(btn.dataset.dir);
      }

      window.addEventListener("keydown", onKeyDown, { passive: false });
      dpad.addEventListener("click", onDpadClick);

      function draw() {
        ctx.fillStyle = "#0a1020";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Subtle grid
        ctx.strokeStyle = "rgba(148,163,184,0.06)";
        for (let i = 0; i <= grid; i++) {
          ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, canvas.height); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(canvas.width, i * cell); ctx.stroke();
        }

        // Food
        ctx.fillStyle = "#fb7185";
        ctx.shadowColor = "#fb7185";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Snake
        snake.forEach((seg, idx) => {
          ctx.fillStyle = idx === 0 ? "#22d3ee" : `rgba(99, 102, 241, ${Math.max(0.45, 1 - idx * 0.03)})`;
          ctx.beginPath();
          ctx.roundRect(seg.x * cell + 2, seg.y * cell + 2, cell - 4, cell - 4, 5);
          ctx.fill();
        });
      }

      function tick() {
        if (!alive) return;
        dir = nextDir;
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

        if (
          head.x < 0 || head.x >= grid || head.y < 0 || head.y >= grid ||
          snake.some((s) => s.x === head.x && s.y === head.y)
        ) {
          alive = false;
          status.textContent = `Crashed! Score: ${score} — Hit Restart to play again.`;
          api.sfx("lose");
          api.finishScore(score);
          draw();
          return;
        }

        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          score += 10;
          api.setScore(score);
          api.sfx("coin");
          food = spawnFood();
          speedMs = Math.max(68, speedMs - 3);
        } else {
          snake.pop();
        }

        draw();
        timerId = setTimeout(tick, speedMs);
      }

      api.setScore(0);
      draw();
      timerId = setTimeout(tick, speedMs);

      return () => {
        if (timerId) clearTimeout(timerId);
        window.removeEventListener("keydown", onKeyDown);
        dpad.removeEventListener("click", onDpadClick);
      };
    }
  },

  {
    id: "flappy-spark",
    name: "Flappy Spark",
    icon: "✨",
    tag: "Reflex",
    description: "Tap or press Space to keep your glowing spark soaring through neon gates.",
    hint: "Click / Tap inside the game or press Spacebar to flap.",
    scoreUnit: "pts",
    higherIsBetter: true,
    mount(container, api) {
      const wrap = document.createElement("div");
      wrap.className = "game-canvas-wrap";

      const canvas = document.createElement("canvas");
      canvas.className = "game-canvas";
      canvas.width = 420;
      canvas.height = 420;
      const ctx = canvas.getContext("2d");

      const status = document.createElement("div");
      status.className = "status-banner";
      status.textContent = "Tap or press Space to start!";

      wrap.appendChild(canvas);
      wrap.appendChild(status);
      container.appendChild(wrap);

      let started = false;
      let alive = true;
      let y = canvas.height / 2;
      let vy = 0;
      const gravity = 860;
      const jump = -295;
      const x = 100;
      const r = 13;
      let pipes = [];
      let pipeTimer = 0;
      let score = 0;
      let rafId = null;
      let lastTime = performance.now();

      function flap() {
        if (!alive) return;
        if (!started) {
          started = true;
          status.textContent = "";
        }
        vy = jump;
        api.sfx("flap");
      }

      function onKeyDown(e) {
        if (e.code === "Space" || e.key === "ArrowUp") {
          e.preventDefault();
          flap();
        }
      }

      window.addEventListener("keydown", onKeyDown, { passive: false });
      canvas.addEventListener("pointerdown", flap);

      function spawnPipe() {
        const gap = 128;
        const minTop = 54;
        const maxTop = canvas.height - gap - 54;
        const topH = minTop + Math.random() * (maxTop - minTop);
        pipes.push({ x: canvas.width + 10, w: 56, topH, gap, passed: false });
      }

      function loop(now) {
        const dt = Math.min(0.04, (now - lastTime) / 1000);
        lastTime = now;

        ctx.fillStyle = "#0a1020";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Background stars
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        for (let i = 0; i < 18; i++) {
          const sx = (i * 73) % canvas.width;
          const sy = (i * 97) % canvas.height;
          ctx.fillRect(sx, sy, 2, 2);
        }

        if (started && alive) {
          vy += gravity * dt;
          y += vy * dt;

          pipeTimer -= dt;
          if (pipeTimer <= 0) {
            spawnPipe();
            pipeTimer = 1.45;
          }

          for (let i = pipes.length - 1; i >= 0; i--) {
            const p = pipes[i];
            p.x -= 165 * dt;

            if (!p.passed && p.x + p.w < x - r) {
              p.passed = true;
              score += 1;
              api.setScore(score);
              api.sfx("coin");
            }

            const hitX = x + r > p.x && x - r < p.x + p.w;
            const hitY = y - r < p.topH || y + r > p.topH + p.gap;
            if (hitX && hitY) {
              alive = false;
              status.textContent = `Bonk! Score: ${score} — Hit Restart to fly again.`;
              api.sfx("lose");
              api.finishScore(score);
            }

            if (p.x + p.w < -20) pipes.splice(i, 1);
          }

          if (y - r < 0 || y + r > canvas.height) {
            alive = false;
            status.textContent = `Game Over! Score: ${score} — Hit Restart to fly again.`;
            api.sfx("lose");
            api.finishScore(score);
          }
        }

        // Draw pipes
        pipes.forEach((p) => {
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(p.x, -4, p.w, p.topH + 4, 8);
          ctx.fill();
          ctx.stroke();

          const botY = p.topH + p.gap;
          ctx.beginPath();
          ctx.roundRect(p.x, botY, p.w, canvas.height - botY + 4, 8);
          ctx.fill();
          ctx.stroke();
        });

        // Draw spark
        ctx.save();
        ctx.fillStyle = "#fbbf24";
        ctx.shadowColor = "#fbbf24";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (alive) rafId = requestAnimationFrame(loop);
      }

      api.setScore(0);
      rafId = requestAnimationFrame(loop);

      return () => {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener("keydown", onKeyDown);
        canvas.removeEventListener("pointerdown", flap);
      };
    }
  },

  {
    id: "memory-flip",
    name: "Memory Flip",
    icon: "🧠",
    tag: "Puzzle",
    description: "Flip cards and match all 8 emoji pairs in the fewest possible moves.",
    hint: "Click cards to reveal pairs. Fewer moves = higher score!",
    scoreUnit: "pts",
    higherIsBetter: true,
    mount(container, api) {
      const wrap = document.createElement("div");
      wrap.className = "game-canvas-wrap";

      const meta = document.createElement("div");
      meta.className = "memory-meta";

      const board = document.createElement("div");
      board.className = "memory-board";

      const status = document.createElement("div");
      status.className = "status-banner";

      wrap.appendChild(meta);
      wrap.appendChild(board);
      wrap.appendChild(status);
      container.appendChild(wrap);

      const icons = ["🚀", "🦊", "🍩", "⚡", "🎧", "🌈", "🎲", "🔥"];
      const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
      let flipped = [];
      let matched = 0;
      let moves = 0;
      let locked = false;

      function updateMeta() {
        meta.textContent = `Moves: ${moves}   ·   Pairs: ${matched}/${icons.length}`;
      }

      deck.forEach((icon) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "memory-card";
        btn.textContent = "?";
        btn.dataset.icon = icon;
        btn.addEventListener("click", () => {
          if (locked || btn.classList.contains("flipped") || btn.classList.contains("matched")) return;
          btn.classList.add("flipped");
          btn.textContent = icon;
          api.sfx("tap");
          flipped.push(btn);

          if (flipped.length === 2) {
            moves += 1;
            updateMeta();
            const [a, b] = flipped;
            if (a.dataset.icon === b.dataset.icon) {
              a.classList.add("matched");
              b.classList.add("matched");
              flipped = [];
              matched += 1;
              api.sfx("coin");
              const currentScore = Math.max(0, 1000 - moves * 25 + matched * 20);
              api.setScore(currentScore);
              updateMeta();
              if (matched === icons.length) {
                const finalScore = Math.max(100, 1200 - moves * 35);
                api.setScore(finalScore);
                api.finishScore(finalScore);
                api.sfx("win");
                status.textContent = `Matched all pairs in ${moves} moves! Score: ${finalScore}`;
              }
            } else {
              locked = true;
              setTimeout(() => {
                a.classList.remove("flipped");
                b.classList.remove("flipped");
                a.textContent = "?";
                b.textContent = "?";
                flipped = [];
                locked = false;
              }, 620);
            }
          }
        });
        board.appendChild(btn);
      });

      api.setScore(0);
      updateMeta();

      return () => {};
    }
  },

  {
    id: "reaction-tap",
    name: "Reaction Tap",
    icon: "⚡",
    tag: "Speed",
    description: "Wait for green, then tap instantly! Test your reflexes across 5 quick rounds.",
    hint: "Click the box to begin. Don't tap while it's red!",
    scoreUnit: "ms",
    higherIsBetter: false,
    mount(container, api) {
      const wrap = document.createElement("div");
      wrap.className = "game-canvas-wrap";

      const box = document.createElement("div");
      box.className = "reaction-box";
      const title = document.createElement("h3");
      const sub = document.createElement("p");
      box.appendChild(title);
      box.appendChild(sub);

      const status = document.createElement("div");
      status.className = "status-banner";

      wrap.appendChild(box);
      wrap.appendChild(status);
      container.appendChild(wrap);

      let state = "idle"; // idle | waiting | ready | result | done
      let startTime = 0;
      let timerId = null;
      let times = [];
      const maxRounds = 5;

      function setView(cls, t, s) {
        box.className = "reaction-box " + (cls || "");
        title.textContent = t;
        sub.textContent = s;
      }

      function startRound() {
        state = "waiting";
        setView("waiting", "Wait for green...", `Round ${times.length + 1} of ${maxRounds}`);
        const delay = 1200 + Math.random() * 2400;
        timerId = setTimeout(() => {
          state = "ready";
          startTime = performance.now();
          setView("ready", "TAP NOW!", "Go! Go! Go!");
        }, delay);
      }

      box.addEventListener("pointerdown", () => {
        if (state === "idle" || state === "result") {
          startRound();
          return;
        }
        if (state === "waiting") {
          clearTimeout(timerId);
          state = "result";
          api.sfx("hit");
          setView("", "Too soon!", "Tap to retry this round.");
          return;
        }
        if (state === "ready") {
          const ms = Math.round(performance.now() - startTime);
          times.push(ms);
          api.sfx("coin");
          if (times.length >= maxRounds) {
            const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
            state = "done";
            api.setScore(avg);
            api.finishScore(avg);
            api.sfx("win");
            setView("", `${avg} ms avg`, `Rounds: ${times.join(", ")} ms`);
            status.textContent = "Awesome reflexes! Hit Restart to try beating your best.";
          } else {
            state = "result";
            api.setScore(ms);
            setView("", `${ms} ms`, "Tap to continue to the next round.");
          }
          return;
        }
      });

      api.setScore(0);
      setView("", "Tap to Start", "5 quick rounds. Lower ms is better!");

      return () => {
        if (timerId) clearTimeout(timerId);
      };
    }
  },

  {
    id: "tic-tac-toe",
    name: "Tic-Tac-Toe AI",
    icon: "❌",
    tag: "Strategy",
    description: "Classic 3×3 battle against a smart AI or pass-and-play with a friend.",
    hint: "Get 3 in a row to win. Beat the AI to earn +1 win!",
    scoreUnit: "wins",
    higherIsBetter: true,
    mount(container, api) {
      const wrap = document.createElement("div");
      wrap.className = "ttt-wrap";

      const modes = document.createElement("div");
      modes.className = "ttt-modes";
      modes.innerHTML = `
        <button type="button" class="btn btn-primary btn-sm" data-mode="ai">vs AI</button>
        <button type="button" class="btn btn-secondary btn-sm" data-mode="pvp">2 Player</button>
      `;

      const status = document.createElement("div");
      status.className = "ttt-status";

      const boardEl = document.createElement("div");
      boardEl.className = "ttt-board";

      const nextRoundBtn = document.createElement("button");
      nextRoundBtn.type = "button";
      nextRoundBtn.className = "btn btn-secondary btn-sm";
      nextRoundBtn.textContent = "Next Round";

      wrap.appendChild(modes);
      wrap.appendChild(status);
      wrap.appendChild(boardEl);
      wrap.appendChild(nextRoundBtn);
      container.appendChild(wrap);

      const winLines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
      ];

      let mode = "ai";
      let board = Array(9).fill("");
      let turn = "X";
      let over = false;
      let sessionWins = 0;

      function getWinner(b) {
        for (const line of winLines) {
          const [a, c, d] = line;
          if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line };
        }
        return b.every(Boolean) ? { winner: "draw", line: [] } : null;
      }

      function minimax(b, isMax) {
        const res = getWinner(b);
        if (res) {
          if (res.winner === "O") return 10;
          if (res.winner === "X") return -10;
          return 0;
        }
        let best = isMax ? -Infinity : Infinity;
        for (let i = 0; i < 9; i++) {
          if (!b[i]) {
            b[i] = isMax ? "O" : "X";
            const score = minimax(b, !isMax);
            b[i] = "";
            best = isMax ? Math.max(best, score) : Math.min(best, score);
          }
        }
        return best;
      }

      function aiMove() {
        if (over) return;
        let move = -1;
        // Occasional forgiving move so players can actually win!
        if (Math.random() < 0.25) {
          const empty = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
          move = empty[Math.floor(Math.random() * empty.length)];
        } else {
          let bestScore = -Infinity;
          for (let i = 0; i < 9; i++) {
            if (!board[i]) {
              board[i] = "O";
              const s = minimax(board, false);
              board[i] = "";
              if (s > bestScore) {
                bestScore = s;
                move = i;
              }
            }
          }
        }
        if (move >= 0) playCell(move);
      }

      function render(winLine = []) {
        boardEl.innerHTML = "";
        board.forEach((val, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "ttt-cell" + (val ? ` ${val.toLowerCase()}` : "") + (winLine.includes(idx) ? " win" : "");
          btn.textContent = val;
          btn.disabled = over || Boolean(val);
          btn.addEventListener("click", () => {
            if (mode === "ai" && turn === "O") return;
            playCell(idx);
            if (mode === "ai" && !over && turn === "O") {
              setTimeout(aiMove, 220);
            }
          });
          boardEl.appendChild(btn);
        });
      }

      function playCell(idx) {
        if (over || board[idx]) return;
        board[idx] = turn;
        api.sfx("tap");
        const res = getWinner(board);
        if (res) {
          over = true;
          if (res.winner === "draw") {
            status.textContent = "It's a draw!";
          } else {
            status.textContent = `${res.winner} wins!`;
            if (res.winner === "X") {
              sessionWins += 1;
              api.setScore(sessionWins);
              api.finishScore(sessionWins);
              api.sfx("win");
            } else {
              api.sfx("lose");
            }
          }
          render(res.line);
          return;
        }
        turn = turn === "X" ? "O" : "X";
        status.textContent = `${turn}'s turn`;
        render();
      }

      function resetRound() {
        board = Array(9).fill("");
        turn = "X";
        over = false;
        status.textContent = "X's turn";
        render();
      }

      modes.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-mode]");
        if (!btn) return;
        mode = btn.dataset.mode;
        modes.querySelectorAll("button").forEach((b) => {
          b.className = b.dataset.mode === mode ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
        });
        resetRound();
      });

      nextRoundBtn.addEventListener("click", resetRound);

      api.setScore(0);
      resetRound();

      return () => {};
    }
  }
];
