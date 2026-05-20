// Global Constants
const Config = {
    W: 1080,
    H: 1920,
    FPS: 30,
    DURATION: 30,
    get TOTAL_FRAMES() { return this.FPS * this.DURATION; },
    INTRO_FRAMES: 30 * 8,
    OUTRO_FRAMES: 30 * 2,
    get OUTRO_START() { return this.TOTAL_FRAMES - this.OUTRO_FRAMES; },
    STAR_COLORS: ["#88aaff", "#aaddff", "#ffffcc", "#ffddaa", "#ffbb99", "#eebbff", "#ffffff"],
    PLANET_COLORS: ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93", "#f15bb5", "#00f5d4", "#fca311"]
};

