// Game Configuration
const GAME_CONFIG = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    
    // Player settings
    player: {
        x: 100,
        y: 0,
        width: 40,
        height: 60,
        speed: 5,
        jumpPower: 15,
        gravity: 0.8,
        velocityY: 0,
                    isJumping: false,
            isSliding: false,
            moveSpeed: 25, // Increased to 25 pixels for even more movement per key press
            canMoveFreely: true
    },
    
    // Game state
    gameState: 'menu', // menu, playing, paused, gameOver
    difficulty: 'easy',
    characterStyle: 2, // Default to Robot
    score: 0,
    distance: 0,
    lives: 3,
    candiesCollected: 0,
    gameSpeed: 5,
    isPaused: false,
    
    // Difficulty settings
    difficulties: {
        easy: {
            obstacleSpeed: 3,
            candyFrequency: 15.0,
            obstacleFrequency: 0.3,
            lives: 3
        },
        medium: {
            obstacleSpeed: 5,
            candyFrequency: 12.0,
            obstacleFrequency: 0.5,
            lives: 3
        },
        hard: {
            obstacleSpeed: 7,
            candyFrequency: 10.0,
            obstacleFrequency: 0.7,
            lives: 3
        }
    },
    
    // Game objects
    obstacles: [],
    airObstacles: [], // New array for flying obstacles (bats and crows)
    candies: [],
    particles: [],
    
    // Animation
    animationId: null,
    lastTime: 0,
    
    // Input
    keys: {},
    
    // High scores
    highScores: []
};

// Initialize the game
function initGame() {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    GAME_CONFIG.canvas = canvas;
    GAME_CONFIG.ctx = ctx;
    GAME_CONFIG.width = canvas.width;
    GAME_CONFIG.height = canvas.height;
    
    // Set player starting position
    GAME_CONFIG.player.y = canvas.height - 200;
    
    // Load high scores
    loadHighScores();
    
    // Setup event listeners
    setupEventListeners();
    
    // Start the game loop
    gameLoop();
}

// Setup event listeners
function setupEventListeners() {
    // Menu navigation
    document.getElementById('startGameBtn').addEventListener('click', startGame);
    document.getElementById('difficultyBtn').addEventListener('click', showDifficultyMenu);
    document.getElementById('characterBtn').addEventListener('click', showCharacterMenu);
    document.getElementById('guideBtn').addEventListener('click', showGuide);
    document.getElementById('highScoresBtn').addEventListener('click', showHighScores);
    
    // Difficulty selection
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const difficulty = e.currentTarget.dataset.difficulty;
            setDifficulty(difficulty);
            hideAllMenus();
            showMenu('mainMenu');
        });
    });
    
    // Character selection
    document.querySelectorAll('.character-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const character = parseInt(e.currentTarget.dataset.character);
            setCharacter(character);
            hideAllMenus();
            showMenu('mainMenu');
        });
    });
    
    // Back buttons
    document.getElementById('backToMainBtn').addEventListener('click', () => {
        hideAllMenus();
        showMenu('mainMenu');
    });
    document.getElementById('backToMainFromCharacterBtn').addEventListener('click', () => {
        hideAllMenus();
        showMenu('mainMenu');
    });
    document.getElementById('backToMainFromGuideBtn').addEventListener('click', () => {
        hideAllMenus();
        showMenu('mainMenu');
    });
    document.getElementById('backToMainFromScoresBtn').addEventListener('click', () => {
        hideAllMenus();
        showMenu('mainMenu');
    });
    
    // Game controls
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('resumeBtn').addEventListener('click', resumeGame);
    document.getElementById('restartBtn').addEventListener('click', restartGame);
    document.getElementById('quitBtn').addEventListener('click', quitToMenu);
    
    // Game over
    document.getElementById('playAgainBtn').addEventListener('click', restartGame);
    document.getElementById('mainMenuBtn').addEventListener('click', quitToMenu);
    
    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        GAME_CONFIG.keys[e.code] = true;
        
        if (GAME_CONFIG.gameState === 'playing' && !GAME_CONFIG.isPaused) {
            handleGameInput(e.code);
        }
    });
    
    document.addEventListener('keyup', (e) => {
        GAME_CONFIG.keys[e.code] = false;
    });
    
    // Window resize
    window.addEventListener('resize', () => {
        if (GAME_CONFIG.canvas) {
            GAME_CONFIG.canvas.width = window.innerWidth;
            GAME_CONFIG.canvas.height = window.innerHeight;
            GAME_CONFIG.width = window.innerWidth;
            GAME_CONFIG.height = window.innerHeight;
            GAME_CONFIG.player.y = window.innerHeight - 200;
        }
    });
}

// Menu functions
function showMenu(menuId) {
    hideAllMenus();
    document.getElementById(menuId).classList.remove('hidden');
}

function hideAllMenus() {
    document.querySelectorAll('.menu-screen').forEach(menu => {
        menu.classList.add('hidden');
    });
}

function showDifficultyMenu() {
    hideAllMenus();
    showMenu('difficultyMenu');
}

function showGuide() {
    hideAllMenus();
    showMenu('guideMenu');
}

function showHighScores() {
    hideAllMenus();
    showMenu('highScoresMenu');
    displayHighScores();
}

function setDifficulty(difficulty) {
    GAME_CONFIG.difficulty = difficulty;
    document.getElementById('currentDifficulty').textContent = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    GAME_CONFIG.lives = GAME_CONFIG.difficulties[difficulty].lives;
}

function showCharacterMenu() {
    hideAllMenus();
    showMenu('characterMenu');
    updateCharacterPreviews();
}

function setCharacter(character) {
    GAME_CONFIG.characterStyle = character;
    document.getElementById('currentCharacter').textContent = CHARACTER_NAMES[character];
    
    // Update character button styling
    document.querySelectorAll('.character-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    document.querySelector(`[data-character="${character}"]`).classList.add('selected');
}

function updateCharacterPreviews() {
    // Create a temporary canvas for character previews
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = 60;
    tempCanvas.height = 60;
    
    // Draw each character preview
    for (let i = 1; i <= 15; i++) {
        const preview = document.getElementById(`preview-${i}`);
        if (preview) {
            // Clear canvas
            tempCtx.clearRect(0, 0, 60, 60);
            
            // Create a mock player object for preview
            const mockPlayer = {
                x: 20,
                y: 10,
                width: 20,
                height: 40
            };
            
            // Draw character preview
            const originalStyle = GAME_CONFIG.characterStyle;
            GAME_CONFIG.characterStyle = i;
            
            // Draw background
            tempCtx.fillStyle = 'rgba(52, 152, 219, 0.2)';
            tempCtx.fillRect(0, 0, 60, 60);
            
            // Draw character
            switch(i) {
                case 1: drawSuperheroPlayer(tempCtx, mockPlayer); break;
                case 2: drawRobotPlayer(tempCtx, mockPlayer); break;
                case 3: drawCartoonPlayer(tempCtx, mockPlayer); break;
                case 4: drawSpaceExplorerPlayer(tempCtx, mockPlayer); break;
                case 5: drawNinjaPlayer(tempCtx, mockPlayer); break;
                case 6: drawWizardPlayer(tempCtx, mockPlayer); break;
                case 7: drawKnightPlayer(tempCtx, mockPlayer); break;
                case 8: drawAlienPlayer(tempCtx, mockPlayer); break;
                case 9: drawZombiePlayer(tempCtx, mockPlayer); break;
                case 10: drawGhostPlayer(tempCtx, mockPlayer); break;
                case 11: drawVampirePlayer(tempCtx, mockPlayer); break;
                case 12: drawCyborgPlayer(tempCtx, mockPlayer); break;
                case 13: drawDragonPlayer(tempCtx, mockPlayer); break;
                case 14: drawUnicornPlayer(tempCtx, mockPlayer); break;
                case 15: drawPiratePlayer(tempCtx, mockPlayer); break;
            }
            
            GAME_CONFIG.characterStyle = originalStyle;
            
            // Convert canvas to data URL and set as background
            preview.style.backgroundImage = `url(${tempCanvas.toDataURL()})`;
            preview.style.backgroundSize = 'contain';
            preview.style.backgroundRepeat = 'no-repeat';
            preview.style.backgroundPosition = 'center';
        }
    }
}

// Game functions
function startGame() {
    hideAllMenus();
    document.getElementById('gameCanvas').classList.remove('hidden');
    document.getElementById('gameUI').classList.remove('hidden');
    
    GAME_CONFIG.gameState = 'playing';
    GAME_CONFIG.score = 0;
    GAME_CONFIG.distance = 0;
    GAME_CONFIG.candiesCollected = 0;
    GAME_CONFIG.obstacles = [];
    GAME_CONFIG.airObstacles = [];
    GAME_CONFIG.candies = [];
    GAME_CONFIG.particles = [];
    GAME_CONFIG.lives = 3; // Always start with 3 lives
    
    // Reset player
    GAME_CONFIG.player.x = 100;
    GAME_CONFIG.player.y = GAME_CONFIG.height - 200;
    GAME_CONFIG.player.velocityY = 0;
    GAME_CONFIG.player.isJumping = false;
    GAME_CONFIG.player.isSliding = false;
    GAME_CONFIG.player.lane = 1;
    
    updateUI();
}

function handleGameInput(keyCode) {
    const player = GAME_CONFIG.player;
    
    switch(keyCode) {
        case 'ArrowLeft':
        case 'KeyA':
            if (player.canMoveFreely) {
                player.x -= player.moveSpeed;
                if (player.x < 0) player.x = 0;
            } else if (player.lane > 0) {
                player.lane--;
            }
            break;
        case 'ArrowRight':
        case 'KeyD':
            if (player.canMoveFreely) {
                player.x += player.moveSpeed;
                if (player.x > GAME_CONFIG.width - player.width) {
                    player.x = GAME_CONFIG.width - player.width;
                }
            } else if (player.lane < 2) {
                player.lane++;
            }
            break;
        case 'ArrowUp':
        case 'KeyW':
            if (player.canMoveFreely) {
                player.y -= player.moveSpeed;
                if (player.y < 0) player.y = 0;
            }
            break;
        case 'ArrowDown':
        case 'KeyS':
            if (player.canMoveFreely) {
                player.y += player.moveSpeed;
                if (player.y > GAME_CONFIG.height - player.height) {
                    player.y = GAME_CONFIG.height - player.height;
                }
            } else {
                player.isSliding = true;
            }
            break;
        case 'Space':
            if (!player.isJumping) {
                player.velocityY = -player.jumpPower;
                player.isJumping = true;
            }
            break;
    }
}

function togglePause() {
    if (GAME_CONFIG.gameState === 'playing') {
        if (GAME_CONFIG.isPaused) {
            resumeGame();
        } else {
            pauseGame();
        }
    }
}

function pauseGame() {
    GAME_CONFIG.isPaused = true;
    showMenu('pauseMenu');
}

function resumeGame() {
    GAME_CONFIG.isPaused = false;
    hideAllMenus();
}

function restartGame() {
    hideAllMenus();
    startGame();
}

function quitToMenu() {
    hideAllMenus();
    document.getElementById('gameCanvas').classList.add('hidden');
    document.getElementById('gameUI').classList.add('hidden');
    GAME_CONFIG.gameState = 'menu';
    showMenu('mainMenu');
}

function gameOver() {
    GAME_CONFIG.gameState = 'gameOver';
    
    // Update final stats
    document.getElementById('finalScore').textContent = GAME_CONFIG.score;
    document.getElementById('finalDistance').textContent = GAME_CONFIG.distance.toFixed(3);
    document.getElementById('finalCoins').textContent = GAME_CONFIG.candiesCollected;
    
    // Save high score
    saveHighScore(GAME_CONFIG.score, GAME_CONFIG.difficulty);
    
    // Show game over screen
    hideAllMenus();
    showMenu('gameOverMenu');
}

// Game loop
function gameLoop(currentTime = 0) {
    const deltaTime = currentTime - GAME_CONFIG.lastTime;
    GAME_CONFIG.lastTime = currentTime;
    
    if (GAME_CONFIG.gameState === 'playing' && !GAME_CONFIG.isPaused) {
        update(deltaTime);
        render();
    }
    
    GAME_CONFIG.animationId = requestAnimationFrame(gameLoop);
}

// Update game state
function update(deltaTime) {
    updatePlayer();
    updateObstacles();
    updateAirObstacles();
    updateCandies();
    updateParticles();
    checkCollisions();
    updateScore();
    
    // Spawn new objects
    if (Math.random() < GAME_CONFIG.difficulties[GAME_CONFIG.difficulty].obstacleFrequency * 0.01) {
        spawnObstacle();
    }
    
    // Spawn air obstacles (bats and crows)
    if (Math.random() < GAME_CONFIG.difficulties[GAME_CONFIG.difficulty].obstacleFrequency * 0.005) {
        spawnAirObstacle();
    }
    
    // Only spawn candy if there are less than 5 candies on screen
    if (GAME_CONFIG.candies.length < 5 && Math.random() < GAME_CONFIG.difficulties[GAME_CONFIG.difficulty].candyFrequency * 0.01) {
        spawnCandy();
    }
}

// Update player
function updatePlayer() {
    const player = GAME_CONFIG.player;
    
    // Update lane position (only if not moving freely)
    if (!player.canMoveFreely) {
        const targetX = 100 + (player.lane * 120);
        player.x += (targetX - player.x) * 0.1;
    }
    
    // Update jumping
    if (player.isJumping) {
        player.velocityY += player.gravity;
        player.y += player.velocityY;
        
        if (player.y >= GAME_CONFIG.height - 200) {
            player.y = GAME_CONFIG.height - 200;
            player.velocityY = 0;
            player.isJumping = false;
        }
    }
    
    // Update sliding
    if (player.isSliding && !GAME_CONFIG.keys['ArrowDown'] && !GAME_CONFIG.keys['KeyS']) {
        player.isSliding = false;
    }
}

// Spawn obstacle
function spawnObstacle() {
    // Random position across the screen width
    const x = Math.random() * (GAME_CONFIG.width - 40);
    const speed = GAME_CONFIG.difficulties[GAME_CONFIG.difficulty].obstacleSpeed;
    
    GAME_CONFIG.obstacles.push({
        x: x,
        y: -50,
        width: 40,
        height: 40,
        speed: speed,
        type: Math.random() < 0.5 ? 'box' : 'spider',
        visible: true,
        reappearTimer: 0
    });
}

// Spawn air obstacle (bats and crows)
function spawnAirObstacle() {
    const speed = GAME_CONFIG.difficulties[GAME_CONFIG.difficulty].obstacleSpeed;
    const type = Math.random() < 0.5 ? 'bat' : 'crow';
    
    // Random position across the screen width
    const x = Math.random() * (GAME_CONFIG.width - 40);
    
    // Random height in the air (not too high, not too low)
    const y = Math.random() * (GAME_CONFIG.height * 0.6) + 50;
    
    // Random direction (left to right or right to left)
    const direction = Math.random() < 0.5 ? 1 : -1;
    
    GAME_CONFIG.airObstacles.push({
        x: direction === 1 ? -50 : GAME_CONFIG.width + 50, // Start from off-screen
        y: y,
        width: 30,
        height: 20,
        speed: speed * 0.8, // Slightly slower than ground obstacles
        direction: direction, // 1 for right, -1 for left
        type: type,
        flapOffset: 0 // For wing animation
    });
}

// Spawn candy
function spawnCandy() {
    const candyTypes = ['chocolate', 'lollipop', 'gummy', 'candy_cane', 'jelly_bean'];
    const candyType = candyTypes[Math.floor(Math.random() * candyTypes.length)];
    
    // Random position across the screen
    const x = Math.random() * (GAME_CONFIG.width - 30);
    const speed = GAME_CONFIG.difficulties[GAME_CONFIG.difficulty].obstacleSpeed;
    
    // Check if there's already a candy nearby to maintain 10cm spacing
    const minDistance = 10; // 10 pixels = 10cm
    const canSpawn = !GAME_CONFIG.candies.some(candy => 
        Math.abs(candy.y - (-30)) < minDistance && 
        Math.abs(candy.x - x) < minDistance
    );
    
    if (canSpawn) {
        GAME_CONFIG.candies.push({
            x: x,
            y: -30,
            width: 30,
            height: 30,
            speed: speed,
            collected: false,
            type: candyType
        });
    }
}

// Update obstacles
function updateObstacles() {
    GAME_CONFIG.obstacles.forEach((obstacle, index) => {
        obstacle.y += obstacle.speed;
        
        // Handle reappearance timer for hit obstacles
        if (!obstacle.visible) {
            obstacle.reappearTimer += 16; // Assuming 60 FPS (16ms per frame)
            if (obstacle.reappearTimer >= 1000) { // 1000ms = 1 second
                obstacle.visible = true;
                obstacle.reappearTimer = 0;
            }
        }
        
        // Remove obstacles that are off screen
        if (obstacle.y > GAME_CONFIG.height) {
            GAME_CONFIG.obstacles.splice(index, 1);
        }
    });
}

// Update air obstacles
function updateAirObstacles() {
    GAME_CONFIG.airObstacles.forEach((obstacle, index) => {
        // Move horizontally based on direction
        obstacle.x += obstacle.speed * obstacle.direction;
        
        // Add wing flapping animation
        obstacle.flapOffset = Math.sin(Date.now() * 0.01) * 2;
        
        // Remove obstacles that are off screen
        if ((obstacle.direction === 1 && obstacle.x > GAME_CONFIG.width + 50) ||
            (obstacle.direction === -1 && obstacle.x < -50)) {
            GAME_CONFIG.airObstacles.splice(index, 1);
        }
    });
}

// Update candies
function updateCandies() {
    GAME_CONFIG.candies.forEach((candy, index) => {
        candy.y += candy.speed;
        
        // Remove candies that are off screen
        if (candy.y > GAME_CONFIG.height) {
            GAME_CONFIG.candies.splice(index, 1);
        }
    });
}

// Update particles
function updateParticles() {
    GAME_CONFIG.particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 1;
        
        if (particle.life <= 0) {
            GAME_CONFIG.particles.splice(index, 1);
        }
    });
}

// Check collisions
function checkCollisions() {
    const player = GAME_CONFIG.player;
    const playerHeight = player.isSliding ? player.height * 0.6 : player.height;
    const playerY = player.isSliding ? player.y + player.height * 0.4 : player.y;
    
    // Check obstacle collisions
    GAME_CONFIG.obstacles.forEach((obstacle, index) => {
        if (obstacle.visible && player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            playerY < obstacle.y + obstacle.height &&
            playerY + playerHeight > obstacle.y) {
            
            // Collision detected - reduce lives by 1
            GAME_CONFIG.lives--;
            
            // Make obstacle disappear with splash effect
            obstacle.visible = false;
            obstacle.reappearTimer = 0;
            
            // Create collision particles (splash effect)
            createSplashEffect(obstacle.x + obstacle.width/2, obstacle.y + obstacle.height/2, '#e74c3c');
            
            // Only game over when lives reach 0 (after 3 hits)
            if (GAME_CONFIG.lives <= 0) {
                gameOver();
            } else {
                updateUI();
            }
        }
    });
    
    // Check air obstacle collisions
    GAME_CONFIG.airObstacles.forEach((obstacle, index) => {
        if (player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            playerY < obstacle.y + obstacle.height &&
            playerY + playerHeight > obstacle.y) {
            
            // Collision detected - reduce lives by 1
            GAME_CONFIG.lives--;
            GAME_CONFIG.airObstacles.splice(index, 1);
            
            // Create collision particles
            createParticles(player.x + player.width/2, player.y + playerHeight/2, '#8B0000');
            
            // Only game over when lives reach 0 (after 3 hits)
            if (GAME_CONFIG.lives <= 0) {
                gameOver();
            } else {
                updateUI();
            }
        }
    });
    
    // Check candy collisions
    GAME_CONFIG.candies.forEach((candy, index) => {
        if (!candy.collected &&
            player.x < candy.x + candy.width &&
            player.x + player.width > candy.x &&
            playerY < candy.y + candy.height &&
            playerY + playerHeight > candy.y) {
            
            // Collect candy
            candy.collected = true;
            GAME_CONFIG.candies.splice(index, 1);
            GAME_CONFIG.score += 10;
            GAME_CONFIG.candiesCollected++;
            
            // Create candy particles
            createParticles(candy.x + candy.width/2, candy.y + candy.height/2, '#f1c40f');
            
            updateUI();
        }
    });
}

// Create particles
function createParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
        GAME_CONFIG.particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 30,
            color: color
        });
    }
}

// Create splash effect particles (more dramatic for obstacle hits)
function createSplashEffect(x, y, color) {
    for (let i = 0; i < 15; i++) {
        GAME_CONFIG.particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 15,
            vy: (Math.random() - 0.5) * 15,
            life: 45,
            color: color,
            size: Math.random() * 3 + 2
        });
    }
}

// Update score
function updateScore() {
    GAME_CONFIG.distance += 0.0001; // 0.1 meters = 0.0001 km
    GAME_CONFIG.score += 1;
}

// Update UI
function updateUI() {
    document.getElementById('score').textContent = GAME_CONFIG.score;
    document.getElementById('distance').textContent = GAME_CONFIG.distance.toFixed(3);
    document.getElementById('lives').textContent = GAME_CONFIG.lives;
}

// Render game
function render() {
    const ctx = GAME_CONFIG.ctx;
    const canvas = GAME_CONFIG.canvas;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    drawBackground();
    
    // Draw ground
    drawGround();
    
    // Draw player
    drawPlayer();
    
    // Draw obstacles
    drawObstacles();
    
    // Draw air obstacles
    drawAirObstacles();
    
    // Draw candies
    drawCandies();
    
    // Draw particles
    drawParticles();
}

// Draw background
function drawBackground() {
    const ctx = GAME_CONFIG.ctx;
    const canvas = GAME_CONFIG.canvas;
    
    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.5, '#98FB98');
    gradient.addColorStop(1, '#F0E68C');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    for (let i = 0; i < 5; i++) {
        const x = (i * 300 + GAME_CONFIG.distance * 0.1) % (canvas.width + 200) - 100;
        const y = 50 + (i * 20);
        drawCloud(x, y);
    }
}

// Draw cloud
function drawCloud(x, y) {
    const ctx = GAME_CONFIG.ctx;
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.arc(x + 25, y, 25, 0, Math.PI * 2);
    ctx.arc(x + 50, y, 30, 0, Math.PI * 2);
    ctx.arc(x + 25, y - 20, 20, 0, Math.PI * 2);
    ctx.fill();
}

// Draw ground
function drawGround() {
    const ctx = GAME_CONFIG.ctx;
    const canvas = GAME_CONFIG.canvas;
    
    // Ground base
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, canvas.height - 100, canvas.width, 100);
    
    // Grass layer
    ctx.fillStyle = '#228B22';
    ctx.fillRect(0, canvas.height - 120, canvas.width, 20);
    
    // Draw grass blades
    ctx.strokeStyle = '#32CD32';
    ctx.lineWidth = 2;
    for (let x = 0; x < canvas.width; x += 15) {
        for (let i = 0; i < 3; i++) {
            const grassX = x + (i * 5);
            const grassY = canvas.height - 120;
            ctx.beginPath();
            ctx.moveTo(grassX, grassY);
            ctx.lineTo(grassX - 2, grassY - 15);
            ctx.stroke();
        }
    }
    
    // Draw flowers
    drawFlowers();
    
    // Lane markers
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.setLineDash([20, 20]);
    
    for (let i = 1; i <= 2; i++) {
        const x = 100 + (i * GAME_CONFIG.player.laneWidth);
        ctx.beginPath();
        ctx.moveTo(x, canvas.height - 100);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    ctx.setLineDash([]);
}

// Draw flowers on the grass
function drawFlowers() {
    const ctx = GAME_CONFIG.ctx;
    const canvas = GAME_CONFIG.canvas;
    
    // Flower positions (spaced across the screen)
    const flowerPositions = [
        {x: 50, y: canvas.height - 125},
        {x: 150, y: canvas.height - 130},
        {x: 250, y: canvas.height - 128},
        {x: 350, y: canvas.height - 132},
        {x: 450, y: canvas.height - 127},
        {x: 550, y: canvas.height - 129},
        {x: 650, y: canvas.height - 131},
        {x: 750, y: canvas.height - 126},
        {x: 850, y: canvas.height - 133},
        {x: 950, y: canvas.height - 128},
        {x: 1050, y: canvas.height - 130},
        {x: 1150, y: canvas.height - 125}
    ];
    
    flowerPositions.forEach(flower => {
        // Draw flower stem
        ctx.strokeStyle = '#228B22';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(flower.x, flower.y);
        ctx.lineTo(flower.x, flower.y + 20);
        ctx.stroke();
        
        // Draw flower petals
        const petalColors = ['#FF69B4', '#FFB6C1', '#FF1493', '#FFC0CB', '#FF69B4'];
        const petalColor = petalColors[Math.floor(Math.random() * petalColors.length)];
        
        ctx.fillStyle = petalColor;
        ctx.beginPath();
        ctx.arc(flower.x, flower.y, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw additional petals for more detail
        ctx.beginPath();
        ctx.arc(flower.x - 3, flower.y - 3, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(flower.x + 3, flower.y - 3, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(flower.x - 3, flower.y + 3, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(flower.x + 3, flower.y + 3, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw flower center
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(flower.x, flower.y, 4, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Draw player
function drawPlayer() {
    const ctx = GAME_CONFIG.ctx;
    const player = GAME_CONFIG.player;
    
    if (player.isSliding) {
        drawSlidingPlayer(ctx, player);
    } else {
        drawStandingPlayer(ctx, player);
    }
}

// Character style selection
const CHARACTER_STYLE = 2; // Default to Robot

// Character names for display
const CHARACTER_NAMES = {
    1: "Superhero",
    2: "Robot", 
    3: "Cartoon",
    4: "Space Explorer",
    5: "Ninja",
    6: "Wizard",
    7: "Knight",
    8: "Alien",
    9: "Zombie",
    10: "Ghost",
    11: "Vampire",
    12: "Cyborg",
    13: "Dragon",
    14: "Unicorn",
    15: "Pirate"
};

// Draw standing player with different character styles
function drawStandingPlayer(ctx, player) {
    switch(GAME_CONFIG.characterStyle) {
        case 1:
            drawSuperheroPlayer(ctx, player);
            break;
        case 2:
            drawRobotPlayer(ctx, player);
            break;
        case 3:
            drawCartoonPlayer(ctx, player);
            break;
        case 4:
            drawSpaceExplorerPlayer(ctx, player);
            break;
        case 5:
            drawNinjaPlayer(ctx, player);
            break;
        case 6:
            drawWizardPlayer(ctx, player);
            break;
        case 7:
            drawKnightPlayer(ctx, player);
            break;
        case 8:
            drawAlienPlayer(ctx, player);
            break;
        case 9:
            drawZombiePlayer(ctx, player);
            break;
        case 10:
            drawGhostPlayer(ctx, player);
            break;
        case 11:
            drawVampirePlayer(ctx, player);
            break;
        case 12:
            drawCyborgPlayer(ctx, player);
            break;
        case 13:
            drawDragonPlayer(ctx, player);
            break;
        case 14:
            drawUnicornPlayer(ctx, player);
            break;
        case 15:
            drawPiratePlayer(ctx, player);
            break;
        default:
            drawRobotPlayer(ctx, player);
    }
}

// Superhero character style
function drawSuperheroPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw cape
    ctx.fillStyle = '#FF0000'; // Red cape
    ctx.fillRect(x - 8, y + 15, width + 16, height - 20);
    
    // Draw body (superhero suit)
    ctx.fillStyle = '#0000FF'; // Blue suit
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw superhero symbol
    ctx.fillStyle = '#FFFF00'; // Yellow symbol
    ctx.beginPath();
    ctx.arc(x + width/2, y + 35, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw arms (static)
    ctx.fillStyle = '#0000FF'; // Blue suit
    ctx.fillRect(x - 5, y + 25, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25, 8, 20); // Right arm
    
    // Draw legs
    ctx.fillStyle = '#0000FF'; // Blue suit
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw boots
    ctx.fillStyle = '#FFD700'; // Golden boots
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left boot
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right boot
    
    // Draw mask
    ctx.fillStyle = '#000000'; // Black mask
    ctx.fillRect(x + width/2 - 8, y + 5, 16, 8);
    
    // Draw eyes (white)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x + width/2 - 3, y + 8, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 3, y + 8, 2, 0, Math.PI * 2);
    ctx.fill();
}

// Robot character style
function drawRobotPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw robot body (silver)
    ctx.fillStyle = '#C0C0C0'; // Silver
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw robot arms (static)
    ctx.fillStyle = '#A0A0A0'; // Darker silver
    ctx.fillRect(x - 5, y + 25, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25, 8, 20); // Right arm
    
    // Draw robot legs
    ctx.fillStyle = '#808080'; // Dark gray
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw robot feet
    ctx.fillStyle = '#404040'; // Very dark gray
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left foot
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right foot
    
    // Draw robot head
    ctx.fillStyle = '#C0C0C0'; // Silver
    ctx.fillRect(x + width/2 - 10, y + 5, 20, 15);
    
    // Draw robot eyes (glowing)
    ctx.fillStyle = '#00FFFF'; // Cyan glow
    ctx.beginPath();
    ctx.arc(x + width/2 - 4, y + 10, 3, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 4, y + 10, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw robot antenna
    ctx.strokeStyle = '#FF0000'; // Red antenna
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + width/2, y + 5);
    ctx.lineTo(x + width/2, y - 5);
    ctx.stroke();
    
    // Draw robot details
    ctx.strokeStyle = '#404040';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 5, y + 20, width - 10, height - 35); // Body outline
}

// Cartoon character style
function drawCartoonPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw cartoon body (round)
    ctx.fillStyle = '#FF6B6B'; // Pink
    ctx.beginPath();
    ctx.arc(x + width/2, y + height/2, width/2 - 5, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw cartoon arms (static)
    ctx.fillStyle = '#FF6B6B'; // Pink
    ctx.beginPath();
    ctx.arc(x - 3, y + 30, 6, 0, Math.PI * 2);
    ctx.arc(x + width + 3, y + 30, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw cartoon legs
    ctx.fillStyle = '#4ECDC4'; // Teal
    ctx.beginPath();
    ctx.arc(x + width/2 - 8, y + height - 10, 8, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 8, y + height - 10, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw cartoon head (big)
    ctx.fillStyle = '#FFE66D'; // Yellow
    ctx.beginPath();
    ctx.arc(x + width/2, y + 8, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw cartoon eyes (big and cute)
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + width/2 - 6, y + 6, 4, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 6, y + 6, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw cartoon mouth (happy)
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + width/2, y + 12, 5, 0, Math.PI);
    ctx.stroke();
}

// Space Explorer character style
function drawSpaceExplorerPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw space suit body (white)
    ctx.fillStyle = '#FFFFFF'; // White suit
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw space suit arms (static)
    ctx.fillStyle = '#FFFFFF'; // White suit
    ctx.fillRect(x - 5, y + 25, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25, 8, 20); // Right arm
    
    // Draw space suit legs
    ctx.fillStyle = '#FFFFFF'; // White suit
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw space boots
    ctx.fillStyle = '#FF6B35'; // Orange boots
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left boot
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right boot
    
    // Draw space helmet
    ctx.fillStyle = '#87CEEB'; // Light blue helmet
    ctx.beginPath();
    ctx.arc(x + width/2, y + 10, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw helmet visor
    ctx.fillStyle = '#1E90FF'; // Dark blue visor
    ctx.fillRect(x + width/2 - 8, y + 5, 16, 8);
    
    // Draw helmet details
    ctx.strokeStyle = '#4682B4';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + width/2 - 8, y + 5, 16, 8); // Visor outline
    
    // Draw oxygen tank
    ctx.fillStyle = '#32CD32'; // Green tank
    ctx.fillRect(x - 8, y + 25, 6, 20);
    
    // Draw suit details
    ctx.strokeStyle = '#C0C0C0';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 5, y + 20, width - 10, height - 35); // Body outline
}

// Ninja character style
function drawNinjaPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw ninja body (black suit)
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw arms (static)
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x - 5, y + 25, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25, 8, 20); // Right arm
    
    // Draw legs
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw ninja shoes
    ctx.fillStyle = '#2A2A2A'; // Dark shoes
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left shoe
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right shoe
    
    // Draw ninja mask
    ctx.fillStyle = '#000000'; // Black mask
    ctx.fillRect(x + width/2 - 8, y + 5, 16, 12);
    
    // Draw ninja eyes (white)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x + width/2 - 3, y + 10, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 3, y + 10, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw ninja headband
    ctx.fillStyle = '#FF0000'; // Red headband
    ctx.fillRect(x + width/2 - 10, y + 3, 20, 4);
}

// Wizard character style
function drawWizardPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw wizard robe (purple)
    ctx.fillStyle = '#8B008B'; // Purple robe
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw arms (static)
    ctx.fillStyle = '#8B008B'; // Purple robe
    ctx.fillRect(x - 5, y + 25, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25, 8, 20); // Right arm
    
    // Draw legs
    ctx.fillStyle = '#8B008B'; // Purple robe
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw wizard boots
    ctx.fillStyle = '#4B0082'; // Dark purple boots
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left boot
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right boot
    
    // Draw wizard hat
    ctx.fillStyle = '#000080'; // Blue hat
    ctx.beginPath();
    ctx.arc(x + width/2, y + 5, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw hat brim
    ctx.fillStyle = '#000080'; // Blue hat
    ctx.fillRect(x + width/2 - 15, y + 10, 30, 5);
    
    // Draw wizard beard
    ctx.fillStyle = '#FFFFFF'; // White beard
    ctx.fillRect(x + width/2 - 6, y + 15, 12, 8);
    
    // Draw wizard eyes
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + width/2 - 3, y + 18, 1.5, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 3, y + 18, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw magic staff
    ctx.strokeStyle = '#8B4513'; // Brown staff
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 30);
    ctx.lineTo(x - 10, y + 50);
    ctx.stroke();
    
    // Draw magic orb
    ctx.fillStyle = '#FFD700'; // Golden orb
    ctx.beginPath();
    ctx.arc(x - 10, y + 30, 5, 0, Math.PI * 2);
    ctx.fill();
}

// Knight character style
function drawKnightPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw knight armor (silver)
    ctx.fillStyle = '#C0C0C0'; // Silver armor
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw arms
    ctx.fillStyle = '#C0C0C0'; // Silver armor
    const time = Date.now() * 0.01;
    const armOffset = Math.sin(time * 10) * 3;
    ctx.fillRect(x - 5, y + 25 + armOffset, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25 - armOffset, 8, 20); // Right arm
    
    // Draw legs
    ctx.fillStyle = '#C0C0C0'; // Silver armor
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw knight boots
    ctx.fillStyle = '#8B4513'; // Brown boots
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left boot
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right boot
    
    // Draw knight helmet
    ctx.fillStyle = '#C0C0C0'; // Silver helmet
    ctx.fillRect(x + width/2 - 10, y + 5, 20, 15);
    
    // Draw helmet visor
    ctx.fillStyle = '#000000'; // Black visor
    ctx.fillRect(x + width/2 - 6, y + 8, 12, 8);
    
    // Draw helmet plume
    ctx.fillStyle = '#FF0000'; // Red plume
    ctx.fillRect(x + width/2 - 2, y + 3, 4, 8);
    
    // Draw sword
    ctx.strokeStyle = '#C0C0C0'; // Silver sword
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + width + 5, y + 30);
    ctx.lineTo(x + width + 15, y + 30);
    ctx.stroke();
    
    // Draw sword handle
    ctx.fillStyle = '#8B4513'; // Brown handle
    ctx.fillRect(x + width + 5, y + 28, 3, 4);
}

// Alien character style
function drawAlienPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw alien body (green)
    ctx.fillStyle = '#00FF00'; // Green body
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw arms
    ctx.fillStyle = '#00FF00'; // Green body
    const time = Date.now() * 0.01;
    const armOffset = Math.sin(time * 10) * 3;
    ctx.fillRect(x - 5, y + 25 + armOffset, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25 - armOffset, 8, 20); // Right arm
    
    // Draw legs
    ctx.fillStyle = '#00FF00'; // Green body
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw alien feet
    ctx.fillStyle = '#008000'; // Dark green feet
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left foot
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right foot
    
    // Draw alien head (large)
    ctx.fillStyle = '#00FF00'; // Green head
    ctx.beginPath();
    ctx.arc(x + width/2, y + 8, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw alien eyes (large and black)
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + width/2 - 6, y + 5, 4, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 6, y + 5, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw alien antenna
    ctx.strokeStyle = '#00FF00'; // Green antenna
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + width/2 - 5, y + 5);
    ctx.lineTo(x + width/2 - 5, y - 5);
    ctx.moveTo(x + width/2 + 5, y + 5);
    ctx.lineTo(x + width/2 + 5, y - 5);
    ctx.stroke();
    
    // Draw antenna tips
    ctx.fillStyle = '#FF0000'; // Red tips
    ctx.beginPath();
    ctx.arc(x + width/2 - 5, y - 5, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 5, y - 5, 2, 0, Math.PI * 2);
    ctx.fill();
}

// Zombie character style
function drawZombiePlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw zombie body (gray)
    ctx.fillStyle = '#808080'; // Gray body
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw arms
    ctx.fillStyle = '#808080'; // Gray body
    const time = Date.now() * 0.01;
    const armOffset = Math.sin(time * 10) * 3;
    ctx.fillRect(x - 5, y + 25 + armOffset, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25 - armOffset, 8, 20); // Right arm
    
    // Draw legs
    ctx.fillStyle = '#808080'; // Gray body
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw zombie feet
    ctx.fillStyle = '#696969'; // Dark gray feet
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left foot
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right foot
    
    // Draw zombie head
    ctx.fillStyle = '#D3D3D3'; // Light gray head
    ctx.beginPath();
    ctx.arc(x + width/2, y + 10, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw zombie eyes (glowing)
    ctx.fillStyle = '#FF0000'; // Red eyes
    ctx.beginPath();
    ctx.arc(x + width/2 - 4, y + 8, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 4, y + 8, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw zombie mouth
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + width/2 - 3, y + 12);
    ctx.lineTo(x + width/2 + 3, y + 12);
    ctx.stroke();
    
    // Draw torn clothes
    ctx.strokeStyle = '#696969';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 25);
    ctx.lineTo(x + 8, y + 28);
    ctx.moveTo(x + width - 5, y + 30);
    ctx.lineTo(x + width - 8, y + 33);
    ctx.stroke();
}

// Ghost character style
function drawGhostPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw ghost body (white with transparency)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; // Semi-transparent white
    ctx.beginPath();
    ctx.arc(x + width/2, y + height/2, width/2 - 5, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw ghost arms
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; // Semi-transparent white
    const time = Date.now() * 0.01;
    const armOffset = Math.sin(time * 10) * 3;
    ctx.beginPath();
    ctx.arc(x - 3, y + 30 + armOffset, 6, 0, Math.PI * 2);
    ctx.arc(x + width + 3, y + 30 - armOffset, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw ghost legs (wavy)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; // Semi-transparent white
    ctx.beginPath();
    ctx.arc(x + width/2 - 8, y + height - 10, 8, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 8, y + height - 10, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw ghost head
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'; // More opaque white
    ctx.beginPath();
    ctx.arc(x + width/2, y + 8, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw ghost eyes (black)
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + width/2 - 4, y + 6, 3, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 4, y + 6, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw ghost mouth (O shape)
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + width/2, y + 12, 4, 0, Math.PI * 2);
    ctx.stroke();
    
    // Draw ghost tail (wavy)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + width/2, y + height - 5);
    ctx.quadraticCurveTo(x + width/2 + 10, y + height + 5, x + width/2, y + height + 10);
    ctx.stroke();
}

// Vampire character style
function drawVampirePlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw vampire body (black suit)
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw arms
    ctx.fillStyle = '#000000'; // Black suit
    const time = Date.now() * 0.01;
    const armOffset = Math.sin(time * 10) * 3;
    ctx.fillRect(x - 5, y + 25 + armOffset, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25 - armOffset, 8, 20); // Right arm
    
    // Draw legs
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw vampire cape
    ctx.fillStyle = '#8B0000'; // Dark red cape
    ctx.fillRect(x - 8, y + 15, width + 16, height - 20);
    
    // Draw vampire head
    ctx.fillStyle = '#F5F5DC'; // Pale skin
    ctx.beginPath();
    ctx.arc(x + width/2, y + 10, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw vampire eyes (red)
    ctx.fillStyle = '#FF0000'; // Red eyes
    ctx.beginPath();
    ctx.arc(x + width/2 - 4, y + 8, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 4, y + 8, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw vampire fangs
    ctx.fillStyle = '#FFFFFF'; // White fangs
    ctx.fillRect(x + width/2 - 2, y + 12, 1, 3);
    ctx.fillRect(x + width/2 + 1, y + 12, 1, 3);
    
    // Draw vampire hair (black)
    ctx.fillStyle = '#000000'; // Black hair
    ctx.fillRect(x + width/2 - 8, y + 3, 16, 8);
}

// Cyborg character style
function drawCyborgPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw cyborg body (half human, half machine)
    ctx.fillStyle = '#F4A261'; // Skin color for human part
    ctx.fillRect(x + 5, y + 20, (width - 10) / 2, height - 35);
    ctx.fillStyle = '#C0C0C0'; // Silver for machine part
    ctx.fillRect(x + 5 + (width - 10) / 2, y + 20, (width - 10) / 2, height - 35);
    
    // Draw arms
    ctx.fillStyle = '#F4A261'; // Skin color
    const time = Date.now() * 0.01;
    const armOffset = Math.sin(time * 10) * 3;
    ctx.fillRect(x - 5, y + 25 + armOffset, 8, 20); // Left arm
    ctx.fillStyle = '#C0C0C0'; // Silver
    ctx.fillRect(x + width - 3, y + 25 - armOffset, 8, 20); // Right arm
    
    // Draw legs
    ctx.fillStyle = '#F4A261'; // Skin color
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillStyle = '#C0C0C0'; // Silver
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw cyborg feet
    ctx.fillStyle = '#2A2A2A'; // Dark shoes
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left foot
    ctx.fillStyle = '#404040'; // Darker for machine foot
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right foot
    
    // Draw cyborg head (half human, half machine)
    ctx.fillStyle = '#F4A261'; // Skin color
    ctx.beginPath();
    ctx.arc(x + width/2 - 6, y + 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C0C0C0'; // Silver
    ctx.beginPath();
    ctx.arc(x + width/2 + 6, y + 10, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw human eye
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + width/2 - 4, y + 8, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw cyborg eye (glowing)
    ctx.fillStyle = '#00FFFF'; // Cyan glow
    ctx.beginPath();
    ctx.arc(x + width/2 + 4, y + 8, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw cyborg implants
    ctx.strokeStyle = '#FF0000'; // Red implants
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + width/2 + 8, y + 15);
    ctx.lineTo(x + width/2 + 12, y + 15);
    ctx.stroke();
}

// Dragon character style
function drawDragonPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw dragon body (red)
    ctx.fillStyle = '#FF4500'; // Red-orange body
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw dragon arms
    ctx.fillStyle = '#FF4500'; // Red-orange body
    const time = Date.now() * 0.01;
    const armOffset = Math.sin(time * 10) * 3;
    ctx.fillRect(x - 5, y + 25 + armOffset, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25 - armOffset, 8, 20); // Right arm
    
    // Draw dragon legs
    ctx.fillStyle = '#FF4500'; // Red-orange body
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw dragon claws
    ctx.fillStyle = '#FFD700'; // Golden claws
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left claw
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right claw
    
    // Draw dragon head
    ctx.fillStyle = '#FF4500'; // Red-orange head
    ctx.beginPath();
    ctx.arc(x + width/2, y + 10, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw dragon eyes (yellow)
    ctx.fillStyle = '#FFD700'; // Golden eyes
    ctx.beginPath();
    ctx.arc(x + width/2 - 4, y + 8, 3, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 4, y + 8, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw dragon horns
    ctx.fillStyle = '#FFD700'; // Golden horns
    ctx.beginPath();
    ctx.arc(x + width/2 - 8, y + 3, 3, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 8, y + 3, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw dragon wings
    ctx.fillStyle = '#FF6347'; // Tomato red wings
    ctx.beginPath();
    ctx.arc(x - 10, y + 30, 15, 0, Math.PI * 2);
    ctx.arc(x + width + 10, y + 30, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw fire breath
    ctx.fillStyle = '#FF0000'; // Red fire
    ctx.beginPath();
    ctx.arc(x + width/2, y + 15, 5, 0, Math.PI * 2);
    ctx.fill();
}

// Unicorn character style
function drawUnicornPlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw unicorn body (white)
    ctx.fillStyle = '#FFFFFF'; // White body
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw unicorn legs
    ctx.fillStyle = '#FFFFFF'; // White legs
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw unicorn hooves
    ctx.fillStyle = '#FFD700'; // Golden hooves
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left hoof
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right hoof
    
    // Draw unicorn head
    ctx.fillStyle = '#FFFFFF'; // White head
    ctx.beginPath();
    ctx.arc(x + width/2, y + 10, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw unicorn horn (golden)
    ctx.fillStyle = '#FFD700'; // Golden horn
    ctx.beginPath();
    ctx.arc(x + width/2, y + 2, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw unicorn eyes (blue)
    ctx.fillStyle = '#87CEEB'; // Sky blue eyes
    ctx.beginPath();
    ctx.arc(x + width/2 - 4, y + 8, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 4, y + 8, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw unicorn mane (rainbow)
    const colors = ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'];
    for (let i = 0; i < 7; i++) {
        ctx.fillStyle = colors[i];
        ctx.fillRect(x + width/2 - 8 + i * 2, y + 3, 2, 8);
    }
    
    // Draw unicorn tail (rainbow)
    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(x + width - 5, y + height - 20 + i * 3, 3, 3);
    }
}

// Pirate character style
function drawPiratePlayer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    
    // Draw pirate body (brown coat)
    ctx.fillStyle = '#8B4513'; // Brown coat
    ctx.fillRect(x + 5, y + 20, width - 10, height - 35);
    
    // Draw arms
    ctx.fillStyle = '#8B4513'; // Brown coat
    const time = Date.now() * 0.01;
    const armOffset = Math.sin(time * 10) * 3;
    ctx.fillRect(x - 5, y + 25 + armOffset, 8, 20); // Left arm
    ctx.fillRect(x + width - 3, y + 25 - armOffset, 8, 20); // Right arm
    
    // Draw legs
    ctx.fillStyle = '#8B4513'; // Brown coat
    ctx.fillRect(x + 8, y + height - 25, 8, 25); // Left leg
    ctx.fillRect(x + width - 16, y + height - 25, 8, 25); // Right leg
    
    // Draw pirate boots
    ctx.fillStyle = '#000000'; // Black boots
    ctx.fillRect(x + 6, y + height - 5, 10, 5); // Left boot
    ctx.fillRect(x + width - 16, y + height - 5, 10, 5); // Right boot
    
    // Draw pirate head
    ctx.fillStyle = '#F4A261'; // Skin color
    ctx.beginPath();
    ctx.arc(x + width/2, y + 10, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw pirate hat
    ctx.fillStyle = '#000000'; // Black hat
    ctx.fillRect(x + width/2 - 10, y + 3, 20, 8);
    ctx.fillRect(x + width/2 - 12, y + 8, 24, 3);
    
    // Draw pirate eye patch
    ctx.fillStyle = '#000000'; // Black eye patch
    ctx.fillRect(x + width/2 - 2, y + 8, 4, 4);
    
    // Draw pirate eye
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + width/2 + 4, y + 10, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw pirate beard
    ctx.fillStyle = '#8B4513'; // Brown beard
    ctx.fillRect(x + width/2 - 6, y + 15, 12, 6);
    
    // Draw pirate sword
    ctx.strokeStyle = '#C0C0C0'; // Silver sword
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 30);
    ctx.lineTo(x - 20, y + 30);
    ctx.stroke();
    
    // Draw sword handle
    ctx.fillStyle = '#8B4513'; // Brown handle
    ctx.fillRect(x - 10, y + 28, 3, 4);
}

// Draw sliding player with different character styles
function drawSlidingPlayer(ctx, player) {
    switch(GAME_CONFIG.characterStyle) {
        case 1:
            drawSlidingSuperhero(ctx, player);
            break;
        case 2:
            drawSlidingRobot(ctx, player);
            break;
        case 3:
            drawSlidingCartoon(ctx, player);
            break;
        case 4:
            drawSlidingSpaceExplorer(ctx, player);
            break;
        case 5:
            drawSlidingNinja(ctx, player);
            break;
        case 6:
            drawSlidingWizard(ctx, player);
            break;
        case 7:
            drawSlidingKnight(ctx, player);
            break;
        case 8:
            drawSlidingAlien(ctx, player);
            break;
        case 9:
            drawSlidingZombie(ctx, player);
            break;
        case 10:
            drawSlidingGhost(ctx, player);
            break;
        case 11:
            drawSlidingVampire(ctx, player);
            break;
        case 12:
            drawSlidingCyborg(ctx, player);
            break;
        case 13:
            drawSlidingDragon(ctx, player);
            break;
        case 14:
            drawSlidingUnicorn(ctx, player);
            break;
        case 15:
            drawSlidingPirate(ctx, player);
            break;
        default:
            drawSlidingRobot(ctx, player);
    }
}

// Sliding superhero
function drawSlidingSuperhero(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw cape (flowing)
    ctx.fillStyle = '#FF0000'; // Red cape
    ctx.fillRect(x - 8, slideY + 5, width + 16, height * 0.3);
    
    // Draw body (horizontal)
    ctx.fillStyle = '#0000FF'; // Blue suit
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#0000FF'; // Blue suit
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#0000FF'; // Blue suit
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw boots
    ctx.fillStyle = '#FFD700'; // Golden boots
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw mask (tilted)
    ctx.fillStyle = '#000000'; // Black mask
    ctx.fillRect(x + width/2 - 6, slideY + 3, 12, 6);
    
    // Draw eyes
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x + width/2 - 2, slideY + 5, 1.5, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 2, slideY + 5, 1.5, 0, Math.PI * 2);
    ctx.fill();
}

// Sliding robot
function drawSlidingRobot(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw robot body (horizontal)
    ctx.fillStyle = '#C0C0C0'; // Silver
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#A0A0A0'; // Darker silver
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#808080'; // Dark gray
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw feet
    ctx.fillStyle = '#404040'; // Very dark gray
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw robot head (tilted)
    ctx.fillStyle = '#C0C0C0'; // Silver
    ctx.fillRect(x + width/2 - 8, slideY + 3, 16, 12);
    
    // Draw glowing eyes
    ctx.fillStyle = '#00FFFF'; // Cyan glow
    ctx.beginPath();
    ctx.arc(x + width/2 - 3, slideY + 6, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 3, slideY + 6, 2, 0, Math.PI * 2);
    ctx.fill();
}

// Sliding cartoon
function drawSlidingCartoon(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw cartoon body (oval when sliding)
    ctx.fillStyle = '#FF6B6B'; // Pink
    ctx.beginPath();
    ctx.ellipse(x + width/2, slideY + height * 0.2, width/2 - 5, height * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw extended arms
    ctx.fillStyle = '#FF6B6B'; // Pink
    ctx.beginPath();
    ctx.arc(x + width/2 - 12, slideY + 8, 6, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 12, slideY + 8, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw legs
    ctx.fillStyle = '#4ECDC4'; // Teal
    ctx.beginPath();
    ctx.arc(x + width/2 - 8, slideY + height * 0.3, 6, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 8, slideY + height * 0.3, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw cartoon head (tilted)
    ctx.fillStyle = '#FFE66D'; // Yellow
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 5, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw big eyes
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + width/2 - 4, slideY + 3, 3, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 4, slideY + 3, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw happy mouth
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 8, 4, 0, Math.PI);
    ctx.stroke();
}

// Sliding space explorer
function drawSlidingSpaceExplorer(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw space suit body (horizontal)
    ctx.fillStyle = '#FFFFFF'; // White suit
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#FFFFFF'; // White suit
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#FFFFFF'; // White suit
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw space boots
    ctx.fillStyle = '#FF6B35'; // Orange boots
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw space helmet (tilted)
    ctx.fillStyle = '#87CEEB'; // Light blue helmet
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw helmet visor
    ctx.fillStyle = '#1E90FF'; // Dark blue visor
    ctx.fillRect(x + width/2 - 6, slideY + 2, 12, 6);
    
    // Draw oxygen tank
    ctx.fillStyle = '#32CD32'; // Green tank
    ctx.fillRect(x - 6, slideY + 10, 5, 15);
}

// Sliding functions for new characters
function drawSlidingNinja(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw ninja body (horizontal)
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw ninja shoes
    ctx.fillStyle = '#2A2A2A'; // Dark shoes
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw ninja mask (tilted)
    ctx.fillStyle = '#000000'; // Black mask
    ctx.fillRect(x + width/2 - 6, slideY + 3, 12, 6);
    
    // Draw ninja eyes
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x + width/2 - 2, slideY + 5, 1.5, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 2, slideY + 5, 1.5, 0, Math.PI * 2);
    ctx.fill();
}

function drawSlidingWizard(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw wizard robe (horizontal)
    ctx.fillStyle = '#8B008B'; // Purple robe
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#8B008B'; // Purple robe
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#8B008B'; // Purple robe
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw wizard boots
    ctx.fillStyle = '#4B0082'; // Dark purple boots
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw wizard hat (tilted)
    ctx.fillStyle = '#000080'; // Blue hat
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw wizard beard
    ctx.fillStyle = '#FFFFFF'; // White beard
    ctx.fillRect(x + width/2 - 4, slideY + 8, 8, 6);
}

function drawSlidingKnight(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw knight armor (horizontal)
    ctx.fillStyle = '#C0C0C0'; // Silver armor
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#C0C0C0'; // Silver armor
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#C0C0C0'; // Silver armor
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw knight boots
    ctx.fillStyle = '#8B4513'; // Brown boots
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw knight helmet (tilted)
    ctx.fillStyle = '#C0C0C0'; // Silver helmet
    ctx.fillRect(x + width/2 - 8, slideY + 3, 16, 10);
    
    // Draw helmet visor
    ctx.fillStyle = '#000000'; // Black visor
    ctx.fillRect(x + width/2 - 4, slideY + 5, 8, 6);
}

function drawSlidingAlien(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw alien body (horizontal)
    ctx.fillStyle = '#00FF00'; // Green body
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#00FF00'; // Green body
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#00FF00'; // Green body
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw alien feet
    ctx.fillStyle = '#008000'; // Dark green feet
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw alien head (tilted)
    ctx.fillStyle = '#00FF00'; // Green head
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw alien eyes
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + width/2 - 3, slideY + 3, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 3, slideY + 3, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawSlidingZombie(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw zombie body (horizontal)
    ctx.fillStyle = '#808080'; // Gray body
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#808080'; // Gray body
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#808080'; // Gray body
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw zombie feet
    ctx.fillStyle = '#696969'; // Dark gray feet
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw zombie head (tilted)
    ctx.fillStyle = '#D3D3D3'; // Light gray head
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw zombie eyes
    ctx.fillStyle = '#FF0000'; // Red eyes
    ctx.beginPath();
    ctx.arc(x + width/2 - 3, slideY + 3, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 3, slideY + 3, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawSlidingGhost(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw ghost body (oval when sliding)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; // Semi-transparent white
    ctx.beginPath();
    ctx.ellipse(x + width/2, slideY + height * 0.2, width/2 - 5, height * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw extended arms
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; // Semi-transparent white
    ctx.beginPath();
    ctx.arc(x + width/2 - 12, slideY + 8, 6, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 12, slideY + 8, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw ghost head (tilted)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'; // More opaque white
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 5, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw ghost eyes
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + width/2 - 4, slideY + 3, 3, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 4, slideY + 3, 3, 0, Math.PI * 2);
    ctx.fill();
}

function drawSlidingVampire(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw vampire body (horizontal)
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw vampire cape
    ctx.fillStyle = '#8B0000'; // Dark red cape
    ctx.fillRect(x - 8, slideY + 5, width + 16, height * 0.3);
    
    // Draw extended arms
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#000000'; // Black suit
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw vampire head (tilted)
    ctx.fillStyle = '#F5F5DC'; // Pale skin
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw vampire eyes
    ctx.fillStyle = '#FF0000'; // Red eyes
    ctx.beginPath();
    ctx.arc(x + width/2 - 3, slideY + 3, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 3, slideY + 3, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawSlidingCyborg(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw cyborg body (half human, half machine)
    ctx.fillStyle = '#F4A261'; // Skin color for human part
    ctx.fillRect(x + 5, slideY + 5, (width - 10) / 2, height * 0.4);
    ctx.fillStyle = '#C0C0C0'; // Silver for machine part
    ctx.fillRect(x + 5 + (width - 10) / 2, slideY + 5, (width - 10) / 2, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#F4A261'; // Skin color
    ctx.fillRect(x + width/2 - 15, slideY + 10, 15, 8);
    ctx.fillStyle = '#C0C0C0'; // Silver
    ctx.fillRect(x + width/2, slideY + 10, 15, 8);
    
    // Draw legs
    ctx.fillStyle = '#F4A261'; // Skin color
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillStyle = '#C0C0C0'; // Silver
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw cyborg head (half human, half machine)
    ctx.fillStyle = '#F4A261'; // Skin color
    ctx.beginPath();
    ctx.arc(x + width/2 - 5, slideY + 5, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C0C0C0'; // Silver
    ctx.beginPath();
    ctx.arc(x + width/2 + 5, slideY + 5, 8, 0, Math.PI * 2);
    ctx.fill();
}

function drawSlidingDragon(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw dragon body (horizontal)
    ctx.fillStyle = '#FF4500'; // Red-orange body
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#FF4500'; // Red-orange body
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#FF4500'; // Red-orange body
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw dragon claws
    ctx.fillStyle = '#FFD700'; // Golden claws
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw dragon head (tilted)
    ctx.fillStyle = '#FF4500'; // Red-orange head
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw dragon eyes
    ctx.fillStyle = '#FFD700'; // Golden eyes
    ctx.beginPath();
    ctx.arc(x + width/2 - 3, slideY + 3, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 3, slideY + 3, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawSlidingUnicorn(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw unicorn body (horizontal)
    ctx.fillStyle = '#FFFFFF'; // White body
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw legs
    ctx.fillStyle = '#FFFFFF'; // White legs
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw unicorn hooves
    ctx.fillStyle = '#FFD700'; // Golden hooves
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw unicorn head (tilted)
    ctx.fillStyle = '#FFFFFF'; // White head
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw unicorn horn
    ctx.fillStyle = '#FFD700'; // Golden horn
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 2, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw unicorn eyes
    ctx.fillStyle = '#87CEEB'; // Sky blue eyes
    ctx.beginPath();
    ctx.arc(x + width/2 - 3, slideY + 3, 2, 0, Math.PI * 2);
    ctx.arc(x + width/2 + 3, slideY + 3, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawSlidingPirate(ctx, player) {
    const x = player.x;
    const y = player.y;
    const width = player.width;
    const height = player.height;
    const slideY = y + height * 0.4;
    
    // Draw pirate body (horizontal)
    ctx.fillStyle = '#8B4513'; // Brown coat
    ctx.fillRect(x + 5, slideY + 5, width - 10, height * 0.4);
    
    // Draw extended arms
    ctx.fillStyle = '#8B4513'; // Brown coat
    ctx.fillRect(x + width/2 - 15, slideY + 10, 30, 8);
    
    // Draw legs
    ctx.fillStyle = '#8B4513'; // Brown coat
    ctx.fillRect(x + 8, slideY + height * 0.4 - 5, 8, 15);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 - 5, 8, 10);
    
    // Draw pirate boots
    ctx.fillStyle = '#000000'; // Black boots
    ctx.fillRect(x + 6, slideY + height * 0.4 + 10, 10, 5);
    ctx.fillRect(x + width - 16, slideY + height * 0.4 + 5, 10, 5);
    
    // Draw pirate head (tilted)
    ctx.fillStyle = '#F4A261'; // Skin color
    ctx.beginPath();
    ctx.arc(x + width/2, slideY + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw pirate hat
    ctx.fillStyle = '#000000'; // Black hat
    ctx.fillRect(x + width/2 - 8, slideY + 2, 16, 6);
    
    // Draw pirate eye patch
    ctx.fillStyle = '#000000'; // Black eye patch
    ctx.fillRect(x + width/2 - 2, slideY + 5, 4, 3);
    
    // Draw pirate eye
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x + width/2 + 3, slideY + 6, 1.5, 0, Math.PI * 2);
    ctx.fill();
}

// Draw obstacles
function drawObstacles() {
    const ctx = GAME_CONFIG.ctx;
    
    GAME_CONFIG.obstacles.forEach(obstacle => {
        // Only draw visible obstacles
        if (!obstacle.visible) return;
        if (obstacle.type === 'box') {
            // Draw box obstacle
            ctx.fillStyle = '#8B4513'; // Brown box
            ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            
            // Draw box details
            ctx.strokeStyle = '#654321';
            ctx.lineWidth = 2;
            ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            
            // Draw some lines to make it look like a wooden box
            ctx.strokeStyle = '#654321';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(obstacle.x + obstacle.width/2, obstacle.y);
            ctx.lineTo(obstacle.x + obstacle.width/2, obstacle.y + obstacle.height);
            ctx.moveTo(obstacle.x, obstacle.y + obstacle.height/2);
            ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height/2);
            ctx.stroke();
            
        } else if (obstacle.type === 'spider') {
            // Draw spider obstacle
            const centerX = obstacle.x + obstacle.width/2;
            const centerY = obstacle.y + obstacle.height/2;
            
            // Spider body
            ctx.fillStyle = '#2C3E50'; // Dark gray
            ctx.beginPath();
            ctx.arc(centerX, centerY, obstacle.width/3, 0, Math.PI * 2);
            ctx.fill();
            
            // Spider legs
            ctx.strokeStyle = '#2C3E50';
            ctx.lineWidth = 2;
            ctx.beginPath();
            // Top legs
            ctx.moveTo(centerX - 5, centerY - 5);
            ctx.lineTo(centerX - 15, centerY - 15);
            ctx.moveTo(centerX + 5, centerY - 5);
            ctx.lineTo(centerX + 15, centerY - 15);
            // Bottom legs
            ctx.moveTo(centerX - 5, centerY + 5);
            ctx.lineTo(centerX - 15, centerY + 15);
            ctx.moveTo(centerX + 5, centerY + 5);
            ctx.lineTo(centerX + 15, centerY + 15);
            // Side legs
            ctx.moveTo(centerX - 8, centerY);
            ctx.lineTo(centerX - 18, centerY);
            ctx.moveTo(centerX + 8, centerY);
            ctx.lineTo(centerX + 18, centerY);
            ctx.stroke();
            
            // Spider eyes
            ctx.fillStyle = '#E74C3C'; // Red eyes
            ctx.beginPath();
            ctx.arc(centerX - 2, centerY - 2, 1, 0, Math.PI * 2);
            ctx.arc(centerX + 2, centerY - 2, 1, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

// Draw air obstacles (bats and crows)
function drawAirObstacles() {
    const ctx = GAME_CONFIG.ctx;
    
    GAME_CONFIG.airObstacles.forEach(obstacle => {
        const centerX = obstacle.x + obstacle.width/2;
        const centerY = obstacle.y + obstacle.height/2;
        
        if (obstacle.type === 'bat') {
            // Draw bat
            ctx.fillStyle = '#2C3E50'; // Dark gray
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            
            // Body
            ctx.beginPath();
            ctx.ellipse(centerX, centerY, obstacle.width/3, obstacle.height/2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // Wings (animated)
            ctx.fillStyle = '#34495E';
            ctx.beginPath();
            // Left wing
            ctx.ellipse(centerX - 8, centerY + obstacle.flapOffset, 6, 8, 0, 0, Math.PI * 2);
            // Right wing
            ctx.ellipse(centerX + 8, centerY + obstacle.flapOffset, 6, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Head
            ctx.fillStyle = '#2C3E50';
            ctx.beginPath();
            ctx.arc(centerX, centerY - 3, 4, 0, Math.PI * 2);
            ctx.fill();
            
            // Eyes
            ctx.fillStyle = '#E74C3C'; // Red eyes
            ctx.beginPath();
            ctx.arc(centerX - 1, centerY - 4, 1, 0, Math.PI * 2);
            ctx.arc(centerX + 1, centerY - 4, 1, 0, Math.PI * 2);
            ctx.fill();
            
        } else if (obstacle.type === 'crow') {
            // Draw crow
            ctx.fillStyle = '#000000'; // Black
            ctx.strokeStyle = '#333333';
            ctx.lineWidth = 1;
            
            // Body
            ctx.beginPath();
            ctx.ellipse(centerX, centerY, obstacle.width/3, obstacle.height/2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // Wings (animated)
            ctx.fillStyle = '#1A1A1A';
            ctx.beginPath();
            // Left wing
            ctx.ellipse(centerX - 8, centerY + obstacle.flapOffset, 6, 8, 0, 0, Math.PI * 2);
            // Right wing
            ctx.ellipse(centerX + 8, centerY + obstacle.flapOffset, 6, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Head
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(centerX, centerY - 3, 4, 0, Math.PI * 2);
            ctx.fill();
            
            // Beak
            ctx.fillStyle = '#FFD700'; // Golden beak
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - 1);
            ctx.lineTo(centerX + 3, centerY - 3);
            ctx.lineTo(centerX, centerY - 5);
            ctx.closePath();
            ctx.fill();
            
            // Eyes
            ctx.fillStyle = '#FFFFFF'; // White eyes
            ctx.beginPath();
            ctx.arc(centerX - 1, centerY - 4, 1, 0, Math.PI * 2);
            ctx.arc(centerX + 1, centerY - 4, 1, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

// Draw candies
function drawCandies() {
    const ctx = GAME_CONFIG.ctx;
    
    GAME_CONFIG.candies.forEach(candy => {
        const centerX = candy.x + candy.width/2;
        const centerY = candy.y + candy.height/2;
        const size = candy.width/2;
        
        switch(candy.type) {
            case 'chocolate':
                // Draw chocolate bar (rectangular with rounded corners)
                ctx.fillStyle = '#8B4513'; // Brown
                ctx.beginPath();
                ctx.roundRect(candy.x, candy.y, candy.width, candy.height, 5);
                ctx.fill();
                
                // Draw chocolate squares
                ctx.fillStyle = '#654321'; // Darker brown
                ctx.fillRect(candy.x + 2, candy.y + 2, 8, 8);
                ctx.fillRect(candy.x + 12, candy.y + 2, 8, 8);
                ctx.fillRect(candy.x + 22, candy.y + 2, 8, 8);
                ctx.fillRect(candy.x + 2, candy.y + 12, 8, 8);
                ctx.fillRect(candy.x + 12, candy.y + 12, 8, 8);
                ctx.fillRect(candy.x + 22, candy.y + 12, 8, 8);
                break;
                
            case 'lollipop':
                // Draw lollipop (circle with stick)
                ctx.fillStyle = '#FF69B4'; // Pink
                ctx.beginPath();
                ctx.arc(centerX, centerY - 5, size - 2, 0, Math.PI * 2);
                ctx.fill();
                
                // Draw stick
                ctx.strokeStyle = '#8B4513'; // Brown stick
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(centerX, centerY + size - 5);
                ctx.lineTo(centerX, centerY + size + 5);
                ctx.stroke();
                
                // Draw spiral pattern
                ctx.strokeStyle = '#FF1493'; // Darker pink
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(centerX, centerY - 5, size - 4, 0, Math.PI * 1.5);
                ctx.stroke();
                break;
                
            case 'gummy':
                // Draw gummy bear (bear shape)
                ctx.fillStyle = '#FF6B6B'; // Red
                ctx.beginPath();
                // Body
                ctx.ellipse(centerX, centerY + 2, size - 3, size - 1, 0, 0, Math.PI * 2);
                // Head
                ctx.ellipse(centerX, centerY - 5, size - 5, size - 3, 0, 0, Math.PI * 2);
                // Ears
                ctx.ellipse(centerX - 4, centerY - 8, 3, 3, 0, 0, Math.PI * 2);
                ctx.ellipse(centerX + 4, centerY - 8, 3, 3, 0, 0, Math.PI * 2);
                ctx.fill();
                
                // Draw eyes
                ctx.fillStyle = '#000000';
                ctx.beginPath();
                ctx.arc(centerX - 2, centerY - 6, 1, 0, Math.PI * 2);
                ctx.arc(centerX + 2, centerY - 6, 1, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            case 'candy_cane':
                // Draw candy cane (curved stick with stripes)
                ctx.strokeStyle = '#FF0000'; // Red
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(centerX + 5, centerY, 8, 0, Math.PI * 1.5);
                ctx.stroke();
                
                // Draw white stripes
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(centerX + 5, centerY, 8, 0, Math.PI * 1.5);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(centerX + 5, centerY, 6, 0, Math.PI * 1.5);
                ctx.stroke();
                break;
                
            case 'jelly_bean':
                // Draw jelly bean (oval with shine)
                ctx.fillStyle = '#FFD700'; // Gold
                ctx.beginPath();
                ctx.ellipse(centerX, centerY, size - 2, size - 4, 0, 0, Math.PI * 2);
                ctx.fill();
                
                // Draw jelly bean shine
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.beginPath();
                ctx.ellipse(centerX - 2, centerY - 2, size - 4, size - 6, 0, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            default:
                // Default candy (star shape)
                ctx.fillStyle = '#FF69B4'; // Pink
                ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                    const x = centerX + Math.cos(angle) * size;
                    const y = centerY + Math.sin(angle) * size;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.fill();
        }
        
        // Add sparkle effect
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(centerX - 3, centerY - 3, 1, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Draw particles
function drawParticles() {
    const ctx = GAME_CONFIG.ctx;
    
    GAME_CONFIG.particles.forEach(particle => {
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.life / 30;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size || 3, 0, Math.PI * 2);
        ctx.fill();
    });
    
    ctx.globalAlpha = 1;
}

// High score functions
function saveHighScore(score, difficulty) {
    const highScore = {
        score: score,
        difficulty: difficulty,
        date: new Date().toLocaleDateString()
    };
    
    GAME_CONFIG.highScores.push(highScore);
    GAME_CONFIG.highScores.sort((a, b) => b.score - a.score);
    GAME_CONFIG.highScores = GAME_CONFIG.highScores.slice(0, 10); // Keep top 10
    
    localStorage.setItem('runnerAdventureHighScores', JSON.stringify(GAME_CONFIG.highScores));
}

function loadHighScores() {
    const saved = localStorage.getItem('runnerAdventureHighScores');
    if (saved) {
        GAME_CONFIG.highScores = JSON.parse(saved);
    }
}

function displayHighScores() {
    const container = document.getElementById('highScoresList');
    container.innerHTML = '';
    
    if (GAME_CONFIG.highScores.length === 0) {
        container.innerHTML = '<p style="color: #ecf0f1; text-align: center;">No high scores yet!</p>';
        return;
    }
    
    GAME_CONFIG.highScores.forEach((score, index) => {
        const item = document.createElement('div');
        item.className = 'high-score-item';
        item.innerHTML = `
            <span>#${index + 1} ${score.difficulty.toUpperCase()}</span>
            <span>${score.score} pts (${score.date})</span>
        `;
        container.appendChild(item);
    });
}

// Initialize game when page loads
window.addEventListener('load', initGame);
