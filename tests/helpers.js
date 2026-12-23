'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ENGINE_PATH = path.join(__dirname, '..', 'frontend', 'js', 'animations.js');

function createContext2D() {
    const gradient = { addColorStop() {} };
    return new Proxy({
        createLinearGradient: () => gradient,
        createRadialGradient: () => gradient
    }, {
        get(target, prop) {
            if (prop in target) return target[prop];
            return () => {};
        },
        set(target, prop, value) {
            target[prop] = value;
            return true;
        }
    });
}

function createFakeElement(tag, id) {
    const listeners = {};
    const el = {
        tagName: tag,
        id: id || '',
        className: '',
        innerHTML: '',
        value: '',
        children: [],
        appendChild(child) { this.children.push(child); return child; },
        remove() { this.removed = true; },
        addEventListener(type, handler) { (listeners[type] ||= []).push(handler); },
        removeEventListener(type, handler) {
            listeners[type] = (listeners[type] || []).filter(h => h !== handler);
        },
        dispatch(type, event) { (listeners[type] || []).forEach(h => h(event)); },
        querySelector(selector) {
            if (selector === 'select') {
                if (!this.selectEl) {
                    this.selectEl = createFakeElement('select', 'animation-select');
                    this.children.push(this.selectEl);
                }
                return this.selectEl;
            }
            return null;
        }
    };
    return el;
}

function createEnv(options = {}) {
    const {
        search = '',
        reducedMotion = false,
        theme = 'dark',
        width = 1440,
        height = 900,
        hidden = false,
        devicePixelRatio = 1
    } = options;

    const attrs = { 'data-theme': theme };
    const documentElement = {
        getAttribute: name => attrs[name] ?? null,
        setAttribute: (name, value) => { attrs[name] = value; }
    };

    const canvas = createFakeElement('canvas', 'bgCanvas');
    canvas.width = 0;
    canvas.height = 0;
    canvas.getContext = () => createContext2D();
    canvas.ownerDocument = { documentElement };

    const elements = new Map([['bgCanvas', canvas]]);
    const body = createFakeElement('body');
    body.appendChild = child => {
        body.children.push(child);
        if (child.id) elements.set(child.id, child);
        child.remove = () => {
            if (child.id) elements.delete(child.id);
            child.removed = true;
        };
        return child;
    };
    const docListeners = {};
    const document = {
        documentElement,
        body,
        hidden,
        getElementById: id => elements.get(id) || null,
        createElement: tag => createFakeElement(tag),
        addEventListener(type, handler) { (docListeners[type] ||= []).push(handler); },
        removeEventListener(type, handler) {
            docListeners[type] = (docListeners[type] || []).filter(h => h !== handler);
        },
        dispatch(type) { (docListeners[type] || []).forEach(h => h()); }
    };

    const store = new Map();
    const rafQueue = new Map();
    let nextFrameId = 1;

    const win = {
        innerWidth: width,
        innerHeight: height,
        devicePixelRatio,
        location: { search },
        localStorage: {
            getItem: key => store.has(key) ? store.get(key) : null,
            setItem: (key, value) => store.set(key, String(value)),
            removeItem: key => store.delete(key)
        },
        matchMedia: query => ({ matches: query.includes('reduced-motion') ? reducedMotion : false }),
        requestAnimationFrame(cb) {
            const id = nextFrameId++;
            rafQueue.set(id, cb);
            return id;
        },
        cancelAnimationFrame(id) { rafQueue.delete(id); },
        addEventListener() {},
        removeEventListener() {},
        dispatchEvent() {},
        CustomEvent: class CustomEvent { constructor(type, opts) { this.type = type; this.detail = opts && opts.detail; } }
    };
    win.window = win;
    win.document = document;

    const sandbox = { window: win, document, console, URLSearchParams, Math, Map, Set };
    vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(ENGINE_PATH, 'utf8'), sandbox, { filename: ENGINE_PATH });

    return {
        win,
        document,
        canvas,
        attrs,
        store,
        api: win.PortfolioAnimations,
        rafQueue,
        flushFrames(count = 5) {
            for (let i = 0; i < count; i++) {
                const entry = rafQueue.entries().next().value;
                if (!entry) break;
                const [id, cb] = entry;
                rafQueue.delete(id);
                cb();
            }
        }
    };
}

module.exports = { createEnv, createContext2D };
