window.Cycles = window.Cycles || {};

window.Cycles.Orbit = {
    id: 'Orbit',
    transition: (player, W, H) => {
        player.vy = 0; player.vx = 0;
    },
    handleInput: (player, audio) => {
        player.dir *= -1;
        audio.jump();
    },
    updatePlayer: (player, dt, isDown, W, H, cycleSys) => {
        let speed = 3.5 * cycleSys.speedMult;
        player.angle += player.dir * speed * dt;
        player.x = W/2 + 150 * Math.cos(player.angle);
        player.y = H/2 + 150 * Math.sin(player.angle);
    },
    spawn: (obstacles, W, H, speed) => {
        let angle = Math.random() * Math.PI * 2;
        obstacles.push({ type: 'orbit', angle, r: Math.max(W, H)/1.2, speed: speed * 0.8, w: 25 });
    }
};
