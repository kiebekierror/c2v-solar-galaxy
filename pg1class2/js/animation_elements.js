import { CONFIG, utils } from './config.js';

export class CelestialSystem {
    constructor(orbitRX, orbitRY, speed, isTriple = false) {
        this.orbitRX = orbitRX;
        this.orbitRY = orbitRY;
        this.speed = speed;
        this.isTriple = isTriple;
        this.planets = this._generatePlanets();
    }

    _generatePlanets() {
        return Array.from({ length: 3 + Math.random() * 3 }, (_, i) => ({
            dist: 60 + i * 30,
            angle: Math.random() * Math.PI * 2,
            size: 2 + Math.random() * 4,
            color: CONFIG.THEME.planets[Math.floor(Math.random() * CONFIG.THEME.planets.length)]
        }));
    }

    render(ctx, frame, alpha) {
        const motionFrame = Math.max(0, frame - CONFIG.FPS * 8);
        const angle = motionFrame * this.speed;
        const cx = CONFIG.W / 2 + Math.cos(angle) * this.orbitRX;
        const cy = CONFIG.H / 2 + Math.sin(angle) * this.orbitRY;

        ctx.globalAlpha = alpha;
        // Draw Star
        ctx.fillStyle = this.isTriple ? "#88ccff" : "#ffcc55";
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();

        // Draw Planets
        this.planets.forEach(p => {
            const px = cx + Math.cos(motionFrame * 0.02 + p.angle) * p.dist;
            const py = cy + Math.sin(motionFrame * 0.02 + p.angle) * p.dist * 0.6;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
    }
}

