const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Paddle and Ball Settings
const paddleWidth = 12, paddleHeight = 80;
const ballSize = 14;
const playerX = 10;
const aiX = canvas.width - paddleWidth - 10;

let playerY = (canvas.height - paddleHeight) / 2;
let aiY = (canvas.height - paddleHeight) / 2;
let ballX = (canvas.width - ballSize) / 2;
let ballY = (canvas.height - ballSize) / 2;
let ballSpeedX = 5 * (Math.random() > 0.5 ? 1 : -1);
let ballSpeedY = 3 * (Math.random() > 0.5 ? 1 : -1);

function drawRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI*2, false);
  ctx.closePath();
  ctx.fill();
}

function drawNet() {
  for (let i = 0; i < canvas.height; i += 24) {
    drawRect(canvas.width/2 - 2, i, 4, 12, '#666');
  }
}

function draw() {
  // Clear
  drawRect(0, 0, canvas.width, canvas.height, '#111');
  drawNet();
  // Player paddle
  drawRect(playerX, playerY, paddleWidth, paddleHeight, '#fff');
  // AI paddle
  drawRect(aiX, aiY, paddleWidth, paddleHeight, '#fff');
  // Ball
  drawCircle(ballX + ballSize/2, ballY + ballSize/2, ballSize/2, '#fff');
}

function resetBall() {
  ballX = (canvas.width - ballSize) / 2;
  ballY = (canvas.height - ballSize) / 2;
  ballSpeedX = 5 * (Math.random() > 0.5 ? 1 : -1);
  ballSpeedY = 3 * (Math.random() > 0.5 ? 1 : -1);
}

function update() {
  // Move ball
  ballX += ballSpeedX;
  ballY += ballSpeedY;

  // Ball collision (top/bottom)
  if (ballY <= 0 || ballY + ballSize >= canvas.height) {
    ballSpeedY = -ballSpeedY;
  }

  // Left paddle collision
  if (
    ballX <= playerX + paddleWidth &&
    ballY + ballSize >= playerY &&
    ballY <= playerY + paddleHeight
  ) {
    ballSpeedX = -ballSpeedX;
    // Add a bit of spin based on where on the paddle it hit
    let collidePoint = (ballY + ballSize/2) - (playerY + paddleHeight/2);
    ballSpeedY += collidePoint * 0.15;
  }

  // Right paddle collision (AI)
  if (
    ballX + ballSize >= aiX &&
    ballY + ballSize >= aiY &&
    ballY <= aiY + paddleHeight
  ) {
    ballSpeedX = -ballSpeedX;
    let collidePoint = (ballY + ballSize/2) - (aiY + paddleHeight/2);
    ballSpeedY += collidePoint * 0.15;
  }

  // Score: Ball out of bounds (reset)
  if (ballX < 0 || ballX + ballSize > canvas.width) {
    resetBall();
  }

  // AI paddle movement (simple AI)
  let aiCenter = aiY + paddleHeight / 2;
  let ballCenter = ballY + ballSize / 2;
  // Smoothly move AI paddle towards ball
  if (aiCenter < ballCenter - 10) {
    aiY += Math.min(6, ballCenter - aiCenter);
  } else if (aiCenter > ballCenter + 10) {
    aiY -= Math.min(6, aiCenter - ballCenter);
  }
  // Clamp AI paddle within bounds
  aiY = Math.max(0, Math.min(canvas.height - paddleHeight, aiY));
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Player control via mouse
canvas.addEventListener('mousemove', function(e) {
  const rect = canvas.getBoundingClientRect();
  const scale = canvas.height / rect.height;
  let mouseY = (e.clientY - rect.top) * scale;
  playerY = mouseY - paddleHeight / 2;
  // Clamp within canvas
  playerY = Math.max(0, Math.min(canvas.height - paddleHeight, playerY));
});

// Start game
gameLoop();