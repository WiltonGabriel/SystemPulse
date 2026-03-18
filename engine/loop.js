let lastTime = performance.now();
let RAF = null;

window.GameLoop = {
    start: (callback) => {
        lastTime = performance.now();
        const loop = (time) => {
            let dt = Math.min((time - lastTime) / 1000, 0.1);
            lastTime = time;
            callback(dt, time);
            RAF = requestAnimationFrame(loop);
        };
        RAF = requestAnimationFrame(loop);
    },
    stop: () => {
        if (RAF) cancelAnimationFrame(RAF);
    }
};
