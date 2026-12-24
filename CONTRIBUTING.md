# Contributing

Thanks for helping improve the portfolio animations.

## Workflow

1. Create a branch from `main`: `git checkout -b feat/<animation-name>`
2. Update `frontend/js/animations.js` (and `frontend/css/style.css` if needed).
3. Add or update a scenario test in `tests/`.
4. Run `npm test` and `npm run check` locally.
5. Open a PR describing the visual change, tested presets, and any performance notes.

## Adding a new preset

- Add an entry to `PRESETS` in `frontend/js/animations.js`.
- Implement a `BaseAnimation` subclass and register it in `createAnimation()`.
- Add the preset to `ALL_PRESETS` in `tests/animation.test.js` and `PRESETS` in `tests/scenarios.test.js`.
- Add it to the PR checklist in `.github/PULL_REQUEST_TEMPLATE.md` and the tables in `README.md` / `docs/SCENARIOS.md`.
- Document it in `README.md` and `docs/SCENARIOS.md`.

## Definition of done

- All automated tests pass (`npm test`).
- No console errors on `index.html` and `blogs.html` in dark/light themes.
- Works at desktop (1440×900) and mobile (390×844) viewports.
- Honors `prefers-reduced-motion: reduce` and pauses when the tab is hidden.
