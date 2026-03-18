window.Cycles = window.Cycles || {};

window.Cycles.Gravity = {
    id: 'Gravity',
    transition: (player, W, H) => {
        player.vy = 0; player.vx = 0;
        player.y = H / 2;
    },
    handleInput: (player, audio, parts, color, game) => {
        player.dir *= -1;
        audio.jump();
        parts.emit(player.x, player.y, color, 10);
    },
    updatePlayer: (player, dt, isDown, W, H) => {
        let targetX = W/4;
        player.x += (targetX - player.x) * 6 * dt; // smoothing return
        player.y += player.dir * 1600 * dt;
        if (player.y < player.size) player.y = player.size;
        if (player.y > H - player.size) player.y = H - player.size;
    },
    spawn: (obstacles, W, H, speed) => {
        let isTop = Math.random() < 0.5;
        let h = window.MathUtils.rand(60, 150);
        obstacles.push({ x: W, y: isTop ? 0 : H - h, w: 50, h, vx: -speed, vy: 0 });
    }
};
