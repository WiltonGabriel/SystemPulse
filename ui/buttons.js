class Buttons {
    constructor(audio, ui) {
        this.audio = audio;
        this.ui = ui;
        
        this.container = document.getElementById('btn-container');
        
        this.btnMusic = document.createElement('button');
        this.btnMusic.className = 'icon-btn';
        this.btnMusic.title = 'Toggle Music';
        
        this.btnPause = document.createElement('button');
        this.btnPause.className = 'icon-btn';
        this.btnPause.title = 'Pause Game';
        this.btnPause.innerText = '⏸';
        
        this.container.appendChild(this.btnMusic);
        this.container.appendChild(this.btnPause);

        this.updateMusicBtn();
        this.bindEvents();
    }

    bindEvents() {
        this.btnMusic.addEventListener('click', (e) => {
            e.stopPropagation();
            this.audio.toggle();
            this.updateMusicBtn();
        });

        this.btnPause.addEventListener('click', (e) => {
            e.stopPropagation();
            if(window.game && (window.gameState === 'PLAYING' || window.gameState === 'PAUSED')) {
                window.game.togglePause();
            }
        });
    }

    updateMusicBtn() {
        this.btnMusic.innerText = this.audio.enabled ? '🎵' : '🔇';
        this.btnMusic.style.opacity = this.audio.enabled ? '1' : '0.5';
    }
}
window.Buttons = Buttons;
