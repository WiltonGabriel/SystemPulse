class AudioSystem {
    constructor() {
        this.ctx = null;
        this.enabled = localStorage.getItem('ns_music') !== 'false';
        this.musicInterval = null;
        this.notes = [220, 261.63, 329.63, 392.00, 440, 523.25]; // A min pentatonic
        this.noteIdx = 0;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if(AudioContext) this.ctx = new AudioContext();
        }
        if(this.ctx && this.ctx.state === 'suspended' && this.enabled) {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        localStorage.setItem('ns_music', this.enabled);
        if (this.enabled && this.ctx) {
            this.ctx.resume();
            if(window.game && window.gameState === 'PLAYING') this.startMusic();
        } else {
            this.stopMusic();
        }
        return this.enabled;
    }

    playSfx(freq, type='square', duration=0.1, vol=0.05) {
        if(!this.enabled || !this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch(e){}
    }

    startMusic() {
        if (!this.enabled || this.musicInterval || !this.ctx) return;
        this.musicInterval = setInterval(() => {
            if(window.game && window.game.paused) return;
            let speedMult = window.game && window.game.cycleSys ? window.game.cycleSys.speedMult : 1;
            let freq = this.notes[this.noteIdx % this.notes.length];
            
            if (speedMult >= 1.3) {
                // Intense layer
                this.playSfx(freq * speedMult, 'sawtooth', 0.1, 0.05);
                this.playSfx((freq * 0.5) * speedMult, 'square', 0.15, 0.04); // Bassline
            } else {
                // Calm layer
                this.playSfx(freq * speedMult, 'square', 0.15, 0.03);
            }
            
            this.noteIdx += Math.floor(window.MathUtils.rand(1, 3));
        }, 300); // Rhythmic 300ms lock
    }

    stopMusic() {
        clearInterval(this.musicInterval);
        this.musicInterval = null;
    }

    jump() { this.playSfx(600, 'sine', 0.1, 0.05); }
    dash() { this.playSfx(800, 'triangle', 0.2, 0.08); }
    die() { this.playSfx(100, 'sawtooth', 0.5, 0.2); }
    modeSwitch() { this.playSfx(400, 'square', 0.3, 0.1); }
}

window.AudioSystem = AudioSystem;
