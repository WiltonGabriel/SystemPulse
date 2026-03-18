window.Cycles = window.Cycles || {};

window.Cycles.Wave = {
    id: 'Wave',
    transition: (player, W, H) => {
        player.vy = 0; player.vx = 0;
        player.y = H / 2;
    },
    handleInput: () => {},
    updatePlayer: (player, dt, isDown, W, H) => {
        let targetX = W/4;
        player.x += (targetX - player.x) * 6 * dt;
        
        let accel = 5500;
        let maxSpd = 550;
        if (isDown) player.vy -= accel * dt; else player.vy += accel * dt;
        player.vy = window.MathUtils.clamp(player.vy, -maxSpd, maxSpd);
        player.y += player.vy * dt;
    },
    spawn: (obstacles, W, H, speed, game) => {
        let cycleTime = game ? game.cycleSys.timer : 0;
        
        // 0.5s safe delay before spanning any waves
        if (cycleTime < 0.5) return;
        
        // Gradually increase speed over 3 seconds (from 50% to 100% of base speed)
        let ramp = window.MathUtils.clamp((cycleTime - 0.5) / 3.0, 0, 1);
        let currentSpeed = speed * (0.5 + 0.5 * ramp);
        
        let th = game ? game.time : 0;
        let waveY = H/2 + Math.sin(th * 2.5) * (H/3);
        let gap = 240;
        obstacles.push({ x: W, y: 0, w: 60, h: waveY - gap/2, vx: -currentSpeed, vy: 0 });
        obstacles.push({ x: W, y: waveY + gap/2, w: 60, h: H, vx: -currentSpeed, vy: 0 });
    }
};
