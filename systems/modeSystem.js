class ModeSystem {
    constructor(ui) {
        this.ui = ui;
        
        this.modeKeys = ['Gravity', 'Orbit', 'Dash', 'WallGap', 'Platform', 'Wave', 'Ice', 'HighIntensity'];
        this.modeIdx = 0;
        this.spawnTimer = 0;
        
        this.obstacles = [];
    }

    reset() {
        this.modeIdx = 0;
        this.obstacles = [];
        this.spawnTimer = -1; // Wait 1s before spawning
    }

    get currentMode() { 
        return this.modeKeys[this.modeIdx]; 
    }

    setMode(idx, modeName) {
        this.modeIdx = idx;
        this.obstacles = []; 
        let transitionPause = 0.5;
        this.spawnTimer = -transitionPause; 

        if (!window.game) return;
        let p = window.game.player;
        let W = window.game.W;
        let H = window.game.H;

        if(window.Cycles[this.currentMode] && window.Cycles[this.currentMode].transition) {
            window.Cycles[this.currentMode].transition(p, W, H);
        }
        
        window.game.particles.emit(p.x, p.y, window.game.cycleSys.current.fg, 20);
    }

    update(dt, W, H, cycleSys, cycle) {

        let diffScale = 1 + (cycle - 1) * 0.10; // Smoother difficulty curve per process
        let baseSpeed = 400 * diffScale;
        let reactionTime = 0.7; 
        let minSpawnInterval = (baseSpeed * reactionTime) / baseSpeed; 
        
        if (this.spawnTimer >= 0) {
            let modeMult = 1.0;
            if (this.currentMode === 'Dash') modeMult = 1.6; 
            if (this.currentMode === 'Orbit') modeMult = 1.5; 
            if (this.currentMode === 'Wave') modeMult = 1.2; 
            if (this.currentMode === 'Gravity') modeMult = 1.3;
            if (this.currentMode === 'Platform') modeMult = 0.5;
            
            if (cycleSys.current.id === 'HighIntensity') {
                modeMult *= 0.6; // Higher frequency
                baseSpeed *= 1.4; // Huge velocity
            }
            
            // Raw calculated rate based on balancing
            let rawSpawnRate = Math.max(minSpawnInterval, 1.3 * modeMult / diffScale); 
            
            // RHYTHM LOCK: Snap spawn interval exactly to multiples of the 300ms audio clock loop
            let spawnRate = Math.max(0.3, Math.ceil(rawSpawnRate / 0.3) * 0.3);
            
            this.spawnTimer += dt;
            if (this.spawnTimer > spawnRate) {
                this.spawnTimer -= spawnRate; // Keep exact sub-frame mathematical precision
                
                if(window.Cycles[this.currentMode] && window.Cycles[this.currentMode].spawn) {
                    window.Cycles[this.currentMode].spawn(this.obstacles, W, H, baseSpeed, window.game);
                }
            }
        } else {
            this.spawnTimer += dt;
        }

        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            let o = this.obstacles[i];
            if (o.type === 'teleport') {
                o.timer += dt;
                if (o.timer >= o.warningDuration) {
                    o.isSolid = true;
                    // It becomes deadly but stationary, remove it after some time to avoid clutter
                    o.lifeTimer += dt;
                    if (o.lifeTimer > 2.0) {
                        this.obstacles.splice(i, 1);
                        continue;
                    }
                }
            } else if (o.type === 'orbit') {
                o.r -= o.speed * dt;
                if (o.r < 10) this.obstacles.splice(i, 1);
            } else {
                o.x += o.vx * dt;
                o.y += o.vy * dt;
                if(cycleSys.current.id === 'HighIntensity' && o.type === 'erratic' && Math.random()<0.1) o.y += window.MathUtils.rand(-15, 15);
                
                if (o.x < -o.w - 100 || o.x > W + 100 || o.y < -o.h - 100 || o.y > H + 100) {
                    this.obstacles.splice(i, 1);
                }
            }
        }
    }

    draw(ctx, color) {
        ctx.fillStyle = color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = color;

        for (let o of this.obstacles) {
            if (o.type === 'teleport') {
                if (!o.isSolid) {
                    // Draw warning (wireframe / transparent)
                    ctx.strokeStyle = '#ff0000';
                    ctx.lineWidth = 2;
                    ctx.setLineDash([5, 5]);
                    ctx.strokeRect(o.x, o.y, o.w, o.h);
                    ctx.setLineDash([]);
                    continue; // Do not draw solid
                } else {
                    ctx.fillStyle = color;
                    ctx.shadowBlur = 20;
                    ctx.shadowColor = color;
                }
            } else if (o.type === 'erratic') {
                if (window.game) o.y = o.baseY + Math.sin(window.game.time * 5 + o.timeOffset) * 100;
            }

            if (o.type === 'orbit') {
                if (!window.game) continue;
                let W = window.game.W; let H = window.game.H;
                let ox = W/2 + o.r * Math.cos(o.angle);
                let oy = H/2 + o.r * Math.sin(o.angle);
                ctx.beginPath();
                ctx.arc(ox, oy, o.w/2, 0, Math.PI*2);
                ctx.fill();
            } else {
                if (o.isWall) {
                    ctx.strokeStyle = color;
                    ctx.lineWidth = 2;
                    ctx.strokeRect(o.x, o.y, o.w, o.h);
                    
                    ctx.beginPath();
                    ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + o.w, o.y + o.h);
                    ctx.moveTo(o.x + o.w, o.y); ctx.lineTo(o.x, o.y + o.h);
                    ctx.stroke();
                } else {
                    ctx.fillRect(o.x, o.y, o.w, o.h);
                }
            }
        }
    }
}
window.ModeSystem = ModeSystem;
