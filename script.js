window.addEventListener("load", () => {
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  let grid = 20;
  let tiles;
  let snake, apple, dx, dy, score, highScore, gameOver, paused;
  let lastTime = 0;
  let speed = 120;
  let iconAngle = 0;
  let fullscreenEnabled = false;

  function resizeCanvas(w = 400, h = 400) {
    canvas.width = w;
    canvas.height = h;
    tiles = canvas.width / grid;
  }

  resizeCanvas();

  const controlBtn = {
    r: 18,
    x: 0,
    y: 0
  };

  function updateControlBtnPosition() {
    if (gameOver) {
      controlBtn.x = canvas.width / 2;
      controlBtn.y = canvas.height / 2 + 65;
    } else {
      controlBtn.x = canvas.width - 30;
      controlBtn.y = 30;
    }
  }

  function isMobile() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }

  function enterFullscreen() {
    if (!isMobile() || fullscreenEnabled) return;
    if (canvas.requestFullscreen) canvas.requestFullscreen();
    else if (canvas.webkitRequestFullscreen) canvas.webkitRequestFullscreen();
    fullscreenEnabled = true;
    setTimeout(() => resizeCanvas(window.innerWidth, window.innerHeight), 300);
  }

  function exitFullscreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
    fullscreenEnabled = false;
    resizeCanvas();
  }

  function resetGame() {
    snake = [{ x: 10, y: 10 }];
    dx = 1;
    dy = 0;
    score = 0;
    gameOver = false;
    paused = false;
    apple = spawnApple();
    iconAngle = 0;
    updateControlBtnPosition();
  }

  function spawnApple() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * tiles),
        y: Math.floor(Math.random() * tiles)
      };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y));
    return pos;
  }

  highScore = parseInt(localStorage.getItem("snakeHighScore")) || 0;

  document.addEventListener("keydown", e => {
    if (e.key === " " && !gameOver) paused = !paused;
    if (gameOver && e.key === " ") resetGame();
    if (!paused) {
      if (e.key === "ArrowUp" && dy === 0) { dx = 0; dy = -1; }
      if (e.key === "ArrowDown" && dy === 0) { dx = 0; dy = 1; }
      if (e.key === "ArrowLeft" && dx === 0) { dx = -1; dy = 0; }
      if (e.key === "ArrowRight" && dx === 0) { dx = 1; dy = 0; }
    }
  });

  let tx = 0, ty = 0;

  canvas.addEventListener("touchstart", e => {
    enterFullscreen();
    const t = e.touches[0];
    tx = t.clientX;
    ty = t.clientY;
  });

  canvas.addEventListener("touchend", e => {
    const t = e.changedTouches[0];
    const rect = canvas.getBoundingClientRect();
    const x = (t.clientX - rect.left) * (canvas.width / rect.width);
    const y = (t.clientY - rect.top) * (canvas.height / rect.height);

    if (Math.hypot(x - controlBtn.x, y - controlBtn.y) <= controlBtn.r) {
      if (gameOver) {
        resetGame();
        exitFullscreen();
      } else {
        paused = !paused;
      }
      return;
    }

    if (paused || gameOver) return;

    const dxT = t.clientX - tx;
    const dyT = t.clientY - ty;

    if (Math.abs(dxT) > Math.abs(dyT)) {
      if (dxT > 0 && dx === 0) { dx = 1; dy = 0; }
      else if (dxT < 0 && dx === 0) { dx = -1; dy = 0; }
    } else {
      if (dyT > 0 && dy === 0) { dx = 0; dy = 1; }
      else if (dyT < 0 && dy === 0) { dx = 0; dy = -1; }
    }
  });

  canvas.addEventListener("click", e => {
    enterFullscreen();
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    if (Math.hypot(x - controlBtn.x, y - controlBtn.y) <= controlBtn.r) {
      if (gameOver) {
        resetGame();
        exitFullscreen();
      } else {
        paused = !paused;
      }
    }
  });

  function update() {
    if (gameOver || paused) return;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if (head.x < 0 || head.y < 0 || head.x >= tiles || head.y >= tiles) {
      gameOver = true;
      if (score > highScore) {
        highScore = score;
        localStorage.setItem("snakeHighScore", highScore);
      }
      updateControlBtnPosition();
      return;
    }

    for (let i = 1; i < snake.length; i++) {
      if (head.x === snake[i].x && head.y === snake[i].y) {
        gameOver = true;
        if (score > highScore) {
          highScore = score;
          localStorage.setItem("snakeHighScore", highScore);
        }
        updateControlBtnPosition();
        return;
      }
    }

    snake.unshift(head);

    if (head.x === apple.x && head.y === apple.y) {
      score += 5;
      apple = spawnApple();
    } else {
      snake.pop();
    }
  }

  function drawControlButton() {
    if (gameOver) iconAngle += 0.05;

    ctx.save();
    ctx.translate(controlBtn.x, controlBtn.y);
    ctx.rotate(iconAngle);

    ctx.shadowColor = "#00ff6a";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#0b0b0b";
    ctx.beginPath();
    ctx.arc(0, 0, controlBtn.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = "#00ff6a";
    ctx.lineWidth = 3;

    if (gameOver) {
      ctx.beginPath();
      ctx.arc(0, 0, controlBtn.r - 6, Math.PI * 0.3, Math.PI * 1.7);
      ctx.stroke();
      ctx.fillStyle = "#00ff6a";
      ctx.beginPath();
      ctx.moveTo(9, -5);
      ctx.lineTo(13, -7);
      ctx.lineTo(12, -2);
      ctx.closePath();
      ctx.fill();
    } else if (paused) {
      ctx.fillStyle = "#00ff6a";
      ctx.fillRect(-6, -7, 4, 14);
      ctx.fillRect(2, -7, 4, 14);
    } else {
      ctx.fillStyle = "#00ff6a";
      ctx.beginPath();
      ctx.moveTo(-5, -9);
      ctx.lineTo(9, 0);
      ctx.lineTo(-5, 9);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function drawApple() {
    const cx = apple.x * grid + grid / 2;
    const cy = apple.y * grid + grid / 2;
    ctx.fillStyle = "#ff3333";
    ctx.beginPath();
    ctx.arc(cx, cy, grid * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#00ff6a";
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy - 4, 2, 3, Math.PI * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw() {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawApple();

    ctx.fillStyle = "#00ff6a";
    snake.forEach(p => {
      ctx.fillRect(p.x * grid + 1, p.y * grid + 1, grid - 2, grid - 2);
    });

    ctx.fillStyle = "#fff";
    ctx.font = "16px Arial";
    ctx.fillText("Score: " + score, 10, 20);
    ctx.fillText("High Score: " + highScore, 10, 40);

    if (paused && !gameOver) {
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (gameOver) {
      ctx.fillStyle = "rgba(0,0,0,0.8)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#ff3333";
      ctx.font = "32px Arial";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 40);
      ctx.fillStyle = "#fff";
      ctx.font = "16px Arial";
      ctx.fillText("Score: " + score, canvas.width / 2, canvas.height / 2 - 10);
      ctx.fillText("High Score: " + highScore, canvas.width / 2, canvas.height / 2 + 10);
      ctx.textAlign = "left";
    }

    drawControlButton();
  }

  function gameLoop(time) {
    if (time - lastTime > speed) {
      update();
      lastTime = time;
    }
    draw();
    requestAnimationFrame(gameLoop);
  }

  updateControlBtnPosition();
  resetGame();
  requestAnimationFrame(gameLoop);
});
