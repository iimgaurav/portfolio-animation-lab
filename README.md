# ✦ Portfolio Animation Lab

[![CI & Pages Preview](https://github.com/iimgaurav/portfolio-animation-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/iimgaurav/portfolio-animation-lab/actions/workflows/ci.yml)
[![GitHub Pages](https://img.shields.io/badge/preview-live-2ea44f?logo=github&logoColor=white)](https://iimgaurav.github.io/portfolio-animation-lab/)
[![Tests](https://img.shields.io/badge/tests-18%20passing-brightgreen)](tests/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Staging and scenario-testing repository for the animations on [Gaurav Kumar's portfolio](https://iimgaurav.github.io/). Experiment with switchable background animations, verify every theme/viewport/accessibility scenario, then promote the winner to the live site with confidence.

> **Live production site:** https://iimgaurav.github.io/ · **Staging preview:** https://iimgaurav.github.io/portfolio-animation-lab/

## ✨ Animation Presets

| Preset | `?anim=` | Description |
|--------|----------|-------------|
| **Ambient Glow** *(default)* | `ambient` | Portfolio-grade subtle motion — soft drifting light orbs, a gentle cursor spotlight, and a restrained staggered hero entrance |
| **Aurora** | `aurora` | Lightweight drifting radial gradients, theme-aware and mobile friendly |
| **Data Flow** | `data-flow` | Experimental data-packet lanes with pulsing stage nodes and cursor glow |
| **Particles** | `particles` | Original 80-node constellation network, kept as an A/B baseline |
| **Static** | `off` | Clears the canvas and disables decorative CSS motion |

Switch presets at runtime using the floating **✦ Animation** selector (bottom-right), or share a direct link with `?anim=aurora`. Selection persists in `localStorage('portfolio-animation')`; query parameter takes precedence. With `prefers-reduced-motion: reduce` and no saved preference, the engine defaults to `off`.

## 📁 Structure

```
portfolio-animation-lab/
├── frontend/                   # Full staged copy of the portfolio site (8 HTML pages)
│   ├── css/style.css           # + switcher UI, reduced-motion rules
│   ├── js/animations.js        # NEW: preset engine, controller, switcher
│   └── js/script.js            # Delegates background to animations.js
├── tests/                      # Node test runner suites (unit + 32-scenario matrix)
├── docs/SCENARIOS.md           # Automated + manual test checklist
└── .github/
    ├── workflows/ci.yml        # Tests + GitHub Pages preview deploy
    └── ISSUE_TEMPLATE/, PULL_REQUEST_TEMPLATE.md
```

## 🚀 Quick Start

```bash
npm test          # 18 tests, including 40 preset x theme x viewport x reduced-motion cases
npm run check     # JS syntax validation
npm run serve     # http://localhost:8080
```

## 🧪 Scenario Coverage

- **40 automated scenarios**: 5 presets × 2 themes × 2 viewports × reduced-motion on/off, including mid-session switching and multi-frame canvas rendering.
- **Interactive checks**: query override, invalid fallback, persistence, tab visibility pause/resume, DPR-aware resize, reduced-motion default, all 8 HTML pages.
- Full checklist: [docs/SCENARIOS.md](docs/SCENARIOS.md).

## 🔁 Promoting to the Live Site

1. Pick the winning preset in the staging preview.
2. Copy `frontend/js/animations.js`, the animation section of `frontend/css/style.css`, and the script tag into `iimgaurav/iimgaurav.github.io` on a feature branch.
3. Run `npm test` (or the existing `deploy.yml` CI) and open a PR on the live repo.
4. Merge to `main` → GitHub Pages deploys automatically to https://iimgaurav.github.io/.

## 🛠️ Tech Stack

Vanilla HTML, CSS, Canvas 2D, JavaScript · Node.js test runner · GitHub Actions · GitHub Pages

## 📄 License

[MIT](LICENSE) © Gaurav Kumar
