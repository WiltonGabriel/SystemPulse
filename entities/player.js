class Player {
    constructor() {
        this.reset(window.innerWidth, window.innerHeight);
        this.trailTimer = 0;
    }

    reset(W, H) {
        this.x = W/4; this.y = H/2;
        this.vx = 0; this.vy = 0;
        this.dir = 1; this.angle = 0;
        this.size = 14;
        this.dashDur = 0;
        this.gracePeriod = 0;
    }

    handleInput(modeStr, audio, parts, color, game) {
        if(window.Cycles && window.Cycles[modeStr] && window.Cycles[modeStr].handleInput) {
            window.Cycles[modeStr].handleInput(this, audio, parts, color, game);
        }
    }

    update(dt, isDown, modeStr, cycleSys, W, H, parts) {
        if(window.Cycles && window.Cycles[modeStr] && window.Cycles[modeStr].updatePlayer) {
            window.Cycles[modeStr].updatePlayer(this, dt, isDown, W, H, cycleSys, parts);
        }
        
        if (this.gracePeriod > 0) {
            this.gracePeriod -= dt;
        }
        
        this.trailTimer -= dt;
        if (this.trailTimer <= 0) {
            parts.emit(this.x, this.y, cycleSys.current.fg, 1, 'trail');
            this.trailTimer = 0.05;
        }
    }

    draw(ctx, color) {
        ctx.fillStyle = this.dashDur > 0 ? '#fff' : color;
        ctx.shadowBlur = this.dashDur > 0 ? 30 : 15;
        
        let isGrace = this.gracePeriod > 0;
        if (isGrace) {
            ctx.globalAlpha = 0.6;
            if (Math.floor(this.gracePeriod * 15) % 2 === 0) {
                ctx.fillStyle = '#fff';
            }
        }
        
        ctx.shadowColor = ctx.fillStyle;
        
        let cycleScale = window.game && window.game.cycleSys ? window.game.cycleSys.speedMult : 1;
        let pRate = 8 * cycleScale; // pulse rate
        let pAmp = 2.5 * cycleScale; // pulse amplitude
        let animatedSize = this.size + Math.sin(window.performance.now() * 0.001 * pRate) * pAmp;
        animatedSize = Math.max(8, animatedSize); // Don't go too small
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, animatedSize, 0, Math.PI*2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Render skin geometry inside player
        if (window.game && window.game.ui && window.game.ui.selectedSkin !== undefined) {
            let skinIdx = window.game.ui.selectedSkin;
            if (skinIdx > 0) {
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 2;
                ctx.beginPath();
                if(skinIdx === 1) { // Process 1
                    ctx.moveTo(this.x - 4, this.y); ctx.lineTo(this.x + 4, this.y);
                    ctx.moveTo(this.x, this.y - 4); ctx.lineTo(this.x, this.y + 4);
                } else if (skinIdx === 2) { // Process 2
                    ctx.arc(this.x, this.y, 4, 0, Math.PI*2);
                } else if (skinIdx === 3) {
                    ctx.rect(this.x - 3, this.y - 3, 6, 6);
                } else if (skinIdx === 4) {
                    ctx.moveTo(this.x - 4, this.y - 4); ctx.lineTo(this.x + 4, this.y + 4);
                    ctx.moveTo(this.x - 4, this.y + 4); ctx.lineTo(this.x + 4, this.y - 4);
                } else if (skinIdx === 5) {
                    ctx.moveTo(this.x - 4, this.y + 4); ctx.lineTo(this.x, this.y - 4); ctx.lineTo(this.x + 4, this.y + 4);
                } else if (skinIdx >= 6) {
                    ctx.arc(this.x, this.y, 2, 0, Math.PI*2);
                    ctx.arc(this.x, this.y, 6, 0, Math.PI*2);
                }
                ctx.stroke();
            }
        }

        if (isGrace) {
            ctx.globalAlpha = 1.0;
        }
    }
}
window.Player = Player;
