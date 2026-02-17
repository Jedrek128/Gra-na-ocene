const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let playerName = "";
let score = 0;
let lives = 3;
let gameRunning = false;

let ship = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    size: 30,
    speed: 4.25
};

let bullets = [];
let circles = [];
let keys = {};

let fallSpeed = 1;
let spawnRate = 1200;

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

// 🔴 WIĘCEJ KULEK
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

    // STOPNIOWE PRZYSPIESZANIE
    fallSpeed += 0.0005;

    // TRAFIENIE KULKI
    bullets.forEach((b, bi) => {
        circles.forEach((c, ci) => {
            let dx = b.x - c.x;
            let dy = b.y - c.y;
            if (Math.sqrt(dx*dx + dy*dy) < c.radius) {
                circles.splice(ci,1);
                bullets.splice(bi,1);
                score++;
                updateHUD();
            }
        });
    });

    // KULKA SPADA NA DÓŁ = -1 PUNKT
    circles.forEach((c, ci) => {
        if (c.y > canvas.height) {
            circles.splice(ci,1);
            score--;
            updateHUD();
        }
    });

    // ZDERZENIE ZE STATKIEM = -1 ŻYCIE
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

function gameLoop() {
    if (!gameRunning) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    drawStars();
    update();
    drawShip();
    drawBullets();
    drawCircles();
    requestAnimationFrame(gameLoop);
}

function endGame() {
    gameRunning = false;
    document.getElementById("gameOverText").innerText =
        playerName + " PRZEGRAŁEŚ";
    document.getElementById("gameOverScreen").style.display = "flex";
}
