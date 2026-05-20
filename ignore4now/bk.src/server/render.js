import { createCanvas } from "canvas";
import fs from "fs";
import { execSync } from "child_process";
import { renderFrame, CONFIG } from "../core/render.js";

export function startRender({ fps = 30, duration = 60 }) {

    const TOTAL = fps * duration;

    if (!fs.existsSync("./frames")) {
        fs.mkdirSync("./frames");
    }

    const canvas = createCanvas(CONFIG.W, CONFIG.H);
    const ctx = canvas.getContext("2d");

    console.log("render start");

    for (let f = 0; f < TOTAL; f++) {

        renderFrame(ctx, f, CONFIG.W, CONFIG.H);

        const buffer = canvas.toBuffer("image/png");

        fs.writeFileSync(
            `./frames/frame_${String(f).padStart(5,"0")}.png`,
            buffer
        );
    }

    console.log("encoding...");

    execSync(`
        ffmpeg -y \
        -framerate ${fps} \
        -i frames/frame_%05d.png \
        -c:v libx264 \
        -pix_fmt yuv420p \
        output.mp4
    `);

    console.log("done → output.mp4");
}
