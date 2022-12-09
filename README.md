# Motus Mechanici

Computational kinematic reconstructions of the mechanical movements catalogued in Gardner D. Hiscox's *Mechanical Movements, Powers, Devices, and Appliances* (first edition 1899; sixteenth enlarged edition 1921).

Live atlas: https://lorenhey.github.io/motus-mechanici/

## Scope and Coverage

Parsing the OCR text of Hiscox's 16th edition yields **1,476 unique catalogued entries** (sequential numbering stops around figure 1665, with occasional OCR sub-figures):

* **Catalogued entries**: 1,476
* **Kinematically reconstructed (animated SVG models)**: 1,007
* **Illustrative only (archival text / non-kinematic diagrams)**: 394
* **Static assets (boilers, ropes, joints, bridges, cells, etc.)**: 75

Each animated plate runs directly in the browser on an underlying analytical kinematic solver. Selecting any plate opens the interactive sheet where parameters can be adjusted, motion can be paused and scrubbed by dragging the driving link, and the governing equations and live variable table update continuously.

## Kinematic Solvers

Entries with kinematic models are wired to twelve modular TypeScript solvers under `src/engine/solvers/`:

* **Crank-Slider** (`CRANK_SLIDER`) — 236 plates
* **Four-Bar Linkage** (`FOUR_BAR`) — 218 plates
* **Spur & Meshing Gears** (`SIMPLE_GEAR`) — 209 plates
* **Belt & Pulley** (`BELT_PULLEY`) — 122 plates
* **Screw & Worm** (`SCREW`) — 56 plates
* **Cam & Follower** (`CAM_FOLLOWER`) — 41 plates
* **Intermittent & Ratchet** (`INTERMITTENT`) — 32 plates
* **Scotch Yoke** (`SCOTCH_YOKE`) — 25 plates
* **Rack & Pinion** (`RACK_PINION`) — 23 plates
* **Escapements** (`ESCAPEMENT`) — 22 plates
* **Direct Rotary** (`DIRECT`) — 22 plates
* **Planetary Gear** (`PLANETARY_GEAR`) — 1 plate

## Fidelity Levels

Hiscox's engravings are schematic and rarely state exact dimensions. Every catalog entry records its reconstruction fidelity explicitly:

* **EXACT**: Geometry and operation reconstructed with high confidence from unequivocal source dimensions.
* **KINEMATICALLY_RECONSTRUCTED**: Kinematic principle is clear; representative proportions were selected for a functional model.
* **INTERPRETATIVE**: Probable mechanical interpretation with remaining geometric uncertainty.
* **ILLUSTRATIVE_ONLY**: Force diagrams, cross-sections, or insufficient kinematic information for simulation.
* **STATIC_ASSET**: Non-moving structures and components.

## Architecture

Built as a static single-page application deployed to GitHub Pages:

* **TypeScript Kinematic Engine** (`src/engine/`): Analytical solvers, parameter validation, and unit tests (`vitest`).
* **React + Vite**: Static client bundle with hash-based routing (`HashRouter`) for reliable GitHub Pages navigation.
* **Hand-written CSS & Native Math Formatting**: Zero CSS framework or font-pack runtime overhead; supports automatic System theme with manual Dark and Light black-and-white modes.

## Local Development

```bash
npm install
npm run dev
```

Tests, linting, and production build:

```bash
npm test
npm run lint
npm run build
```

## Public Domain & Licensing

* **Original work (`CC0-1.0`)**: All original code, kinematic solvers, tests, catalog processing scripts, styling, vector assets, and documentation in this repository are dedicated to the **Public Domain** under **CC0 1.0 Universal**. See [LICENSE](LICENSE) and https://creativecommons.org/publicdomain/zero/1.0/.
* **Historical source material**: Gardner D. Hiscox's *Mechanical Movements, Powers, Devices, and Appliances* (1899 first edition; 1921 sixteenth edition; author died 1908) is in the **Public Domain**. Note that `hiscox.txt` is an OCR transcript of an Internet Archive scan of a 2007 Dover republication; any modern publisher frontmatter in its opening lines is third-party material excluded from the CC0 dedication.
* **External dependencies**: Third-party packages installed via npm (`react`, `react-dom`, `react-router-dom`, and development tools listed in `package.json`) retain their original licenses.
