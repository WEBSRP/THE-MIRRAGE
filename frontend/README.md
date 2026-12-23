# MIRRAGE frontend revamped

React/Vite frontend for the MIRRAGE platform. The application source lives in `frontend/`.

## Run locally

```bash
npm install
npm run dev
```

The Vite dev server uses port `4174` by default.

## Checks

```bash
npm run build
npm run lint
npm run test:visuals
```

Use Node 22.13+ for the visual geometry tests.

## Authentication

Sign in at `/login` with your email and verify the six-digit OTP sent to your inbox. First-time users receive an account after verification. Authentication, VPN, sessions, and challenges use the backend API. Password and development login are unavailable. Older registration and password recovery URLs redirect to `/login`.

## Availability notice

An opening notice explains that this educational project runs on demand and asks players to message their preferred date, time, and time zone. It appears once per browser tab session. LinkedIn, X, and Instagram logo icons link to the project's contact profiles. The public `VITE_CONTACT_*_URL` variables shown in `.env.example` optionally override those HTTPS profile links at build time.

Profile edits and notification preferences currently use browser state; the selected theme persists locally. No development login or test credentials are bundled in the frontend.

Available pages include `/login`, `/verify-otp`, `/dashboard`, `/vpn`, `/challenges`, `/challenges/:id`, `/sessions`, `/leaderboard`, `/docs`, `/profile`, and `/settings`. Legacy `/register`, `/forgot-password`, and `/reset-password` URLs redirect to `/login`.

## Appearance

Use the sun or moon control to switch between dark and light themes. The browser saves the choice under `mirrage-theme`. Both the interface and the canvas illustrations use the palettes in `src/design-system/themes.ts`.

The dashboard contains an interactive simulated 3D network topology: drag to rotate, use the controls to zoom/reset, select nodes, hover for IP/status details, and toggle between `3D` and `2D`. The public hero contains a separate pointer-responsive signal core. Both are mock visualizations and do not scan networks or execute commands.

## Spatial visuals and open layouts

- **Landing:** one large, unboxed signal core, concise navigation, a single primary action, and open sections. Removed the repeating ticker, invented live counts, invitation scarcity, redundant promo panels, and duplicate calls to action.
- **Dashboard:** inline statistics, one suggested target, a spacious topology view, and compact session/activity summaries. VPN, sessions, challenges, and other workflows remain accessible.
- **Core:** perspective-projected torus/sphere wireframes and orbital particles. Drag or use arrow keys to rotate; activate to expand; pause/resume and reset are separate controls.
- **Network:** depth-sorted nodes and moving packets, proper incident-link highlighting, mouse/touch hit testing, keyboard node inspection, zoom, and flat/spatial modes.

The renderer uses procedural 3D coordinates projected onto a transparent Canvas 2D surface; it needs no WebGL or additional runtime library. Frame rate, geometry density, and backing resolution are bounded. Automatic drawing stops offscreen and in hidden tabs. Reduced-motion, zero intensity, and disabled 3D settings are respected; canvas failure falls back to a static SVG with usable controls.

### Verification and manual smoke steps

`npm run test:visuals` covers flat versus perspective projection, edge alignment, incident-link selection, and depth-aware hit testing (five tests).

1. Open `/`, rotate and activate the core, then pause and reset it.
2. Switch between light and dark and reload. Verify the selected theme persists across pages.
3. Enable reduced motion in the operating system. Automatic motion should stop; node inspection remains usable.
4. Sign in using an email OTP. Inspect a node in `/dashboard`, zoom, reset, and switch to 2D.
5. At 320px and desktop widths, check the landing menu, workspace navigation, and scene controls. Changing designs must leave the current account and progress intact.

Chromium checks were run for these interactions, responsive layouts, offscreen/hidden-tab suspension, and canvas fallback. Safari, Firefox, and physical low-powered hardware have not been verified.
