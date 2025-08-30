// Game state and configuration
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Visual styles configuration
const styles = [
    {
        name: "Classic 8-bit",
        background: "#87CEEB",
        platforms: "#8B4513",
        player: "#FF6347",
        enemies: "#8B008B",
        coins: "#FFD700",
        description: "Retro 8-bit style with classic gaming colors"
    },
    {
        name: "Neon Vibrant",
        background: "#000033",
        platforms: "#FF1493",
        player: "#00FFFF",
        enemies: "#FF4500",
        coins: "#ADFF2F",
        description: "Bright neon colors with high contrast"
    },
    {
        name: "Photorealistic",
        background: "#708090",
        platforms: "#654321",
        player: "#8B4513",
        enemies: "#2F4F4F",
        coins: "#B8860B",
        description: "Natural earth tones with realistic shading"
    },
    {
        name: "Soft Pastel",
        background: "#F0F8FF",
        platforms: "#DDA0DD",
        player: "#FFB6C1",
        enemies: "#98FB98",
        coins: "#FFFFE0",
        description: "Gentle pastel colors with low contrast"
    },
    {
        name: "Film Noir",
        background: "#191970",
        platforms: "#2F2F2F",
        player: "#C0C0C0",
        enemies: "#000000",
        coins: "#FFD700",
        description: "Cinematic black and white with dramatic lighting"
    }
];

// Game configuration
const GRAVITY = 0.8;
const FRICTION = 0.8;
const CAMERA_OFFSET = 400;

// Game state
let currentStyle = 0;
let score = 0;
let gameRunning = true;
let camera = { x: 0, y: 0 };

// Game objects
const platforms = [
    {x: 0, y: 500, width: 200, height: 20},
    {x: 300, y: 400, width: 150, height: 20},
    {x: 500, y: 300, width: 180, height: 20},
    {x: 750, y: 350, width: 120, height: 20},
    {x: 950, y: 250, width: 200, height: 20},
    {x: 1200, y: 400, width: 100, height: 20},
    {x: 1400, y: 300, width: 150, height: 20}
];

const coins = [
    {x: 350, y: 360, collected: false, radius: 8},
    {x: 580, y: 260, collected: false, radius: 8},
    {x: 800, y: 310, collected: false, radius: 8},
    {x: 1000, y: 210, collected: false, radius: 8},
    {x: 1250, y: 360, collected: false, radius: 8},
    {x: 1450, y: 260, collected: false, radius: 8}
];

const enemies = [
    {x: 320, y: 380, direction: 1, platform: 1, width: 20, height: 20, speed: 1},
    {x: 520, y: 280, direction: -1, platform: 2, width: 20, height: 20, speed: 1},
    {x: 970, y: 230, direction: 1, platform: 4, width: 20, height: 20, speed: 1}
];

// Player object
const player = {
    x: 50,
    y: 450,
    width: 20,
    height: 20,
    velocityX: 0,
    velocityY: 0,
    speed: 5,
    jumpPower: 15,
    onGround: false,
    facingRight: true
};

// Input handling
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    
    // Handle style switching
    if (e.code >= 'Digit1' && e.code <= 'Digit5') {
        const styleIndex = parseInt(e.code.slice(-1)) - 1;
        switchStyle(styleIndex);
    }
    
    // Handle restart
    if (e.code === 'KeyR') {
        restartGame();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// Game functions
function switchStyle(index) {
    if (index >= 0 && index < styles.length) {
        currentStyle = index;
        document.getElementById('current-style').textContent = styles[currentStyle].name;
        
        // Update active style button
        document.querySelectorAll('.style-btn').forEach((btn, i) => {
            btn.classList.toggle('active', i === index);
        });
        
        // Update canvas background
        canvas.style.background = styles[currentStyle].background;
    }
}

function updatePlayer() {
    if (!gameRunning) return;
    
    // Handle horizontal movement
    if (keys['ArrowLeft'] || keys['KeyA']) {
        player.velocityX = -player.speed;
        player.facingRight = false;
    } else if (keys['ArrowRight'] || keys['KeyD']) {
        player.velocityX = player.speed;
        player.facingRight = true;
    } else {
        player.velocityX *= FRICTION;
    }
    
    // Handle jumping
    if ((keys['Space'] || keys['KeyW']) && player.onGround) {
        player.velocityY = -player.jumpPower;
        player.onGround = false;
    }
    
    // Apply gravity
    player.velocityY += GRAVITY;
    
    // Update position
    player.x += player.velocityX;
    player.y += player.velocityY;
    
    // Check platform collisions
    checkPlatformCollisions();
    
    // Check if player fell off screen
    if (player.y > canvas.height + 100) {
        gameOver();
    }
    
    // Update camera to follow player
    updateCamera();
}

function updateCamera() {
    // Keep player centered horizontally with some offset
    camera.x = player.x - CAMERA_OFFSET;
    
    // Keep camera within bounds
    camera.x = Math.max(0, camera.x);
    camera.x = Math.min(1600 - canvas.width, camera.x);
}

function checkPlatformCollisions() {
    player.onGround = false;
    
    platforms.forEach(platform => {
        // Check if player is colliding with platform
        if (player.x < platform.x + platform.width &&
            player.x + player.width > platform.x &&
            player.y < platform.y + platform.height &&
            player.y + player.height > platform.y) {
            
            // Landing on top of platform
            if (player.velocityY > 0 && player.y < platform.y) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.onGround = true;
            }
            // Hitting platform from below
            else if (player.velocityY < 0 && player.y > platform.y) {
                player.y = platform.y + platform.height;
                player.velocityY = 0;
            }
            // Hitting platform from side
            else if (player.velocityX > 0 && player.x < platform.x) {
                player.x = platform.x - player.width;
                player.velocityX = 0;
            }
            else if (player.velocityX < 0 && player.x > platform.x) {
                player.x = platform.x + platform.width;
                player.velocityX = 0;
            }
        }
    });
}

function updateEnemies() {
    enemies.forEach(enemy => {
        // Move enemy
        enemy.x += enemy.direction * enemy.speed;
        
        // Get the platform this enemy is on
        const platform = platforms[enemy.platform];
        
        // Check if enemy reached platform edge and reverse direction
        if (enemy.x <= platform.x || enemy.x + enemy.width >= platform.x + platform.width) {
            enemy.direction *= -1;
        }
        
        // Keep enemy on platform
        enemy.x = Math.max(platform.x, Math.min(platform.x + platform.width - enemy.width, enemy.x));
        
        // Check collision with player
        if (player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y) {
            gameOver();
        }
    });
}

function updateCoins() {
    coins.forEach(coin => {
        if (!coin.collected) {
            // Check collision with player
            const distance = Math.sqrt(
                Math.pow(player.x + player.width/2 - coin.x, 2) +
                Math.pow(player.y + player.height/2 - coin.y, 2)
            );
            
            if (distance < coin.radius + Math.min(player.width, player.height)/2) {
                coin.collected = true;
                score += 100;
                document.getElementById('score').textContent = score;
            }
        }
    });
}

function drawRect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - camera.x, y, width, height);
}

function drawCircle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x - camera.x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}

function drawPixelRect(x, y, width, height, color) {
    // Create pixelated effect by drawing individual pixels
    ctx.fillStyle = color;
    const pixelSize = 4;
    
    for (let px = 0; px < width; px += pixelSize) {
        for (let py = 0; py < height; py += pixelSize) {
            ctx.fillRect(x - camera.x + px, y + py, pixelSize, pixelSize);
        }
    }
}

function render() {
    // Clear canvas with background color
    ctx.fillStyle = styles[currentStyle].background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw platforms
    platforms.forEach(platform => {
        drawPixelRect(platform.x, platform.y, platform.width, platform.height, styles[currentStyle].platforms);
        
        // Add highlight for depth effect
        ctx.fillStyle = currentStyle === 4 ? '#404040' : '#FFFFFF40'; // Brighter highlight except for film noir
        ctx.fillRect(platform.x - camera.x, platform.y, platform.width, 2);
    });
    
    // Draw coins
    coins.forEach(coin => {
        if (!coin.collected) {
            drawCircle(coin.x, coin.y, coin.radius, styles[currentStyle].coins);
            
            // Add sparkle effect
            ctx.fillStyle = '#FFFFFF80';
            ctx.fillRect(coin.x - camera.x - 2, coin.y - 2, 4, 4);
            ctx.fillRect(coin.x - camera.x + 2, coin.y + 2, 4, 4);
        }
    });
    
    // Draw enemies
    enemies.forEach(enemy => {
        drawPixelRect(enemy.x, enemy.y, enemy.width, enemy.height, styles[currentStyle].enemies);
        
        // Add eyes
        ctx.fillStyle = currentStyle === 4 ? '#FFFFFF' : '#FF0000';
        ctx.fillRect(enemy.x - camera.x + 4, enemy.y + 4, 4, 4);
        ctx.fillRect(enemy.x - camera.x + 12, enemy.y + 4, 4, 4);
    });
    
    // Draw player
    drawPixelRect(player.x, player.y, player.width, player.height, styles[currentStyle].player);
    
    // Add player details
    ctx.fillStyle = currentStyle === 3 ? '#FFB6C1' : '#FFFFFF'; // Eyes
    if (player.facingRight) {
        ctx.fillRect(player.x - camera.x + 12, player.y + 4, 4, 4);
    } else {
        ctx.fillRect(player.x - camera.x + 4, player.y + 4, 4, 4);
    }
}

function gameOver() {
    gameRunning = false;
    document.getElementById('final-score').textContent = score;
    document.getElementById('game-over').style.display = 'flex';
}

function restartGame() {
    // Reset player
    player.x = 50;
    player.y = 450;
    player.velocityX = 0;
    player.velocityY = 0;
    player.onGround = false;
    player.facingRight = true;
    
    // Reset coins
    coins.forEach(coin => {
        coin.collected = false;
    });
    
    // Reset score
    score = 0;
    document.getElementById('score').textContent = score;
    
    // Reset camera
    camera.x = 0;
    camera.y = 0;
    
    // Hide game over screen
    document.getElementById('game-over').style.display = 'none';
    
    // Restart game
    gameRunning = true;
}

function gameLoop() {
    updatePlayer();
    updateEnemies();
    updateCoins();
    render();
    requestAnimationFrame(gameLoop);
}

// Initialize game
function init() {
    switchStyle(0); // Start with classic style
    gameLoop();
}

// Start the game when page loads
window.addEventListener('load', init);