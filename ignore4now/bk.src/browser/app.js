import { Engine } from "src/core/engine.js";
import { renderFrame, CONFIG } from "src/core/render.js";

alert("apl.js");

const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

canvas.width = CONFIG.W;
canvas.height = CONFIG.H;

let frame = 0;
let running = false;

// ===============================
// render loop
// ===============================

function loop() {

    if (!running) return;

    renderFrame(ctx, frame++, CONFIG.W, CONFIG.H);

    requestAnimationFrame(loop);
}

// ===============================
// Engine hook
// ===============================

Engine.on("browser:start", () => {
    frame = 0;
    running = true;
    loop();
});

// ===============================
// UI
// ===============================

document.getElementById("exportBtn").onclick = () => {

    Engine.export({
        fps: 30,
        duration: 60
    });
};

const hud = document.createElement("div");

hud.style.position = "fixed";
hud.style.top = "10px";
hud.style.left = "10px";
hud.style.padding = "8px";
hud.style.background = "rgba(0,0,0,0.6)";
hud.style.color = "#0f0";
hud.style.fontSize = "12px";
hud.style.zIndex = "9999";
hud.style.fontFamily = "monospace";

document.body.appendChild(hud);

function log(msg) {
    hud.innerText = msg;
}
