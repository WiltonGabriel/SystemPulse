// ==========================================
// STARTUP
// ==========================================
window.onload = () => {
    if (!window.GameEngine || !window.GameLoop) {
        console.error("Critical modules failed to load. Check script order in SystemPulse.html");
        return;
    }

    const game = new window.GameEngine();
    window.game = game; 
    
    // Start Event Loop
    window.GameLoop.start((dt, time) => {
        game.update(dt, time);
        game.draw();
    });
};
