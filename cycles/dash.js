window.Cycles = window.Cycles || {};

window.Cycles.Dash = {
    id: 'Dash',
    transition: (player, W, H) => {
        player.vy = 0; player.vx = 0;
        player.x = W * 0.1; // Start left
        player.y = H / 2; // Clean reset
    },
    handleInput: (player, audio, parts, color, game) => {
        if (player.dashDur <= 0) {
            player.dashDur = 0.25; 
            audio.dash();
            parts.emit(player.x, player.y, color, 20, 'dash');
            game.screenShake = 10;
        }
    },
    updatePlayer: (player, dt, isDown, W, H) => {
        player.y += (H/2 - player.y) * 10 * dt; // Stay vertically centered

        // Simulating forward pressure pushing player backwards naturally
        if (player.dashDur > 0) {
            player.dashDur -= dt;
            player.x += 1200 * dt; // Dash forward
        } else {
            player.dashDur = 0;
            player.x -= 200 * dt; // Pushed back over time
            if (player.x < W * 0.1) player.x = W * 0.1; // Hard left limit
        }
    },
    spawn: (obstacles, W, H, speed) => {
        // Obstacles MUST align exactly with the player's path (Y = H/2)
        // Player must dash THROUGH them using the i-frames of the dash
        let h = 100;
        obstacles.push({ x: W, y: H/2 - h/2, w: 40, h: h, vx: -speed*1.6, vy: 0 });
    }
};
