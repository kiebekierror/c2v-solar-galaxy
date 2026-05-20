/* =============================================================================
   1. 全局配置中心 (CONFIG) - 絕無 Hardcode，已根據新需求更新
   ============================================================================= */
export const CONFIG = {
    W: 1080,
    H: 1920,
    FPS: 30,

    // 時間線設定 (單位：秒)
    TIMINGS: {
        INTRO: 2.0,          // 標題淡入
        BIG_BANG: 1.0,       // 大爆炸淡粉紅強光擴散
        POPUP_NEBULA: 2.0,   // 背景星雲逐片彈出
        POPUP_STARS: 1.5,    // 稀疏星點逐個彈出
        POPUP_GALAXY: 4.0,   // 主銀河星雲疊加、Swirl 扭曲，隨後彈出 5 個縮小版小銀河
        POPUP_SYSTEMS: 3.0,  // 星系（恆星與緊湊行星）逐個彈出
        ORBIT_RUN: 6.0,      // 星系全速公轉運行
        HOLD: 0.5,           // 畫面完全定格
        OUTRO: 2.0           // 結尾淡出與銀色致謝
    },

    // 數量與大小參數控制
    COUNTS: {
        NEBULA_BG: 8,              // 基礎背景不規則星雲數
        STARS_BG: 250,             // 稀疏星點總數
        GALAXY_NEBULA: 15,         // 主銀河由多少片星雲疊加而成
        SUB_GALAXIES: 5,           // 遠處背景小銀河數量 (固定 5 個)
        SINGLE_SYSTEM_PLANETS: 6,  // 單星系行星數
        TRIPLE_SYSTEM_PLANETS: 7,  // 三星系行星數
        COMET_CHANCE: 0.05         // Orbit Run 每幀生成彗星的機率 (提高至 5%)
    },

    // 運動學參數
    PHYSICS: {
        SINGLE_ORBIT_PERIOD: 4.0,  // 單星系公轉一圈耗時 (4秒)
        PLANET_ROT_SPEED_MULT: 4.5,// 行星自身公轉速度倍率 (大幅調快，匹配主星系)
        SWIRL_ANGLE: 7.0           // 銀河最終扭曲的最大強度弧度
    },

    // 顏色搭配 - 已修正大爆炸與 Outro 顏色
    COLORS: {
        BG: "#02030a",
        TITLE_COLOR: "#00f5d4",     // Intro 標題顏色
        TITLE_GLOW: "#7209b7",      // Intro 標題微光描邊色

        // Outro 調整為銀色系
        OUTRO_COLOR: "#e2e2e2",     // 鉑金銀主色
        OUTRO_GLOW: "#8a95a5",      // 白銀微光描邊色

        // 大爆炸調整為淡粉紅
        BIG_BANG_CORE: "rgba(255, 240, 245, 1)",  // 薰衣草粉白
        BIG_BANG_GLOW: "rgba(255, 182, 193, 0.4)", // 淡粉紅擴散

        // 背景與主銀河星雲
        NEBULA_BG_PALETTE: ["rgba(114,9,183,0.05)", "rgba(58,12,163,0.04)", "rgba(0,245,212,0.04)"],
        GALAXY_PALETTE: ["rgba(255,0,128,0.06)", "rgba(0,180,255,0.07)", "rgba(153,102,255,0.06)", "rgba(255,140,60,0.05)"],
        STARS_PALETTE: ["#ffaa00", "#00f5d4", "#7209b7", "#f72585", "#4cc9f0"],

        // 星系顏色
        SINGLE_STAR: "#ffca3a",
        SINGLE_PLANETS: ["#ff595e", "#8ac926", "#1982c4", "#6a4c93", "#f15bb5", "#00f5d4"],
        TRIPLE_STARS: ["#ff007f", "#00bfff", "#ccff00"],
        TRIPLE_PLANETS: ["#ff9f1c", "#ffbf69", "#cbf3f0", "#2ec4b6", "#e71d36", "#ff99c8", "#a2d2ff"],

        // 彗星漸變色 (異色)
        COMET_START: "#00f5d4",
        COMET_END: "rgba(247,37,133,0)"
    }
};

/* =============================================================================
   2. 時間線管理器 (TimelineManager)
   ============================================================================= */
export class TimelineManager {
    constructor() {
        const T = CONFIG.TIMINGS;
        const F = CONFIG.FPS;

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
   3. 核心組件類群
   ============================================================================= */

// 3.1 背景星雲
class NebulaBackground {
    constructor() { this.pieces = []; }
    init() {
        this.pieces = Array.from({ length: CONFIG.COUNTS.NEBULA_BG }, () => ({
            x: CONFIG.W * (0.2 + Math.random() * 0.6),
            y: CONFIG.H * (0.2 + Math.random() * 0.6),
            size: 300 + Math.random() * 400,
            color: CONFIG.COLORS.NEBULA_BG_PALETTE[Math.floor(Math.random() * CONFIG.COLORS.NEBULA_BG_PALETTE.length)]
        }));
    }
    draw(ctx, stage) {
        if (["INTRO", "BIG_BANG"].includes(stage.name)) return;
        ctx.save();
        ctx.globalCompositeOperation = "screen";

        let countToDraw = this.pieces.length;
        if (stage.name === "PP_NEBULA") {
            countToDraw = Math.floor(TimelineManager.easeInPopup(stage.p) * this.pieces.length);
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

// 3.2 稀疏背景星點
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

// 3.3 主銀河與 5 個縮小版小銀河
class GalaxySystem {
    constructor() {
        this.mainPieces = [];
        this.subGalaxies = [];
        this.galaxyCanvas = document.createElement("canvas");
        this.galaxyCanvas.width = 600;
        this.galaxyCanvas.height = 600;
        this.gCtx = this.galaxyCanvas.getContext("2d");
    }

    init() {
        const cx = 300, cy = 300;
        this.mainPieces = Array.from({ length: CONFIG.COUNTS.GALAXY_NEBULA }, (_, i) => ({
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

        // 固定分佈 5 個小銀河：上半部 3 個，下半部 2 個
        const subPositions = [
            { x: CONFIG.W * 0.20, y: CONFIG.H * 0.20, sx: 1.1, sy: 0.55 }, // 上左
            { x: CONFIG.W * 0.50, y: CONFIG.H * 0.15, sx: 0.9, sy: 0.45 }, // 上中
            { x: CONFIG.W * 0.80, y: CONFIG.H * 0.22, sx: 1.2, sy: 0.60 }, // 上右
            { x: CONFIG.W * 0.25, y: CONFIG.H * 0.75, sx: 1.0, sy: 0.50 }, // 下左
            { x: CONFIG.W * 0.75, y: CONFIG.H * 0.72, sx: 1.1, sy: 0.55 }  // 下右
        ];

        this.subGalaxies = subPositions.map(pos => ({
            x: pos.x, y: pos.y,
            scaleX: pos.sx * 0.8, // 縮小版
            scaleY: pos.sy * 0.8,
            rot: Math.random() * Math.PI
        }));
    }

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
        ctx.globalCompositeOperation = "screen";

        // 1. 先處理中心大銀河的生成與扭曲階段
        let isSwirlFinished = false;
        if (stage.name === "PP_GALAXY") {
            // 前 50% 時間疊加多邊形，後 50% 時間執行 Swirl 扭曲
            const polyP = Math.min(1, stage.p / 0.5);
            const swirlP = stage.p > 0.5 ? (stage.p - 0.5) / 0.5 : 0;

            this._renderBaseGalaxy(TimelineManager.easeInPopup(polyP));
            this._applySwirlFilter(TimelineManager.easeOut(swirlP) * CONFIG.PHYSICS.SWIRL_ANGLE);
            if (stage.p >= 1.0) isSwirlFinished = true;
        } else {
            this._renderBaseGalaxy(1);
            this._applySwirlFilter(CONFIG.PHYSICS.SWIRL_ANGLE);
            isSwirlFinished = true;
        }

        // 繪製中央大銀河
        ctx.save();
        ctx.translate(CONFIG.W * 0.5, CONFIG.H * 0.45);
        ctx.rotate(0.2);
        ctx.scale(3.6, 1.8);
        ctx.drawImage(this.galaxyCanvas, -300, -300);
        ctx.restore();

        // 2. 只有在主銀河完全扭曲完畢後（或後續階段），5 個小銀河才會進行 Popup 彈出
        if (isSwirlFinished || !["PP_GALAXY"].includes(stage.name)) {
            let subProgress = 1;
            if (stage.name === "PP_GALAXY") {
                // 如果是在大銀河剛好扭曲完的瞬間，做一次防空防禦保護，這裡邏輯上非 PP_GALAXY 都全顯示
                subProgress = 1;
            } else if (stage.name === "PP_SYSTEMS") {
                // 讓它們維持在完全顯現狀態
                subProgress = 1;
            }

            // 這裡直接將小銀河當作完美複製主銀河的鏡像縮小版繪製
            this.subGalaxies.forEach((sg) => {
                ctx.save();
                ctx.translate(sg.x, sg.y);
                ctx.rotate(sg.rot);
                ctx.scale(sg.scaleX, sg.scaleY);
                // 繪製拷貝過來的扭曲銀河紋理
                ctx.drawImage(this.galaxyCanvas, -300, -300);
                ctx.restore();
            });
        }
        ctx.restore();
    }
}

// 3.4 星系組件 (軌道緊湊、React Logo 視覺、行星高速繞行)
class StarSystemsManager {
    constructor() {
        this.singleSystem = null;
        this.tripleSystem = null;
    }

    init() {
        // 單星系：軌道極其緊湊，完美契合 React Logo 比例
        this.singleSystem = {
            cx: CONFIG.W * 0.5, cy: CONFIG.H * 0.45,
            rx: 280, ry: 160,
            starSize: 14,
            planets: Array.from({ length: CONFIG.COUNTS.SINGLE_SYSTEM_PLANETS }, (_, i) => ({
                orbit: 35 + i * 14, // 軌道間距大幅縮小，極其緊湊
                angle: (i * Math.PI * 2) / CONFIG.COUNTS.SINGLE_SYSTEM_PLANETS + Math.random(),
                size: 3.5 + Math.random() * 4,
                tilt: -0.1 + (i * 0.1), // 交錯傾斜角度，神似 React
                squash: 0.4,
                color: CONFIG.COLORS.SINGLE_PLANETS[i % CONFIG.COLORS.SINGLE_PLANETS.length]
            }))
        };

        // 三星系
        this.tripleSystem = {
            cx: CONFIG.W * 0.5, cy: CONFIG.H * 0.45,
            rx: 460, ry: 280,
            starSize: 10,
            planets: Array.from({ length: CONFIG.COUNTS.TRIPLE_SYSTEM_PLANETS }, (_, i) => ({
                orbit: 40 + i * 15, // 緊湊化
                angle: (i * Math.PI * 2) / CONFIG.COUNTS.TRIPLE_SYSTEM_PLANETS + Math.random(),
                size: 3 + Math.random() * 4,
                tilt: -0.3 + (i * 0.12),
                squash: 0.45,
                color: CONFIG.COLORS.TRIPLE_PLANETS[i % CONFIG.COLORS.TRIPLE_PLANETS.length]
            }))
        };
    }

    draw(ctx, stage, frame) {
        if (["INTRO", "BIG_BANG", "PP_NEBULA", "PP_STARS", "PP_GALAXY"].includes(stage.name)) return;

        // 計算系統自誕生以來的全局 Frame 步進數
        let activeFrame = 0;
        if (stage.name === "PP_SYSTEMS" || stage.name === "ORBIT_RUN") {
            activeFrame = frame - tm.fGalaxyEnd;
        } else if (["HOLD", "OUTRO"].includes(stage.name)) {
            activeFrame = tm.fOrbitEnd - tm.fGalaxyEnd;
        }

        // 星系自身大軌道公轉角度 (Popup 階段靜止，ORBIT_RUN 才正式開始跑)
        let systemOrbitFrame = 0;
        if (stage.name === "ORBIT_RUN") {
            systemOrbitFrame = frame - tm.fSystemsEnd;
        } else if (["HOLD", "OUTRO"].includes(stage.name)) {
            systemOrbitFrame = tm.fOrbitEnd - tm.fSystemsEnd;
        }

        const baseSysSpeed = (Math.PI * 2) / (CONFIG.PHYSICS.SINGLE_ORBIT_PERIOD * CONFIG.FPS);
        const singleSysAngle = systemOrbitFrame * baseSysSpeed;
        const tripleSysAngle = systemOrbitFrame * (baseSysSpeed * 1.3333);

        // 行星自身公轉角速度 (大幅度疊加 CONFIG.PHYSICS.PLANET_ROT_SPEED_MULT 倍率)
        const planetAngleOffset = activeFrame * baseSysSpeed * CONFIG.PHYSICS.PLANET_ROT_SPEED_MULT;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        let sysProgress = 1;
        if (stage.name === "PP_SYSTEMS") {
            sysProgress = TimelineManager.easeInPopup(stage.p);
        }

        this._drawSingle(ctx, this.singleSystem, singleSysAngle, planetAngleOffset, sysProgress);
        this._drawTriple(ctx, this.tripleSystem, tripleSysAngle, planetAngleOffset, sysProgress);

        ctx.restore();
    }

    _drawSingle(ctx, sys, sysAngle, planetAngle, progress) {
        const sx = sys.cx + Math.cos(sysAngle) * sys.rx;
        const sy = sys.cy + Math.sin(sysAngle) * sys.ry;

        // 系統大軌道
        ctx.strokeStyle = "rgba(255,255,255,0.04)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(sys.cx, sys.cy, sys.rx, sys.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (progress <= 0.05) return;
        this._drawGlowStar(ctx, sx, sy, sys.starSize, CONFIG.COLORS.SINGLE_STAR, "rgba(255,160,0,0.3)");

        const totalP = sys.planets.length;
        const pLimit = Math.floor((progress - 0.1) / 0.9 * (totalP + 1));

        sys.planets.forEach((p, idx) => {
            if (idx >= pLimit) return;

            // 行星軌道線 (呈現 React Logo 的橢圓交錯美感)
            ctx.strokeStyle = "rgba(255,255,255,0.06)";
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(p.tilt);
            ctx.beginPath();
            ctx.ellipse(0, 0, p.orbit, p.orbit * p.squash, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // 計算行星運行位置 (加上高速運轉角度)
            const pa = p.angle + planetAngle * (1 + idx * 0.1);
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

    _drawTriple(ctx, sys, sysAngle, planetAngle, progress) {
        const sx = sys.cx + Math.cos(sysAngle + Math.PI) * sys.rx;
        const sy = sys.cy + Math.sin(sysAngle + Math.PI) * sys.ry;

        ctx.strokeStyle = "rgba(255,255,255,0.03)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(sys.cx, sys.cy, sys.rx, sys.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (progress <= 0.1) return;

        const starLimit = Math.floor((progress - 0.1) / 0.3 * 4);
        const cStars = CONFIG.COLORS.TRIPLE_STARS;
        const glowColors = ["rgba(255,0,120,0.25)", "rgba(0,180,255,0.25)", "rgba(180,255,0,0.25)"];

        for (let i = 0; i < 3; i++) {
            if (i >= starLimit) break;
            const rotA = (i * Math.PI * 2) / 3 + planetAngle * 0.15; // 三顆恆星輕微自旋
            const tx = sx + Math.cos(rotA) * 15;
            const ty = sy + Math.sin(rotA) * 11;
            this._drawGlowStar(ctx, tx, ty, sys.starSize, cStars[i], glowColors[i]);
        }

        if (progress <= 0.4) return;
        const totalP = sys.planets.length;
        const pLimit = Math.floor((progress - 0.4) / 0.6 * (totalP + 1));

        sys.planets.forEach((p, idx) => {
            if (idx >= pLimit) return;

            ctx.strokeStyle = "rgba(255,255,255,0.05)";
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(p.tilt);
            ctx.beginPath();
            ctx.ellipse(0, 0, p.orbit, p.orbit * p.squash, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            const pa = p.angle + planetAngle * (0.8 + idx * 0.12);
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
        const g = ctx.createRadialGradient(x, y, 0, x, y, size * 8);
        g.addColorStop(0, c1);
        g.addColorStop(0.3, c2);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, size * 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = c1;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 3.5 彗星粒子系統 (全新數學演算：四面八方射入，精確穿透中心直徑 300px 範圍)
class CometManager {
    constructor() { this.activeComets = []; }

    updateAndDraw(ctx, stage, frame) {
        if (stage.name !== "ORBIT_RUN") {
            this.activeComets = [];
            return;
        }

        const seed = Math.sin(frame) * 10000;
        const pseudoRand = seed - Math.floor(seed);

        // 隨機觸發生成一條彗星
        if (pseudoRand < CONFIG.COUNTS.COMET_CHANCE) {
            // 1. 隨機選定一個發射邊界 (0: 上, 1: 下, 2: 左, 3: 右)
            const side = Math.floor(pseudoRand * 4);
            let startX = 0, startY = 0;

            if (side === 0) { startX = Math.random() * CONFIG.W; startY = -50; }
            else if (side === 1) { startX = Math.random() * CONFIG.W; startY = CONFIG.H + 50; }
            else if (side === 2) { startX = -50; startY = Math.random() * CONFIG.H; }
            else { startX = CONFIG.W + 50; startY = Math.random() * CONFIG.H; }

            // 2. 隨機在畫面核心指定一個「直徑 300px 內」的精確目標落點
            const targetCenterX = CONFIG.W * 0.5;
            const targetCenterY = CONFIG.H * 0.45;
            const targetAngle = Math.random() * Math.PI * 2;
            const targetRadius = Math.random() * 150; // 半徑 150px
            const targetX = targetCenterX + Math.cos(targetAngle) * targetRadius;
            const targetY = targetCenterY + Math.sin(targetAngle) * targetRadius;

            // 3. 透過向量計算速度與方向
            const dx = targetX - startX;
            const dy = targetY - startY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            const baseSpeed = 22 + Math.random() * 14; // 高速穿透
            const vx = (dx / distance) * baseSpeed;
            const vy = (dy / distance) * baseSpeed;

            this.activeComets.push({
                x: startX, y: startY,
                speedX: vx, speedY: vy,
                len: 140 + Math.random() * 100,
                thick: 2.5 + Math.random() * 3
            });
        }

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        this.activeComets.forEach((c) => {
            c.x += c.speedX;
            c.y += c.speedY;

            // 根據運動方向計算拖尾漸變
            const g = ctx.createLinearGradient(c.x, c.y, c.x - c.speedX * 4, c.y - c.speedY * 4);
            g.addColorStop(0, CONFIG.COLORS.COMET_START);
            g.addColorStop(1, CONFIG.COLORS.COMET_END);

            ctx.strokeStyle = g;
            ctx.lineWidth = c.thick;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(c.x, c.y);
            ctx.lineTo(c.x - c.speedX * 3, c.y - c.speedY * 3);
            ctx.stroke();
        });

        // 過濾掉嚴重超出邊界的彗星
        this.activeComets = this.activeComets.filter(c =>
            c.x > -300 && c.x < CONFIG.W + 300 && c.y > -300 && c.y < CONFIG.H + 300
        );
        ctx.restore();
    }
}

/* =============================================================================
   4. 文字與排版繪製 (字體大、有微光描邊)
   ============================================================================= */
function drawText(ctx, text, subText, mainColor, glowColor, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 35;
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 10;

    ctx.font = "bold 84px sans-serif";
    ctx.fillStyle = mainColor;
    ctx.strokeText(text, CONFIG.W / 2, CONFIG.H * 0.46);
    ctx.fillText(text, CONFIG.W / 2, CONFIG.H * 0.46);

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
   5. 主引擎管理類 (GalaxyEngine)
   ============================================================================= */
class GalaxyEngine {
    constructor() {
        this.canvas = document.getElementById("c");
        this.ctx = this.canvas.getContext("2d");
        this.canvas.width = CONFIG.W;
        this.canvas.height = CONFIG.H;

        this.nebulaBg = new NebulaBackground();
        this.starsBg = new StarsBackground();
        this.galaxySys = new GalaxySystem();
        this.systemsMgr = new StarSystemsManager();
        this.cometMgr = new CometManager();

        this.raf = null;
        this.startTime = 0;

        this.initAll();
    }

    initAll() {
        this.nebulaBg.init();
        this.starsBg.init();
        this.galaxySys.init();
        this.systemsMgr.init();
        this._bindEvents();
    }

    renderFrame(ctx, frame) {
        const stage = tm.getStage(frame);

        ctx.fillStyle = CONFIG.COLORS.BG;
        ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);

        // 1. 大爆炸階段 - 已修正為精緻明亮的淡粉紅色
        if (stage.name === "BIG_BANG") {
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            const rad = stage.p * CONFIG.W * 1.3;
            const g = ctx.createRadialGradient(CONFIG.W/2, CONFIG.H*0.45, 0, CONFIG.W/2, CONFIG.H*0.45, rad);
            g.addColorStop(0, CONFIG.COLORS.BIG_BANG_CORE);
            g.addColorStop(0.2, CONFIG.COLORS.BIG_BANG_GLOW);
            g.addColorStop(0.7, "rgba(114,9,183,0.15)");
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(CONFIG.W/2, CONFIG.H*0.45, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 2. 渲染核心程序化要素
        this.nebulaBg.draw(ctx, stage);
        this.starsBg.draw(ctx, stage);
        this.galaxySys.draw(ctx, stage);
        this.systemsMgr.draw(ctx, stage, frame);
        this.cometMgr.updateAndDraw(ctx, stage, frame);

        // 3. Intro / Outro 覆蓋
        if (stage.name === "INTRO") {
            const alpha = stage.p < 0.2 ? stage.p / 0.2 : (stage.p > 0.8 ? (1 - stage.p) / 0.2 : 1);
            drawText(ctx, "PROCEDURAL GALAXY", "ORBIT UNIVERSE", CONFIG.COLORS.TITLE_COLOR, CONFIG.COLORS.TITLE_GLOW, alpha);
        }

        if (stage.name === "OUTRO") {
            const alpha = Math.min(1, stage.p / 0.15);
            drawText(ctx, "THANKS FOR WATCHING", "Created by AI", CONFIG.COLORS.OUTRO_COLOR, CONFIG.COLORS.OUTRO_GLOW, alpha);
        }
    }

    _bindEvents() {
        document.getElementById("previewBtn").onclick = () => this.startPreview();
        document.getElementById("exportBtn").onclick = () => this.exportVideo();
    }

    startPreview() {
        if (this.raf) cancelAnimationFrame(this.raf);
        this.startTime = performance.now();

        const loop = (now) => {
            const frame = Math.floor((now - this.startTime) / (1000 / CONFIG.FPS)) % tm.totalFrames;
            this.renderFrame(this.ctx, frame);
            this.raf = requestAnimationFrame(loop);
        };
        this.raf = requestAnimationFrame(loop);
    }

    async exportVideo() {
        if (this.raf) cancelAnimationFrame(this.raf);

        const progressText = document.getElementById("progressText");
        const progressWrap = document.getElementById("progressWrap");
        const progressBar = document.getElementById("progressBar");

        progressText.style.display = "block";
        progressWrap.style.display = "block";

        const stream = this.canvas.captureStream(CONFIG.FPS);
        const recorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9" });
        const chunks = [];

        recorder.ondataavailable = e => chunks.push(e.data);
        recorder.onstop = () => {
            const blob = new Blob(chunks, { type: "video/webm" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "galaxy_procedural.webm";
            a.click();

            progressText.style.display = "none";
            progressWrap.style.display = "none";
            this.startPreview();
        };

        recorder.start();

        for (let f = 0; f < tm.totalFrames; f++) {
            this.renderFrame(this.ctx, f);
            const percent = Math.floor((f / tm.totalFrames) * 100);
            progressBar.style.width = `${percent}%`;
            progressText.innerText = `Exporting: ${percent}%`;
            await new Promise(r => setTimeout(r, 8));
        }

        recorder.stop();
    }
}

// 啟動瀏覽器渲染引擎
new GalaxyEngine();
