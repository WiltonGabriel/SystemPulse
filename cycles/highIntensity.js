window.Cycles.HighIntensity = {
    id: 'HighIntensity',
    transition: (player, W, H) => {
        player.vy = 0; player.vx = 0;
        player.x = W / 4;
        player.y = H / 2;
        player.dir = 1; 
        player.lane = 1; // 0 = top, 1 = middle, 2 = bottom

        // Ensure kernel panic warning variable is reset
        if (window.game && window.game.modeSys) {
            window.game.modeSys.kernelPanicControlMode = 'mouse';
            window.game.modeSys.kernelPanicWarningTimer = 0;
        }
    },
    handleInput: (player, audio, parts, color, game) => {
        const proc = game.cycleSys.processCount;
        let isLaneBased = (proc === 1 || proc === 3);

        if (proc === 6 && game.modeSys.kernelPanicControlMode === 'lane') {
            isLaneBased = true;
        }

        if (isLaneBased) { // Lane-based bosses
            player.lane = (player.lane + 1) % 3;
            audio.jump();
            parts.emit(player.x, player.y, color, 10);
        }
        // Mouse-followers (2, 4, 5, 6-mouse) don't need tap-input logic here
    },
    updatePlayer: (player, dt, isDown, W, H, cycleSys, parts) => {
        const game = window.game;
        const proc = cycleSys.processCount;
        
        let isLaneBased = (proc === 1 || proc === 3);
        if (proc === 6 && game.modeSys.kernelPanicControlMode === 'lane') {
            isLaneBased = true;
        }

        if (isLaneBased) {
            // Snap to horizontal lanes
            let targetX = W / 4;
            player.x = targetX; // Snap X
            
            let laneHeight = H / 3;
            let targetY = (player.lane * laneHeight) + (laneHeight / 2);

            player.y = targetY; // Snap Y instantly
            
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
        
        if (proc === 1) { // BOOT_FAILURE: Frantic lane swapping
            // Calculate progressively increasing speed based on game time (or process speed multiplier)
            let currentSpeed = speed * (1 + (game.time % 15) * 0.05); // Speed increases during the 15s cycle

            // Calculate progressively tighter gaps based on time
            let laneHeight = H / 3;
            // The obstacle is basically a block filling one lane.
            // We want the player to swap lanes to dodge it.
            // Let's spawn blocks that cover 1 or 2 lanes.

            let lanesToCover = Math.random() < 0.6 ? 1 : 2;

            if (lanesToCover === 1) {
                let lane = Math.floor(Math.random() * 3);
                obstacles.push({ x: W, y: lane * laneHeight, w: 60, h: laneHeight, vx: -currentSpeed, vy: 0 });
            } else {
                let startLane = Math.floor(Math.random() * 2); // 0 or 1
                obstacles.push({ x: W, y: startLane * laneHeight, w: 60, h: laneHeight * 2, vx: -currentSpeed, vy: 0 });
            }

        } else if (proc === 2) { // AUTH_DAEMON: Expanding/Contracting rings
            // Multiple rings closing in a tight spiral
            let numProjectiles = 6;
            let baseAngle = game.time * 2; // rotating spiral
            for(let i=0; i<numProjectiles; i++) {
                let angle = baseAngle + (i * (Math.PI * 2 / numProjectiles));
                obstacles.push({ type: 'orbit', r: W * 0.8, angle: angle, w: 30, h: 30, speed: speed * 0.8 });
            }
        } else if (proc === 3) { // MEMORY_LEAK: Growing Pillars
            // Top and bottom walls expand inward to crush lanes.
            // Spawning a massive block on either top or bottom lane (or both) that lasts for a bit
            let laneHeight = H / 3;
            let isTopCrush = Math.random() < 0.5;

            // To make it feel like "expanding walls", we spawn very wide, slow-moving obstacles
            // that basically act as temporary walls covering the top or bottom lane.
            let width = W * 0.8;
            if (isTopCrush) {
                obstacles.push({ x: W, y: 0, w: width, h: laneHeight, vx: -speed * 0.8, vy: 0 });
            } else {
                obstacles.push({ x: W, y: 2 * laneHeight, w: width, h: laneHeight, vx: -speed * 0.8, vy: 0 });
            }

            // Occasionally crush both top and bottom
            if (Math.random() < 0.3) {
                obstacles.push({ x: W, y: 0, w: width, h: laneHeight, vx: -speed * 0.8, vy: 0 });
                obstacles.push({ x: W, y: 2 * laneHeight, w: width, h: laneHeight, vx: -speed * 0.8, vy: 0 });
            }
        } else if (proc === 4) { // SEGMENTATION_FAULT: Twitchy erratic blocks
            // Teleporting blocks with visual warning
            let x = window.MathUtils.rand(100, W - 100);
            let y = window.MathUtils.rand(100, H - 100);
            let size = window.MathUtils.rand(60, 120);
            obstacles.push({ 
                type: 'teleport', x: x, y: y, w: size, h: size,
                vx: 0, vy: 0, timer: 0, warningDuration: 0.5, lifeTimer: 0, isSolid: false
            });
        } else if (proc === 5) { // OUT_OF_MEMORY: Chunky area denial
            // Massive blocks cover 90% of screen, leaving tiny safe zones.
            let safeZoneSize = 100; // tiny safe zone
            let safeX = window.MathUtils.rand(safeZoneSize, W - safeZoneSize);
            let safeY = window.MathUtils.rand(safeZoneSize, H - safeZoneSize);

            // To create a safe zone at (safeX, safeY), spawn 4 massive blocks around it using teleport warning
            // Left block
            obstacles.push({ type: 'teleport', x: 0, y: 0, w: safeX - safeZoneSize/2, h: H, vx: 0, vy: 0, timer: 0, warningDuration: 0.8, lifeTimer: 0, isSolid: false });
            // Right block
            obstacles.push({ type: 'teleport', x: safeX + safeZoneSize/2, y: 0, w: W - (safeX + safeZoneSize/2), h: H, vx: 0, vy: 0, timer: 0, warningDuration: 0.8, lifeTimer: 0, isSolid: false });
            // Top block
            obstacles.push({ type: 'teleport', x: safeX - safeZoneSize/2, y: 0, w: safeZoneSize, h: safeY - safeZoneSize/2, vx: 0, vy: 0, timer: 0, warningDuration: 0.8, lifeTimer: 0, isSolid: false });
            // Bottom block
            obstacles.push({ type: 'teleport', x: safeX - safeZoneSize/2, y: safeY + safeZoneSize/2, w: safeZoneSize, h: H - (safeY + safeZoneSize/2), vx: 0, vy: 0, timer: 0, warningDuration: 0.8, lifeTimer: 0, isSolid: false });

        } else { // KERNEL_PANIC: Chaotic mix
            // Randomly switch control schemes
            if (!game.modeSys.kernelPanicWarningTimer) game.modeSys.kernelPanicWarningTimer = 0;

            // Switch every ~4-6 seconds, roughly (handled via spawn rate)
            if (Math.random() < 0.1) {
                // Time to switch
                let newMode = game.modeSys.kernelPanicControlMode === 'mouse' ? 'lane' : 'mouse';
                game.modeSys.kernelPanicControlMode = newMode;

                // Flash warning
                game.ui.flash('#ff0000');
                game.ui.announceMode('CONTROL SHIFT', '#ff0000', false, false);
            }

            // Spawn a mix of teleporting blocks and giant blocks
            let type = Math.floor(Math.random() * 2);
            if (type === 0) {
                // Teleporting blocks with visual warning
                let x = window.MathUtils.rand(100, W - 100);
                let y = window.MathUtils.rand(100, H - 100);
                let size = window.MathUtils.rand(80, 150);
                obstacles.push({
                    type: 'teleport', x: x, y: y, w: size, h: size,
                    vx: 0, vy: 0, timer: 0, warningDuration: 0.4, lifeTimer: 0, isSolid: false
                });
            } else {
                // Massive blocks
                let safeZoneSize = 150;
                let safeX = window.MathUtils.rand(safeZoneSize, W - safeZoneSize);
                let safeY = window.MathUtils.rand(safeZoneSize, H - safeZoneSize);

                // Top block
                obstacles.push({ type: 'teleport', x: safeX - safeZoneSize/2, y: 0, w: safeZoneSize, h: safeY - safeZoneSize/2, vx: 0, vy: 0, timer: 0, warningDuration: 0.6, lifeTimer: 0, isSolid: false });
                // Bottom block
                obstacles.push({ type: 'teleport', x: safeX - safeZoneSize/2, y: safeY + safeZoneSize/2, w: safeZoneSize, h: H - (safeY + safeZoneSize/2), vx: 0, vy: 0, timer: 0, warningDuration: 0.6, lifeTimer: 0, isSolid: false });
            }
        }
    }
};
