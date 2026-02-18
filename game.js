const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let playerName = "";
let score = 0;
let lives = 3;
let hitCounter = 0;
let gameRunning = false;

let ship = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    size: 30,
    speed: 4.7   // +10% szybciej
};

let bullets = [];
let circles = [];
let keys = {};

let fallSpeed = 1;
let spawnRate = 1200; // mniej kulek niż wcześniej

let bonusTextTimer = 0;

// ⭐ GWIAZDY
const stars = [];
for (let i = 0; i < 120; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2,
        alpha: Math.random()
    });
}

// 👉 IMIĘ
document.getElementById("arrowBtn").onclick = function() {
    playerName = document.getElementById("nameInput").value;
    if (playerName.trim() === "") return;

    document.getElementById("nameScreen").style.display = "none";
    document.getElementById("startScreen").style.display = "flex";
};

// 👉 START
document.getElementById("startGameBtn").onclick = function() {
    document.getElementById("startScreen").style.display = "none";
    startGame();
};

function startGame() {
    score = 0;
    lives = 3;
    hitCounter = 0;
    fallSpeed = 1;
    bullets = [];
    circles = [];
    updateHUD();

    ship.x = canvas.width / 2;
    ship.y = canvas.height - 100;
    gameRunning = true;

    spawnCircle();
    gameLoop();
}

function restartGame() {
    document.getElementById("gameOverScreen").style.display = "none";
    startGame();
}

function updateHUD() {
    document.getElementById("score").innerHTML =
        "PUNKTY: " + score + "<br>ŻYCIA: " + lives;
}

// 🔴 WYWAŻONY SPAWN
function spawnCircle() {
    circles.push({
        x: Math.random() * canvas.width,
        y: -20,
        radius: 20
    });

    if (gameRunning) {
        setTimeout(spawnCircle, Math.random() * spawnRate + 400);
    }
}

// STEROWANIE
document.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

document.addEventListener("click", () => {
    if (!gameRunning) return;
    bullets.push({ x: ship.x, y: ship.y });
});

// RYSOWANIE
function drawStars() {
    stars.forEach(star => {
        star.alpha += (Math.random() - 0.5) * 0.1;
        star.alpha = Math.max(0, Math.min(1, star.alpha));
        ctx.fillStyle = "rgba(255,255,255," + star.alpha + ")";
        ctx.fillRect(star.x, star.y, star.size, star.size);
    });
}

function update() {

    if (keys["w"]) ship.y -= ship.speed;
    if (keys["s"]) ship.y += ship.speed;
    if (keys["a"]) ship.x -= ship.speed;
    if (keys["d"]) ship.x += ship.speed;

    bullets.forEach(b => b.y -= 7);
    circles.forEach(c => c.y += fallSpeed);

    fallSpeed += 0.0004;

    // TRAFIENIA
    bullets.forEach((b, bi) => {
        circles.forEach((c, ci) => {
            let dx = b.x - c.x;
            let dy = b.y - c.y;
            if (Math.sqrt(dx*dx + dy*dy) < c.radius) {
                circles.splice(ci,1);
                bullets.splice(bi,1);

                score++;
                hitCounter++;

                // BONUSOWE ŻYCIE CO 5 TRAFIEŃ
                if (hitCounter % 5 === 0) {
                    lives++;
                    bonusTextTimer = 120; // ok 2 sekundy
                }

                updateHUD();
            }
        });
    });

    // SPADNIE NA DÓŁ
    circles.forEach((c, ci) => {
        if (c.y > canvas.height) {
            circles.splice(ci,1);
            score--;
            updateHUD();
        }
    });

    // ZDERZENIE
    circles.forEach((c, ci) => {
        let dx = ship.x - c.x;
        let dy = ship.y - c.y;
        if (Math.sqrt(dx*dx + dy*dy) < c.radius + ship.size/2) {
            circles.splice(ci,1);
            lives--;
            updateHUD();

            if (lives <= 0) {
                endGame();
            }
        }
    });

    if (bonusTextTimer > 0) {
        bonusTextTimer--;
    }
}

function drawShip() {
    ctx.fillStyle = "red";
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y - 20);
    ctx.lineTo(ship.x - 15, ship.y + 20);
    ctx.lineTo(ship.x + 15, ship.y + 20);
    ctx.closePath();
    ctx.fill();
}

function drawBullets() {
    ctx.fillStyle = "red";
    bullets.forEach(b => {
        ctx.fillRect(b.x - 2, b.y - 10, 4, 10);
    });
}

function drawCircles() {
    ctx.fillStyle = "red";
    circles.forEach(c => {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.radius, 0, Math.PI*2);
        ctx.fill();
    });
}

function drawBonusText() {
    if (bonusTextTimer > 0) {
        ctx.fillStyle = "red";
        ctx.font = "50px Orbitron";
        ctx.textAlign = "center";
        ctx.fillText("BONUSOWE ŻYCIE", canvas.width / 2, canvas.height / 2);
    }
}

function gameLoop() {
    if (!gameRunning) return;

    ctx.clearRect(0,0,canvas.width,canvas.height);

    drawStars();
    update();
    drawShip();
    drawBullets();
    drawCircles();
    drawBonusText();

    requestAnimationFrame(gameLoop);
}

function endGame() {
    gameRunning = false;
    document.getElementById("gameOverText").innerText =
        playerName + " PRZEGRAŁEŚ";
    document.getElementById("gameOverScreen").style.display = "flex";
}
