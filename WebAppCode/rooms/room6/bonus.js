let score = 0;
let time = 2000; //2 secondi
let speed = 20;

let lifes = 7;

let temp_time = time;
let temp_speed = speed;
const MIN_SPAWN_TIME = 500;
const MAX_FALL_SPEED = 80;

let spawnInterval;
let spawnIntervalAngry;
let movementInterval;

let isPaused = false;
let isGameOver = false;



function calculateRandomPosition(width) {
    return Math.random() * (width - 100) + "px";
}

function avviaMovimento() {
    clearInterval(movementInterval);
    movementInterval = setInterval(function() {
        if (isPaused || isGameOver) return;

        var div = document.querySelector(".space");
        var height = div.offsetHeight;
        var viruses = div.querySelectorAll("img");

        viruses.forEach(function(virus) {
            if (virus.dataset.hit === "true") return;

            var fallSpeed = virus.dataset.type === "angry"
                ? speed * 1.15
                : speed;

            virus.style.top = parseInt(virus.style.top) + fallSpeed + "px";

            if (parseInt(virus.style.top) > height && div.contains(virus)) {
                div.removeChild(virus);
                score -= 1;
                lifes -= 1;
                document.getElementById("lives-value").textContent = lifes;

                if (score < 0 || lifes <= 0) {
                    loseGame();
                }

                document.getElementById("score-value").textContent = score;
            }
        });
    }, 200);
}

function loseGame() {
    //mostriamo il messaggio di sconfitta
    document.getElementById("lose-message").textContent = "Hai perso!";
    //fermiamo il gioco
    pauseGame();
    isGameOver = true;
}

function clickVirus(newvirus) {
    var div = document.querySelector(".space");

    if (!div.contains(newvirus)) return;
    if (newvirus.dataset.hit === "true") return;

    newvirus.dataset.hit = "true";
    newvirus.classList.add("virus-hit");

    //mostriamo il +1 per un secondo
    let hit = document.createElement("span");
    hit.textContent = "+1";
    hit.classList.add("score-popup");
    if (newvirus.dataset.type === "angry") {
        hit.textContent = "+3";
        hit.classList.add("score-popup-angry");
    }
    
    hit.style.position = "absolute";
    hit.style.left = newvirus.style.left;
    hit.style.top = newvirus.style.top;
    hit.style.zIndex = "1000";

    div.appendChild(hit);
    setTimeout(function() {
        if (div.contains(hit)) {
            div.removeChild(hit);
        }
    }, 1000);

    setTimeout(function() {
        if (div.contains(newvirus)) {
            div.removeChild(newvirus);
        }
    }, 220);

    //aggiungiamo il punteggio allo score
    if (newvirus.dataset.type === "virus") {
        score += 1;
    } else if (newvirus.dataset.type === "angry") {
        score += 3;
    }
    if (score % 4 === 0) {
        time = Math.max(MIN_SPAWN_TIME, time - 250);
        speed = Math.min(MAX_FALL_SPEED, speed + 5);

        if (!isPaused) {
            avviaGenerazione();
        }
    }
    document.getElementById("score-value").textContent = score;
}

function avviaGenerazione() {
    clearInterval(spawnInterval);
    //ogni 2 secondi
    spawnInterval = setInterval(function() {
        //prendiamo la grandezza del div
        var div = document.querySelector(".space");
        var width = div.offsetWidth;

        //creiamo un nuovo elemento
        var newvirus = document.createElement("img");
        newvirus.src = "../../icons/virus.png";
        
        newvirus.style.position = "absolute";
        newvirus.style.left = calculateRandomPosition(width);
        newvirus.style.top = "0px";
        newvirus.style.width = "120px";
        newvirus.style.height = "90px";
        newvirus.dataset.type = "virus";
        newvirus.draggable = false;

        newvirus.addEventListener("pointerdown", function(event) {
            event.preventDefault();
            if (!isPaused && !isGameOver) {
                clickVirus(newvirus);
            }
        });

        //aggiungiamo l'elemento al div
        div.appendChild(newvirus);
    }, time);
}

addEventListener("DOMContentLoaded", function() {
    avviaGenerazione();
    avviaGenerazioneAngry();
    avviaMovimento();
});


function avviaGenerazioneAngry() {
    clearInterval(spawnIntervalAngry);
    //ogni 3 secondi
    spawnIntervalAngry = setInterval(function() {
        if (score % 4 === 0 && score > 10) {
            //prendiamo la grandezza del div
            var div = document.querySelector(".space");
            var width = div.offsetWidth;

            //creiamo un nuovo elemento
            var newvirus = document.createElement("img");
            newvirus.src = "../../icons/virus2.png";
            newvirus.style.position = "absolute";
            newvirus.style.left = calculateRandomPosition(width);
            newvirus.style.top = "0px";
            newvirus.style.width = "120px";
            newvirus.style.height = "90px";
            newvirus.dataset.type = "angry";
            newvirus.draggable = false;

            newvirus.addEventListener("pointerdown", function(event) {
                event.preventDefault();
                if (!isPaused && !isGameOver) {
                    clickVirus(newvirus);
                }
            });

            //aggiungiamo l'elemento al div
            div.appendChild(newvirus);
        }
    }, 3000);
}

function pauseGame() {
    if (isPaused) return; // Se il gioco è già in pausa, non fare nulla
    
    isPaused = true;
    temp_time = time;
    temp_speed = speed;

    //speed = 0;
    
    clearInterval(spawnInterval);
    clearInterval(spawnIntervalAngry);
    clearInterval(movementInterval);
}

document.getElementById("pause").addEventListener("click", function() {
    pauseGame();
});

function resumeGame() {
    if (!isPaused) return; // Se il gioco non è in pausa, non fare nulla
    if (isGameOver) {
        resetGame();
        return; // Se il gioco è finito, non fare nulla
    }

    isPaused = false;
    time = temp_time;
    speed = temp_speed;

    avviaGenerazione();
    avviaGenerazioneAngry();
    avviaMovimento();
}

document.getElementById("resume").addEventListener("click", function() {
    resumeGame();
});

function resetGame() {
    document.getElementById("lose-message").textContent = "";
    isPaused = false;
    isGameOver = false;

    lifes = 7;
    document.getElementById("lives-value").textContent = lifes;
    temp_time = 2000;
    temp_speed = 20;
    score = 0;
    time = 2000;
    speed = 20;
    document.getElementById("score-value").textContent = score;
    //cancelliamo tutti gli elementi presenti nel div
    var div = document.querySelector(".space");
    while (div.firstChild) {
        div.removeChild(div.firstChild);
    }
    //fermiamo l'intervallo
    clearInterval(spawnInterval);
    clearInterval(spawnIntervalAngry);
    clearInterval(movementInterval);
    //riprendiamo il gioco
    avviaGenerazione();
    avviaGenerazioneAngry();
    avviaMovimento();
}

document.getElementById("reset").addEventListener("click", resetGame);

document.getElementById("home").addEventListener("click", function() {
    window.location.href = "../../index.html";
});