# Animation Scenario Matrix

Every preset is tested across the following dimensions.

## Automated (Node, `npm test`)

| Dimension | Values |
|-----------|--------|
| Preset | `ambient`, `data-flow`, `aurora`, `particles`, `off` |
| Theme | `dark`, `light` |
| Viewport | desktop 1440×900, mobile 390×844 |
| Reduced motion | `false`, `true` |
| Session events | query override, invalid query fallback, stored preference, preset switching mid-session, tab hide/show, resize, canvas rendering (20 frames) |

Total: **40 scenario combinations** plus 14 unit/static checks.

## Manual (browser preview)

Open `https://iimgaurav.github.io/portfolio-animation-lab/` or `http://localhost:8080/`.

| # | Scenario | URL / action | Expected |
|---|----------|--------------|----------|
| 1 | Default new animation | `/` | `ambient` active, soft light orbs + cursor spotlight + subtle hero entrance, switcher visible |
| 2 | Aurora preset | `/?anim=aurora` | Soft drifting gradients, no jank |
| 3 | Baseline network | `/?anim=particles` | Original constellation behavior preserved |
| 4 | Static mode | `/?anim=off` | Canvas cleared, CSS decorative motion stopped |
| 5 | Reduced motion | OS/browser `prefers-reduced-motion: reduce` + clear storage | Defaults to `off`, smooth scroll disabled |
| 6 | Query overrides storage | Choose `aurora`, then load `/?anim=data-flow` | `data-flow` wins, storage updated |
| 7 | Theme switch | Click ☀️/🌙 on each preset | Colors adapt (violet/lime dark, indigo/green light) |
| 8 | Mobile | 390×844 viewport | Canvas matches DPR, switcher compact and usable |
| 9 | Tab hidden | Switch tabs for >10s | rAF loop paused; resumes on return |
| 10 | Other pages | `/blogs.html`, `/certifications.html`, blog posts | Same animation engine and switcher work |

Known upstream note: the production `js/script.js` assumes `#footerDate`, `#contactForm`, and `#mobileToggle`/`#themeToggle` exist on every page; some blog pages omit them and log `TypeError`. This staging copy adds null guards so all 8 pages are console-clean.
