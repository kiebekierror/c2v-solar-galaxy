import { CONFIG, utils } from './config.js';

export class UIManager {
    constructor() {
        this.progressBar = document.getElementById("progressBar");
        this.progressWrap = document.getElementById("progressWrap");
        this.progressText = document.getElementById("progressText");
        this.canvas = document.getElementById("c");
        this.ctx = this.canvas.getContext("2d");
    }

    updateProgress(frame, total) {
        const percent = (frame / total) * 100;
        this.progressBar.style.width = `${percent}%`;
        this.progressText.textContent = `Rendering ${percent | 0}%`;
    }

    toggleLoading(show) {
        const display = show ? "block" : "none";
        this.progressWrap.style.display = display;
        this.progressText.style.display = display;
    }

    // Intro Animation Logic
    drawIntro(frame, bgCanvas, systems) {
        const sec = frame / CONFIG.FPS;
        this.ctx.clearRect(0, 0, CONFIG.W, CONFIG.H);
        
        // Background Fade In
        if (sec > 0.2) {
            this.ctx.globalAlpha = utils.easeOut(utils.clamp((sec - 0.2) / 1.4, 0, 1));
            this.ctx.drawImage(bgCanvas, 0, 0);
        }

        // Systems Alpha Control
        this.ctx.globalCompositeOperation = "lighter";
        systems.forEach((s, i) => {
            const alpha = utils.easeOut(utils.clamp((sec - (3.2 + i * 1.4)) / 1.2, 0, 1));
            s.render(this.ctx, frame, alpha);
        });
        this.ctx.globalCompositeOperation = "source-over";
    }

    // Outro Animation Logic
    drawOutro(frame, totalFrames) {
        const outroStart = totalFrames - (CONFIG.FPS * 2);
        if (frame < outroStart) return;

        const localFrame = frame - outroStart;
        const alpha = utils.clamp(localFrame / 20, 0, 0.8);

        this.ctx.fillStyle = `rgba(0,0,0,${alpha})`;
        this.ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);
        
        this.ctx.textAlign = "center";
        this.ctx.fillStyle = "#ffffff";
        this.ctx.font = "bold 60px sans-serif";
        this.ctx.fillText("THANKS FOR WATCHING", CONFIG.W / 2, CONFIG.H / 2);
    }
}

