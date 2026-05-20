// Global settings and UI constants
export const CONFIG = {
    W: 1080,
    H: 1920,
    FPS: 30,
    DURATION: 30, // Total seconds
    THEME: {
        bg: "#02030a",
        stars: ["#88aaff", "#aaddff", "#ffffcc", "#ffddaa", "#ffbb99", "#eebbff", "#ffffff"],
        planets: ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93", "#f15bb5", "#00f5d4", "#fca311"]
    }
};

export const utils = {
    clamp: (v, min, max) => Math.max(min, Math.min(max, v)),
    easeOut: (t) => 1 - Math.pow(1 - t, 3)
};

