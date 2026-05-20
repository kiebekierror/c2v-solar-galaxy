const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

const W = 1080;
const H = 1920;

canvas.width = W;
canvas.height = H;

const CX = W * 0.5;
const CY = H * 0.5;

const FPS = 30;
const DURATION = 60;
const TOTAL_FRAMES = FPS * DURATION;

const INTRO_DURATION = 7 * FPS;
const OUTRO_DURATION = 2 * FPS;
const OUTRO_START = TOTAL_FRAMES - OUTRO_DURATION;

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

const COMET_COLORS = [
    "#8be9ff",
    "#ffb3ec",
    "#fff2a8",
    "#caa8ff",
    "#9fffcf"
];

const NEBULA_COLORS = [
    "rgba(0,120,255,0.12)",
    "rgba(160,80,255,0.09)",
    "rgba(255,80,180,0.08)",
    "rgba(0,255,180,0.05)",
    "rgba(255,180,80,0.08)"
];

const bgCanvas = document.createElement("canvas");
const bgCtx = bgCanvas.getContext("2d");

bgCanvas.width = W;
bgCanvas.height = H;

function buildBackground(){

    bgCtx.fillStyle = "#010208";
    bgCtx.fillRect(0,0,W,H);

    bgCtx.globalCompositeOperation = "screen";

    for(let i=0;i<24;i++){

        const x = Math.random()*W;
        const y = Math.random()*H;
        const radius = 220 + Math.random()*500;

        const g = bgCtx.createRadialGradient(
            x,y,0,
            x,y,radius
        );

        g.addColorStop(
            0,
            NEBULA_COLORS[
                (Math.random()*NEBULA_COLORS.length)|0
            ]
        );

        g.addColorStop(1,"rgba(0,0,0,0)");

        bgCtx.fillStyle = g;

        bgCtx.beginPath();
        bgCtx.arc(x,y,radius,0,Math.PI*2);
        bgCtx.fill();
    }

    for(let i=0;i<5000;i++){

        bgCtx.globalAlpha = Math.random();

        bgCtx.fillStyle =
            STAR_COLORS[
                (Math.random()*STAR_COLORS.length)|0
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

function createPlanets(count, baseOrbit){

    const arr = [];

    for(let i=0;i<count;i++){

        arr.push({
            orbit: baseOrbit + i*24,
            angle: Math.random()*Math.PI*2,
            speed: 0.01 + Math.random()*0.006,
            size: 1 + Math.random()*1.6,
            tilt: Math.random()*Math.PI,
            squash: 0.45 + Math.random()*0.35,
            color:
                PLANET_COLORS[
                    (Math.random()*PLANET_COLORS.length)|0
                ]
        });
    }

    return arr;
}

const BASE_SPEED =
    (Math.PI * 2 * 3) / TOTAL_FRAMES;

const singleSystem = {
    orbitRX:260,
    orbitRY:150,
    speed:BASE_SPEED,
    starSize:2.8,
    planets:createPlanets(3,60)
};

const tripleSystem = {
    orbitRX:440,
    orbitRY:260,
    speed:BASE_SPEED*2,
    starSize:2.2,
    planets:createPlanets(4,72)
};

const comets = [];

const cometCount = 6 + ((Math.random()*4)|0);

for(let i=0;i<cometCount;i++){

    const side = Math.random() > 0.5;

    comets.push({
        startFrame:
            ((TOTAL_FRAMES/cometCount)*i + Math.random()*80)|0,

        duration:100 + Math.random()*60,

        color:
            COMET_COLORS[
                (Math.random()*COMET_COLORS.length)|0
            ],

        x: side ? -200 : W+200,

        y: Math.random()*H*0.8,

        vx: side
            ? 10 + Math.random()*5
            : -10 - Math.random()*5,

        vy: -2 + Math.random()*4,

        size: 2 + Math.random()*2
    });
}

function clamp(v,min,max){
    return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t){
    return 1 - Math.pow(1 - t, 3);
}

function drawStar(x,y,size,c1,c2){

    const g = ctx.createRadialGradient(
        x,y,0,
        x,y,size*10
    );

    g.addColorStop(0,c1);
    g.addColorStop(0.3,c2);
    g.addColorStop(1,"rgba(0,0,0,0)");

    ctx.fillStyle = g;

    ctx.beginPath();
    ctx.arc(x,y,size*10,0,Math.PI*2);
    ctx.fill();

    ctx.fillStyle = c1;

    ctx.beginPath();
    ctx.arc(x,y,size,0,Math.PI*2);
    ctx.fill();
}

function drawComets(frame){

    for(const c of comets){

        const local = frame - c.startFrame;

        if(local < 0 || local > c.duration){
            continue;
        }

        const x = c.x + c.vx*local;
        const y = c.y + c.vy*local;

        const tail = ctx.createLinearGradient(
            x,y,
            x - c.vx*10,
            y - c.vy*10
        );

        tail.addColorStop(0,c.color);
        tail.addColorStop(1,"rgba(0,0,0,0)");

        ctx.strokeStyle = tail;
        ctx.lineWidth = c.size * 2;

        ctx.beginPath();

        ctx.moveTo(
            x - c.vx*10,
            y - c.vy*10
        );

        ctx.lineTo(x,y);

        ctx.stroke();

        ctx.fillStyle = c.color;

        ctx.beginPath();
        ctx.arc(x,y,c.size,0,Math.PI*2);
        ctx.fill();
    }
}

function drawSystem(system, frame, offset, triple, alpha){

    ctx.globalAlpha = alpha;

    const a =
        frame * system.speed + offset;

    const centerX =
        CX + Math.cos(a) * system.orbitRX;

    const centerY =
        CY + Math.sin(a) * system.orbitRY;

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

    for(const p of system.planets){

        const pa = frame*p.speed + p.angle;

        const ox =
            Math.cos(pa) * p.orbit;

        const oy =
            Math.sin(pa)
            * p.orbit
            * p.squash;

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
        ctx.arc(px,py,p.size,0,Math.PI*2);
        ctx.fill();
    }

    if(triple){

        const colors = [
            ["#ffee88","rgba(255,180,80,0.4)"],
            ["#88ccff","rgba(80,160,255,0.4)"],
            ["#ffaaff","rgba(255,80,180,0.35)"]
        ];

        for(let i=0;i<3;i++){

            const aa =
                frame*0.006 + i*2.094;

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

function renderOutro(frame){

    if(frame < OUTRO_START){
        return;
    }

    const local = frame - OUTRO_START;

    let alpha = 1;

    if(local < 24){
        alpha = local / 24;
    }

    ctx.globalAlpha = alpha;

    ctx.textAlign = "center";

    ctx.font = "bold 72px sans-serif";

    ctx.fillStyle = "#fff";

    ctx.fillText(
        "THANKS FOR WATCHING",
        CX,
        CY
    );

    ctx.font = "28px sans-serif";

    ctx.fillStyle =
        "rgba(255,255,255,0.7)";

    ctx.fillText(
        "Generated with JavaScript + Canvas",
        CX,
        CY + 70
    );

    ctx.globalAlpha = 1;
}

function renderFrame(frame){

    ctx.clearRect(0,0,W,H);

    const intro =
        clamp(frame / INTRO_DURATION,0,1);

    ctx.globalAlpha =
        easeOutCubic(intro);

    ctx.drawImage(bgCanvas,0,0);

    ctx.globalAlpha = 1;

    ctx.globalCompositeOperation = "lighter";

    drawSystem(
        singleSystem,
        frame,
        0,
        false,
        clamp((intro - 0.35)*3,0,1)
    );

    drawSystem(
        tripleSystem,
        frame,
        Math.PI*0.9,
        true,
        clamp((intro - 0.55)*3,0,1)
    );

    drawComets(frame);

    ctx.globalCompositeOperation = "source-over";

    renderOutro(frame);
}

let previewRAF = null;

const frameDuration = 1000 / FPS;

let previewStart = performance.now();

function previewLoop(now){

    const elapsed =
        now - previewStart;

    const frame =
        Math.floor(elapsed / frameDuration)
        % TOTAL_FRAMES;

    renderFrame(frame);

    previewRAF =
        requestAnimationFrame(previewLoop);
}

function startPreview(){

    if(previewRAF){
        cancelAnimationFrame(previewRAF);
    }

    previewStart = performance.now();

    previewRAF =
        requestAnimationFrame(previewLoop);
}

document
.getElementById("previewBtn")
.onclick = startPreview;

document
.getElementById("exportBtn")
.onclick = async ()=>{

    if(previewRAF){
        cancelAnimationFrame(previewRAF);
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

        if(e.data.size > 0){
            chunks.push(e.data);
        }
    };

    recorder.onstop = ()=>{

        progressWrap.style.display = "none";
        progressText.style.display = "none";

        const blob =
            new Blob(
                chunks,
                {
                    type:"video/webm"
                }
            );

        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;
        a.download = "procedural_galaxy.webm";
        a.click();

        URL.revokeObjectURL(url);

        startPreview();
    };

    recorder.start();

    for(let frame=0; frame<TOTAL_FRAMES; frame++){

        renderFrame(frame);

        const progress =
            (frame/TOTAL_FRAMES)*100;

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

startPreview();
