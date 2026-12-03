# zhancheng_like

![viber3d banner](/public/images/banner.png)

<p>
  <img src="https://img.shields.io/badge/React-19.3.1-blue?style=flat&colorA=18181B&colorB=28CF8D" alt="React Version">
  <img src="https://img.shields.io/badge/Three.js-0.187.0-green?style=flat&colorA=18181B&colorB=28CF8D" alt="Three.js Version">
  <img src="https://img.shields.io/badge/R3F-9.8.2-orange?style=flat&colorA=18181B&colorB=28CF8D" alt="React Three Fiber Version">
  <img src="https://img.shields.io/badge/TailwindCSS-4.3.5-38BDF8?style=flat&colorA=18181B&colorB=28CF8D" alt="TailwindCSS Version">
  <img src="https://img.shields.io/badge/Vite-8.4.1-purple?style=flat&colorA=18181B&colorB=28CF8D" alt="Vite Version">
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat&colorA=18181B&colorB=28CF8D" alt="License">
</p>

**zhancheng_like** is a 3D web application built with viber3d, combining the power of React Three Fiber with the latest React 19 features. Created by oxygames.

## Description

3d version zhancheng like project

## Game HUD

The cockpit HUD is a DOM overlay rendered outside the WebGL canvas and styled with Tailwind CSS v4.
Panels sit in a fixed full-screen layer with `pointer-events-none`, so clicks still land on the
canvas and engage mouse look. The pause overlay is the only interactive region (`pointer-events-auto`).

Live values are sampled inside the Canvas by `TelemetryBridge` at 10 Hz and published to a small
external store; the DOM HUD subscribes to that snapshot, so 60 Hz ECS updates never re-render React
at frame rate. HUD colors live as `--color-hud-*` tokens in `src/styles.css` and are consumed through
Tailwind utilities such as `bg-hud-panel` and `text-hud-accent`. No custom font subset is involved —
the HUD uses the system UI font.

`Esc` has one meaning: pause. Losing pointer lock (Esc or window focus) freezes the flight
simulation and opens the pause overlay, where you can resume or tune mouse sensitivity
(persisted in `localStorage`). `Esc` again or the Resume button re-locks the mouse.

| Key | Action |
| --- | --- |
| `W` / `S` | Thrust / brake |
| `A` / `D` | Strafe |
| `Q` / `R` | Roll |
| `Space` | Boost (raises the speed cap) |
| Mouse (click to lock) | Pitch / yaw |
| `Esc` | Pause / resume |

### Asset loading

- `src/assets/registry.ts` is the single source of asset URLs. Vite imports them with content
  hashes; consumers never build paths at runtime.
- `src/main.tsx` starts `preloadCriticalAssets()` before the first render. Only `PlayerRenderer`
  enters the `Suspense` + `AssetErrorBoundary`; `Startup`, `GameLoop`, `TelemetryBridge`, and the
  DOM HUD stay outside so the player entity and HUD exist before the GLB resolves.
- `LoadingOverlay` (DOM, outside the canvas) combines drei’s `useProgress` with `playerReady`,
  blocks input until the fighter is ready, and offers a retry that clears the failed three.js cache
  entry. Retrying remounts only the asset subtree.
- `useGLTF` returns a per-URL cached scene. The player renderer clones it before writing
  `Ref`/`Transform`, so a second entity cannot mutate the shared object.
- Game assets are emitted as files (`assetsInlineLimit: 0`). A new extension also needs a MIME
  entry in `electron/main.cjs`; without one the `app://` protocol fails silently.

## Claude Code workflow

The project ships a committed `.claude/` workflow so agent sessions start with the commands,
invariants, and checks this repo actually needs:

- `CLAUDE.md` — verification commands, non-obvious invariants, pointers to the rest.
- `.claude/rules/` — path-scoped rules that only load while working on ECS systems, input/phases,
  the DOM/Tailwind HUD, or the Electron shell.
- `.claude/references/` — verification recipes (including the Electron CDP smoke test and its
  focus/throttling caveats), architecture decisions, and the release process.
- `.claude/skills/` — `/verify`, `/flight-feel`, and the manual `/release`.
- `.claude/agents/reviewer.md` — a read-only reviewer that checks a diff against a spec and skips style.
- `.claude/settings.json` — deterministic gates: `Stop` runs the typecheck and `.env*` files are denied.

Personal notes belong in `CLAUDE.local.md`, which is gitignored.

## Documentation

Docs: [viber3d.instructa.ai](https://viber3d.instructa.ai/)

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install
# or
yarn install

# Start development server
npm run dev
# or
yarn dev
```

Visit `http://localhost:5173` to see your app in action.

## Desktop Client (Electron)

The app can also run and ship as a desktop client via Electron.

```bash
# Start Vite + Electron with HMR
npm run dev:electron

# Build the renderer and launch Electron in production mode
npm run electron:preview

# Package an unpacked app for local inspection
npm run pack

# Build installers
npm run dist:mac   # macOS .dmg
npm run dist:win   # Windows NSIS installer (needs Windows or Wine)
```

Notes:

- Production loads the built renderer through a local `app://bundle` protocol so
  WebGL/GLB asset fetching works inside the sandboxed renderer.
- macOS builds are unsigned by default (`identity: null`); opening the app the
  first time requires right-click → Open, or an Apple Developer ID for distribution.
- Windows installers cannot be produced on this macOS machine without Wine.

## Project Structure

```
zhancheng_like/
├── public/            # Static assets (favicon, banner, images)
├── excels/            # Planning spreadsheets (Excel source tables)
├── electron/          # Electron main process (CommonJS)
├── .github/workflows/ # CI: lint, typecheck, build
├── src/
│   ├── assets/
│   │   ├── registry.ts    # Asset id -> hashed URL (single source)
│   │   ├── preload.ts     # Critical asset preload
│   │   ├── load-store.ts  # Ready/error/retry state
│   │   ├── meshes/    # 3D models (.glb)
│   │   ├── sounds/    # Game audio
│   │   ├── ui/        # UI textures and icons
│   │   ├── sprites/   # Sprite sheets
│   │   └── datatables/json/  # Exported planning data
│   ├── components/    # R3F renderers + loading fallback
│   │   ├── asset-error-boundary.tsx
│   │   ├── loading-overlay.tsx
│   │   └── ui/        # DOM/Tailwind HUD, telemetry bridge, pause menu, copy, panels
│   ├── systems/       # Koota ECS systems (input, movement, camera)
│   ├── traits/        # Koota traits
│   ├── utils/         # Spatial hash + helpers
│   ├── actions.ts     # Entity spawn actions
│   ├── app.tsx        # Canvas + scene composition + DOM HUD
│   ├── config.ts      # Flight feel constants (boost/player/flight/camera)
│   ├── frameloop.ts   # Per-frame system order (phase-gated)
│   ├── pointer-lock.ts# Pointer lock state machine (idle/flying/paused)
│   ├── settings.ts    # Persisted player sensitivity
│   ├── startup.tsx    # Spawns player/camera
│   ├── styles.css     # Tailwind entry + HUD color tokens
│   ├── world.ts       # Koota world singleton
│   └── main.tsx       # Entry point
├── .gitignore         # Git ignore file
├── electron-builder.yml # Desktop packaging config
├── index.html         # HTML template
├── package.json       # Project dependencies
├── tsconfig.json      # TypeScript configuration
└── vite.config.ts     # Vite configuration
```

## Resources

- [React Three Fiber Documentation](https://docs.pmnd.rs/react-three-fiber)
- [Drei Documentation](https://github.com/pmndrs/drei)
- [Three.js Documentation](https://threejs.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/guide/)

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

Created with [viber3d](https://github.com/regenrek/viber3d) - 2026
