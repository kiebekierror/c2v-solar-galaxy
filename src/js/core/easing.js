// Mathematics & Animation Curves
const Easing = {
    clamp: (v, min, max) => Math.max(min, Math.min(max, v)),
    easeOut: (t) => 1 - Math.pow(1 - t, 3),
    lerp: (a, b, t) => a + (b - a) * t
};

