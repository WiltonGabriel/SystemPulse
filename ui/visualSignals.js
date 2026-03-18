class VisualSignals {
    constructor(ui) {
        this.ui = ui;
        this.modeText = ui.modeText;
        this.flashEl = ui.flashEl;
    }

    announceMode(name, color, isBoss = false, isOverload = false) {
        if (isOverload) {
            this.modeText.style.color = '#ff0033';
            this.modeText.style.opacity = 1;

            this.modeText.innerText = '> system overload detected...';
            setTimeout(() => { this.modeText.innerText = '> stabilizing failed...'; }, 600);
            setTimeout(() => { this.modeText.innerText = '> entering fallback loop...'; }, 1200);

            setTimeout(() => {
                this.modeText.innerText = `${name}`;
                this.modeText.style.color = '#ffaa00';
                this.modeText.style.textShadow = `0 0 20px #ffaa00, 2px -2px 0 #fff`;
                
                let flickers = 0;
                let flickerInt = setInterval(() => {
                    this.modeText.style.opacity = Math.random() > 0.3 ? 1 : 0.2;
                    this.modeText.style.transform = `scale(${window.MathUtils.rand(0.9, 1.1)}) rotate(${window.MathUtils.rand(-2, 2)}deg)`;
                    flickers++;
                    if (flickers > 20) {
                        clearInterval(flickerInt);
                        this.modeText.style.opacity = 0;
                        this.modeText.style.transform = 'none';
                    }
                }, 100);
            }, 1800);

        } else if (isBoss) {
            this.modeText.style.color = '#fff';
            this.modeText.style.opacity = 1;
            
            // Glitchy terminal typing sequence
            this.modeText.innerText = '> dumping memory...';
            setTimeout(() => { this.modeText.innerText = '> entering core state...'; }, 600);
            setTimeout(() => { this.modeText.innerText = '> process unstable...'; }, 1200);
            
            setTimeout(() => {
                this.modeText.innerText = `${name}`;
                this.modeText.style.color = color;
                this.modeText.style.textShadow = `0 0 15px ${color}, 2px 2px 0 #fff`;
                this.modeText.style.marginLeft = `${window.MathUtils.rand(-5, 5)}px`; // Glitch offset
                
                // Quick flicker effect
                let flickers = 0;
                let flickerInt = setInterval(() => {
                    this.modeText.style.opacity = Math.random() > 0.5 ? 1 : 0.3;
                    this.modeText.style.marginLeft = `${window.MathUtils.rand(-5, 5)}px`;
                    flickers++;
                    if (flickers > 10) {
                        clearInterval(flickerInt);
                        this.modeText.style.opacity = 1;
                        this.modeText.style.marginLeft = '0px';
                        
                        // Fade out normally
                        setTimeout(() => { this.modeText.style.opacity = 0; }, 2000);
                    }
                }, 50);
                
            }, 1800);

        } else {
            this.modeText.innerText = `${name}`;
            this.modeText.style.color = color;
            this.modeText.style.textShadow = `0 0 10px ${color}`;
            this.modeText.style.opacity = 1;
            setTimeout(() => { this.modeText.style.opacity = 0; }, 2000);
        }
    }

    flash(color = '#fff') {
        this.flashEl.style.background = color;
        this.flashEl.style.transition = 'none';
        this.flashEl.style.opacity = 1;
        void this.flashEl.offsetWidth; // force reflow
        this.flashEl.style.transition = 'opacity 0.6s ease-out';
        this.flashEl.style.opacity = 0;
    }
}
window.VisualSignals = VisualSignals;
