import { CONFIG } from './config.js';

export class GalaxyAssets {
    static createGalaxyTexture() {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = canvas.height = 900;

        ctx.globalCompositeOperation = "screen";
        const colors = ["rgba(0,80,255,0.08)", "rgba(150,90,255,0.06)", "rgba(255,180,80,0.05)"];
        
        colors.forEach(color => {
            for(let i=0; i<100; i++) {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(450 + (Math.random()-0.5)*600, 450 + (Math.random()-0.5)*600, 20 + Math.random()*50, 0, Math.PI*2);
                ctx.fill();
            }
        });
        return canvas;
    }

    static drawNebula(ctx) {
        // Procedural nebula generation logic
        for(let i=0; i<15; i++) {
            const x = Math.random() * CONFIG.W;
            const y = Math.random() * CONFIG.H;
            const g = ctx.createRadialGradient(x, y, 0, x, y, 400);
            g.addColorStop(0, "rgba(0,100,255,0.1)");
            g.addColorStop(1, "transparent");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);
        }
    }
}

