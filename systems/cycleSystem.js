class CycleSystem {
    constructor(ui, audio) {
        this.ui = ui;
        this.audio = audio;
        
        // 8 unique palettes tailored for each cycle
        this.biomes = [
            { id: 'Gravity', bg: '#020202', fg: '#39ff14', name: 'sys_init' },
            { id: 'Orbit',   bg: '#000510', fg: '#00ffff', name: 'net_socket' },
            { id: 'Dash',    bg: '#100500', fg: '#ffaa00', name: 'mem_alloc' },
            { id: 'WallGap', bg: '#0a0015', fg: '#b026ff', name: 'auth_daemon' },
            { id: 'Platform',bg: '#050505', fg: '#ffff00', name: 'file_sys' },
            { id: 'Wave',    bg: '#000814', fg: '#0088ff', name: 'kernel_thread' },
            { id: 'Ice',     bg: '#0a1015', fg: '#aaddff', name: 'background_svc' },
            { id: 'HighIntensity',   bg: '#1a0000', fg: '#ff0033', name: 'KERNEL_PANIC' }
        ];

        this.processNames = [
            'BOOT_FAILURE', 'AUTH_DAEMON', 'MEMORY_LEAK', 
            'SEGMENTATION_FAULT', 'OUT_OF_MEMORY', 'KERNEL_PANIC'
        ];
        
        this.reset();
    }

    reset() {
        this.processCount = 1;
        this.speedMult = 1.0;
        this.cycleIdx = 0;
        this.timer = 0;
        this.duration = 15;
        this.applyBiome(0);
    }

    applyBiome(idx, isOverloadTransition = false, isSilentRandom = false) {
        this.cycleIdx = idx;
        this.current = this.biomes[idx];
        this.ui.updateColor(this.current.fg);
        this.ui.flash(this.current.fg);
        this.audio.modeSwitch();
        
        if (window.game && window.game.canvas && !isSilentRandom) {
            let hue = (this.processCount - 1) * 45 % 360;
            window.game.canvas.style.filter = `hue-rotate(${hue}deg)`;
        }
        
        if (isOverloadTransition) {
            this.ui.announceMode('SYSTEM_OVERLOAD.core', '#ff0033', false, true);
        } else if (!isSilentRandom) {
            this.announce();
        }

        if (window.game && window.game.modeSys) {
            window.game.modeSys.setMode(idx, this.current.id);
        }
    }

    announce() {
        let isBoss = (this.cycleIdx === 7);
        let formattedName = '';
        
        if (isBoss) {
            if (this.processCount > 6) {
                return; // suppress endless standard bosses
            } else {
                formattedName = `${this.processNames[this.processCount - 1]}.core`;
            }
        } else {
            formattedName = `${this.current.id.toUpperCase()}.env`;
        }
        
        this.ui.announceMode(formattedName, this.current.fg, isBoss, false);
    }

    update(dt) {
        this.timer += dt;
        let targetDur = this.processCount > 6 ? window.MathUtils.rand(4, 7) : this.duration;
        
        if (this.timer >= targetDur) {
            this.timer = 0;
            if (window.game && window.game.benchmarkModeLock) {
                // Loop the internal timer for internal mechanics (like Wave speed ramp) but do not transition modes
                return;
            }
            if (this.processCount > 6 && this.cycleIdx > 0) { // Keep transitioning randomly once overloaded
                this.speedMult += 0.02;
                let nextIdx = Math.floor(Math.random() * this.biomes.length);
                this.applyBiome(nextIdx, false, true);
            } else {
                this.nextCycle();
            }
        }

        // Glitch HUD and Canvas continuously in overload
        if (this.processCount > 6 && window.game) {
            if (Math.random() < 0.1) {
                let gX = window.MathUtils.rand(-4, 4);
                let gY = window.MathUtils.rand(-4, 4);
                this.ui.hud.style.transform = `translate(${gX}px, ${gY}px)`;
                setTimeout(() => { if(this.ui.hud) this.ui.hud.style.transform = 'none'; }, 50);
            }
            if (window.game.canvas && Math.random() < 0.05) {
                let rH = window.MathUtils.rand(0, 360);
                window.game.canvas.style.filter = `hue-rotate(${rH}deg) saturate(1.5)`;
            }
        }
    }

    nextCycle() {
        this.cycleIdx++;
        if (this.cycleIdx >= this.biomes.length) {
            this.cycleIdx = 0;
            this.processCount++;
            this.speedMult += 0.10; 
            
            this.ui.flash('#ffffff'); 
            
            if (window.game) {
                let cps = JSON.parse(localStorage.getItem('sp_checkpoints') || '[]');
                if (this.processCount <= 7 && !cps.some(c => c.process === this.processCount)) {
                    cps.push({
                        process: this.processCount,
                        score: window.game.score,
                        speedMult: this.speedMult
                    });
                    localStorage.setItem('sp_checkpoints', JSON.stringify(cps));
                }
            }
            
            if (this.processCount === 7) {
                this.applyBiome(0, true, false); // Start OVERLOAD!
                return;
            }
        }
        this.applyBiome(this.cycleIdx);
    }

    drawBg(ctx, W, H, time) {
        ctx.fillStyle = this.current.bg;
        ctx.fillRect(0, 0, W, H);
        
        ctx.strokeStyle = this.current.fg;
        ctx.globalAlpha = 0.05;
        
        let panSpeed = 150 * (1 + (this.speedMult - 1) * 0.5); 
        let pan = (time * panSpeed) % 60;
        
        if(this.current.id === 'HighIntensity') {
            if(Math.random() < 0.2) pan += window.MathUtils.rand(-10, 10);
            ctx.globalAlpha = 0.1;
        }

        ctx.beginPath();
        
        for(let y = 0; y < H; y += 40) { 
            ctx.moveTo(0, y); ctx.lineTo(W, y); 
        }
        
        for(let x = -pan; x < W; x += 80) { 
            if (this.current.id === 'HighIntensity' && Math.random() < 0.3) continue;
            ctx.moveTo(x, 0); ctx.lineTo(x, H); 
        }
        
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
}
window.CycleSystem = CycleSystem;
