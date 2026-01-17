class GameState {
    constructor() {
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameState = 'START'; // START, PLAYING, PAUSED, GAME_OVER, WIN
        this.highScore = localStorage.getItem('breakoutHighScore') || 0;
    }

    updateScore(points) {
        this.score += points;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('breakoutHighScore', this.highScore);
        }
    }

    loseLife() {
        this.lives--;
        if (this.lives <= 0) {
            this.gameState = 'GAME_OVER';
        }
    }

    reset() {
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameState = 'START';
    }

    startGame() {
        this.gameState = 'PLAYING';
    }

    pauseGame() {
        if (this.gameState === 'PLAYING') {
            this.gameState = 'PAUSED';
        } else if (this.gameState === 'PAUSED') {
            this.gameState = 'PLAYING';
        }
    }

    isPlaying() {
        return this.gameState === 'PLAYING';
    }

    isPaused() {
        return this.gameState === 'PAUSED';
    }

    isGameOver() {
        return this.gameState === 'GAME_OVER';
    }

    isStart() {
        return this.gameState === 'START';
    }
}

class Ball {
    constructor(x, y, radius = 8) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.dx = 4;
        this.dy = -4;
        this.speed = 8;
        this.maxSpeed = 15;
        this.color = '#ffffff';
        this.trail = [];
        this.maxTrailLength = 5;
    }

    update(canvas) {
        // Add current position to trail
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }

        // Update position
        this.x += this.dx;
        this.y += this.dy;

        // Wall collisions
        if (this.x + this.radius > canvas.width || this.x - this.radius < 0) {
            this.dx = -this.dx;
            this.x = Math.max(this.radius, Math.min(canvas.width - this.radius, this.x));
        }

        if (this.y - this.radius < 0) {
            this.dy = -this.dy;
            this.y = this.radius;
        }
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.dx = 4;
        this.dy = -4;
        this.trail = [];
    }

    increaseSpeed() {
        const currentSpeed = Math.sqrt(this.dx * this.dx + this.dy * this.dy);
        if (currentSpeed < this.maxSpeed) {
            const speedIncrease = 0.5;
            const newSpeed = Math.min(currentSpeed + speedIncrease, this.maxSpeed);
            const ratio = newSpeed / currentSpeed;
            this.dx *= ratio;
            this.dy *= ratio;
        }
    }

    render(ctx) {
        // Render trail
        this.trail.forEach((point, index) => {
            ctx.globalAlpha = index / this.trail.length * 0.3;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(point.x, point.y, this.radius * (index / this.trail.length), 0, Math.PI * 2);
            ctx.fill();
        });

        // Render ball
        ctx.globalAlpha = 1;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

class Paddle {
    constructor(x, y, width = 100, height = 15) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = 8;
        this.color = '#4ecdc4';
        this.targetX = x;
    }

    update(inputManager, canvas) {
        // Smooth movement towards target
        const dx = this.targetX - this.x;
        this.x += dx * 0.2;

        // Boundary constraints
        this.x = Math.max(0, Math.min(canvas.width - this.width, this.x));
    }

    setTargetX(x) {
        this.targetX = x - this.width / 2;
    }

    getCenterX() {
        return this.x + this.width / 2;
    }

    render(ctx) {
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.shadowBlur = 0;

        // Add highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(this.x, this.y, this.width, this.height / 3);
    }
}

class Brick {
    constructor(x, y, width, height, color, points = 10) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.points = points;
        this.status = 1; // 1 = active, 0 = destroyed
        this.particles = [];
    }

    hit() {
        this.status = 0;
        this.createParticles();
        return this.points;
    }

    createParticles() {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: this.x + this.width / 2,
                y: this.y + this.height / 2,
                dx: (Math.random() - 0.5) * 8,
                dy: (Math.random() - 0.5) * 8,
                life: 1.0,
                color: this.color
            });
        }
    }

    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.dx;
            particle.y += particle.dy;
            particle.dy += 0.2; // gravity
            particle.life -= 0.02;
            return particle.life > 0;
        });
    }

    render(ctx) {
        if (this.status === 1) {
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 5;
            ctx.shadowColor = this.color;
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.shadowBlur = 0;

            // Add highlight
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(this.x, this.y, this.width, this.height / 3);
        }

        // Render particles
        this.particles.forEach(particle => {
            ctx.globalAlpha = particle.life;
            ctx.fillStyle = particle.color;
            ctx.fillRect(particle.x - 2, particle.y - 2, 4, 4);
        });
        ctx.globalAlpha = 1;
    }
}

class BrickManager {
    constructor(rows, cols, brickWidth, brickHeight, padding) {
        this.rows = rows;
        this.cols = cols;
        this.brickWidth = brickWidth;
        this.brickHeight = brickHeight;
        this.padding = padding;
        this.bricks = [];
        this.offsetTop = 60;
        this.offsetLeft = 35;
        this.initializeBricks();
    }

    initializeBricks() {
        const colors = ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff'];
        const points = [50, 40, 30, 20, 10];

        for (let r = 0; r < this.rows; r++) {
            this.bricks[r] = [];
            for (let c = 0; c < this.cols; c++) {
                const x = c * (this.brickWidth + this.padding) + this.offsetLeft;
                const y = r * (this.brickHeight + this.padding) + this.offsetTop;
                const color = colors[r % colors.length];
                const pointValue = points[r % points.length];
                
                this.bricks[r][c] = new Brick(x, y, this.brickWidth, this.brickHeight, color, pointValue);
            }
        }
    }

    checkCollisions(ball) {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const brick = this.bricks[r][c];
                if (brick.status === 1 && this.checkBallBrickCollision(ball, brick)) {
                    const points = brick.hit();
                    return { hit: true, points: points, brick: brick };
                }
            }
        }
        return { hit: false };
    }

    checkBallBrickCollision(ball, brick) {
        const ballLeft = ball.x - ball.radius;
        const ballRight = ball.x + ball.radius;
        const ballTop = ball.y - ball.radius;
        const ballBottom = ball.y + ball.radius;

        const brickLeft = brick.x;
        const brickRight = brick.x + brick.width;
        const brickTop = brick.y;
        const brickBottom = brick.y + brick.height;

        return ballRight > brickLeft &&
               ballLeft < brickRight &&
               ballBottom > brickTop &&
               ballTop < brickBottom;
    }

    update() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                this.bricks[r][c].updateParticles();
            }
        }
    }

    render(ctx) {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                this.bricks[r][c].render(ctx);
            }
        }
    }

    getActiveBrickCount() {
        let count = 0;
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.bricks[r][c].status === 1) {
                    count++;
                }
            }
        }
        return count;
    }

    reset() {
        this.initializeBricks();
    }
}

class InputManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.keys = {};
        this.mouseX = canvas.width / 2;
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        // Mouse events
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
        });

        // Touch events for mobile
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = e.touches[0].clientX - rect.left;
        });
    }

    update() {
        return {
            leftPressed: this.keys['ArrowLeft'],
            rightPressed: this.keys['ArrowRight'],
            spacePressed: this.keys[' '],
            mouseX: this.mouseX
        };
    }
}

class BreakoutGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.gameState = new GameState();
        this.inputManager = new InputManager(this.canvas);
        
        this.setupGame();
        this.setupUI();
        this.bindEvents();
    }

    setupGame() {
        // Initialize game objects
        this.ball = new Ball(this.canvas.width / 2, this.canvas.height - 100);
        this.paddle = new Paddle(this.canvas.width / 2 - 50, this.canvas.height - 30);
        this.brickManager = new BrickManager(5, 10, 70, 20, 10);
        
        // Game loop variables
        this.lastTime = 0;
        this.animationId = null;
    }

    setupUI() {
        this.overlay = document.getElementById('gameOverlay');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        this.startButton = document.getElementById('startButton');
        this.scoreElement = document.getElementById('score');
        this.livesElement = document.getElementById('lives');
        this.highScoreElement = document.getElementById('highScore');
        
        this.updateUI();
    }

    bindEvents() {
        this.startButton.addEventListener('click', () => this.startGame());
        
        document.addEventListener('keydown', (e) => {
            if (e.key === ' ') {
                e.preventDefault();
                this.handleSpaceKey();
            }
        });
    }

    handleSpaceKey() {
        if (this.gameState.isStart()) {
            this.startGame();
        } else if (this.gameState.isPlaying() || this.gameState.isPaused()) {
            this.gameState.pauseGame();
            this.updateOverlay();
        } else if (this.gameState.isGameOver()) {
            this.resetGame();
            this.startGame();
        }
    }

    startGame() {
        this.gameState.startGame();
        this.overlay.classList.add('hidden');
        this.resetBall();
        this.gameLoop();
    }

    resetGame() {
        this.gameState.reset();
        this.setupGame();
        this.updateUI();
    }

    resetBall() {
        this.ball.reset(this.canvas.width / 2, this.canvas.height - 100);
    }

    gameLoop(timestamp = 0) {
        if (!this.gameState.isPlaying()) {
            return;
        }

        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.update(deltaTime);
        this.render();

        this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
    }

    update(deltaTime) {
        const input = this.inputManager.update();

        // Update paddle
        if (input.leftPressed) {
            this.paddle.setTargetX(this.paddle.getCenterX() - this.paddle.speed);
        }
        if (input.rightPressed) {
            this.paddle.setTargetX(this.paddle.getCenterX() + this.paddle.speed);
        }
        this.paddle.setTargetX(input.mouseX);
        this.paddle.update(input, this.canvas);

        // Update ball
        this.ball.update(this.canvas);

        // Check paddle collision
        if (this.checkPaddleCollision()) {
            this.handlePaddleCollision();
        }

        // Check brick collisions
        const collision = this.brickManager.checkCollisions(this.ball);
        if (collision.hit) {
            this.handleBrickCollision(collision);
        }

        // Check if ball is lost
        if (this.ball.y - this.ball.radius > this.canvas.height) {
            this.handleBallLost();
        }

        // Update particles
        this.brickManager.update();

        // Check win condition
        if (this.brickManager.getActiveBrickCount() === 0) {
            this.handleWin();
        }
    }

    checkPaddleCollision() {
        const ballLeft = this.ball.x - this.ball.radius;
        const ballRight = this.ball.x + this.ball.radius;
        const ballTop = this.ball.y - this.ball.radius;
        const ballBottom = this.ball.y + this.ball.radius;

        const paddleLeft = this.paddle.x;
        const paddleRight = this.paddle.x + this.paddle.width;
        const paddleTop = this.paddle.y;
        const paddleBottom = this.paddle.y + this.paddle.height;

        return ballRight > paddleLeft &&
               ballLeft < paddleRight &&
               ballBottom > paddleTop &&
               ballTop < paddleBottom;
    }

    handlePaddleCollision() {
        // Calculate hit position on paddle (-1.0 to 1.0)
        const paddleCenter = this.paddle.getCenterX();
        const hitOffset = (this.ball.x - paddleCenter) / (this.paddle.width / 2);
        
        // Apply influence coefficient for edge hits
        const influenceX = 0.75;
        const edgeStrength = 2.0;
        
        // Calculate new direction
        const speed = Math.sqrt(this.ball.dx * this.ball.dx + this.ball.dy * this.ball.dy);
        this.ball.dx = speed * hitOffset * influenceX * edgeStrength;
        this.ball.dy = -Math.abs(Math.sqrt(speed * speed - this.ball.dx * this.ball.dx));
        
        // Ensure ball is above paddle
        this.ball.y = this.paddle.y - this.ball.radius;
    }

    handleBrickCollision(collision) {
        // Reverse ball direction
        this.ball.dy = -this.ball.dy;
        
        // Update score
        this.gameState.updateScore(collision.points);
        this.updateUI();
        
        // Increase ball speed slightly
        this.ball.increaseSpeed();
    }

    handleBallLost() {
        this.gameState.loseLife();
        this.updateUI();
        
        if (this.gameState.isGameOver()) {
            this.handleGameOver();
        } else {
            this.resetBall();
        }
    }

    handleWin() {
        this.gameState.gameState = 'WIN';
        this.overlay.classList.remove('hidden');
        this.overlayTitle.textContent = 'You Win!';
        this.overlayMessage.textContent = `Final Score: ${this.gameState.score}`;
        this.startButton.textContent = 'Play Again';
    }

    handleGameOver() {
        this.overlay.classList.remove('hidden');
        this.overlayTitle.textContent = 'Game Over';
        this.overlayMessage.textContent = `Final Score: ${this.gameState.score}`;
        this.startButton.textContent = 'Play Again';
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = 'rgba(26, 26, 46, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Render game objects
        this.brickManager.render(this.ctx);
        this.paddle.render(this.ctx);
        this.ball.render(this.ctx);
    }

    updateUI() {
        this.scoreElement.textContent = this.gameState.score;
        this.livesElement.textContent = this.gameState.lives;
        this.highScoreElement.textContent = this.gameState.highScore;
    }

    updateOverlay() {
        if (this.gameState.isPaused()) {
            this.overlay.classList.remove('hidden');
            this.overlayTitle.textContent = 'Paused';
            this.overlayMessage.textContent = 'Press SPACE to resume';
            this.startButton.textContent = 'Resume';
        } else {
            this.overlay.classList.add('hidden');
        }
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new BreakoutGame('gameCanvas');
});