// ===============================
// Core Render Engine (shared)
// Browser + Node both use this
// ===============================

export const CONFIG = {
    W: 1080,
    H: 1920
};

// ===============================
// COLORS (no white stars)
// ===============================

const PLANET_COLORS = [
    "#4cc9f0",
    "#4361ee",
    "#7209b7",
    "#f72585",
    "#ff9e00",
    "#00f5d4"
];

// ===============================
// STAR
// ===============================

export function drawStar(ctx, x, y, size, c1, c2) {

    const g = ctx.createRadialGradient(x, y, 0, x, y, size * 10);

    g.addColorStop(0, c1 || "#fff2cc");
    g.addColorStop(0.3, c2 || "rgba(255,180,80,0.4)");
    g.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = g;

    ctx.beginPath();
    ctx.arc(x, y, size * 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = c1 || "#fff";
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
}

// ===============================
// PLANETS
// ===============================

export function createPlanets(count, baseOrbit) {

    const arr = [];

    for (let i = 0; i < count; i++) {

        arr.push({
            orbit: baseOrbit + i * 24,
            angle: Math.random() * Math.PI * 2,
            speed: 0.01 + Math.random() * 0.006,
            size: 1 + Math.random() * 1.6,
            tilt: Math.random() * Math.PI,
            squash: 0.45 + Math.random() * 0.35,
            color: PLANET_COLORS[
                Math.floor(Math.random() * PLANET_COLORS.length)
            ]
        });
    }

    return arr;
}

// ===============================
// SYSTEMS
// ===============================

export const singleSystem = {
    orbitRX: 260,
    orbitRY: 150,
    speed: 0.0012,
    starSize: 2.8,
    planets: createPlanets(3, 60)
};

export const tripleSystem = {
    orbitRX: 440,
    orbitRY: 260,
    speed: 0.0009,
    starSize: 2.2,
    planets: createPlanets(4, 72)
};

// ===============================
// FRAME RENDER
// ===============================

export function renderFrame(ctx, frame, W, H) {

    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = "#010208";
    ctx.fillRect(0, 0, W, H);

    drawSystem(ctx, singleSystem, frame, W, H, 0, false);
    drawSystem(ctx, tripleSystem, frame, W, H, Math.PI * 0.9, true);
}

// ===============================
// SYSTEM DRAW
// ===============================

function drawSystem(ctx, system, t, W, H, offset, triple) {

    const CX = W / 2;
    const CY = H / 2;

    const a = t * system.speed + offset;

    const centerX = CX + Math.cos(a) * system.orbitRX;
    const centerY = CY + Math.sin(a) * system.orbitRY;

    if (triple) {
        drawStar(ctx, centerX, centerY, system.starSize, "#fff2cc", "rgba(255,180,80,0.4)");
    } else {
        drawStar(ctx, centerX, centerY, system.starSize);
    }

    for (const p of system.planets) {

        const pa = t * p.speed + p.angle;

        const ox = Math.cos(pa) * p.orbit;
        const oy = Math.sin(pa) * p.orbit * p.squash;

        const rx = p.tilt;

        const px =
            centerX + ox * Math.cos(rx) - oy * Math.sin(rx);

        const py =
            centerY + ox * Math.sin(rx) + oy * Math.cos(rx);

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
    }
}
