window.Cycles.HighIntensity = {
    id: 'HighIntensity',
    transition: (player, W, H) => {
        player.vy = 0; player.vx = 0;
        player.x = W / 4;
        player.y = H / 2;
        player.dir = 1; 
    },
    handleInput: (player, audio, parts, color, game) => {
        const proc = game.cycleSys.processCount;
        if (proc === 1 || proc === 3) { // Lane-based bosses
            player.dir *= -1;
            audio.jump();
            parts.emit(player.x, player.y, color, 10);
        }
        // Mouse-followers (2, 4, 5, 6) don't need tap-input logic here
    },
    updatePlayer: (player, dt, isDown, W, H, cycleSys, parts) => {
        const game = window.game;
        const proc = cycleSys.processCount;
        
        if (proc === 1 || proc === 3) {
            // Precise Lane Control
            let targetX = W / 4;
            player.x += (targetX - player.x) * 6 * dt;
            
            // Smoother, more controllable vertical speed for "Lane" bosses
            let speed = (proc === 1) ? 1000 : 1400; 
            player.y += player.dir * speed * dt;
            
            player.y = window.MathUtils.clamp(player.y, player.size, H - player.size);
        } else {
            // Mouse Follower (Processes 2, 4, 5, 6)
            let lerpSpeed = 10;
            if (proc === 6) lerpSpeed = 15; // Sharper for panic
            
            player.x += (game.mouseX - player.x) * lerpSpeed * dt;
            player.y += (game.mouseY - player.y) * lerpSpeed * dt;
            
            // Stay in bounds
            player.x = window.MathUtils.clamp(player.x, player.size, W - player.size);
            player.y = window.MathUtils.clamp(player.y, player.size, H - player.size);
        }
    },
    spawn: (obstacles, W, H, speed, game) => {
        const proc = game.cycleSys.processCount;
        
        if (proc === 1) { // BOOT_FAILURE: Horizontal bars with clear gaps
            let y = window.MathUtils.rand(100, H - 100);
            let gap = 220;
            obstacles.push({ x: W, y: 0, w: 50, h: y - gap/2, vx: -speed * 0.8, vy: 0 });
            obstacles.push({ x: W, y: y + gap/2, w: 50, h: H, vx: -speed * 0.8, vy: 0 });
        } else if (proc === 2) { // AUTH_DAEMON: Expanding/Contracting rings
            let angle = Math.random() * Math.PI * 2;
            obstacles.push({ type: 'orbit', r: W * 0.6, angle: angle, w: 40, h: 40, speed: 500 });
        } else if (proc === 3) { // MEMORY_LEAK: Growing Pillars
            let x = W;
            let tall = window.MathUtils.rand(H * 0.3, H * 0.5);
            let isTop = Math.random() < 0.5;
            obstacles.push({ x: x, y: isTop ? 0 : H - tall, w: 80, h: tall, vx: -speed, vy: 0 });
        } else if (proc === 4) { // SEGMENTATION_FAULT: Twitchy erratic blocks
            let y = window.MathUtils.rand(100, H - 100);
            obstacles.push({ 
                type: 'erratic', x: W, y: y, baseY: y, w: 60, h: 60, 
                vx: -speed * 1.3, vy: 0, timeOffset: Math.random()*10 
            });
        } else if (proc === 5) { // OUT_OF_MEMORY: Chunky area denial
            let y = Math.random() < 0.5 ? 0 : H/2;
            obstacles.push({ x: W, y: y, w: 100, h: H/2, vx: -speed * 0.6, vy: 0 });
        } else { // KERNEL_PANIC: Chaotic mix
            let type = Math.floor(Math.random() * 3);
            if (type === 0) {
                obstacles.push({ x: W, y: window.MathUtils.rand(0, H-50), w: 30, h: 30, vx: -speed * 1.5, vy: 0 });
            } else if (type === 1) {
                let y = window.MathUtils.rand(100, H - 100);
                obstacles.push({ x: W, y: 0, w: 40, h: y - 80, vx: -speed, vy: 0 });
                obstacles.push({ x: W, y: y + 80, w: 40, h: H, vx: -speed, vy: 0 });
            } else {
                obstacles.push({ type: 'orbit', r: W * 0.5, angle: Math.random()*Math.PI*2, w: 40, h: 40, speed: 700 });
            }
        }
    }
};
