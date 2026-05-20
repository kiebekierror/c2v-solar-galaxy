/* =============================================================================
   1. 全局配置中心 (CONFIG) - 絕無 Hardcode，可自由調整
   ============================================================================= */
export const CONFIG = {
    W: 1080,
    H: 1920,
    FPS: 30,

    // 時間線設定 (單位：秒)
    TIMINGS: {
        INTRO: 2.0,          // 標題淡入
        BIG_BANG: 1.0,       // 大爆炸強光擴散
        POPUP_NEBULA: 2.0,   // 背景星雲逐片彈出
        POPUP_STARS: 1.5,    // 稀疏星點逐個彈出
        POPUP_GALAXY: 4.0,   // 主銀河星雲疊加與 Swirl 扭曲
        POPUP_SYSTEMS: 3.0,  // 星系（恆星與所有行星）逐個彈出
        ORBIT_RUN: 6.0,      // 星系全速公轉運行 (修改為核心 6 秒)
        HOLD: 0.5,           // 畫面完全定格
        OUTRO: 2.0           // 結尾淡出與致謝
    },

    // 數量與大小參數控制
    COUNTS: {
        NEBULA_BG: 8,              // 基礎背景不規則星雲數
        STARS_BG: 250,             // 稀疏星點總數
        GALAXY_NEBULA: 15,         // 主銀河由多少片星雲疊加而成
        SUB_GALAXIES: 4,           // 遠處背景小銀河數量
        SINGLE_SYSTEM_PLANETS: 6,  // 單星系行星數
        TRIPLE_SYSTEM_PLANETS: 7,  // 三星系行星數
        COMET_CHANCE: 0.03         // Orbit Run 階段每幀生成彗星的機率 (0.03 = 3%)
    },

    // 運動學參數
    PHYSICS: {
        SINGLE_ORBIT_PERIOD: 4.0,  // 單星系公轉一圈耗時 (4秒)
        // 三星系速度比單星系快 1/3 (邏輯內會自動計算：SINGLE_SPEED * 1.333)
        SWIRL_ANGLE: 7.0           // 銀河最終扭曲的最大強度弧度
    },

    // 顏色搭配 - 高飽和度、吸睛宇宙霓虹賽博色系（避開純白）
    COLORS: {
        BG: "#02030a",
        TITLE_COLOR: "#00f5d4",     // Intro 標題顏色
        TITLE_GLOW: "#7209b7",      // Intro 標題微光描邊色
        OUTRO_COLOR: "#f72585",     // Outro 文字顏色
        OUTRO_GLOW: "#3a0ca3",      // Outro 文字微光描邊色

        // 背景與主銀河星雲 (半透明色塊疊加)
        NEBULA_BG_PALETTE: ["rgba(114,9,183,0.05)", "rgba(58,12,163,0.04)", "rgba(0,245,212,0.04)"],
        GALAXY_PALETTE: ["rgba(255,0,128,0.06)", "rgba(0,180,255,0.07)", "rgba(153,102,255,0.06)", "rgba(255,140,60,0.05)"],
        STARS_PALETTE: ["#ffaa00", "#00f5d4", "#7209b7", "#f72585", "#4cc9f0"], // 異色稀疏星點

        // 星系顏色
        SINGLE_STAR: "#ffca3a",     // 單星系恆星
        SINGLE_PLANETS: ["#ff595e", "#8ac926", "#1982c4", "#6a4c93", "#f15bb5", "#00f5d4"],
        TRIPLE_STARS: ["#ff007f", "#00bfff", "#ccff00"], // 三顆異色恆星
        TRIPLE_PLANETS: ["#ff9f1c", "#ffbf69", "#cbf3f0", "#2ec4b6", "#e71d36", "#ff99c8", "#a2d2ff"],

        // 彗星漸變色
        COMET_START: "#00f5d4",
        COMET_END: "rgba(114,9,183,0)"
    }
};

/* =============================================================================
   2. 時間線管理器 (TimelineManager) - 唯一定義各階段絕對幀數與動畫曲線
   ============================================================================= */
export class TimelineManager {
    constructor() {
        const T = CONFIG.TIMINGS;
        const F = CONFIG.FPS;

        // 計算各階段的絕對幀數區間
        this.fIntroEnd    = Math.round(T.INTRO * F);
        this.fBigBangEnd  = this.fIntroEnd + Math.round(T.BIG_BANG * F);
        this.fNebulaEnd   = this.fBigBangEnd + Math.round(T.POPUP_NEBULA * F);
        this.fStarsEnd    = this.fNebulaEnd + Math.round(T.POPUP_STARS * F);
        this.fGalaxyEnd   = this.fStarsEnd + Math.round(T.POPUP_GALAXY * F);
        this.fSystemsEnd  = this.fGalaxyEnd + Math.round(T.POPUP_SYSTEMS * F);
        this.fOrbitEnd    = this.fSystemsEnd + Math.round(T.ORBIT_RUN * F);
        this.fHoldEnd     = this.fOrbitEnd + Math.round(T.HOLD * F);
        this.fOutroEnd    = this.fHoldEnd + Math.round(T.OUTRO * F);

        this.totalFrames  = this.fOutroEnd;
    }

    // 通用規則：Popup 速度越來越快，採用立方曲線映射 (t^3)
    static easeInPopup(t) { return Math.pow(Math.max(0, Math.min(1, t)), 3); }
    static easeOut(t) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3); }

    getStage(frame) {
        if (frame < this.fIntroEnd)   return { name: "INTRO",    p: frame / this.fIntroEnd };
        if (frame < this.fBigBangEnd) return { name: "BIG_BANG", p: (frame - this.fIntroEnd) / (this.fBigBangEnd - this.fIntroEnd) };
        if (frame < this.fNebulaEnd)  return { name: "PP_NEBULA",p: (frame - this.fBigBangEnd) / (this.fNebulaEnd - this.fBigBangEnd) };
        if (frame < this.fStarsEnd)   return { name: "PP_STARS", p: (frame - this.fNebulaEnd) / (this.fStarsEnd - this.fNebulaEnd) };
        if (frame < this.fGalaxyEnd)  return { name: "PP_GALAXY",p: (frame - this.fStarsEnd) / (this.fGalaxyEnd - this.fStarsEnd) };
        if (frame < this.fSystemsEnd) return { name: "PP_SYSTEMS",p: (frame - this.fGalaxyEnd) / (this.fSystemsEnd - this.fGalaxyEnd) };
        if (frame < this.fOrbitEnd)   return { name: "ORBIT_RUN",p: (frame - this.fSystemsEnd) / (this.fOrbitEnd - this.fSystemsEnd) };
        if (frame < this.fHoldEnd)    return { name: "HOLD",     p: (frame - this.fOrbitEnd) / (this.fHoldEnd - this.fOrbitEnd) };
        return { name: "OUTRO",    p: (frame - this.fHoldEnd) / (this.fOutroEnd - this.fHoldEnd) };
    }
}

const tm = new TimelineManager();

/* =============================================================================
   3. 核心組件類群 (完全解耦，純數據驅動)
   ============================================================================= */

// 3.1 背景星雲組件
class NebulaBackground {
    constructor() { this.pieces = []; }
    init() {
        this.pieces = Array.from({ length: CONFIG.COUNTS.NEBULA_BG }, () => ({
            x: CONFIG.W * (0.2 + Math.random() * 0.6),
            y: CONFIG.H * (0.2 + Math.random() * 0.6),
            size: 300 + Math.random() * 400,
            color: CONFIG.COLORS.NEBULA_BG_PALETTE[Math.floor(Math.random() * CONFIG.COLORS.NEBULA_BG_PALETTE.length)],
            seed: Math.random()
        }));
    }
    draw(ctx, stage, frame) {
        if (stage.name === "INTRO" || stage.name === "BIG_BANG") return;
        ctx.save();
        ctx.globalCompositeOperation = "screen";

        let countToDraw = this.pieces.length;
        if (stage.name === "PP_NEBULA") {
            // 套用越彈越快的 popup 曲線
            const easeP = TimelineManager.easeInPopup(stage.p);
            countToDraw = Math.floor(easeP * this.pieces.length);
        }

        for (let i = 0; i < countToDraw; i++) {
            const p = this.pieces[i];
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            g.addColorStop(0, p.color);
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

// 3.2 稀疏背景星點組件
class StarsBackground {
    constructor() { this.stars = []; }
    init() {
        this.stars = Array.from({ length: CONFIG.COUNTS.STARS_BG }, () => ({
            x: Math.random() * CONFIG.W,
            y: Math.random() * CONFIG.H,
            r: 0.8 + Math.random() * 1.5,
            color: CONFIG.COLORS.STARS_PALETTE[Math.floor(Math.random() * CONFIG.COLORS.STARS_PALETTE.length)],
            alpha: 0.2 + Math.random() * 0.8
        }));
    }
    draw(ctx, stage) {
        if (["INTRO", "BIG_BANG", "PP_NEBULA"].includes(stage.name)) return;

        let countToDraw = this.stars.length;
        if (stage.name === "PP_STARS") {
            countToDraw = Math.floor(TimelineManager.easeInPopup(stage.p) * this.stars.length);
        }

        ctx.save();
        for (let i = 0; i < countToDraw; i++) {
            const s = this.stars[i];
            ctx.globalAlpha = s.alpha;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

// 3.3 主銀河與遠處小銀河 (含動態 Swirl 扭曲核心)
class GalaxySystem {
    constructor() {
        this.mainPieces = [];
        this.subGalaxies = [];
        // 用於離屏渲染主銀河基礎疊加，以便做像素扭曲
        this.galaxyCanvas = document.createElement("canvas");
        this.galaxyCanvas.width = 600;
        this.galaxyCanvas.height = 600;
        this.gCtx = this.galaxyCanvas.getContext("2d");
    }

    init() {
        const cx = 300, cy = 300;
        // 主銀河半透明星雲色塊 // [cite: 12]
        this.mainPieces = Array.from({ length: CONFIG.COUNTS.GALAXY_NEBULA }, (_, i) => ({
            range: 280 * (0.9 - (i % 5) * 0.15),
            color: CONFIG.COLORS.GALAXY_PALETTE[Math.floor(Math.random() * CONFIG.COLORS.GALAXY_PALETTE.length)],
            polygons: Array.from({ length: 12 }, () => {
                const range = 240;
                const px = cx + (Math.random() - 0.5) * range;
                const py = cy + (Math.random() - 0.5) * range;
                const size = 30 + Math.random() * 90;
                const verts = 3 + Math.floor(Math.random() * 4);
                return { px, py, size, verts, pts: Array.from({ length: verts }, () => Math.random()) };
            })
        }));

        // 遠處的小銀河系統
        this.subGalaxies = Array.from({ length: CONFIG.COUNTS.SUB_GALAXIES }, () => ({
            x: CONFIG.W * (0.1 + Math.random() * 0.8),
            y: CONFIG.H * (0.1 + Math.random() * 0.8),
            scaleX: 0.4 + Math.random() * 0.5,
            scaleY: 0.15 + Math.random() * 0.2,
            rot: Math.random() * Math.PI,
            color: CONFIG.COLORS.GALAXY_PALETTE[Math.floor(Math.random() * CONFIG.COLORS.GALAXY_PALETTE.length)]
        }));
    }

    // 邪修畫法：在離屏畫布上繪製星雲多邊形疊加 // [cite: 12, 13]
    _renderBaseGalaxy(progress) {
        const ctx = this.gCtx;
        ctx.clearRect(0, 0, 600, 600);
        ctx.globalCompositeOperation = "screen";

        const totalPolys = this.mainPieces.reduce((acc, cur) => acc + cur.polygons.length, 0);
        const drawLimit = Math.floor(progress * totalPolys);

        let drawn = 0;
        for (let i = 0; i < this.mainPieces.length; i++) {
            if (drawn >= drawLimit) break;
            const layer = this.mainPieces[i];
            ctx.fillStyle = layer.color;

            for (let j = 0; j < layer.polygons.length; j++) {
                if (drawn >= drawLimit) break;
                const p = layer.polygons[j];
                ctx.beginPath();
                for (let v = 0; v < p.verts; v++) {
                    const a = (v / p.verts) * Math.PI * 2;
                    const vx = p.px + Math.cos(a) * p.size * p.pts[v];
                    const vy = p.py + Math.sin(a) * p.size * p.pts[v];
                    v === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy);
                }
                ctx.fill();
                drawn++;
            }
        }
    }

    // 像素級 Swirl 扭曲演算 // [cite: 21, 22]
    _applySwirlFilter(angle) {
        if (angle <= 0) return;
        const ctx = this.gCtx;
        const w = 600, h = 600;
        const img = ctx.getImageData(0, 0, w, h);
        const data = img.data;
        const copy = new Uint8ClampedArray(data);
        const cx = 300, cy = 300, radius = 300;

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
                    data[t]     = copy[si];
                    data[t + 1] = copy[si + 1];
                    data[t + 2] = copy[si + 2];
                    data[t + 3] = copy[si + 3];
                }
            }
        }
        ctx.putImageData(img, 0, 0);
    }

    draw(ctx, stage) {
        if (["INTRO", "BIG_BANG", "PP_NEBULA", "PP_STARS"].includes(stage.name)) return;

        ctx.save();
        // 1. 處理中心大銀河的彈出與扭曲
        if (stage.name === "PP_GALAXY") {
            // 前 60% 時間做色塊 popup 疊加，後 40% 做漸進式扭曲動畫
            const polyP = Math.min(1, stage.p / 0.6);
            const swirlP = stage.p > 0.6 ? (stage.p - 0.6) / 0.4 : 0;

            this._renderBaseGalaxy(TimelineManager.easeInPopup(polyP));
            this._applySwirlFilter(TimelineManager.easeOut(swirlP) * CONFIG.PHYSICS.SWIRL_ANGLE);
        } else {
            // 後續階段保持完美穩定的最終扭曲狀態
            this._renderBaseGalaxy(1);
            this._applySwirlFilter(CONFIG.PHYSICS.SWIRL_ANGLE);
        }

        // 繪製中心大銀河到主畫布上
        ctx.globalCompositeOperation = "screen";
        ctx.save();
        ctx.translate(CONFIG.W * 0.5, CONFIG.H * 0.45);
        ctx.rotate(0.2);
        ctx.scale(3.6, 1.8);
        ctx.drawImage(this.galaxyCanvas, -300, -300);
        ctx.restore();

        // 2. 處理邊緣遠處小銀河的隨機 popup
        let subCount = this.subGalaxies.length;
        if (stage.name === "PP_GALAXY") {
            subCount = Math.floor(TimelineManager.easeInPopup(stage.p) * this.subGalaxies.length);
        }
        for (let i = 0; i < subCount; i++) {
            const sg = this.subGalaxies[i];
            ctx.save();
            ctx.translate(sg.x, sg.y);
            ctx.rotate(sg.rot);
            ctx.scale(sg.scaleX, sg.scaleY);

            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
            g.addColorStop(0, sg.color);
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, 100, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }
}

// 3.4 核心星系組件 (單星系 & 三星系)
class StarSystemsManager {
    constructor() {
        this.singleSystem = null;
        this.tripleSystem = null;
    }

    init() {
        // 單星系數據初始化
        this.singleSystem = {
            cx: CONFIG.W * 0.5, cy: CONFIG.H * 0.45,
            rx: 280, ry: 160,
            starSize: 14,
            planets: Array.from({ length: CONFIG.COUNTS.SINGLE_SYSTEM_PLANETS }, (_, i) => ({
                orbit: 55 + i * 26,
                angle: (i * Math.PI * 2) / CONFIG.COUNTS.SINGLE_SYSTEM_PLANETS + Math.random(),
                size: 4 + Math.random() * 5,
                tilt: -0.2 + Math.random() * 0.4,
                squash: 0.5,
                color: CONFIG.COLORS.SINGLE_PLANETS[i % CONFIG.COLORS.SINGLE_PLANETS.length]
            }))
        };

        // 三星系數據初始化
        this.tripleSystem = {
            cx: CONFIG.W * 0.5, cy: CONFIG.H * 0.45,
            rx: 460, ry: 280,
            starSize: 10,
            planets: Array.from({ length: CONFIG.COUNTS.TRIPLE_SYSTEM_PLANETS }, (_, i) => ({
                orbit: 65 + i * 28,
                angle: (i * Math.PI * 2) / CONFIG.COUNTS.TRIPLE_SYSTEM_PLANETS + Math.random(),
                size: 3 + Math.random() * 6,
                tilt: -0.4 + Math.random() * 0.8,
                squash: 0.55,
                color: CONFIG.COLORS.TRIPLE_PLANETS[i % CONFIG.COLORS.TRIPLE_PLANETS.length]
            }))
        };
    }

    draw(ctx, stage, frame) {
        if (["INTRO", "BIG_BANG", "PP_NEBULA", "PP_STARS", "PP_GALAXY"].includes(stage.name)) return;

        // 計算核心公轉角度 (Popup 階段完全靜止，直到 ORBIT_RUN 才會根據幀數增加角度) // [cite: 41, 42]
        let orbitFrame = 0;
        if (stage.name === "ORBIT_RUN") {
            orbitFrame = frame - tm.fSystemsEnd;
        } else if (stage.name === "HOLD" || stage.name === "OUTRO") {
            orbitFrame = tm.fOrbitEnd - tm.fSystemsEnd; // 定格在最後公轉的幀
        }

        // 依據配置計算角速度 (單星系 4 秒一圈)
        const baseSpeed = (Math.PI * 2) / (CONFIG.PHYSICS.SINGLE_ORBIT_PERIOD * CONFIG.FPS);
        const singleAngle = orbitFrame * baseSpeed;
        const tripleAngle = orbitFrame * (baseSpeed * 1.3333); // 三星系速度快 1/3

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // 決定 Popup 階段元件生成的裁剪限制
        let sysProgress = 1;
        if (stage.name === "PP_SYSTEMS") {
            sysProgress = TimelineManager.easeInPopup(stage.p);
        }

        // 1. 繪製單星系 // [cite: 45]
        this._drawSingle(ctx, this.singleSystem, singleAngle, sysProgress);

        // 2. 繪製三星系 // [cite: 45]
        this._drawTriple(ctx, this.tripleSystem, tripleAngle, sysProgress);

        ctx.restore();
    }

    _drawSingle(ctx, sys, angle, progress) {
        // 計算當前大軌道公轉後的星系中心點 // [cite: 42]
        const sx = sys.cx + Math.cos(angle) * sys.rx;
        const sy = sys.cy + Math.sin(angle) * sys.ry;

        // 畫大系統軌道線 // [cite: 43, 44]
        ctx.strokeStyle = "rgba(255,255,255,0.05)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(sys.cx, sys.cy, sys.rx, sys.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 恆星 Popup 控制
        if (progress <= 0.05) return;
        this._drawGlowStar(ctx, sx, sy, sys.starSize, CONFIG.COLORS.SINGLE_STAR, "rgba(255,160,0,0.3)");

        // 行星逐個 Popup 控制 // [cite: 45]
        const totalP = sys.planets.length;
        const pLimit = Math.floor((progress - 0.1) / 0.9 * (totalP + 1));

        sys.planets.forEach((p, idx) => {
            if (idx >= pLimit) return;
            // 靜止或微調角度
            const pa = p.angle;
            const ox = Math.cos(pa) * p.orbit;
            const oy = Math.sin(pa) * p.orbit * p.squash;
            const px = sx + ox * Math.cos(p.tilt) - oy * Math.sin(p.tilt);
            const py = sy + ox * Math.sin(p.tilt) + oy * Math.cos(p.tilt);

            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    _drawTriple(ctx, sys, angle, progress) {
        const sx = sys.cx + Math.cos(angle + Math.PI) * sys.rx; // 與單星系中軸相對 // [cite: 42]
        const sy = sys.cy + Math.sin(angle + Math.PI) * sys.ry;

        ctx.strokeStyle = "rgba(255,255,255,0.04)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(sys.cx, sys.cy, sys.rx, sys.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (progress <= 0.1) return;

        // 3顆恆星逐個 Popup // [cite: 49]
        const starLimit = Math.floor((progress - 0.1) / 0.3 * 4);
        const cStars = CONFIG.COLORS.TRIPLE_STARS;
        const glowColors = ["rgba(255,0,120,0.3)", "rgba(0,180,255,0.3)", "rgba(180,255,0,0.3)"];

        for (let i = 0; i < 3; i++) {
            if (i >= starLimit) break;
            const rotA = (i * Math.PI * 2) / 3 + angle * 0.5;
            const tx = sx + Math.cos(rotA) * 16;
            const ty = sy + Math.sin(rotA) * 12;
            this._drawGlowStar(ctx, tx, ty, sys.starSize, cStars[i], glowColors[i]);
        }

        // 7顆行星逐個 Popup // [cite: 45]
        if (progress <= 0.4) return;
        const totalP = sys.planets.length;
        const pLimit = Math.floor((progress - 0.4) / 0.6 * (totalP + 1));

        sys.planets.forEach((p, idx) => {
            if (idx >= pLimit) return;
            const pa = p.angle;
            const ox = Math.cos(pa) * p.orbit;
            const oy = Math.sin(pa) * p.orbit * p.squash;
            const px = sx + ox * Math.cos(p.tilt) - oy * Math.sin(p.tilt);
            const py = sy + ox * Math.sin(p.tilt) + oy * Math.cos(p.tilt);

            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    _drawGlowStar(ctx, x, y, size, c1, c2) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, size * 8); // [cite: 53]
        g.addColorStop(0, c1); // [cite: 54]
        g.addColorStop(0.3, c2);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, size * 8, 0, Math.PI * 2); // [cite: 54]
        ctx.fill();

        ctx.fillStyle = c1; // [cite: 55]
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2); // [cite: 55]
        ctx.fill();
    }
}

// 3.5 彗星粒子系統 (Comet System) - 不用 Popup，在 Orbit Run 隨機橫切
class CometManager {
    constructor() { this.activeComets = []; }

    // 傳入確定性的隨機數種子以保證 Node 端與瀏覽器完全一致
    updateAndDraw(ctx, stage, frame) {
        if (stage.name !== "ORBIT_RUN") {
            this.activeComets = []; // 非運行階段清空
            return;
        }

        // 利用 frame 作為確定性偽隨機數種子，避免兩端亂數不同步
        const seed = Math.sin(frame) * 10000;
        const pseudoRand = seed - Math.floor(seed);

        if (pseudoRand < CONFIG.COUNTS.COMET_CHANCE) {
            this.activeComets.push({
                x: -100,
                y: pseudoRand * CONFIG.H * 0.7,
                speedX: 18 + pseudoRand * 12,
                speedY: 4 + (pseudoRand * 6 - 3),
                len: 120 + pseudoRand * 100,
                thick: 2 + pseudoRand * 3
            });
        }

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        this.activeComets.forEach((c) => {
            // 每幀步進
            c.x += c.speedX;
            c.y += c.speedY;

            const g = ctx.createLinearGradient(c.x, c.y, c.x - c.len, c.y - c.speedY * 5);
            g.addColorStop(0, CONFIG.COLORS.COMET_START);
            g.addColorStop(1, CONFIG.COLORS.COMET_END);

            ctx.strokeStyle = g;
            ctx.lineWidth = c.thick;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(c.x, c.y);
            ctx.lineTo(c.x - c.len, c.y - c.speedY * 2);
            ctx.stroke();
        });

        // 過濾掉出界的彗星
        this.activeComets = this.activeComets.filter(c => c.x < CONFIG.W + 200);
        ctx.restore();
    }
}

/* =============================================================================
   4. 文字與排版繪製 (字體偏大、亮色系、微光描邊)
   ============================================================================= */
function drawText(ctx, text, subText, mainColor, glowColor, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // 微光描邊配置
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 35;
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 10;

    // 主標題
    ctx.font = "bold 84px sans-serif";
    ctx.fillStyle = mainColor;
    ctx.strokeText(text, CONFIG.W / 2, CONFIG.H * 0.46);
    ctx.fillText(text, CONFIG.W / 2, CONFIG.H * 0.46);

    // 副標題
    if (subText) {
        ctx.shadowBlur = 20;
        ctx.lineWidth = 6;
        ctx.font = "bold 44px sans-serif";
        ctx.strokeText(subText, CONFIG.W / 2, CONFIG.H * 0.54);
        ctx.fillText(subText, CONFIG.W / 2, CONFIG.H * 0.54);
    }
    ctx.restore();
}

/* =============================================================================
   5. 主引擎管理類 (GalaxyEngine) - 負責網頁端播放、進度條以及 WebM 導出
   ============================================================================= */
class GalaxyEngine {
    constructor() {
        this.canvas = document.getElementById("c");
        this.ctx = this.canvas.getContext("2d"); // [cite: 57]
        this.canvas.width = CONFIG.W; // [cite: 57]
        this.canvas.height = CONFIG.H; // [cite: 57]

        // 組件實例化
        this.nebulaBg = new NebulaBackground();
        this.starsBg = new StarsBackground();
        this.galaxySys = new GalaxySystem();
        this.systemsMgr = new StarSystemsManager();
        this.cometMgr = new CometManager();

        this.raf = null; // [cite: 59]
        this.startTime = 0; // [cite: 59]

        this.initAll(); // [cite: 59]
    }

    initAll() {
        this.nebulaBg.init();
        this.starsBg.init();
        this.galaxySys.init();
        this.systemsMgr.init();
        this._bindEvents(); // [cite: 63]
    }

    // 唯一的、完全確定性的核心渲染函數 (Node端導出可直接調用此函數)
    renderFrame(ctx, frame) {
        const stage = tm.getStage(frame);

        // 刷底色
        ctx.fillStyle = CONFIG.COLORS.BG;
        ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);

        // 1. 繪製大爆炸階段效果
        if (stage.name === "BIG_BANG") {
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            const rad = stage.p * CONFIG.W * 1.2;
            const g = ctx.createRadialGradient(CONFIG.W/2, CONFIG.H*0.45, 0, CONFIG.W/2, CONFIG.H*0.45, rad);
            g.addColorStop(0, "rgba(255,240,200,1)");
            g.addColorStop(0.2, "rgba(257,37,133,0.8)");
            g.addColorStop(0.6, "rgba(114,9,183,0.3)");
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(CONFIG.W/2, CONFIG.H*0.45, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 2. 依序繪製程序化組件
        this.nebulaBg.draw(ctx, stage, frame);
        this.starsBg.draw(ctx, stage);
        this.galaxySys.draw(ctx, stage);
        this.systemsMgr.draw(ctx, stage, frame);
        this.cometMgr.updateAndDraw(ctx, stage, frame);

        // 3. 處理 Intro 與 Outro 字體疊加
        if (stage.name === "INTRO") {
            const alpha = stage.p < 0.2 ? stage.p / 0.2 : (stage.p > 0.8 ? (1 - stage.p) / 0.2 : 1);
            drawText(ctx, "PROCEDURAL GALAXY", "ORBIT UNIVERSE", CONFIG.COLORS.TITLE_COLOR, CONFIG.COLORS.TITLE_GLOW, alpha);
        }

        if (stage.name === "OUTRO") {
            const alpha = Math.min(1, stage.p / 0.15); // 快速淡入後保持
            drawText(ctx, "THANKS FOR WATCHING", "Created by AI", CONFIG.COLORS.OUTRO_COLOR, CONFIG.COLORS.OUTRO_GLOW, alpha);
        }
    }

    _bindEvents() { // [cite: 63]
        document.getElementById("previewBtn").onclick = () => this.startPreview(); // [cite: 82]
        document.getElementById("exportBtn").onclick = () => this.exportVideo(); // [cite: 83]
    }

    startPreview() {
        if (this.raf) cancelAnimationFrame(this.raf); // [cite: 83]
        this.startTime = performance.now(); // [cite: 84]

        const loop = (now) => {
            const frame = Math.floor((now - this.startTime) / (1000 / CONFIG.FPS)) % tm.totalFrames; // [cite: 84]
            this.renderFrame(this.ctx, frame);
            this.raf = requestAnimationFrame(loop); // [cite: 85]
        };
        this.raf = requestAnimationFrame(loop); // [cite: 85]
    }

    async exportVideo() {
        if (this.raf) cancelAnimationFrame(this.raf); // [cite: 85]

        const progressText = document.getElementById("progressText");
        const progressWrap = document.getElementById("progressWrap");
        const progressBar = document.getElementById("progressBar");

        progressText.style.display = "block";
        progressWrap.style.display = "block";

        const stream = this.canvas.captureStream(CONFIG.FPS); // [cite: 86]
        const recorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9" }); // [cite: 86]
        const chunks = []; // [cite: 86]

        recorder.ondataavailable = e => chunks.push(e.data); // [cite: 87]
        recorder.onstop = () => {
            const blob = new Blob(chunks, { type: "video/webm" }); // [cite: 87]
            const a = document.createElement("a"); // [cite: 88]
            a.href = URL.createObjectURL(blob); // [cite: 88]
            a.download = "galaxy_procedural.webm"; // [cite: 88]
            a.click(); // [cite: 88]

            progressText.style.display = "none";
            progressWrap.style.display = "none";
            this.startPreview(); // [cite: 88]
        };

        recorder.start(); // [cite: 88]

        // 逐幀精確跑滿所有 Frame 並拉動 UI 進度條 // [cite: 89, 90]
        for (let f = 0; f < tm.totalFrames; f++) {
            this.renderFrame(this.ctx, f);
            const percent = Math.floor((f / tm.totalFrames) * 100);
            progressBar.style.width = `${percent}%`;
            progressText.innerText = `Exporting: ${percent}%`;
            await new Promise(r => setTimeout(r, 8)); // 快速同步導出 // [cite: 90]
        }

        recorder.stop(); // [cite: 91]
    }
}

// 啟動瀏覽器渲染引擎
new GalaxyEngine();
