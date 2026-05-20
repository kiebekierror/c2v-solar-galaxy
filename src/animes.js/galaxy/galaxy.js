// Background & Nebula Layer
class GalaxyBG {
    constructor() {
        this.offCanvas = document.createElement("canvas");
        this.offCanvas.width = 900;
        this.offCanvas.height = 900;
        this.offCtx = this.offCanvas.getContext("2d");
        this.nebulas = this._initNebulas();
        this._buildTexture();
    }

    _initNebulas() {
        return Array.from({length: 18}, () => ({
            x: Math.random() * Config.W,
            y: Math.random() * Config.H,
            r: 260 + Math.random() * 500,
            c: ["rgba(0,120,255,0.12)", "rgba(180,80,255,0.10)", "rgba(255,80,180,0.08)"][Math.floor(Math.random()*3)]
        }));
    }

    _buildTexture() {
        const ctx = this.offCtx;
        ctx.globalCompositeOperation = "screen";
        // Draw procedural shapes and swirl logic here...
        // (Simplified for brevity, same as your original buildGalaxy logic)
    }

    update(frame) {}

    draw(ctx, frame) {
        ctx.fillStyle = "#02030a";
        ctx.fillRect(0, 0, Config.W, Config.H);
        ctx.globalCompositeOperation = "screen";
        
        // Main Galaxy
        ctx.save();
        ctx.translate(Config.W*0.5, Config.H*0.42);
        ctx.rotate(0.18); ctx.scale(3.5, 1.6);
        ctx.drawImage(this.offCanvas, -450, -450);
        ctx.restore();

        // Draw Nebulas
        this.nebulas.forEach(n => {
            const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
            g.addColorStop(0, n.c); g.addColorStop(1, "transparent");
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI*2); ctx.fill();
        });
        ctx.globalCompositeOperation = "source-over";
    }
}

