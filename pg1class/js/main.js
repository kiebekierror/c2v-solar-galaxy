/**
 * Constants & Configuration
 * Standard English comments for code logic.
 */
const CONFIG = {
    W: 1080,
    H: 1920,
    FPS: 30,
    DURATION: 30,
    STAR_COLORS: ["#88aaff", "#aaddff", "#ffffcc", "#ffddaa", "#ffbb99", "#eebbff", "#ffffff"],
    PLANET_COLORS: ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93", "#f15bb5", "#00f5d4", "#fca311"]
};

// Helper: Cubic ease out
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

/* =========================================================
    GALAXY GENERATOR CLASS
========================================================= */
class GalaxyGenerator {
    constructor(width = 900, height = 900) {
        this.canvas = document.createElement("canvas");
        this.ctx = this.canvas.getContext("2d");
        this.canvas.width = width;
        this.canvas.height = height;
    }

    // Build the base procedural galaxy texture
    generate() {
        const { ctx, canvas } = this;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "screen";

        const colors = [
            "rgba(0,80,255,0.07)", "rgba(0,180,255,0.09)", 
            "rgba(150,90,255,0.06)", "rgba(255,140,60,0.05)", "rgba(255,220,120,0.06)"
        ];

        colors.forEach((color, i) => {
            const range = canvas.width * (0.9 - i * 0.1);
            for (let j = 0; j < 160; j++) {
                this._drawPolygon(canvas.width / 2, canvas.height / 2, range, color);
            }
        });

        this._applySwirl(7);
        this._addStars(9000);
        return this.canvas;
    }

    _drawPolygon(x, y, range, color) {
        const { ctx } = this;
        ctx.fillStyle = color;
        ctx.beginPath();
        const px = x + (Math.random() - 0.5) * range;
        const py = y + (Math.random() - 0.5) * range;
        const size = 20 + Math.random() * range * 0.25;
        const verts = 3 + Math.floor(Math.random() * 4);

        for (let i = 0; i < verts; i++) {
            const a = (i / verts) * Math.PI * 2;
            const vx = px + Math.cos(a) * size * Math.random();
            const vy = py + Math.sin(a) * size * Math.random();
            i === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy);
        }
        ctx.fill();
    }

    _applySwirl(angle) {
        const { ctx, canvas } = this;
        const { width: w, height: h } = canvas;
        const img = ctx.getImageData(0, 0, w, h);
        const data = img.data;
        const copy = new Uint8ClampedArray(data);
        const cx = w * 0.5, cy = h * 0.5, radius = w * 0.5;

        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const dx = x - cx, dy = y - cy;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist > radius) continue;

                const power = (radius - dist) / radius;
                const theta = power * power * angle;
                const s = Math.sin(theta), c = Math.cos(theta);
                const nx = Math.floor(cx + dx * c - dy * s);
                const ny = Math.floor(cy + dx * s + dy * c);

                if (nx >= 0 && ny >= 0 && nx < w && ny < h) {
                    const t = (y * w + x) * 4;
                    const si = (ny * w + nx) * 4;
                    data[t] = copy[si];
                    data[t + 1] = copy[si + 1];
                    data[t + 2] = copy[si + 2];
                    data[t + 3] = copy[si + 3];
                }
            }
        }
        ctx.putImageData(img, 0, 0);
    }

    _addStars(count) {
        const { ctx, canvas } = this;
        for (let i = 0; i < count; i++) {
            ctx.globalAlpha = 0.08 + Math.random() * 0.9;
            ctx.fillStyle = CONFIG.STAR_COLORS[Math.floor(Math.random() * CONFIG.STAR_COLORS.length)];
            ctx.beginPath();
            ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
}

/* =========================================================
    STAR SYSTEM CLASS
========================================================= */
class StarSystem {
    constructor(options) {
        this.orbitRX = options.orbitRX;
        this.orbitRY = options.orbitRY;
        this.speed = options.speed;
        this.starSize = options.starSize;
        this.isTriple = options.isTriple || false;
        this.offset = options.offset || 0;
        this.planets = this._createPlanets(options.planetCount, options.baseOrbit);
    }

    _createPlanets(count, baseOrbit) {
        return Array.from({ length: count }, (_, i) => ({
            orbit: baseOrbit + i * 24,
            angle: Math.random() * Math.PI * 2,
            speed: 0.008 + Math.random() * 0.004,
            size: 1 + Math.random() * 1.8,
            tilt: Math.random() * Math.PI,
            squash: 0.45 + Math.random() * 0.35,
            color: CONFIG.PLANET_COLORS[Math.floor(Math.random() * CONFIG.PLANET_COLORS.length)]
        }));
    }

    draw(ctx, frame, alpha) {
        ctx.globalAlpha = alpha;
        const motionFrame = Math.max(0, frame - (CONFIG.FPS * 8));
        const a = motionFrame * this.speed + this.offset;
        const centerX = (CONFIG.W * 0.5) + Math.cos(a) * this.orbitRX;
        const centerY = (CONFIG.H * 0.5) + Math.sin(a) * this.orbitRY;

        // Draw Orbit Line
        ctx.beginPath();
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 1;
        ctx.ellipse(CONFIG.W * 0.5, CONFIG.H * 0.5, this.orbitRX, this.orbitRY, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Draw Planets
        this.planets.forEach((p, idx) => {
            const appear = clamp((frame / CONFIG.FPS - 3.5 - idx * 0.1), 0, 1);
            if (appear <= 0) return;

            const pa = motionFrame * p.speed + p.angle;
            const ox = Math.cos(pa) * p.orbit;
            const oy = Math.sin(pa) * p.orbit * p.squash;
            const px = centerX + ox * Math.cos(p.tilt) - oy * Math.sin(p.tilt);
            const py = centerY + ox * Math.sin(p.tilt) + oy * Math.cos(p.tilt);

            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(px, py, p.size * easeOut(appear), 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw Center Star(s)
        if (this.isTriple) {
            const colors = [["#ffee88", "rgba(255,180,80,0.4)"], ["#88ccff", "rgba(80,160,255,0.4)"], ["#ffaaff", "rgba(255,80,180,0.35)"]];
            for (let i = 0; i < 3; i++) {
                const aa = motionFrame * 0.006 + i * 2.094;
                this._drawStarGlow(ctx, centerX + Math.cos(aa) * 10, centerY + Math.sin(aa) * 7, this.starSize, colors[i][0], colors[i][1]);
            }
        } else {
            this._drawStarGlow(ctx, centerX, centerY, this.starSize, "#ffcc55", "#ff6600");
        }
        ctx.globalAlpha = 1;
    }

    _drawStarGlow(ctx, x, y, size, c1, c2) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, size * 10);
        g.addColorStop(0, c1);
        g.addColorStop(0.35, c2);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, size * 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c1;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

/* =========================================================
    MAIN ENGINE CLASS
========================================================= */
class GalaxyEngine {
    constructor() {
        this.canvas = document.getElementById("c");
        this.ctx = this.canvas.getContext("2d");
        this.canvas.width = CONFIG.W;
        this.canvas.height = CONFIG.H;

        this.totalFrames = CONFIG.FPS * CONFIG.DURATION;
        this.introFrames = CONFIG.FPS * 8;
        this.outroStart = this.totalFrames - (CONFIG.FPS * 2);

        this.generator = new GalaxyGenerator();
        this.bgCanvas = document.createElement("canvas");
        this.bgCanvas.width = CONFIG.W;
        this.bgCanvas.height = CONFIG.H;

        this.systems = [];
        this.raf = null;
        this.startTime = 0;

        this.init();
    }

    init() {
        const galaxyTexture = this.generator.generate();
        this._preRenderBackground(galaxyTexture);
        
        // Initialize systems
        this.systems.push(new StarSystem({
            orbitRX: 260, orbitRY: 150, starSize: 2.8,
            speed: (Math.PI * 4) / (this.totalFrames - this.introFrames - (CONFIG.FPS * 2)),
            planetCount: 3, baseOrbit: 60, offset: 0, isTriple: false
        }));

        this.systems.push(new StarSystem({
            orbitRX: 440, orbitRY: 260, starSize: 2.2,
            speed: (Math.PI * 8) / (this.totalFrames - this.introFrames - (CONFIG.FPS * 2)),
            planetCount: 4, baseOrbit: 72, offset: Math.PI * 0.9, isTriple: true
        }));

        this._bindEvents();
    }

    _preRenderBackground(galaxyTexture) {
        const bCtx = this.bgCanvas.getContext("2d");
        bCtx.fillStyle = "#02030a";
        bCtx.fillRect(0, 0, CONFIG.W, CONFIG.H);
        bCtx.globalCompositeOperation = "screen";

        // Main Galaxy
        bCtx.save();
        bCtx.translate(CONFIG.W * 0.5, CONFIG.H * 0.42);
        bCtx.rotate(0.18);
        bCtx.scale(3.5, 1.6);
        bCtx.drawImage(galaxyTexture, -450, -450);
        bCtx.restore();

        // Distant Galaxies & Stars... (logic remains similar but encapsulated)
        this._drawStars(bCtx, 5500);
    }

    _drawStars(ctx, count) {
        for (let i = 0; i < count; i++) {
            ctx.globalAlpha = Math.random();
            ctx.fillStyle = CONFIG.STAR_COLORS[Math.floor(Math.random() * CONFIG.STAR_COLORS.length)];
            ctx.beginPath();
            ctx.arc(Math.random() * CONFIG.W, Math.random() * CONFIG.H, Math.random() * 2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    render(frame) {
        const { ctx } = this;
        ctx.clearRect(0, 0, CONFIG.W, CONFIG.H);

        if (frame < this.introFrames) {
            this._renderIntro(frame);
        } else {
            ctx.drawImage(this.bgCanvas, 0, 0);
            ctx.globalCompositeOperation = "lighter";
            this.systems.forEach(s => s.draw(ctx, frame, 1));
            ctx.globalCompositeOperation = "source-over";
        }

        this._renderOutro(frame);
    }

    _renderIntro(frame) {
        const sec = frame / CONFIG.FPS;
        // Background fade
        if (sec > 0.2) {
            this.ctx.globalAlpha = easeOut(clamp((sec - 0.2) / 1.4, 0, 1));
            this.ctx.drawImage(this.bgCanvas, 0, 0);
        }
        
        this.ctx.globalCompositeOperation = "lighter";
        this.systems.forEach((s, i) => {
            const delay = i === 0 ? 3.2 : 4.6;
            const alpha = easeOut(clamp((sec - delay) / 1.2, 0, 1));
            s.draw(this.ctx, frame, alpha);
        });
        this.ctx.globalCompositeOperation = "source-over";
    }

    _renderOutro(frame) {
        if (frame < this.outroStart) return;
        const local = frame - this.outroStart;
        const alpha = clamp(local < 20 ? local / 20 : 1 - (local - (CONFIG.FPS * 2 - 20)) / 20, 0, 1);

        this.ctx.fillStyle = `rgba(0,0,0,${0.82 * alpha})`;
        this.ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);
        this.ctx.globalAlpha = alpha;
        this.ctx.textAlign = "center";
        this.ctx.font = "bold 72px sans-serif";
        this.ctx.fillStyle = "#ffffff";
        this.ctx.fillText("THANKS FOR WATCHING", CONFIG.W / 2, CONFIG.H / 2);
        this.ctx.globalAlpha = 1;
    }

    _bindEvents() {
        document.getElementById("previewBtn").onclick = () => this.startPreview();
        document.getElementById("exportBtn").onclick = () => this.exportVideo();
    }

    startPreview() {
        if (this.raf) cancelAnimationFrame(this.raf);
        this.startTime = performance.now();
        const loop = (now) => {
            const frame = Math.floor((now - this.startTime) / (1000 / CONFIG.FPS)) % this.totalFrames;
            this.render(frame);
            this.raf = requestAnimationFrame(loop);
        };
        this.raf = requestAnimationFrame(loop);
    }

    async exportVideo() {
        if (this.raf) cancelAnimationFrame(this.raf);
        const stream = this.canvas.captureStream(CONFIG.FPS);
        const recorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9" });
        const chunks = [];
        
        recorder.ondataavailable = e => chunks.push(e.data);
        recorder.onstop = () => {
            const blob = new Blob(chunks, { type: "video/webm" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "galaxy.webm";
            a.click();
            this.startPreview();
        };

        recorder.start();
        for (let f = 0; f < this.totalFrames; f++) {
            this.render(f);
            // Update UI Progress here...
            await new Promise(r => setTimeout(r, 1000 / CONFIG.FPS));
        }
        recorder.stop();
    }
}

// Start the engine
new GalaxyEngine();

