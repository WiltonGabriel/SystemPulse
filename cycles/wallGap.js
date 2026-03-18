window.Cycles = window.Cycles || {};

window.Cycles.WallGap = {
    id: 'WallGap',
    transition: (player, W, H) => {
        player.y = H / 2; // Clean reset to center
        player.vy = 0; 
        player.vx = 0;
    },
    handleInput: (player, audio, parts, color) => {
        player.vy = -550;
        audio.jump();
        parts.emit(player.x, player.y, color, 5);
    },
    updatePlayer: (player, dt, isDown, W, H) => {
        let targetX = W/4;
        player.x += (targetX - player.x) * 6 * dt;
        player.vy += 1800 * dt; 
        player.y += player.vy * dt;
    },
    spawn: (obstacles, W, H, speed) => {
        let gap = window.MathUtils.rand(180, 240); 
        let y = window.MathUtils.rand(50, H - gap - 50);
        obstacles.push({ x: W, y: 0, w: 60, h: y, vx: -speed, vy: 0 });
        obstacles.push({ x: W, y: y + gap, w: 60, h: H - (y+gap), vx: -speed, vy: 0 });
    }
};
