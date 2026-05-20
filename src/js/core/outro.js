// Closing Credits Layer
class Outro {
    update(frame) {}
    draw(ctx, frame) {
        if (frame < Config.OUTRO_START) return;
        const progress = Easing.clamp((frame - Config.OUTRO_START) / 20, 0, 1);
        ctx.fillStyle = `rgba(0,0,0,${0.8 * progress})`;
        ctx.fillRect(0, 0, Config.W, Config.H);
        // Text rendering logic...
    }
}

