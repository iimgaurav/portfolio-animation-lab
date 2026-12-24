'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createEnv } = require('./helpers');

const PRESETS = ['ambient', 'data-flow', 'aurora', 'particles', 'off'];
const THEMES = ['dark', 'light'];
const VIEWPORTS = [
    { name: 'desktop', width: 1440, height: 900, devicePixelRatio: 1 },
    { name: 'mobile', width: 390, height: 844, devicePixelRatio: 2 }
];

test('scenario matrix: every preset x theme x viewport x reduced-motion renders cleanly', () => {
    const failures = [];
    let scenarios = 0;

    for (const preset of PRESETS) {
        for (const theme of THEMES) {
            for (const viewport of VIEWPORTS) {
                for (const reducedMotion of [false, true]) {
                    scenarios++;
                    const label = `${preset}/${theme}/${viewport.name}/reduced=${reducedMotion}`;
                    try {
                        const env = createEnv({
                            search: `?anim=${preset}`,
                            theme,
                            reducedMotion,
                            ...viewport
                        });
                        const controller = env.api.init(env.canvas);
                        assert.equal(controller.preset, preset, label);
                        assert.equal(env.attrs['data-animation'], preset, label);
                        const dprCap = preset === 'ambient' || preset === 'aurora' ? 1.5 : 2;
                        assert.equal(env.canvas.width, Math.floor(viewport.width * Math.min(viewport.devicePixelRatio, dprCap)), label);

                        controller.animation.handleMouse(viewport.width / 2, viewport.height / 2);
                        env.flushFrames(10);

                        // Simulate user switching presets mid-session
                        const next = PRESETS[(PRESETS.indexOf(preset) + 1) % PRESETS.length];
                        assert.equal(controller.setPreset(next), true, label);
                        env.flushFrames(5);
                        assert.equal(env.attrs['data-animation'], next, label);

                        controller.destroy();
                    } catch (err) {
                        failures.push(`${label}: ${err.message}`);
                    }
                }
            }
        }
    }

    assert.deepEqual(failures, [], `${failures.length}/${scenarios} scenarios failed`);
});
