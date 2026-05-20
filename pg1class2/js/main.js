import { CONFIG } from './config.js';
import { UIManager } from './ui.js';
import { GalaxyAssets } from './galaxy_assets.js';
import { CelestialSystem } from './animation_elements.js';

class GalaxyApp {
    constructor() {
        this.ui = new UIManager();
        this.bgCanvas = document.createElement("canvas");
        this.bgCanvas.width = CONFIG.W;
        this.bgCanvas.height = CONFIG.H;
        
        this.systems = [
            new CelestialSystem(260, 150, 0.015, false),
            new CelestialSystem(440, 260, 0.025, true)
        ];
        
        this.totalFrames = CONFIG.FPS * CONFIG.DURATION;
        this.init();
    }

    init() {
        // Pre-render static background
        const bCtx = this.bgCanvas.getContext("2d");
        bCtx.fillStyle = CONFIG.THEME.bg;
        bCtx.fillRect(0, 0, CONFIG.W, CONFIG.H);
        
        GalaxyAssets.drawNebula(bCtx);
        const tex = GalaxyAssets.createGalaxyTexture();
        bCtx.drawImage(tex, CONFIG.W / 2 - 450, CONFIG.H / 2 - 450);

        document.getElementById("previewBtn").onclick = () => this.play(0);
        this.play(0);
    }

    play(startFrame) {
        let frame = startFrame;
        const loop = () => {
            if (frame < CONFIG.FPS * 8) {
                this.ui.drawIntro(frame, this.bgCanvas, this.systems);
            } else {
                const ctx = this.ui.ctx;
                ctx.drawImage(this.bgCanvas, 0, 0);
                this.systems.forEach(s => s.render(ctx, frame, 1));
            }
            
            this.ui.drawOutro(frame, this.totalFrames);
            frame = (frame + 1) % this.totalFrames;
            requestAnimationFrame(loop);
        };
        loop();
    }
}

window.addEventListener('DOMContentLoaded', () => new GalaxyApp());

