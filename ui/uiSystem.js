class UISystem {
    constructor(audio) {
        this.audio = audio;
        
        this.hud = document.getElementById('hud');
        this.overlay = document.getElementById('screen-overlay');
        this.titleText = document.getElementById('titleText');
        this.subtitleText = document.getElementById('subtitleText');
        this.scoreText = document.getElementById('scoreText');
        this.btnAction = document.getElementById('btnAction');
        this.finalScoreDisplay = document.getElementById('finalScoreDisplay');
        this.maxProcessDisplay = document.getElementById('maxProcessDisplay');
        
        this.btnContinue = document.getElementById('btnContinue');
        this.btnBackToMenu = document.getElementById('btnBackToMenu');
        this.btnSkins = document.getElementById('btnSkins');
        
        this.skinsList = document.getElementById('skinsList');
        this.skinsContainer = document.getElementById('skinsContainer');
        this.btnCancelSkins = document.getElementById('btnCancelSkins');
        
        this.benchmarkList = document.getElementById('benchmarkList');
        this.benchmarkContainer = document.getElementById('benchmarkContainer');
        this.btnCancelBenchmark = document.getElementById('btnCancelBenchmark');
        this.bottomRightMenu = document.getElementById('bottom-right-menu');
        this.btnReset = document.getElementById('btnReset');
        this.btnCycles = document.getElementById('btnCycles');
        
        this.processList = document.getElementById('processList');
        this.processContainer = document.getElementById('processContainer');
        this.btnCancelContinue = document.getElementById('btnCancelContinue');
        
        this.scoreEl = document.getElementById('score');
        this.bestEl = document.getElementById('best');
        this.cycleEl = document.getElementById('cycle');
        
        this.modeText = document.getElementById('modeText');
        this.flashEl = document.getElementById('flash');
        
        this.signals = new window.VisualSignals(this);
        this.buttons = new window.Buttons(audio, this);
        
        this.bestScore = localStorage.getItem('sp_best') || 0;
        this.maxProcess = localStorage.getItem('sp_maxproc') || 1;
        this.selectedSkin = localStorage.getItem('sp_skin') ? parseInt(localStorage.getItem('sp_skin'), 10) : 0;
        
        this.bestEl.innerText = Math.floor(this.bestScore);
        
        this.bindEvents();
    }

    bindEvents() {
        this.btnAction.addEventListener('click', (e) => {
            e.stopPropagation();
            this.audio.init();
            if(window.game) {
                if(window.gameState === 'MENU') {
                    window.game.benchmarkModeLock = null; // Clear lock only on fresh start from menu
                    window.game.start();
                } else if(window.gameState === 'GAME_OVER') {
                    if (window.game.activeCheckpoint) {
                        window.game.startFromCheckpoint(window.game.activeCheckpoint);
                    } else {
                        window.game.start(); // Retain lock if respawning in benchmark mode
                    }
                } else if(window.gameState === 'PAUSED') {
                    window.game.togglePause();
                }
            }
        });

        this.btnBackToMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            this.audio.init();
            if (window.game) {
                window.game.paused = false;
                window.gameState = 'MENU';
                window.game.benchmarkModeLock = null;
                window.game.screenShake = 0;
                this.showScreen('MENU');
            }
        });

        this.btnContinue.addEventListener('click', (e) => {
            e.stopPropagation();
            this.audio.init();
            this.showProcessList();
        });
        
        this.btnSkins.addEventListener('click', (e) => {
            e.stopPropagation();
            this.audio.init();
            this.showSkinsList();
        });
        
        this.btnCancelSkins.addEventListener('click', (e) => {
            e.stopPropagation();
            this.skinsList.classList.add('hidden');
        });

        if (this.btnCancelBenchmark) {
            this.btnCancelBenchmark.addEventListener('click', (e) => {
                e.stopPropagation();
                this.benchmarkList.classList.add('hidden');
            });
        }
        
        if (this.btnCycles) {
            this.btnCycles.addEventListener('click', (e) => {
                e.stopPropagation();
                this.audio.init();
                this.showBenchmarkList();
            });
        }
        
        if (this.btnReset) {
            this.btnReset.addEventListener('click', (e) => {
                e.stopPropagation();
                let conf = prompt("WARNING: This will delete all local progress and checkpoints.\\nType 'System Pulse' to confirm factory wipe:");
                if (conf === "System Pulse") {
                    localStorage.clear();
                    window.location.reload();
                }
            });
        }
        
        this.btnCancelContinue.addEventListener('click', (e) => {
            e.stopPropagation();
            this.processList.classList.add('hidden');
        });

        // Dev Controls
        const btnDevSkipCyc = document.getElementById('devSkipCycle');
        if (btnDevSkipCyc) {
            btnDevSkipCyc.addEventListener('click', (e) => {
                e.stopPropagation();
                if(window.game && window.gameState === 'PLAYING' && window.game.cycleSys) {
                    window.game.cycleSys.timer = 999;
                }
            });
        }
        
        const btnDevSkipProc = document.getElementById('devSkipProcess');
        if (btnDevSkipProc) {
            btnDevSkipProc.addEventListener('click', (e) => {
                e.stopPropagation();
                if(window.game && window.gameState === 'PLAYING' && window.game.cycleSys) {
                    window.game.cycleSys.cycleIdx = window.game.cycleSys.biomes.length - 1;
                    window.game.cycleSys.timer = 999;
                }
            });
        }
    }

    updateColor(hex) {
        document.documentElement.style.setProperty('--primary', hex);
    }

    updateScore(score, processCount) {
        this.scoreEl.innerText = Math.floor(score);
        this.cycleEl.innerText = processCount;
    }

    saveStats(score, processCount) {
        if (window.game && window.game.benchmarkModeLock) {
            let key = 'sp_best_' + window.game.benchmarkModeLock;
            let currentBest = localStorage.getItem(key) || 0;
            if (score > currentBest) {
                localStorage.setItem(key, score);
            }
            return; // Sandbox scores to prevent contaminating global process progression
        }

        let dirty = false;
        if (score > this.bestScore) {
            this.bestScore = score;
            localStorage.setItem('sp_best', this.bestScore);
            this.bestEl.innerText = Math.floor(this.bestScore);
            dirty = true;
        }
        if (processCount > this.maxProcess) {
            this.maxProcess = processCount;
            localStorage.setItem('sp_maxproc', this.maxProcess);
            dirty = true;
        }
    }

    showScreen(state, score = 0, processCount = 1) {
        if (state === 'PLAYING') {
            this.overlay.classList.add('hidden');
            this.hud.classList.remove('hidden');
            this.scoreText.classList.add('hidden');
            if (this.bottomRightMenu) this.bottomRightMenu.classList.add('hidden');
        } 
        else if (state === 'GAME_OVER') {
            this.overlay.classList.remove('hidden');
            this.hud.classList.add('hidden');
            this.titleText.innerText = "KERNEL PANIC";
            this.titleText.style.color = "#ff0033";
            this.titleText.style.textShadow = "0 0 20px #ff0033";
            
            const messages = [
                "Segmentation fault (core dumped)",
                "Out of memory: Kill process",
                "System halted",
                "Unexpected kernel mode trap"
            ];
            const subs = [
                "Fatal exception at 0x00000000",
                "Process killed due to memory violation",
                "Hardware failure detected",
                "Core dump initiated"
            ];
            let mainMsg = messages[Math.floor(Math.random() * messages.length)];
            let subMsg = subs[Math.floor(Math.random() * subs.length)];
            this.subtitleText.innerHTML = `${mainMsg}<br><span style="font-size:0.6em; opacity:0.7">${subMsg}</span>`;
            
            this.scoreText.classList.remove('hidden');
            
            this.finalScoreDisplay.innerText = `TERMINATED AFTER: ${Math.floor(score)}s`;
            if (window.game && window.game.benchmarkModeLock) {
                let key = 'sp_best_' + window.game.benchmarkModeLock;
                let bBest = localStorage.getItem(key) || 0;
                this.maxProcessDisplay.innerText = `PEAK BENCHMARK: ${Math.floor(bBest)}s`;
            } else {
                this.maxProcessDisplay.innerText = `MAX PROCESS: ${this.maxProcess}  (CURRENT: ${processCount})`;
            }
            
            this.btnAction.innerText = "REBOOT PROCESS";
            this.btnAction.classList.remove('hidden');
            this.btnContinue.classList.add('hidden');
            this.btnSkins.classList.add('hidden');
            this.btnBackToMenu.classList.remove('hidden');
            if (this.bottomRightMenu) this.bottomRightMenu.classList.add('hidden');
        }
        else if (state === 'PAUSED') {
            this.overlay.classList.remove('hidden');
            this.titleText.innerText = "SUSPENDED";
            this.titleText.style.color = "#fff";
            this.titleText.style.textShadow = "0 0 20px #fff";
            this.subtitleText.innerText = "Process halted by user.";
            this.scoreText.classList.add('hidden');
            
            this.btnAction.innerText = "RESUME EXECUTION";
            this.btnAction.classList.remove('hidden');
            this.btnContinue.classList.add('hidden');
            this.btnSkins.classList.add('hidden');
            this.btnBackToMenu.classList.remove('hidden');
            if (this.bottomRightMenu) this.bottomRightMenu.classList.add('hidden');
        }
        else if (state === 'MENU') {
            this.overlay.classList.remove('hidden');
            this.hud.classList.add('hidden');
            
            // Restore title state
            this.titleText.innerText = "SYSTEM PULSE";
            this.titleText.style.color = "var(--primary)";
            this.titleText.style.textShadow = "0 0 10px var(--primary)";
            this.subtitleText.innerHTML = "Background Service Ready";
            
            // First boot menu - show bests
            this.scoreText.classList.remove('hidden');
            this.finalScoreDisplay.innerText = `PEAK UPTIME: ${Math.floor(this.bestScore)}s`;
            this.maxProcessDisplay.innerText = `PROCESS REACHED: ${this.maxProcess}`;
            
            this.btnAction.innerText = "START";
            this.btnAction.classList.remove('hidden');
            this.btnBackToMenu.classList.add('hidden');
            this.btnSkins.classList.remove('hidden');
            
            if (this.maxProcess > 1) {
                this.btnContinue.classList.remove('hidden');
            } else {
                this.btnContinue.classList.add('hidden');
            }
            if (this.bottomRightMenu) this.bottomRightMenu.classList.remove('hidden');
        }
    }

    showBenchmarkList() {
        if (!this.benchmarkList || !window.game || !window.game.modeSys) return;
        this.benchmarkList.classList.remove('hidden');
        this.benchmarkContainer.innerHTML = '';
        
        let modes = window.game.modeSys.modeKeys.filter(m => m !== 'HighIntensity'); // Exclude Boss Process
        modes.forEach((m, i) => {
            let el = document.createElement('button');
            el.className = 'btn';
            el.style.fontSize = '1.2rem';
            el.style.padding = '10px 20px';
            el.style.marginBottom = '5px';
            el.style.display = 'block';
            el.style.width = '100%';
            let niceName = m.toUpperCase() + '.env';
            el.innerText = `[${i+1}] ${niceName}`;
            
            el.onclick = () => {
                this.benchmarkList.classList.add('hidden');
                window.game.benchmarkModeLock = m; 
                window.game.start();
            };
            this.benchmarkContainer.appendChild(el);
        });
    }

    showSkinsList() {
        this.skinsList.classList.remove('hidden');
        this.skinsContainer.innerHTML = '';
        
        let skinColors = ['#ffffff', '#39ff14', '#00ffff', '#ffaa00', '#b026ff', '#ffff00', '#0088ff', '#ff0033']; 
        
        for (let i = 0; i <= 6; i++) {
            let el = document.createElement('div');
            let isLocked = i > this.maxProcess;
            
            el.className = 'process-item';
            el.style.width = '100px';
            el.style.height = '120px';
            el.style.display = 'flex';
            el.style.flexDirection = 'column';
            el.style.justifyContent = 'center';
            el.style.alignItems = 'center';
            el.style.cursor = 'pointer';
            el.style.border = '2px solid transparent';
            el.style.borderRadius = '10px';
            el.style.transition = 'all 0.2s';

            if (this.selectedSkin === i) {
                el.style.borderColor = '#fff';
                el.style.background = 'rgba(255,255,255,0.1)';
            }

            if (isLocked) {
                el.style.opacity = '0.5';
                el.innerHTML = `<div style="font-size: 0.8rem; color:#aaa; margin-bottom:10px; font-family: monospace;">LOCKED</div>
                                <div style="font-size: 2rem; color:#ff0033;">?</div>`;
                el.onclick = () => {
                    alert("Permission Denied: System privileges insufficient.");
                };
            } else {
                let binName = (i).toString(2).padStart(4, '0');
                if (i === 0) binName = 'BASE';
                let col = skinColors[i] || '#fff';
                
                el.innerHTML = `<div style="font-size: 1rem; color:${col}; margin-bottom:15px; font-family: monospace;">${binName}</div>
                                <div style="width:30px; height:30px; border-radius:50%; background:${col}; box-shadow: 0 0 15px ${col};"></div>`;
                el.onclick = () => {
                    this.selectedSkin = i;
                    localStorage.setItem('sp_skin', this.selectedSkin);
                    this.showSkinsList(); 
                };
            }
            
            el.onmouseover = () => { if(this.selectedSkin !== i) el.style.background = 'rgba(255,255,255,0.05)'; };
            el.onmouseout = () => { if(this.selectedSkin !== i) el.style.background = 'transparent'; };
            
            this.skinsContainer.appendChild(el);
        }
    }

    showProcessList() {
        this.processList.classList.remove('hidden');
        this.processContainer.innerHTML = '';
        
        let checkpoints = JSON.parse(localStorage.getItem('sp_checkpoints') || '[]');
        
        if (checkpoints.length === 0 && this.maxProcess > 1) {
            for(let i = 1; i < this.maxProcess; i++) {
                checkpoints.push({ process: i+1, score: i * 200, speedMult: 1 + i*0.1 });
            }
        }

        const procNames = [
            "BOOT_FAILURE.core", "AUTH_DAEMON.core", "MEMORY_LEAK.core", 
            "SEGMENTATION_FAULT.core", "OUT_OF_MEMORY.core", "KERNEL_PANIC.core"
        ];
        
        // Filter and display
        checkpoints.forEach((cp) => {
            let el = document.createElement('div');
            el.className = 'process-item';
            
            let pName = procNames[(cp.process - 1) % 6];
            if (cp.process > 6) pName = "SYSTEM_OVERLOAD.core";
            
            let nameStr = `««${pName.replace(/[aeiouAEIOU]/g, (m) => {
                const reps = {'A':'4','E':'3','I':'1','O':'0','U':'V', 'a':'4','e':'3','i':'1','o':'0','u':'v'};
                return reps[m] || m;
            })}»»`;

            el.innerHTML = `<div class="process-break">BREAK - ${Math.floor(cp.score)}s UPTIME</div><div>${nameStr}</div>`;
            el.onclick = () => {
                this.processList.classList.add('hidden');
                window.game.benchmarkModeLock = null; // Clear lock
                window.game.startFromCheckpoint(cp);
            };
            this.processContainer.appendChild(el);
        });
    }

    announceMode(name, color, isBoss = false, isOverload = false) {
        this.signals.announceMode(name, color, isBoss, isOverload);
    }

    flash(color = '#fff') {
        this.signals.flash(color);
    }
}
window.UISystem = UISystem;
