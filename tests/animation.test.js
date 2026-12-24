'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createEnv } = require('./helpers');

const ALL_PRESETS = ['ambient', 'data-flow', 'aurora', 'particles', 'off'];

test('all presets are registered with metadata', () => {
    const { api } = createEnv();
    assert.deepEqual([...api.PRESETS].map(p => p.id), ALL_PRESETS);
    assert.equal(api.DEFAULT_PRESET, 'ambient');
    assert.equal(api.REDUCED_MOTION_PRESET, 'off');
    for (const preset of api.PRESETS) {
        assert.ok(preset.label && preset.description, `missing metadata for ${preset.id}`);
        assert.equal(api.isValidPreset(preset.id), true);
    }
    assert.equal(api.isValidPreset('unknown'), false);
});

test('default initialization selects ambient and builds switcher', () => {
    const env = createEnv();
    const controller = env.api.init(env.canvas);
    assert.equal(controller.preset, 'ambient');
    assert.equal(env.attrs['data-animation'], 'ambient');
    assert.equal(env.store.get('portfolio-animation'), 'ambient');
    assert.equal(env.document.getElementById('animation-switcher').selectEl.value, 'ambient');
    assert.ok(env.rafQueue.size > 0, 'animation loop should be scheduled');
    controller.destroy();
    assert.equal(env.document.getElementById('animation-switcher'), null);
});

test('query parameter overrides stored preset', () => {
    const env = createEnv({ search: '?anim=aurora' });
    env.store.set('portfolio-animation', 'particles');
    const controller = env.api.init(env.canvas);
    assert.equal(controller.preset, 'aurora');
    assert.equal(env.attrs['data-animation'], 'aurora');
    controller.destroy();
});

test('invalid query parameter falls back to stored preset or default', () => {
    const env = createEnv({ search: '?anim=bogus' });
    env.store.set('portfolio-animation', 'particles');
    const controller = env.api.init(env.canvas);
    assert.equal(controller.preset, 'particles');
    controller.destroy();
});

test('prefers-reduced-motion selects static preset when no override exists', () => {
    const env = createEnv({ reducedMotion: true });
    const controller = env.api.init(env.canvas);
    assert.equal(controller.preset, 'off');
    assert.equal(env.rafQueue.size, 0);
    controller.destroy();
});

test('switching presets updates DOM, storage and loop state', () => {
    const env = createEnv();
    const controller = env.api.init(env.canvas);

    for (const preset of ALL_PRESETS) {
        assert.equal(controller.setPreset(preset), true);
        assert.equal(env.attrs['data-animation'], preset);
        assert.equal(env.store.get('portfolio-animation'), preset);
        assert.equal(env.document.getElementById('animation-switcher').selectEl.value, preset);
        assert.equal(controller.animationId !== null, preset !== 'off');
    }

    assert.equal(controller.setPreset('invalid'), false);
    assert.equal(controller.preset, 'off');
    controller.destroy();
});

test('hidden tab pauses the loop and visible tab resumes it', () => {
    const env = createEnv();
    const controller = env.api.init(env.canvas);
    assert.ok(controller.animationId !== null);

    env.document.hidden = true;
    env.document.dispatch('visibilitychange');
    assert.equal(controller.animationId, null);

    env.document.hidden = false;
    env.document.dispatch('visibilitychange');
    assert.ok(controller.animationId !== null);
    controller.destroy();
});

test('canvas resizes to device pixel ratio without exceeding cap', () => {
    const env = createEnv({ width: 800, height: 600, devicePixelRatio: 3 });
    const controller = env.api.init(env.canvas);
    assert.equal(env.canvas.width, 1200); // ambient caps DPR at 1.5
    assert.equal(env.canvas.height, 900);
    controller.destroy();
});

for (const preset of ALL_PRESETS) {
    test(`${preset}: renders 20 frames across both themes without error`, () => {
        for (const theme of ['dark', 'light']) {
            const env = createEnv({ theme });
            const controller = env.api.init(env.canvas);
            controller.setPreset(preset);
            controller.animation.handleMouse(420, 310);
            env.flushFrames(20);
            env.attrs['data-theme'] = theme === 'dark' ? 'light' : 'dark';
            env.flushFrames(5);
            assert.equal(controller.preset, preset);
            assert.ok(env.canvas.width > 0 && env.canvas.height > 0);
            controller.destroy();
        }
    });
}
