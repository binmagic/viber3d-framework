# Changelog

All notable changes to the Starfighter 4.0 project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- ECS architecture implementation with Koota
- Improved TypeScript type safety across all components
- New React Three Fiber component structure
- Enhanced system-based game logic separation
- Electron desktop packaging (`dev:electron`, `dist:mac`, `dist:win`) with a sandboxed `app://` renderer protocol and electron-builder config for macOS/Windows
- `@react-three/uikit` cockpit HUD: bilingual (EN/中文) brand, status, speed/boost and controls panels plus a center crosshair
- Pause overlay (Esc) with resume and persisted mouse sensitivity; flight simulation and camera freeze while paused
- Noto Sans SC MSDF font subset pipeline (`scripts/build-hud-font.py` + `public/fonts/NotoSansSC-HUD.ttf`, OFL)
- `scripts/check-hud-font.mjs`: dependency-free TTF cmap coverage check, wired into `npm run build` and GitHub Actions CI
- Free-roam flight wiring: pointer-lock mouse look, thrust/brake/strafe/roll/boost, speed cap, chase camera
- Claude Code workflow under `.claude/`: path-scoped rules (ECS, input/phases, DOM HUD, Electron), references (verification, architecture, release), skills (`verify`, `flight-feel`, `release`), and a read-only `reviewer` subagent
- Deterministic agent gates in `.claude/settings.json`: `Stop` hook runs `typecheck`
- Root `CLAUDE.md` rewritten around verification commands, invariants, and the new workflow entry points
- Reorganized `src/assets/` into `meshes/`, `sounds/`, `ui/`, `sprites/`, and `datatables/json/`; added `excels/` as the planning spreadsheet source (export pipeline pending)
- Asset loading layer: `src/assets/registry.ts` (id → hashed URL), `preload.ts` (critical GLB preload), and `load-store.ts` (ready/error/retry state); DOM `LoadingOverlay` with progress and retry, plus a Canvas-internal `AssetErrorBoundary`
- Cached `useGLTF` scenes are cloned per entity before writing `Ref`/`Transform`, so multiple instances cannot mutate the shared object
- Vite emits game assets as files (`assetsInlineLimit: 0`); Electron `app://` MIME table now covers WebP and WAV

### Changed
- Migrated game logic to ECS systems
- Refactored components to be purely presentational
- Updated project structure to follow new architecture patterns
- Upgraded dependency matrix to latest compatible versions: React 19.3.1, React Three Fiber 9.8.2, Drei 10.7.9, Rapier 2.2.0, postprocessing 3.2.2, three 0.187.0, Koota 0.6.6, Vite 8.4.1, ESLint 10.16.0, TypeScript 6.0.3
- Removed the idle player auto-rotation so mouse/flight controls own the ship orientation
- Boost now raises the speed cap (×1.8) instead of only adding thrust
- `Esc` now has a single meaning (pause/resume); losing pointer lock pauses the game instead of leaving it running
- Flight feel constants (thrust, damping, max speed, sensitivity, roll, chase camera) centralized in `src/config.ts`
- HUD moved out of the R3F scene to a DOM overlay styled with Tailwind CSS v4; telemetry is sampled inside the Canvas at 10 Hz and published through an external store
- Electron CSP reduced to the remaining local needs (`unsafe-eval` for Koota SoA, `connect-src blob:` for GLB-embedded textures) after the MSDF/UIkit removal

### Removed
- `@react-three/uikit` dependency, 3D HUD primitives, and the MSDF font pipeline (font subset, `build-hud-font.py`, `check-hud-font.mjs`, PostToolUse font guard, CI font gate)
- `public/fonts/` HUD subset and its OFL license; the DOM HUD uses the system UI font

## [4.0.0] - 2024-03-20

### Added
- Initial project setup with React, TypeScript, and React Three Fiber
- Basic 3D scene rendering with <Canvas> component
- Player spaceship model and controls
- Enemy spacecraft with basic AI behavior
- Collision detection system
- Weapon systems (lasers, missiles)
- Particle effects for explosions and engine trails
- Basic HUD with player health, score, and weapon status
- Background starfield and nebula effects
- Game state management with Zustand
- Sound effects and background music
- Mobile-responsive controls
- Performance optimizations for different device capabilities

### Changed
- Improved spaceship movement physics
- Enhanced lighting and shadow effects
- Optimized asset loading for faster startup

### Fixed
- Collision detection edge cases
- Memory leaks in particle effect system
- Performance issues on lower-end devices
- "Cannot read properties of undefined (reading 'add')" error in player component

## [0.1.0] - 2023-12-15

### Added
- Project initialization
- Basic development environment setup
- Core game engine architecture
- Initial concept art and 3D models

[Unreleased]: https://github.com/yourusername/starfighter-2.0/compare/v4.0.0...HEAD
[4.0.0]: https://github.com/yourusername/starfighter-2.0/compare/v0.1.0...v4.0.0
[0.1.0]: https://github.com/yourusername/starfighter-2.0/releases/tag/v0.1.0
