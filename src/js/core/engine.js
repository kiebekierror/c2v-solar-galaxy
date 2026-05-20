// Core Animation Loop Controller
class Engine {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.animes = [];
    }

    add(anime) {
        this.animes.push(anime);
        return this;
    }

    render(frame) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.animes.forEach(anime => {
            anime.update(frame);
            anime.draw(this.ctx, frame);
        });
    }
}

