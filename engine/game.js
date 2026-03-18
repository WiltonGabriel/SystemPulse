class GameEngine {
    constructor() {
        this.canvas = document.getElementById('game');
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        
        this.audio = new window.AudioSystem();
        this.ui = new window.UISystem(this.audio);
        this.particles = new window.ParticleSystem();
        this.cycleSys = new window.CycleSystem(this.ui, this.audio);
        this.modeSys = new window.ModeSystem(this.ui);
        this.player = new window.Player();

        window.gameState = 'MENU'; 
        this.paused = false;
        
        this.time = 0;
        this.score = 0;
        this.screenShake = 0;
        this.transitionFreeze = 0;

        this.isDown = false;
        this.wasDown = false;
        this.isRightClick = false;
        this.wasRightClick = false;
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        this.bindInput();
        
        this.ui.showScreen('MENU'); 
    }

    resize() {
        this.W = this.canvas.width = window.innerWidth;
        this.H = this.canvas.height = window.innerHeight;
    }

    bindInput() {
        const down = (e) => {
            if(e.target.closest('button')) return;
            if(e.cancelable) e.preventDefault(); 
            this.isDown = true; 
            if (e.button === 2) {
                this.isRightClick = true;
            } else if (e.touches) {
                // If touching on the right half of the screen
                if (e.touches[0].clientX > this.W / 2) {
                    this.isRightClick = true;
                } else {
                    this.isRightClick = false;
                }
            } else {
                this.isRightClick = false;
            }
        };
        const up = (e) => {
            if(e.target.closest('button')) return;
            if(e.cancelable) e.preventDefault(); 
            this.isDown = false; 
            if (e.button === 2) {
                this.isRightClick = false;
            } else if (e.touches) {
                if (e.changedTouches[0].clientX > this.W / 2) {
                    this.isRightClick = false;
                }
            } else {
                this.isRightClick = false;
            }
        };
        const keydown = (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (!e.repeat) this.togglePause();
            }
        };
        const keyup = (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
            }
        };
        
        const move = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            this.mouseX = clientX - rect.left;
            this.mouseY = clientY - rect.top;
        };
        
        window.addEventListener('mousedown', down);
        window.addEventListener('mouseup', up);
        window.addEventListener('mousemove', move);
        window.addEventListener('touchstart', (e) => { move(e); down(e); }, {passive: false});
        window.addEventListener('touchend', up, {passive: false});
        window.addEventListener('touchmove', (e) => { move(e); if(e.cancelable) e.preventDefault(); }, {passive: false});
        window.addEventListener('contextmenu', (e) => { e.preventDefault(); });
        window.addEventListener('keydown', keydown);
        window.addEventListener('keyup', keyup);
    }

    start() {
        window.gameState = 'PLAYING';
        this.paused = false;
        this.score = 0;
        this.time = 0;
        this.screenShake = 0;
        this.activeCheckpoint = null; // Clear checkpoint
        
        this.particles.clear();
        this.cycleSys.reset();
        this.cycleSys.processCount = 1; // Explicitly ensure process resets
        this.cycleSys.speedMult = 1.0;  // Explicitly ensure speed resets
        if (this.canvas) {
            this.canvas.style.filter = `hue-rotate(0deg)`; // Reset color filter
        }
        this.modeSys.reset();
        
        if (this.benchmarkModeLock) {
            let mIdx = this.modeSys.modeKeys.indexOf(this.benchmarkModeLock);
            this.modeSys.setMode(mIdx, this.benchmarkModeLock);
            this.cycleSys.cycleIdx = mIdx % this.cycleSys.biomes.length;
            this.cycleSys.current = this.cycleSys.biomes[this.cycleSys.cycleIdx];
        }
        
        this.player.reset(this.W, this.H);
        this.player.gracePeriod = 1.0; // Guaranteed safe start
        this.transitionFreeze = 0.2; // Brief orientation pause
        
        this.ui.showScreen('PLAYING');
        this.audio.startMusic();
    }

    startFromCheckpoint(cp) {
        window.gameState = 'PLAYING';
        this.paused = false;
        this.score = cp.score;
        this.time = 0;
        this.screenShake = 0;
        this.activeCheckpoint = cp; // Store for rebooting
        
        this.particles.clear();
        this.cycleSys.reset();
        
        this.cycleSys.processCount = cp.process;
        this.cycleSys.speedMult = cp.speedMult;
        
        if (this.canvas) {
            let hue = (this.cycleSys.processCount - 1) * 45 % 360;
            this.canvas.style.filter = `hue-rotate(${hue}deg)`;
        }

        this.modeSys.reset();
        this.player.reset(this.W, this.H);
        this.player.gracePeriod = 1.0; // Guaranteed safe restart
        this.transitionFreeze = 0.2; // Brief orientation pause
        
        this.ui.showScreen('PLAYING');
        this.audio.startMusic();
    }

    togglePause() {
        if(window.gameState === 'GAME_OVER' || window.gameState === 'MENU') return;
        
        this.paused = !this.paused;
        if (this.paused) {
            window.gameState = 'PAUSED';
            this.ui.showScreen('PAUSED');
            this.audio.stopMusic();
        } else {
            window.gameState = 'PLAYING';
            this.ui.showScreen('PLAYING');
            this.audio.startMusic();
        }
    }

    die() {
        if(window.gameState === 'GAME_OVER' || window.gameState === 'DEAD_FREEZE') return;
        window.gameState = 'DEAD_FREEZE';
        this.audio.stopMusic();
        this.audio.die();
        
        this.screenShake = 30; // Glitch hit
        this.ui.flash('#ff0033');
        
        setTimeout(() => {
            window.gameState = 'GAME_OVER';
            this.screenShake = 40;
            this.ui.saveStats(this.score, this.cycleSys.processCount);
            this.ui.showScreen('GAME_OVER', this.score, this.cycleSys.processCount);
            this.particles.emit(this.player.x, this.player.y, '#fff', 50, 'burst');
        }, 150); // 0.15s impact freeze
    }

    update(dt) {
        if (!this.paused) {
            if (this.screenShake > 0) {
                this.screenShake -= dt * 60;
                if(this.screenShake < 0) this.screenShake = 0;
            }
        }

        this.particles.update(dt);

        if (window.gameState !== 'PLAYING' || this.paused) {
            this.wasDown = this.isDown;
            return;
        }

        if (this.transitionFreeze > 0) {
            this.transitionFreeze -= dt;
            this.wasDown = this.isDown;
            return; // Soft pause objects during transitions
        }

        this.time += dt;
        
        this.score += dt * this.cycleSys.speedMult * 10; 
        this.ui.updateScore(this.score, this.cycleSys.processCount);

        let justClicked = this.isDown && !this.wasDown;
        if (justClicked) {
            this.screenShake = Math.max(this.screenShake, 5); // Micro pulse input feedback
            this.player.handleInput(this.modeSys.currentMode, this.audio, this.particles, this.cycleSys.current.fg, this);
        }

        // Detect transition trigger from CycleSystem wrapper
        let oldIdx = this.cycleSys.cycleIdx;
        this.cycleSys.update(dt);
        
        if (this.cycleSys.cycleIdx !== oldIdx && oldIdx !== undefined) {
            this.transitionFreeze = 0.2; // Pause 0.2s on switch
            this.screenShake = 15; // Subtle glitch effect
            this.player.gracePeriod = 1.0; // 1-second invincible safe-buffer
        }

        this.modeSys.update(dt, this.W, this.H, this.cycleSys, this.cycleSys.processCount); // Using processCount as cycle
        this.player.update(dt, this.isDown, this.modeSys.currentMode, this.cycleSys, this.W, this.H, this.particles);
        
        window.CollisionSystem.check(this.player, this.modeSys, this.W, this.H, () => this.die(), this.particles, this.audio, this.cycleSys.current.fg);
        
        this.wasDown = this.isDown;
        this.wasRightClick = this.isRightClick;
    }

    draw() {
        this.cycleSys.drawBg(this.ctx, this.W, this.H, this.time);

        this.ctx.save();
        if (this.screenShake > 0) {
            let dx = window.MathUtils.rand(-this.screenShake, this.screenShake);
            let dy = window.MathUtils.rand(-this.screenShake, this.screenShake);
            this.ctx.translate(dx, dy);
        }

        this.particles.draw(this.ctx);
        this.modeSys.draw(this.ctx, this.cycleSys.current.fg);
        
        if (window.gameState === 'PLAYING') {
            this.player.draw(this.ctx, this.cycleSys.current.fg);
        }

        this.ctx.restore();
    }
}
window.GameEngine = GameEngine;
