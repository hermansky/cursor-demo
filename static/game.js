// Game Constants
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const GRID_SIZE = 12;
const TILE_SIZE = canvas.width / GRID_SIZE;
const GAME_SPEED = 150;

// Game State
let snake = [];
let food = {};
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoop = null;
let isGameRunning = false;
let isPaused = false;

// Initialize
document.getElementById('highScore').textContent = highScore;

// Game Functions
function initGame() {
    snake = [
        { x: 5, y: 6 },
        { x: 4, y: 6 },
        { x: 3, y: 6 }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    updateScore();
    spawnFood();
    isPaused = false;
}

function spawnFood() {
    let validPosition = false;
    while (!validPosition) {
        food = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
        validPosition = !snake.some(segment => segment.x === food.x && segment.y === food.y);
    }
}

function updateScore() {
    document.getElementById('score').textContent = score;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        document.getElementById('highScore').textContent = highScore;
    }
}

function updateGameStatus(message) {
    document.getElementById('gameStatus').textContent = message;
}

function moveSnake() {
    if (isPaused) return;
    
    direction = { ...nextDirection };
    
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };
    
    // Check wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
    }
    
    // Check self collision
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    snake.unshift(head);
    
    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        updateScore();
        spawnFood();
    } else {
        snake.pop();
    }
}

function draw() {
    // Clear canvas with Nokia screen color
    ctx.fillStyle = '#c7d1b8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw snake
    snake.forEach((segment, index) => {
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(
            segment.x * TILE_SIZE + 1,
            segment.y * TILE_SIZE + 1,
            TILE_SIZE - 2,
            TILE_SIZE - 2
        );
        
        // Draw eyes on head
        if (index === 0) {
            ctx.fillStyle = '#c7d1b8';
            const eyeSize = 2;
            const eyeOffset = 3;
            
            if (direction.x === 1) { // Right
                ctx.fillRect(segment.x * TILE_SIZE + TILE_SIZE - eyeOffset - eyeSize, segment.y * TILE_SIZE + 3, eyeSize, eyeSize);
                ctx.fillRect(segment.x * TILE_SIZE + TILE_SIZE - eyeOffset - eyeSize, segment.y * TILE_SIZE + TILE_SIZE - 5, eyeSize, eyeSize);
            } else if (direction.x === -1) { // Left
                ctx.fillRect(segment.x * TILE_SIZE + eyeOffset, segment.y * TILE_SIZE + 3, eyeSize, eyeSize);
                ctx.fillRect(segment.x * TILE_SIZE + eyeOffset, segment.y * TILE_SIZE + TILE_SIZE - 5, eyeSize, eyeSize);
            } else if (direction.y === -1) { // Up
                ctx.fillRect(segment.x * TILE_SIZE + 3, segment.y * TILE_SIZE + eyeOffset, eyeSize, eyeSize);
                ctx.fillRect(segment.x * TILE_SIZE + TILE_SIZE - 5, segment.y * TILE_SIZE + eyeOffset, eyeSize, eyeSize);
            } else { // Down
                ctx.fillRect(segment.x * TILE_SIZE + 3, segment.y * TILE_SIZE + TILE_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
                ctx.fillRect(segment.x * TILE_SIZE + TILE_SIZE - 5, segment.y * TILE_SIZE + TILE_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
            }
        }
    });
    
    // Draw food (small square)
    ctx.fillStyle = '#1a1a1a';
    const foodSize = TILE_SIZE - 4;
    const foodOffset = 2;
    ctx.fillRect(
        food.x * TILE_SIZE + foodOffset,
        food.y * TILE_SIZE + foodOffset,
        foodSize,
        foodSize
    );
}

function gameLoop_tick() {
    moveSnake();
    draw();
}

function startGame() {
    if (isGameRunning) return;
    
    initGame();
    isGameRunning = true;
    updateGameStatus('Playing...');
    
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(gameLoop_tick, GAME_SPEED);
    draw();
}

function pauseGame() {
    if (!isGameRunning) return;
    
    isPaused = !isPaused;
    if (isPaused) {
        updateGameStatus('PAUSED');
    } else {
        updateGameStatus('Playing...');
    }
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoop);
    updateGameStatus('GAME OVER! Press START');
}

function changeDirection(newDirection) {
    // Prevent reversing
    if (newDirection.x === -direction.x && newDirection.y === -direction.y) {
        return;
    }
    nextDirection = newDirection;
}

// Button Event Listeners
document.getElementById('btnUp').addEventListener('click', () => changeDirection({ x: 0, y: -1 }));
document.getElementById('btnDown').addEventListener('click', () => changeDirection({ x: 0, y: 1 }));
document.getElementById('btnLeft').addEventListener('click', () => changeDirection({ x: -1, y: 0 }));
document.getElementById('btnRight').addEventListener('click', () => changeDirection({ x: 1, y: 0 }));
document.getElementById('btnStart').addEventListener('click', startGame);
document.getElementById('btnPause').addEventListener('click', pauseGame);
document.getElementById('btnCenter').addEventListener('click', startGame);

// Keyboard Controls
document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            changeDirection({ x: 0, y: -1 });
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            changeDirection({ x: 0, y: 1 });
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            changeDirection({ x: -1, y: 0 });
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            changeDirection({ x: 1, y: 0 });
            break;
        case ' ':
        case 'Enter':
            e.preventDefault();
            if (!isGameRunning) {
                startGame();
            } else {
                pauseGame();
            }
            break;
    }
});

// Initial draw
draw();
