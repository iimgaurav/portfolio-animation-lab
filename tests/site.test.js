'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const FRONTEND = path.join(ROOT, 'frontend');
const HTML_FILES = fs.readdirSync(FRONTEND).filter(f => f.endsWith('.html'));

test('all HTML pages wire up the animation engine in the right order', () => {
    assert.ok(HTML_FILES.length >= 8, 'expected full staged portfolio pages');
    for (const file of HTML_FILES) {
        const html = fs.readFileSync(path.join(FRONTEND, file), 'utf8');
        assert.match(html, /<canvas id="bgCanvas"><\/canvas>/, `${file}: missing bgCanvas`);
        assert.match(html, /<link rel="stylesheet" href="css\/style\.css">/, `${file}: missing style.css`);
        const engine = html.indexOf('src="js/animations.js"');
        const main = html.indexOf('src="js/script.js"');
        assert.ok(engine > 0, `${file}: missing animations.js`);
        assert.ok(main > engine, `${file}: animations.js must load before script.js`);
    }
});

test('CSS includes switcher styles and reduced-motion handling', () => {
    const css = fs.readFileSync(path.join(FRONTEND, 'css', 'style.css'), 'utf8');
    assert.match(css, /\.animation-switcher\s*\{/);
    assert.match(css, /\[data-animation="ambient"\]/);
    assert.match(css, /@keyframes ambient-rise/);
    assert.match(css, /\[data-animation="off"\]/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});

test('local asset references resolve', () => {
    for (const file of HTML_FILES) {
        const html = fs.readFileSync(path.join(FRONTEND, file), 'utf8');
        const refs = [...html.matchAll(/(?:src|href)="((?!https?:|#|mailto:|tel:|\/)[^"]+)"/g)].map(m => m[1]);
        for (const ref of refs) {
            const clean = ref.split('?')[0].split('#')[0];
            if (!clean) continue;
            assert.ok(fs.existsSync(path.join(FRONTEND, clean)), `${file}: missing local asset ${clean}`);
        }
    }
});

test('JavaScript files pass node syntax check', () => {
    for (const file of ['frontend/js/animations.js', 'frontend/js/script.js']) {
        execFileSync(process.execPath, ['--check', path.join(ROOT, file)]);
    }
});
