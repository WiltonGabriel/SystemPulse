window.Cycles = window.Cycles || {};

window.Cycles.Ice = {
    id: 'Ice',
    transition: (player, W, H) => {
        player.x = W/2; player.y = H/2; 
        player.vx = 400; player.vy = 400; 
    },
    handleInput: (player, audio, parts, color, game) => {
        let speed = Math.abs(player.vx);
        if (game.isRightClick) {
            player.vx = speed;
        } else {
            player.vx = -speed;
        }
        audio.jump();
    },
    updatePlayer: (player, dt, isDown, W, H) => {
        player.x += player.vx * dt;
        if(player.x < player.size) { player.x = player.size; player.vx *= -1; }
        if(player.x > W - player.size) { player.x = W - player.size; player.vx *= -1; }
        
        player.y += player.vy * dt;
        if (player.y < player.size) { player.y = player.size; player.vy *= -1; }
        if (player.y > H - player.size) { player.y = H - player.size; player.vy *= -1; }
    },
    spawn: (obstacles, W, H, speed) => {
        let side = Math.floor(Math.random()*4);
        let w = window.MathUtils.rand(50, 80);
        let ox = side===0 ? W : side===2 ? -w : window.MathUtils.rand(0,W);
        let oy = side===1 ? H : side===3 ? -w : window.MathUtils.rand(0,H);
        let ovx = side===0 ? -speed : side===2 ? speed : 0;
        let ovy = side===1 ? -speed : side===3 ? speed : 0;
        obstacles.push({ x: ox, y: oy, w, h: w, vx: ovx*0.7, vy: ovy*0.7 });
    }
};
