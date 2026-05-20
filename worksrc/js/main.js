/* =============================================================================
   1. 全局配置中心 (CONFIG) - 行星軌道更緊湊、參數皆可配置
   ============================================================================= */
export const CONFIG = {
    W: 1080,
    H: 1920,
    FPS: 30,

    // 時間線設定 (單位：秒)
    TIMINGS: {
        INTRO: 2.0,
        BIG_BANG: 1.0,
        POPUP_NEBULA: 2.0,
        POPUP_STARS: 1.5,
        POPUP_GALAXY: 4.0,
        POPUP_SYSTEMS: 3.0,  // 星系彈出階段 (此時恆星行星皆靜止)
        ORBIT_RUN: 6.0,      // 星系與行星同時、同步啟動全速公轉
        HOLD: 0.5,
        OUTRO: 2.0
    },

    // 數量與大小參數控制
    COUNTS: {
        NEBULA_BG: 8,
        STARS_BG: 250,
        GALAXY_NEBULA: 15,
        SUB_GALAXIES: 5,
        SINGLE_SYSTEM_PLANETS: 6,  // 平均分配到 3 條 React 軌道
        TRIPLE_SYSTEM_PLANETS: 6,  // 平均分配到 3 條 React 軌道
        MAX_SIMULTANEOUS_COMETS: 2
    },

    // 可配置運動學參數 (新增行星速度與拖影長度)
    PHYSICS: {
        SINGLE_ORBIT_PERIOD: 4.0,  // 單星系公轉一圈耗時 (4秒)
        PLANET_BASE_RATIO: 4.5,    // 行星公轉相對於星系大軌道公轉的固定基礎速度比例
        PLANET_SPEED_SCALE: 1.8,   // 【新參數】進一步調快行星公轉的速度增益倍率 (更飛速)
        PLANET_TAIL_LENGTH: 4.0,   // 【新參數】行星移動拖影的長度 (單位：像素)
        SWIRL_ANGLE: 7.0
    },

    // 顏色搭配 - 彗星全面換用極高飽和度亮色系
    COLORS: {
        BG: "#02030a",
        TITLE_COLOR: "#00f5d4",
        TITLE_GLOW: "#7209b7",
        OUTRO_COLOR: "#e2e2e2",
        OUTRO_GLOW: "#8a95a5",

        BIG_BANG_CORE: "rgba(255, 240, 245, 1)",
        BIG_BANG_GLOW: "rgba(255, 182, 193, 0.4)",

        NEBULA_BG_PALETTE: ["rgba(114,9,183,0.05)", "rgba(58,12,163,0.04)", "rgba(0,245,212,0.04)"],
        GALAXY_PALETTE: ["rgba(255,0,128,0.06)", "rgba(0,180,255,0.07)", "rgba(153,102,255,0.06)", "rgba(255,140,60,0.05)"],
        STARS_PALETTE: ["#ffaa00", "#00f5d4", "#7209b7", "#f72585", "#4cc9f0"],

        SINGLE_STAR: "#ffca3a",
        SINGLE_PLANETS: ["#ff595e", "#8ac926", "#1982c4", "#6a4c93", "#f15bb5", "#00f5d4"],
        TRIPLE_STARS: ["#ff007f", "#00bfff", "#ccff00"],
        TRIPLE_PLANETS: ["#ff9f1c", "#ffbf69", "#cbf3f0", "#2ec4b6", "#e71d36", "#ff99c8"],

        // 【優化】精心挑選的 100% 全亮色系彗星調色盤 (即使尾部也是明亮螢光色)
        COMET_PALETTE: [
            { start: "#ffffff", end: "#00f5d4" }, // 純白 -> 亮翠綠
            { start: "#00f5d4", end: "#4cc9f0" }, // 亮翠綠 -> 極光藍
            { start: "#f72585", end: "#ff595e" }, // 霓虹粉 -> 鮮紅
            { start: "#ffca3a", end: "#ffaa00" }  // 琥珀金 -> 亮橙
        ]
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

// 3.3 主銀河與小銀河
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

        const subPositions = [
            { x: CONFIG.W * 0.20, y: CONFIG.H * 0.20, sx: 1.1, sy: 0.55 },
            { x: CONFIG.W * 0.50, y: CONFIG.H * 0.15, sx: 0.9, sy: 0.45 },
            { x: CONFIG.W * 0.80, y: CONFIG.H * 0.22, sx: 1.2, sy: 0.60 },
            { x: CONFIG.W * 0.25, y: CONFIG.H * 0.75, sx: 1.0, sy: 0.50 },
            { x: CONFIG.W * 0.75, y: CONFIG.H * 0.72, sx: 1.1, sy: 0.55 }
        ];

        this.subGalaxies = subPositions.map(pos => ({
            x: pos.x, y: pos.y,
            scaleX: pos.sx * 0.8,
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

        let isSwirlFinished = false;
        if (stage.name === "PP_GALAXY") {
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

        ctx.save();
        ctx.translate(CONFIG.W * 0.5, CONFIG.H * 0.45);
        ctx.rotate(0.2);
        ctx.scale(3.6, 1.8);
        ctx.drawImage(this.galaxyCanvas, -300, -300);
        ctx.restore();

        if (isSwirlFinished || !["PP_GALAXY"].includes(stage.name)) {
            this.subGalaxies.forEach((sg) => {
                ctx.save();
                ctx.translate(sg.x, sg.y);
                ctx.rotate(sg.rot);
                ctx.scale(sg.scaleX, sg.scaleY);
                ctx.drawImage(this.galaxyCanvas, -300, -300);
                ctx.restore();
            });
        }
        ctx.restore();
    }
}

// 3.4 星系組件 (修正時間軸使行星與恆星完全同步公轉、收窄軌道、新增可配置1px粗高速向量拉絲拖影)
class StarSystemsManager {
    constructor() {
        this.singleSystem = null;
        this.tripleSystem = null;
    }

    init() {
        const reactTilts = [0, Math.PI / 3, (Math.PI / 3) * 2];

        // 單星系 - 【優化】收窄軌道尺寸，使其結構更加緊密精緻
        this.singleSystem = {
            cx: CONFIG.W * 0.5, cy: CONFIG.H * 0.45,
            rx: 280, ry: 160,
            starSize: 14,
            planets: Array.from({ length: CONFIG.COUNTS.SINGLE_SYSTEM_PLANETS }, (_, i) => {
                const tiltAngle = reactTilts[i % 3];
                return {
                    orbitA: 75 + Math.floor(i / 3) * 20, // 收窄長軸
                    orbitB: 28 + Math.floor(i / 3) * 8,  // 收窄短軸，保持極高還原度的 React Logo
                    angleOffset: Math.random() * Math.PI * 2,
                    speedDeviation: 0.8 + Math.random() * 0.4, // 各自的速度偏差
                    size: 3.5 + Math.random() * 3,
                    tilt: tiltAngle,
                    color: CONFIG.COLORS.SINGLE_PLANETS[i % CONFIG.COLORS.SINGLE_PLANETS.length]
                };
            })
        };

        // 三星系 - 【優化】同步收窄軌道尺寸
        this.tripleSystem = {
            cx: CONFIG.W * 0.5, cy: CONFIG.H * 0.45,
            rx: 460, ry: 280,
            starSize: 10,
            planets: Array.from({ length: CONFIG.COUNTS.TRIPLE_SYSTEM_PLANETS }, (_, i) => {
                const tiltAngle = reactTilts[i % 3];
                return {
                    orbitA: 95 + Math.floor(i / 3) * 25,
                    orbitB: 36 + Math.floor(i / 3) * 10,
                    angleOffset: Math.random() * Math.PI * 2,
                    speedDeviation: 0.75 + Math.random() * 0.5,
                    size: 3 + Math.random() * 3,
                    tilt: tiltAngle,
                    color: CONFIG.COLORS.TRIPLE_PLANETS[i % CONFIG.COLORS.TRIPLE_PLANETS.length]
                };
            })
        };
    }

    draw(ctx, stage, frame) {
        if (["INTRO", "BIG_BANG", "PP_NEBULA", "PP_STARS", "PP_GALAXY"].includes(stage.name)) return;

        // 【修正核心邏輯】星系中心大公轉、恆星互繞、行星公轉的發生時間軸「完全同步綁定」
        // 只有進入 ORBIT_RUN 階段時，systemOrbitFrame 才會開始步進增加。在 PP_SYSTEMS 彈出階段完全為 0 (靜止彈出)
        let systemOrbitFrame = 0;
        if (stage.name === "ORBIT_RUN") {
            systemOrbitFrame = frame - tm.fSystemsEnd;
        } else if (["HOLD", "OUTRO"].includes(stage.name)) {
            systemOrbitFrame = tm.fOrbitEnd - tm.fSystemsEnd;
        }

        // 基礎大軌道公轉角速度
        const baseSysSpeed = (Math.PI * 2) / (CONFIG.PHYSICS.SINGLE_ORBIT_PERIOD * CONFIG.FPS);
        const singleSysAngle = systemOrbitFrame * baseSysSpeed;
        const tripleSysAngle = systemOrbitFrame * (baseSysSpeed * 1.3333);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        let sysProgress = 1;
        if (stage.name === "PP_SYSTEMS") {
            sysProgress = TimelineManager.easeInPopup(stage.p);
        }

        // 繪製單星系與三星系
        this._drawReactSystem(ctx, this.singleSystem, singleSysAngle, baseSysSpeed, systemOrbitFrame, sysProgress, CONFIG.COLORS.SINGLE_STAR, "rgba(255,160,0,0.3)");
        this._drawReactSystem(ctx, this.tripleSystem, tripleSysAngle, baseSysSpeed * 1.3333, systemOrbitFrame, sysProgress, null, null, true);

        ctx.restore();
    }

    _drawReactSystem(ctx, sys, sysAngle, currentSysSpeed, systemOrbitFrame, progress, starColor, glowColor, isTriple = false) {
        // 計算當前星系中心的即時空間坐標
        const sx = sys.cx + Math.cos(sysAngle) * sys.rx;
        const sy = sys.cy + Math.sin(sysAngle) * sys.ry;

        // 1. 繪製星系環繞大軌道線
        ctx.strokeStyle = "rgba(255,255,255,0.03)";
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.ellipse(sys.cx, sys.cy, sys.rx, sys.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (progress <= 0.05) return;

        // 2. 繪製核心恆星 (其互繞旋轉與大軌道完全同步)
        if (!isTriple) {
            this._drawGlowStar(ctx, sx, sy, sys.starSize, starColor, glowColor);
        } else {
            const starLimit = Math.floor((progress - 0.1) / 0.3 * 4);
            const cStars = CONFIG.COLORS.TRIPLE_STARS;
            const glowColors = ["rgba(255,0,120,0.25)", "rgba(0,180,255,0.25)", "rgba(180,255,0,0.25)"];
            for (let i = 0; i < 3; i++) {
                if (i >= starLimit) break;
                // 核心恆星互繞與主星系公轉幀數完美同步
                const rotA = (i * Math.PI * 2) / 3 + systemOrbitFrame * currentSysSpeed * 0.5;
                const tx = sx + Math.cos(rotA) * 14;
                const ty = sy + Math.sin(rotA) * 10;
                this._drawGlowStar(ctx, tx, ty, sys.starSize, cStars[i], glowColors[i]);
            }
        }

        // 3. 繪製交叉軌道與高速拉絲拖影行星
        const totalP = sys.planets.length;
        const startOffset = isTriple ? 0.4 : 0.1;
        const pLimit = Math.floor((progress - startOffset) / (1.0 - startOffset) * (totalP + 1));

        sys.planets.forEach((p, idx) => {
            if (idx >= pLimit) return;

            // 繪製 React Logo 經典窄橢圓交叉軌道
            ctx.strokeStyle = "rgba(255,255,255,0.04)";
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(p.tilt);
            ctx.beginPath();
            ctx.ellipse(0, 0, p.orbitA, p.orbitB, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // 核心演算法：速度 = 基礎速度 * 行星公轉基本比率 * 可配置增益速度倍率 * 獨立隨機偏差值
            const combinedSpeedFactor = currentSysSpeed * CONFIG.PHYSICS.PLANET_BASE_RATIO * CONFIG.PHYSICS.PLANET_SPEED_SCALE * p.speedDeviation;

            // 計算當前幀行星的旋轉相位角
            const currentPlanetAngle = p.angleOffset + systemOrbitFrame * combinedSpeedFactor;

            // 計算當前幀的 X, Y 坐標位置
            const ox = Math.cos(currentPlanetAngle) * p.orbitA;
            const oy = Math.sin(currentPlanetAngle) * p.orbitB;
            const px = sx + ox * Math.cos(p.tilt) - oy * Math.sin(p.tilt);
            const py = sy + ox * Math.sin(p.tilt) + oy * Math.cos(p.tilt);

            // 【新需求】精確計算「前一瞬間」的位置，用來渲染1像素粗、可配置長度的拉絲高質量偏置拖影
            // 根據配置的拖影長度（CONFIG.PHYSICS.PLANET_TAIL_LENGTH），逆向求出前一個微小角度的坐標位置
            const tailAngleOffset = CONFIG.PHYSICS.PLANET_TAIL_LENGTH * 0.0025;
            const prevPlanetAngle = currentPlanetAngle - tailAngleOffset;

            // 如果大軌道本身也在前進，需逆向推導前一幀的星系大中心坐標 (若大中心靜止則無大影響)
            const prevSysAngle = sysAngle - currentSysSpeed;
            const prevSx = sys.cx + Math.cos(prevSysAngle) * sys.rx;
            const prevSy = sys.cy + Math.sin(prevSysAngle) * sys.ry;

            const prevOx = Math.cos(prevPlanetAngle) * p.orbitA;
            const prevOy = Math.sin(prevPlanetAngle) * p.orbitB;
            const prevPx = prevSx + prevOx * Math.cos(p.tilt) - prevOy * Math.sin(p.tilt);
            const prevPy = prevSy + prevOx * Math.sin(p.tilt) + prevOy * Math.cos(p.tilt);

            // 繪製 1 像素粗的拉絲運動向量拖影細線
            ctx.save();
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1.0; // 嚴格 1 像素粗
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(prevPx, prevPy);
            ctx.stroke();
            ctx.restore();

            // 繪製行星本體球點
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

// 3.5 彗星粒子系統 (限制同時最多 2 顆，全亮色系配置，去隨機化預生成)
class CometManager {
    constructor() {
        this.activeComets = [];
        this.cometSchedule = [];
    }

    init() {
        const runStartFrame = tm.fSystemsEnd;
        const runEndFrame = tm.fOrbitEnd;

        let nextLaunchFrame = runStartFrame + 5;
        while (nextLaunchFrame < runEndFrame - 25) {
            const side = Math.floor(Math.random() * 4);
            let startX = 0, startY = 0;
            if (side === 0) { startX = Math.random() * CONFIG.W; startY = -60; }
            else if (side === 1) { startX = Math.random() * CONFIG.W; startY = CONFIG.H + 60; }
            else if (side === 2) { startX = -60; startY = Math.random() * CONFIG.H; }
            else { startX = CONFIG.W + 60; startY = Math.random() * CONFIG.H; }

            const targetAngle = Math.random() * Math.PI * 2;
            const targetRadius = Math.random() * 150;
            const tx = CONFIG.W * 0.5 + Math.cos(targetAngle) * targetRadius;
            const ty = CONFIG.H * 0.45 + Math.sin(targetAngle) * targetRadius;

            const dx = tx - startX;
            const dy = ty - startY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const speed = 24 + Math.random() * 12;

            const colorPicked = CONFIG.COLORS.COMET_PALETTE[Math.floor(Math.random() * CONFIG.COLORS.COMET_PALETTE.length)];

            this.cometSchedule.push({
                launchFrame: nextLaunchFrame,
                x: startX, y: startY,
                speedX: (dx / dist) * speed,
                speedY: (dy / dist) * speed,
                thick: 3.0 + Math.random() * 3.0,
                len: 150 + Math.random() * 110,
                color: colorPicked
            });

            nextLaunchFrame += (12 + Math.floor(Math.random() * 16));
        }
    }

    updateAndDraw(ctx, stage, frame) {
        if (stage.name !== "ORBIT_RUN") {
            this.activeComets = [];
            return;
        }

        this.cometSchedule.forEach((sch) => {
            if (sch.launchFrame === frame) {
                if (this.activeComets.length < CONFIG.COUNTS.MAX_SIMULTANEOUS_COMETS) {
                    this.activeComets.push({
                        x: sch.x, y: sch.y,
                        speedX: sch.speedX, speedY: sch.speedY,
                        thick: sch.thick, len: sch.len,
                        color: sch.color
                    });
                }
            }
        });

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        this.activeComets.forEach((c) => {
            c.x += c.speedX;
            c.y += c.speedY;

            const g = ctx.createLinearGradient(c.x, c.y, c.x - c.speedX * 4, c.y - c.speedY * 4);
            g.addColorStop(0, c.color.start);
            g.addColorStop(1, c.color.end);

            ctx.strokeStyle = g;
            ctx.lineWidth = c.thick;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(c.x, c.y);
            ctx.lineTo(c.x - c.speedX * 3, c.y - c.speedY * 3);
            ctx.stroke();
        });

        this.activeComets = this.activeComets.filter(c =>
            c.x > -250 && c.x < CONFIG.W + 250 && c.y > -250 && c.y < CONFIG.H + 250
        );
        ctx.restore();
    }
}

/* =============================================================================
   4. 文字與排版繪製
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
        this.cometMgr.init();
        this._bindEvents();
    }

    renderFrame(ctx, frame) {
        const stage = tm.getStage(frame);

        ctx.fillStyle = CONFIG.COLORS.BG;
        ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);

        if (stage.name === "BIG_BANG") {
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            const pulse = Math.sin(stage.p * Math.PI);
            const rad = pulse * CONFIG.W * 1.35;

            if (rad > 5) {
                const g = ctx.createRadialGradient(CONFIG.W/2, CONFIG.H*0.45, 0, CONFIG.W/2, CONFIG.H*0.45, rad);
                g.addColorStop(0, CONFIG.COLORS.BIG_BANG_CORE);
                g.addColorStop(0.25, CONFIG.COLORS.BIG_BANG_GLOW);
                g.addColorStop(0.75, "rgba(114,9,183,0.18)");
                g.addColorStop(1, "rgba(0,0,0,0)");
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(CONFIG.W/2, CONFIG.H*0.45, rad, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        this.nebulaBg.draw(ctx, stage);
        this.starsBg.draw(ctx, stage);
        this.galaxySys.draw(ctx, stage);
        this.systemsMgr.draw(ctx, stage, frame);
        this.cometMgr.updateAndDraw(ctx, stage, frame);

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

// 啟動瀏覽器宇宙粒子渲染引擎
new GalaxyEngine();
