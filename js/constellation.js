/**
 * Global Particle Network Animation
 * Automatically creates a background canvas if one doesn't exist.
 * Spans the entire window and provides a subtle interactive background.
 */

class ParticleNetwork {
    constructor() {
        this.createCanvas();
        this.ctx = this.canvas.getContext('2d');
        this.resizeObserver = null;

        this.particles = [];
        this.config = {
            count: 60, // Slightly reduced count for global background
            radius: 2,
            distance: 140,
            color: '196, 101, 74', // rgb values (Primary color)
            speed: 0.6
        };

        this.mouse = { x: null, y: null };

        this.init();
    }

    createCanvas() {
        // Check if canvas already exists (e.g. manually placed in hero)
        let existing = document.getElementById('hero-canvas');
        if (existing) {
            this.canvas = existing;
            this.isGlobal = false; // It's manually placed
            return;
        }

        // Create global fixed background canvas
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'global-particle-canvas';
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.zIndex = '0'; // Behind content, but on top of body bg
        this.canvas.style.pointerEvents = 'none'; // Pass through clicks
        this.canvas.style.opacity = '0.5'; // Subtle

        // Append to body
        document.body.prepend(this.canvas);
        this.isGlobal = true;
    }

    init() {
        this.resize();
        this.createParticles();
        this.addEvents();
        this.animate();
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;

        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;

        // If not global (hero specific), we might want different sizing logic
        // but for now window sizing is safe for a background effect
        if (!this.isGlobal) {
            // For the manually placed hero canvas, ensure it fills its container
            const parent = this.canvas.parentElement;
            if (parent) {
                const rect = parent.getBoundingClientRect();
                this.width = rect.width;
                this.height = rect.height;
                this.canvas.width = this.width * dpr;
                this.canvas.height = this.height * dpr;
            }
        } else {
            this.canvas.style.width = '100%';
            this.canvas.style.height = '100%';
        }

        this.ctx.scale(dpr, dpr);
    }

    createParticles() {
        this.particles = [];
        // Adjust count based on area
        const area = this.width * this.height;
        const count = Math.floor(area / 15000); // 1 particle per 15000 px
        const finalCount = Math.min(Math.max(count, 30), 100); // Clamp between 30 and 100

        for (let i = 0; i < finalCount; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                vx: (Math.random() - 0.5) * this.config.speed,
                vy: (Math.random() - 0.5) * this.config.speed,
                size: Math.random() * this.config.radius + 1
            });
        }
    }

    addEvents() {
        window.addEventListener('resize', () => {
            this.resize();
            this.createParticles();
        });

        // Use window for mouse tracking to ensure we catch movements everywhere
        window.addEventListener('mousemove', (e) => {
            if (this.isGlobal) {
                this.mouse.x = e.clientX;
                this.mouse.y = e.clientY;
            } else {
                const rect = this.canvas.getBoundingClientRect();
                this.mouse.x = e.clientX - rect.left;
                this.mouse.y = e.clientY - rect.top;
            }
        });

        window.addEventListener('mouseleave', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
    }

    animate() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Draw particles
        for (let i = 0; i < this.particles.length; i++) {
            let p = this.particles[i];

            // Move
            p.x += p.vx;
            p.y += p.vy;

            // Bounce
            if (p.x < 0 || p.x > this.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.height) p.vy *= -1;

            // Draw Point
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(${this.config.color}, 0.5)`;
            this.ctx.fill();

            // Connect
            for (let j = i + 1; j < this.particles.length; j++) {
                let p2 = this.particles[j];
                let dx = p.x - p2.x;
                let dy = p.y - p2.y;
                let dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < this.config.distance) {
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(${this.config.color}, ${1 - dist / this.config.distance})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                }
            }

            // Mouse Interaction
            if (this.mouse.x != null) {
                let dx = p.x - this.mouse.x;
                let dy = p.y - this.mouse.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < this.config.distance * 1.5) {
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(${this.config.color}, ${1 - dist / (this.config.distance * 1.5)})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(this.mouse.x, this.mouse.y);
                    this.ctx.stroke();
                }
            }
        }

        requestAnimationFrame(this.animate.bind(this));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ParticleNetwork();
});
