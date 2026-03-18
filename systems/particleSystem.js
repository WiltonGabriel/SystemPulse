class ParticleSystem {
    constructor() {
        this.particles = [];
    }
    clear() { this.particles = []; }
    
    emit(x, y, color, count=5, type='burst') {
        for(let i=0; i<count; i++) {
            let vx = (Math.random()-0.5)*300;
            let vy = (Math.random()-0.5)*300;
            let size = Math.random()*4 + 2;
            let decay = 1.5;
            
            if(type === 'trail') {
                vx = vy = 0;
                size = 8;
                decay = 3.0; // fade faster
            } else if(type === 'dash') {
                vx = -400 - Math.random()*200;
                vy = (Math.random()-0.5)*100;
                size = Math.random()*5 + 3;
            }

            let fragmentType = Math.random() < 0.5 ? 'pixel' : 'slash';
            if (type === 'trail') fragmentType = 'pixel'; // trails are just pixels
            
            this.particles.push({ 
                x, y, vx, vy, life: 1, color, size, decay, fragmentType 
            });
        }
    }

    update(dt) {
        for(let i = this.particles.length-1; i >= 0; i--) {
            let p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt * p.decay;
            if(p.life <= 0) this.particles.splice(i, 1);
        }
    }

    draw(ctx) {
        for(let p of this.particles) {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 2;
            ctx.shadowBlur = p.size > 4 ? 8 : 0;
            ctx.shadowColor = p.color;
            
            ctx.beginPath();
            if (p.fragmentType === 'slash') {
                ctx.moveTo(p.x - p.size, p.y + p.size);
                ctx.lineTo(p.x + p.size, p.y - p.size);
                ctx.stroke();
            } else {
                ctx.fillRect(p.x, p.y, p.size, p.size);
            }
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    }
}
window.ParticleSystem = ParticleSystem;
