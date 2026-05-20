// Orchestration
const canvas = document.getElementById("c");
canvas.width = Config.W;
canvas.height = Config.H;

const engine = new Engine(canvas);
engine.add(new GalaxyBG());
// Add StarSystems here...
engine.add(new Outro());

function preview() {
    let start = performance.now();
    function tick(now) {
        const frame = Math.floor((now - start) / (1000 / Config.FPS)) % Config.TOTAL_FRAMES;
        engine.render(frame);
        requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}

document.getElementById("previewBtn").onclick = preview;

