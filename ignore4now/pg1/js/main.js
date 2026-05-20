const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

const W = 1080;
const H = 1920;

canvas.width = W;
canvas.height = H;

const CX = W * 0.5;
const CY = H * 0.5;

const FPS = 30;
const DURATION = 30;
const TOTAL_FRAMES = FPS * DURATION;

const INTRO_FRAMES = FPS * 8;
const OUTRO_FRAMES = FPS * 2;

const OUTRO_START = TOTAL_FRAMES - OUTRO_FRAMES;

const progressWrap = document.getElementById("progressWrap");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

const STAR_COLORS = [
    "#88aaff",
    "#aaddff",
    "#ffffcc",
    "#ffddaa",
    "#ffbb99",
    "#eebbff",
    "#ffffff"
];

const PLANET_COLORS = [
    "#ff595e",
    "#ffca3a",
    "#8ac926",
    "#1982c4",
    "#6a4c93",
    "#f15bb5",
    "#00f5d4",
    "#fca311"
];

/* =========================================================
    CANVASES
========================================================= */

const bgCanvas = document.createElement("canvas");
const bgCtx = bgCanvas.getContext("2d");

bgCanvas.width = W;
bgCanvas.height = H;

const galaxyCanvas = document.createElement("canvas");
const galaxyCtx = galaxyCanvas.getContext("2d");

galaxyCanvas.width = 900;
galaxyCanvas.height = 900;


/* =========================================================
    HELPERS
========================================================= */

function clamp(v, min, max){
    return Math.max(min, Math.min(max, v));
}

function easeOut(t){
    return 1 - Math.pow(1 - t, 3);
}


/* =========================================================
    GALAXY
========================================================= */

function drawPolygon(ctx, x, y, range, color){

    ctx.fillStyle = color;
    ctx.beginPath();

    const px = x + (Math.random() - 0.5) * range;
    const py = y + (Math.random() - 0.5) * range;

    const size = 20 + Math.random() * range * 0.25;
    const verts = 3 + Math.floor(Math.random() * 4);

    for(let i=0;i<verts;i++){

        const a = (i / verts) * Math.PI * 2;

        const vx = px + Math.cos(a) * size * Math.random();
        const vy = py + Math.sin(a) * size * Math.random();

        if(i===0){
            ctx.moveTo(vx, vy);
        }else{
            ctx.lineTo(vx, vy);
        }
    }

    ctx.fill();
}


function applySwirl(ctx, w, h, angle){

    const img = ctx.getImageData(0,0,w,h);

    const data = img.data;
    const copy = new Uint8ClampedArray(data);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const radius = w * 0.5;

    for(let y=0;y<h;y++){

        for(let x=0;x<w;x++){

            const dx = x - cx;
            const dy = y - cy;

            const dist = Math.sqrt(dx*dx + dy*dy);

            if(dist > radius){
                continue;
            }

            const power = (radius - dist) / radius;

            const theta = power * power * angle;

            const s = Math.sin(theta);
            const c = Math.cos(theta);

            const nx = Math.floor(cx + dx*c - dy*s);
            const ny = Math.floor(cy + dx*s + dy*c);

            if(nx<0 || ny<0 || nx>=w || ny>=h){
                continue;
            }

            const t = (y*w+x)*4;
            const si = (ny*w+nx)*4;

            data[t]   = copy[si];
            data[t+1] = copy[si+1];
            data[t+2] = copy[si+2];
            data[t+3] = copy[si+3];
        }
    }

    ctx.putImageData(img,0,0);
}


function buildGalaxy(){

    galaxyCtx.clearRect(
        0,
        0,
        galaxyCanvas.width,
        galaxyCanvas.height
    );

    galaxyCtx.globalCompositeOperation = "screen";

    const colors = [
        "rgba(0,80,255,0.07)",
        "rgba(0,180,255,0.09)",
        "rgba(150,90,255,0.06)",
        "rgba(255,140,60,0.05)",
        "rgba(255,220,120,0.06)"
    ];

    for(let i=0;i<colors.length;i++){

        const range =
            galaxyCanvas.width * (0.9 - i * 0.1);

        for(let j=0;j<160;j++){

            drawPolygon(
                galaxyCtx,
                galaxyCanvas.width * 0.5,
                galaxyCanvas.height * 0.5,
                range,
                colors[i]
            );
        }
    }

    applySwirl(
        galaxyCtx,
        galaxyCanvas.width,
        galaxyCanvas.height,
        7
    );

    for(let i=0;i<9000;i++){

        galaxyCtx.globalAlpha =
            0.08 + Math.random() * 0.9;

        galaxyCtx.fillStyle =
            STAR_COLORS[
                Math.floor(Math.random()*STAR_COLORS.length)
            ];

        galaxyCtx.beginPath();

        galaxyCtx.arc(
            Math.random() * galaxyCanvas.width,
            Math.random() * galaxyCanvas.height,
            Math.random() * 1.5,
            0,
            Math.PI * 2
        );

        galaxyCtx.fill();
    }

    galaxyCtx.globalAlpha = 1;
}

buildGalaxy();


/* =========================================================
    BACKGROUND
========================================================= */

const nebulaData = [];

for(let i=0;i<18;i++){

    nebulaData.push({
        x: Math.random() * W,
        y: Math.random() * H,
        radius: 260 + Math.random() * 500,
        color: [
            "rgba(0,120,255,0.12)",
            "rgba(180,80,255,0.10)",
            "rgba(255,80,180,0.08)",
            "rgba(0,255,180,0.06)",
            "rgba(255,180,80,0.08)"
        ][Math.floor(Math.random()*5)]
    });
}


function buildBackground(){

    bgCtx.fillStyle = "#02030a";
    bgCtx.fillRect(0,0,W,H);

    bgCtx.globalCompositeOperation = "screen";

    /*
        Main galaxy
    */

    bgCtx.save();

    bgCtx.translate(W*0.5, H*0.42);
    bgCtx.rotate(0.18);
    bgCtx.scale(3.5,1.6);

    bgCtx.drawImage(
        galaxyCanvas,
        -450,
        -450
    );

    bgCtx.restore();


    /*
        Distant galaxies
    */

    const distant = [
        { x:180, y:250, s:0.45, r:0.7 },
        { x:870, y:1480, s:0.58, r:-0.4 },
        { x:930, y:420, s:0.32, r:1.2 },
        { x:130, y:1680, s:0.26, r:-1.1 }
    ];

    for(const p of distant){

        bgCtx.save();

        bgCtx.translate(p.x,p.y);
        bgCtx.rotate(p.r);

        bgCtx.scale(
            p.s * 1.8,
            p.s * 0.9
        );

        bgCtx.globalAlpha = 0.42;

        bgCtx.drawImage(
            galaxyCanvas,
            -450,
            -450
        );

        bgCtx.restore();
    }


    /*
        Nebulas
    */

    for(const n of nebulaData){

        const g =
            bgCtx.createRadialGradient(
                n.x,
                n.y,
                0,
                n.x,
                n.y,
                n.radius
            );

        g.addColorStop(0, n.color);
        g.addColorStop(1, "rgba(0,0,0,0)");

        bgCtx.fillStyle = g;

        bgCtx.beginPath();

        bgCtx.arc(
            n.x,
            n.y,
            n.radius,
            0,
            Math.PI*2
        );

        bgCtx.fill();
    }


    /*
        Global stars
    */

    for(let i=0;i<5500;i++){

        bgCtx.globalAlpha = Math.random();

        bgCtx.fillStyle =
            STAR_COLORS[
                Math.floor(Math.random()*STAR_COLORS.length)
            ];

        bgCtx.beginPath();

        bgCtx.arc(
            Math.random()*W,
            Math.random()*H,
            Math.random()*2,
            0,
            Math.PI*2
        );

        bgCtx.fill();
    }

    bgCtx.globalAlpha = 1;
}

buildBackground();


/* =========================================================
    SYSTEMS
========================================================= */

function createPlanets(count, baseOrbit){

    const arr = [];

    for(let i=0;i<count;i++){

        arr.push({
            orbit: baseOrbit + i*24,
            angle: Math.random() * Math.PI * 2,
            speed: 0.008 + Math.random()*0.004,
            size: 1 + Math.random()*1.8,
            tilt: Math.random()*Math.PI,
            squash: 0.45 + Math.random()*0.35,
            color: PLANET_COLORS[
                Math.floor(Math.random()*PLANET_COLORS.length)
            ]
        });
    }

    return arr;
}


const singleSystem = {
    orbitRX:260,
    orbitRY:150,
    speed:(Math.PI*2*2)/(TOTAL_FRAMES-INTRO_FRAMES-OUTRO_FRAMES),
    starSize:2.8,
    planets:createPlanets(3,60)
};


const tripleSystem = {
    orbitRX:440,
    orbitRY:260,
    speed:((Math.PI*2*2)/(TOTAL_FRAMES-INTRO_FRAMES-OUTRO_FRAMES))*2,
    starSize:2.2,
    planets:createPlanets(4,72)
};


/* =========================================================
    STARS
========================================================= */

function drawStar(x,y,size,c1,c2){

    const g =
        ctx.createRadialGradient(
            x,
            y,
            0,
            x,
            y,
            size * 10
        );

    g.addColorStop(0, c1);
    g.addColorStop(0.35, c2);
    g.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = g;

    ctx.beginPath();
    ctx.arc(x,y,size*10,0,Math.PI*2);
    ctx.fill();

    ctx.fillStyle = c1;

    ctx.beginPath();
    ctx.arc(x,y,size,0,Math.PI*2);
    ctx.fill();
}


/* =========================================================
    SYSTEM DRAW
========================================================= */

function drawSystem(system, frame, offset, triple, alpha){

    ctx.globalAlpha = alpha;

    const motionFrame =
        Math.max(0, frame - INTRO_FRAMES);

    const a =
        motionFrame * system.speed + offset;

    const centerX =
        CX + Math.cos(a) * system.orbitRX;

    const centerY =
        CY + Math.sin(a) * system.orbitRY;


    /*
        Orbit
    */

    ctx.beginPath();

    ctx.strokeStyle =
        "rgba(255,255,255,0.08)";

    ctx.lineWidth = 1;

    ctx.ellipse(
        CX,
        CY,
        system.orbitRX,
        system.orbitRY,
        0,
        0,
        Math.PI*2
    );

    ctx.stroke();


    /*
        Planets
    */

    let idx = 0;

    for(const p of system.planets){

        const appear =
            clamp(
                (frame/FPS - 3.5 - idx*0.1),
                0,
                1
            );

        if(appear<=0){
            idx++;
            continue;
        }

        const pa =
            motionFrame * p.speed + p.angle;

        const ox = Math.cos(pa) * p.orbit;
        const oy = Math.sin(pa) * p.orbit * p.squash;

        const px =
            centerX
            + ox*Math.cos(p.tilt)
            - oy*Math.sin(p.tilt);

        const py =
            centerY
            + ox*Math.sin(p.tilt)
            + oy*Math.cos(p.tilt);

        ctx.fillStyle = p.color;

        ctx.beginPath();

        ctx.arc(
            px,
            py,
            p.size * easeOut(appear),
            0,
            Math.PI*2
        );

        ctx.fill();

        idx++;
    }


    /*
        Stars
    */

    if(triple){

        const colors = [
            ["#ffee88","rgba(255,180,80,0.4)"],
            ["#88ccff","rgba(80,160,255,0.4)"],
            ["#ffaaff","rgba(255,80,180,0.35)"]
        ];

        for(let i=0;i<3;i++){

            const aa =
                motionFrame * 0.006 + i * 2.094;

            drawStar(
                centerX + Math.cos(aa)*10,
                centerY + Math.sin(aa)*7,
                system.starSize,
                colors[i][0],
                colors[i][1]
            );
        }

    }else{

        drawStar(
            centerX,
            centerY,
            system.starSize,
            "#ffcc55",
            "#ff6600"
        );
    }

    ctx.globalAlpha = 1;
}


/* =========================================================
    INTRO
========================================================= */

function renderIntro(frame){

    const sec = frame / FPS;

    /*
        Background fade
    */

    if(sec > 0.2){

        ctx.globalAlpha =
            easeOut(
                clamp(
                    (sec - 0.2) / 1.4,
                    0,
                    1
                )
            );

        ctx.drawImage(bgCanvas,0,0);

        ctx.globalAlpha = 1;
    }


    /*
        Procedural galaxy buildup
    */

    if(sec < 2.5){

        const pieces =
            Math.floor(sec * 40);

        ctx.save();

        ctx.translate(W*0.5, H*0.42);
        ctx.rotate(0.18);
        ctx.scale(3.5,1.6);

        for(let i=0;i<pieces;i++){

            ctx.globalAlpha = 0.04;

            ctx.drawImage(
                galaxyCanvas,
                -450 + (Math.random()-0.5)*8,
                -450 + (Math.random()-0.5)*8
            );
        }

        ctx.restore();

    }else{

        ctx.drawImage(bgCanvas,0,0);
    }


    /*
        Systems appear
    */

    ctx.globalCompositeOperation = "lighter";

    const singleAlpha =
        easeOut(
            clamp((sec-3.2)/1,0,1)
        );

    const tripleAlpha =
        easeOut(
            clamp((sec-4.6)/1.2,0,1)
        );

    drawSystem(
        singleSystem,
        frame,
        0,
        false,
        singleAlpha
    );

    drawSystem(
        tripleSystem,
        frame,
        Math.PI * 0.9,
        true,
        tripleAlpha
    );

    ctx.globalCompositeOperation = "source-over";
}


/* =========================================================
    OUTRO
========================================================= */

function renderOutro(frame){

    if(frame < OUTRO_START){
        return;
    }

    const local =
        frame - OUTRO_START;

    let alpha = 1;

    if(local < 20){
        alpha = local / 20;
    }

    if(local > OUTRO_FRAMES - 20){

        alpha =
            1 - (
                (local - (OUTRO_FRAMES - 20))
                / 20
            );
    }

    alpha = clamp(alpha,0,1);

    ctx.fillStyle =
        `rgba(0,0,0,${0.82*alpha})`;

    ctx.fillRect(0,0,W,H);

    ctx.globalAlpha = alpha;

    ctx.textAlign = "center";

    ctx.shadowBlur = 30;
    ctx.shadowColor = "#66ccff";

    ctx.font = "bold 72px sans-serif";

    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        "THANKS FOR WATCHING",
        CX,
        CY
    );

    ctx.shadowBlur = 0;

    ctx.font = "28px sans-serif";

    ctx.fillStyle =
        "rgba(255,255,255,0.75)";

    ctx.fillText(
        "Generated by LLMs & JS/HTML/CSS",
        CX,
        CY + 70
    );

    ctx.globalAlpha = 1;
}


/* =========================================================
    RENDER
========================================================= */

function renderFrame(frame){

    ctx.clearRect(0,0,W,H);

    if(frame < INTRO_FRAMES){

        renderIntro(frame);

    }else{

        ctx.drawImage(bgCanvas,0,0);

        ctx.globalCompositeOperation = "lighter";

        drawSystem(
            singleSystem,
            frame,
            0,
            false,
            1
        );

        drawSystem(
            tripleSystem,
            frame,
            Math.PI * 0.9,
            true,
            1
        );

        ctx.globalCompositeOperation = "source-over";
    }

    renderOutro(frame);
}


/* =========================================================
    PREVIEW
========================================================= */

let raf = null;

const frameDuration = 1000 / FPS;

let startTime = performance.now();

function previewLoop(now){

    const elapsed =
        now - startTime;

    const frame =
        Math.floor(elapsed / frameDuration)
        % TOTAL_FRAMES;

    renderFrame(frame);

    raf = requestAnimationFrame(previewLoop);
}


function startPreview(){

    if(raf){
        cancelAnimationFrame(raf);
    }

    startTime = performance.now();

    raf = requestAnimationFrame(previewLoop);
}


document.getElementById("previewBtn").onclick =
    startPreview;


/* =========================================================
    EXPORT
========================================================= */

document.getElementById("exportBtn").onclick =
async ()=>{

    if(raf){
        cancelAnimationFrame(raf);
    }

    progressWrap.style.display = "block";
    progressText.style.display = "block";

    const stream =
        canvas.captureStream(FPS);

    const recorder =
        new MediaRecorder(
            stream,
            {
                mimeType:
                    "video/webm;codecs=vp9"
            }
        );

    const chunks = [];

    recorder.ondataavailable = e=>{

        if(e.data.size>0){
            chunks.push(e.data);
        }
    };

    recorder.onstop = ()=>{

        progressWrap.style.display = "none";
        progressText.style.display = "none";

        const blob =
            new Blob(
                chunks,
                { type:"video/webm" }
            );

        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;
        a.download = "galaxy.webm";

        a.click();

        URL.revokeObjectURL(url);

        startPreview();
    };

    recorder.start();

    for(let frame=0;frame<TOTAL_FRAMES;frame++){

        renderFrame(frame);

        const progress =
            (frame / TOTAL_FRAMES) * 100;

        progressBar.style.width =
            progress + "%";

        progressText.textContent =
            `Rendering ${progress|0}%`;

        await new Promise(r=>
            setTimeout(r, frameDuration)
        );
    }

    recorder.stop();
};

//startPreview();
