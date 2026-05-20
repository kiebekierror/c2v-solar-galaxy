// export.mjs 示意代碼
import { createCanvas } from 'canvas';
import fs from 'fs';
import { CONFIG, TimelineManager } from './js/main.js';

const tm = new TimelineManager();
const canvas = createCanvas(CONFIG.W, CONFIG.H);
const ctx = canvas.getContext('2d');

// 初始化你的各組件類群...
// 寫一個簡單的 for 循環
for (let f = 0; f < tm.totalFrames; f++) {
    // 調用與瀏覽器完全相同的繪製核心
    engine.renderFrame(ctx, f);

    // 輸出到硬碟
    const buf = canvas.toBuffer('image/jpeg');
    fs.writeFileSync(`./frames/frame_${f}.jpg`, buf);
}
