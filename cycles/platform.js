window.Cycles = window.Cycles || {};

window.Cycles.Platform = {
    id: 'Platform',
    transition: (player, W, H) => {
        player.x = W / 4; // Locked X for auto-runner
        player.vx = 0;
        player.vy = 0;
        player.y = Math.min(player.y, H/2 - 100); 
        player.canDoubleJump = false;
        
        let startY = H/2 + 50;
        window.Cycles.Platform.lastPlatY = startY;
        
        let cycleScale = window.game && window.game.cycleSys ? window.game.cycleSys.speedMult : 1;
        let baseSpeed = 400 * (1 + (cycleScale - 1) * 0.1); 
        if (window.game && window.game.cycleSys && window.game.cycleSys.current.id === 'panic') {
            baseSpeed *= 1.4;
        }

        if (window.game && window.game.modeSys) {
             window.game.modeSys.obstacles.push({ type: 'plat', x: 0, y: startY, w: W * 1.5, h: 25, vx: -baseSpeed*0.9, vy: 0 });
        }
    },
    handleInput: (player, audio) => {
        if (player.grounded) {
            player.vy = -700;
            player.grounded = false;
            player.canDoubleJump = true;
            audio.jump();
        } else if (player.canDoubleJump) {
            player.vy = -600;
            player.canDoubleJump = false;
            audio.jump();
        }
    },
    updatePlayer: (player, dt, isDown, W, H) => {
        player.grounded = false; // Reset grounded state, collision will re-verify it
        
        // Auto-runner: Player x stays locked at W/4.
        // We gently interpolate in case they transitioned from far right.
        player.x += (W/4 - player.x) * 15 * dt; 
        
        player.vy += 1600 * dt;
        player.y += player.vy * dt;
    },
    spawn: (obstacles, W, H, speed) => {
        let last = window.Cycles.Platform.lastPlatY || H/2;
        let py = last + window.MathUtils.rand(-100, 100);
        py = window.MathUtils.clamp(py, 150, H - 100);
        window.Cycles.Platform.lastPlatY = py;
        
        // Ensure a guaranteed gap between platforms by controlling width based on speed
        let spawnDistance = speed * 0.9 * 0.5; // Roughly the distance traveled in 0.5s
        let platW = window.MathUtils.rand(150, spawnDistance * 1.5);
        platW = Math.max(150, Math.min(platW, W * 0.4)); // Cap width so jumps are required
        
        obstacles.push({ type: 'plat', x: W, y: py, w: platW, h: 25, vx: -speed*0.9, vy: 0 });
    }
};
