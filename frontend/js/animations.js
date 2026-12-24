/* ===== SWITCHABLE PORTFOLIO ANIMATION ENGINE =====
 * Presets: ambient (default), aurora, data-flow, particles (baseline), off
 * Control: ?anim=<id> query param, switcher UI, or localStorage('portfolio-animation')
 */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'portfolio-animation';
    const DEFAULT_PRESET = 'ambient';
    const REDUCED_MOTION_PRESET = 'off';

    const PRESETS = [
        { id: 'ambient', label: 'Ambient Glow', description: 'Soft drifting light and cursor spotlight' },
        { id: 'data-flow', label: 'Data Flow', description: 'Streaming data packets along pipeline lanes' },
        { id: 'aurora', label: 'Aurora', description: 'Soft drifting gradient light' },
        { id: 'particles', label: 'Particles', description: 'Original constellation network' },
        { id: 'off', label: 'Static', description: 'No background animation' }
    ];

    function isValidPreset(id) {
        return PRESETS.some(p => p.id === id);
    }

    function palette(theme) {
        return theme === 'light'
            ? { primary: '124, 58, 237', accent: '101, 163, 13', blue: '37, 99, 235', alpha: 1 }
            : { primary: '139, 92, 246', accent: '217, 249, 157', blue: '96, 165, 250', alpha: 1 };
    }

    class BaseAnimation {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
            this.width = global.innerWidth || 1280;
            this.height = global.innerHeight || 720;
            this.mouse = { x: -1000, y: -1000 };
            this.time = 0;
        }

        maxDpr() {
            return 2;
        }

        resize(dpr) {
            if (!this.canvas) return;
            const ratio = Math.min(dpr || 1, this.maxDpr());
            this.width = global.innerWidth || 1280;
            this.height = global.innerHeight || 720;
            this.canvas.width = Math.floor(this.width * ratio);
            this.canvas.height = Math.floor(this.height * ratio);
            if (this.ctx && this.ctx.setTransform) {
                this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            }
        }

        handleMouse(x, y) {
            this.mouse.x = x;
            this.mouse.y = y;
        }

        clear() {
            if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
        }

        onResize() {}

        render() {}

        destroy() {}
    }

    /* --- Ambient Glow: soft drifting light orbs + subtle cursor spotlight --- */
    class AmbientGlowAnimation extends BaseAnimation {
        constructor(canvas) {
            super(canvas);
            this.blobs = [
                { x: 0.18, y: 0.22, r: 0.34, sx: 0.00022, sy: 0.00017, phase: 0.4, color: 'primary', alpha: 0.13 },
                { x: 0.82, y: 0.18, r: 0.30, sx: 0.00018, sy: 0.00024, phase: 2.2, color: 'accent', alpha: 0.10 },
                { x: 0.62, y: 0.72, r: 0.36, sx: 0.00015, sy: 0.00020, phase: 4.1, color: 'blue', alpha: 0.09 }
            ];
            this.spot = { x: -1000, y: -1000, tx: -1000, ty: -1000, strength: 0 };
        }

        maxDpr() {
            return 1.5;
        }

        handleMouse(x, y) {
            this.spot.tx = x;
            this.spot.ty = y;
            if (this.spot.x < -500) {
                this.spot.x = x;
                this.spot.y = y;
            }
        }

        render() {
            const ctx = this.ctx;
            if (!ctx) return;
            const isDark = this.canvas.ownerDocument.documentElement.getAttribute('data-theme') !== 'light';
            const c = palette(isDark ? 'dark' : 'light');
            const scale = Math.max(this.width, this.height);
            this.time += 1;
            this.clear();

            this.blobs.forEach(blob => {
                const x = (blob.x + Math.sin(this.time * blob.sx + blob.phase) * 0.08) * this.width;
                const y = (blob.y + Math.cos(this.time * blob.sy + blob.phase) * 0.06) * this.height;
                const radius = scale * blob.r;
                const alpha = isDark ? blob.alpha : blob.alpha * 0.7;
                const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
                grad.addColorStop(0, `rgba(${c[blob.color]}, ${alpha})`);
                grad.addColorStop(0.55, `rgba(${c[blob.color]}, ${alpha * 0.35})`);
                grad.addColorStop(1, `rgba(${c[blob.color]}, 0)`);
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, this.width, this.height);
            });

            this.spot.x += (this.spot.tx - this.spot.x) * 0.08;
            this.spot.y += (this.spot.ty - this.spot.y) * 0.08;
            if (this.spot.tx > -500) this.spot.strength = Math.min(1, this.spot.strength + 0.02);

            if (this.spot.strength > 0.01) {
                const radius = Math.min(360, scale * 0.35);
                const grad = ctx.createRadialGradient(this.spot.x, this.spot.y, 0, this.spot.x, this.spot.y, radius);
                const alpha = (isDark ? 0.09 : 0.06) * this.spot.strength;
                grad.addColorStop(0, `rgba(${c.accent}, ${alpha})`);
                grad.addColorStop(1, `rgba(${c.accent}, 0)`);
                ctx.fillStyle = grad;
                ctx.fillRect(this.spot.x - radius, this.spot.y - radius, radius * 2, radius * 2);
            }
        }
    }

    /* --- Data Flow: animated packets travelling along sinusoidal pipeline lanes --- */
    class DataFlowAnimation extends BaseAnimation {
        constructor(canvas) {
            super(canvas);
            this.lanes = [];
            this.nodes = [];
            this.build();
        }

        build() {
            const count = Math.max(4, Math.min(8, Math.round(this.height / 150)));
            this.lanes = [];
            this.nodes = [];
            for (let i = 0; i < count; i++) {
                const packets = [];
                const packetCount = 3 + (i % 2);
                for (let p = 0; p < packetCount; p++) {
                    packets.push({
                        t: (p / packetCount) + Math.random() * 0.15,
                        speed: 0.00035 + Math.random() * 0.0004,
                        size: 1.6 + Math.random() * 1.4,
                        lime: (i + p) % 3 === 0
                    });
                }
                this.lanes.push({
                    y: ((i + 0.5) / count) * this.height,
                    amplitude: 10 + (i % 3) * 7,
                    phase: i * 0.9,
                    frequency: 1.2 + (i % 2) * 0.4,
                    packets
                });
            }
            // Pipeline stage nodes distributed across lanes
            for (let i = 0; i < 12; i++) {
                this.nodes.push({
                    lane: i % this.lanes.length,
                    t: ((Math.floor(i / this.lanes.length) + 0.5) / Math.ceil(12 / this.lanes.length)) + (Math.random() - 0.5) * 0.08,
                    phase: Math.random() * Math.PI * 2
                });
            }
        }

        onResize() {
            this.build();
        }

        laneY(lane, x) {
            return lane.y + Math.sin((x / this.width) * Math.PI * 2 * lane.frequency + lane.phase + this.time) * lane.amplitude;
        }

        render() {
            const ctx = this.ctx;
            if (!ctx) return;
            const isDark = this.canvas.ownerDocument.documentElement.getAttribute('data-theme') !== 'light';
            const c = palette(isDark ? 'dark' : 'light');
            this.time += 0.012;
            this.clear();

            // Faint lane tracks
            this.lanes.forEach(lane => {
                ctx.beginPath();
                for (let x = 0; x <= this.width; x += 24) {
                    const y = this.laneY(lane, x);
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.strokeStyle = `rgba(${c.primary}, ${isDark ? 0.1 : 0.09})`;
                ctx.lineWidth = 1;
                ctx.stroke();

                // Moving data packets with comet trails
                lane.packets.forEach(packet => {
                    packet.t = (packet.t + packet.speed) % 1;
                    const x = packet.t * this.width;
                    const y = this.laneY(lane, x);
                    const color = packet.lime ? c.accent : c.primary;
                    const tailX = Math.max(0, x - 70);
                    const tailY = this.laneY(lane, tailX);
                    const grad = ctx.createLinearGradient(tailX, tailY, x, y);
                    grad.addColorStop(0, `rgba(${color}, 0)`);
                    grad.addColorStop(1, `rgba(${color}, ${isDark ? 0.55 : 0.45})`);
                    ctx.beginPath();
                    ctx.moveTo(tailX, tailY);
                    ctx.lineTo(x, y);
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = packet.size;
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.arc(x, y, packet.size, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(${color}, ${isDark ? 0.9 : 0.8})`;
                    ctx.fill();
                });
            });

            // Pulsing stage nodes with cursor glow
            this.nodes.forEach(node => {
                const lane = this.lanes[node.lane];
                const x = node.t * this.width;
                const y = this.laneY(lane, x);
                const dx = this.mouse.x - x;
                const dy = this.mouse.y - y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const boost = dist < 160 ? (1 - dist / 160) * 0.45 : 0;
                const pulse = 0.5 + Math.sin(this.time * 2 + node.phase) * 0.5;

                ctx.beginPath();
                ctx.arc(x, y, 2 + pulse * 1.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${c.accent}, ${0.25 + pulse * 0.35 + boost})`;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(x, y, 6 + pulse * 5 + boost * 10, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(${c.primary}, ${0.08 + pulse * 0.12 + boost * 0.3})`;
                ctx.lineWidth = 1;
                ctx.stroke();
            });
        }
    }

    /* --- Aurora: drifting soft radial gradients --- */
    class AuroraAnimation extends BaseAnimation {
        constructor(canvas) {
            super(canvas);
            this.blobs = [
                { x: 0.2, y: 0.3, r: 0.42, sx: 0.00035, sy: 0.00023, phase: 0, color: 'primary' },
                { x: 0.8, y: 0.25, r: 0.36, sx: 0.00028, sy: 0.00031, phase: 1.8, color: 'accent' },
                { x: 0.55, y: 0.78, r: 0.45, sx: 0.00022, sy: 0.00027, phase: 3.4, color: 'blue' },
                { x: 0.15, y: 0.85, r: 0.3, sx: 0.00033, sy: 0.00019, phase: 5.1, color: 'primary' }
            ];
        }

        maxDpr() {
            return 1.5;
        }

        render() {
            const ctx = this.ctx;
            if (!ctx) return;
            const isDark = this.canvas.ownerDocument.documentElement.getAttribute('data-theme') !== 'light';
            const c = palette(isDark ? 'dark' : 'light');
            this.time += 1;
            this.clear();

            this.blobs.forEach(blob => {
                const radius = Math.max(this.width, this.height) * blob.r;
                const x = (blob.x + Math.sin(this.time * blob.sx + blob.phase) * 0.14) * this.width;
                const y = (blob.y + Math.cos(this.time * blob.sy + blob.phase) * 0.14) * this.height;
                const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
                const strength = isDark ? 0.16 : 0.12;
                grad.addColorStop(0, `rgba(${c[blob.color]}, ${strength})`);
                grad.addColorStop(1, `rgba(${c[blob.color]}, 0)`);
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, this.width, this.height);
            });
        }
    }

    /* --- Particles: original constellation network (baseline for comparison) --- */
    class ParticleNetworkAnimation extends BaseAnimation {
        constructor(canvas) {
            super(canvas);
            this.nodes = [];
            this.maxDistance = 180;
            this.build();
        }

        build() {
            this.nodes = [];
            for (let i = 0; i < 80; i++) {
                this.nodes.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    vx: (Math.random() - 0.5) * 0.6,
                    vy: (Math.random() - 0.5) * 0.6,
                    radius: Math.random() * 2 + 1,
                    opacity: Math.random() * 0.5 + 0.1,
                    pulse: Math.random() * Math.PI * 2
                });
            }
        }

        onResize() {
            this.build();
        }

        render() {
            const ctx = this.ctx;
            if (!ctx) return;
            const isDark = this.canvas.ownerDocument.documentElement.getAttribute('data-theme') !== 'light';
            const c = palette(isDark ? 'dark' : 'light');
            this.clear();

            this.nodes.forEach((node, i) => {
                node.x += node.vx;
                node.y += node.vy;
                node.pulse += 0.02;

                if (node.x < 0 || node.x > this.width) node.vx *= -1;
                if (node.y < 0 || node.y > this.height) node.vy *= -1;

                const dx = this.mouse.x - node.x;
                const dy = this.mouse.y - node.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 200) {
                    node.x -= dx * 0.005;
                    node.y -= dy * 0.005;
                }

                ctx.beginPath();
                ctx.arc(node.x, node.y, node.radius + Math.sin(node.pulse) * 0.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${i % 5 === 0 ? c.accent : c.primary}, ${node.opacity})`;
                ctx.fill();

                for (let j = i + 1; j < this.nodes.length; j++) {
                    const other = this.nodes[j];
                    const cdx = node.x - other.x;
                    const cdy = node.y - other.y;
                    const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
                    if (cdist < this.maxDistance) {
                        ctx.beginPath();
                        ctx.moveTo(node.x, node.y);
                        ctx.lineTo(other.x, other.y);
                        ctx.strokeStyle = `rgba(${c.primary}, ${(1 - cdist / this.maxDistance) * 0.15})`;
                        ctx.lineWidth = 0.6;
                        ctx.stroke();
                    }
                }
            });
        }
    }

    /* --- Off: static background --- */
    class StaticAnimation extends BaseAnimation {
        start() {
            this.clear();
        }
    }

    function createAnimation(id, canvas) {
        switch (id) {
            case 'ambient': return new AmbientGlowAnimation(canvas);
            case 'data-flow': return new DataFlowAnimation(canvas);
            case 'aurora': return new AuroraAnimation(canvas);
            case 'particles': return new ParticleNetworkAnimation(canvas);
            case 'off': return new StaticAnimation(canvas);
            default: return new AmbientGlowAnimation(canvas);
        }
    }

    class AnimationController {
        constructor(canvas, options) {
            const opts = options || {};
            this.win = opts.win || global;
            this.doc = opts.doc || (global.document || null);
            this.storage = opts.storage || (this.win.localStorage || null);
            this.matchMedia = opts.matchMedia || (this.win.matchMedia ? (q) => this.win.matchMedia(q) : null);
            this.canvas = canvas;
            this.animation = null;
            this.animationId = null;
            this.preset = null;
            this.listeners = [];
            this.select = null;
        }

        prefersReducedMotion() {
            return !!(this.matchMedia && this.matchMedia('(prefers-reduced-motion: reduce)').matches);
        }

        initialPreset() {
            const params = this.win.location && this.win.location.search
                ? new URLSearchParams(this.win.location.search)
                : null;
            const fromQuery = params && params.get('anim');
            if (fromQuery && isValidPreset(fromQuery)) return fromQuery;

            let stored = null;
            if (this.storage) {
                try { stored = this.storage.getItem(STORAGE_KEY); } catch (e) { stored = null; }
            }
            if (stored && isValidPreset(stored)) return stored;
            return this.prefersReducedMotion() ? REDUCED_MOTION_PRESET : DEFAULT_PRESET;
        }

        listen(target, type, handler) {
            if (!target || !target.addEventListener) return;
            target.addEventListener(type, handler);
            this.listeners.push({ target, type, handler });
        }

        init() {
            if (!this.canvas || !this.doc) return this;
            this.setPreset(this.initialPreset());
            this.buildSwitcher();

            this.listen(this.win, 'resize', () => {
                if (!this.animation) return;
                this.animation.resize(this.win.devicePixelRatio || 1);
                this.animation.onResize();
            });
            this.listen(this.win, 'mousemove', (e) => {
                if (this.animation) this.animation.handleMouse(e.clientX, e.clientY);
            });
            this.listen(this.doc, 'visibilitychange', () => {
                if (this.doc.hidden) this.stopLoop();
                else if (this.preset !== 'off') this.startLoop();
            });
            return this;
        }

        buildSwitcher() {
            if (this.doc.getElementById('animation-switcher')) return;
            const wrapper = this.doc.createElement('div');
            wrapper.id = 'animation-switcher';
            wrapper.className = 'animation-switcher';
            wrapper.innerHTML =
                '<label for="animation-select" aria-label="Background animation">' +
                '<span class="animation-switcher-icon" aria-hidden="true">✦</span>' +
                '<span class="animation-switcher-label">Animation</span>' +
                '<select id="animation-select" aria-label="Select background animation">' +
                PRESETS.map(p => `<option value="${p.id}">${p.label}</option>`).join('') +
                '</select></label>';
            this.doc.body.appendChild(wrapper);
            this.select = wrapper.querySelector('select');
            this.select.value = this.preset;
            this.listen(this.select, 'change', (e) => this.setPreset(e.target.value));
        }

        setPreset(id) {
            if (!isValidPreset(id)) return false;
            this.stopLoop();
            if (this.animation) this.animation.destroy();

            this.preset = id;
            this.animation = createAnimation(id, this.canvas);
            this.animation.resize(this.win.devicePixelRatio || 1);
            if (this.animation.start) this.animation.start();

            if (this.doc && this.doc.documentElement) {
                this.doc.documentElement.setAttribute('data-animation', id);
            }
            if (this.select) this.select.value = id;
            if (this.storage) {
                try { this.storage.setItem(STORAGE_KEY, id); } catch (e) { /* private mode */ }
            }
            if (this.win.dispatchEvent && this.win.CustomEvent) {
                this.win.dispatchEvent(new this.win.CustomEvent('animation:change', { detail: { preset: id } }));
            }
            if (id !== 'off' && !(this.doc && this.doc.hidden)) this.startLoop();
            return true;
        }

        startLoop() {
            if (this.animationId !== null || !this.animation) return;
            const frame = () => {
                if (this.preset === 'off') { this.animationId = null; return; }
                this.animation.render();
                this.animationId = this.win.requestAnimationFrame
                    ? this.win.requestAnimationFrame(frame)
                    : null;
            };
            if (this.win.requestAnimationFrame) this.animationId = this.win.requestAnimationFrame(frame);
            else this.animation.render();
        }

        stopLoop() {
            if (this.animationId !== null && this.win.cancelAnimationFrame) {
                this.win.cancelAnimationFrame(this.animationId);
            }
            this.animationId = null;
        }

        destroy() {
            this.stopLoop();
            if (this.animation) this.animation.destroy();
            this.listeners.forEach(({ target, type, handler }) => target.removeEventListener(type, handler));
            this.listeners = [];
            const el = this.doc && this.doc.getElementById('animation-switcher');
            if (el) el.remove();
        }
    }

    function init(canvas, options) {
        return new AnimationController(canvas, options).init();
    }

    global.PortfolioAnimations = {
        PRESETS,
        DEFAULT_PRESET,
        REDUCED_MOTION_PRESET,
        STORAGE_KEY,
        isValidPreset,
        createAnimation,
        AnimationController,
        init
    };
})(typeof window !== 'undefined' ? window : globalThis);
