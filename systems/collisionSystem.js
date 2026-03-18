class CollisionSystem {
    constructor() {}

    static check(player, modeSys, w, h, dieCallback, particles, audio, fgColor) {
        let p = player;
        let s = p.size;
        let m = modeSys.currentMode;

        let isSafe = p.gracePeriod > 0;

        // 1. Bounds Death
        if (m === 'WallGap' || m === 'Wave') {
            if (p.y <= s || p.y >= h - s) { 
                if (isSafe) {
                    p.y = Math.max(s + 1, Math.min(p.y, h - s - 1));
                    p.vy = 0;
                } else {
                    dieCallback(); return; 
                }
            }
        } else if (m === 'Platform') {
            if (p.y >= h) { 
                if (isSafe) {
                    p.y = h/2; p.vy = 0; // Float back up during safe mode
                } else {
                    dieCallback(); return; 
                }
            }
        }

        if (p.dashDur > 0) return; // Invincible

        // 2. Obstacles
        for (let o of modeSys.obstacles) {
            if (o.type === 'teleport' && !o.isSolid) {
                continue; // Ignore collisions if warning phase
            }
            if (o.type === 'orbit') {
                let ox = w/2 + o.r * Math.cos(o.angle);
                let oy = h/2 + o.r * Math.sin(o.angle);
                let dist = Math.hypot(p.x - ox, p.y - oy);
                if (dist < s + o.w/2 - 2) { 
                    if (!isSafe) { dieCallback(); return; }
                }
            } else {
                // AABB
                if (p.x + s > o.x && p.x - s < o.x + o.w && p.y + s > o.y && p.y - s < o.y + o.h) {
                    if (m === 'Platform' && o.type === 'plat') {
                        // Land and ride logic
                        if (p.vy >= 0 && p.y < o.y + 15) {
                            p.vy = 0;
                            p.y = o.y - s;
                            p.grounded = true;
                            // No x modification needed for fixed-x auto-runner
                        } else if (p.y > o.y + 5) {
                            if (!isSafe) { dieCallback(); return; }
                        }
                    } else {
                        if (!isSafe) { dieCallback(); return; }
                    }
                }
            }
        }
    }
}
window.CollisionSystem = CollisionSystem;
