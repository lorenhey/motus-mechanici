# motus-mechanici

[Español](#español) · [English](#english)

---

## Español

Solvers cinemáticos planos 2D y visor de catálogo en React/Vite basados en *Mechanical Movements, Powers, Devices, and Appliances* (1899) de Gardner D. Hiscox.

### Contenido

- `src/engine/`: motor cinemático en TypeScript, 12 solvers analíticos y pruebas unitarias con Vitest.
- `src/data/catalog.json`: 1.476 entradas parseadas (1.007 con modelos cinemáticos, 394 ilustrativas, 75 estáticas).
- `src/pages/`, `src/components/`: búsqueda y filtrado de catálogo, visor SVG, controles deslizantes de parámetros y lectura de estado en vivo.
- `scripts/`: scripts de extracción OCR y mapeo del catálogo.

### Solvers

| Solver | Cantidad |
| --- | ---: |
| `CRANK_SLIDER` | 236 |
| `FOUR_BAR` | 218 |
| `SIMPLE_GEAR` | 209 |
| `BELT_PULLEY` | 122 |
| `SCREW` | 56 |
| `CAM_FOLLOWER` | 41 |
| `INTERMITTENT` | 32 |
| `SCOTCH_YOKE` | 25 |
| `RACK_PINION` | 23 |
| `ESCAPEMENT` | 22 |
| `DIRECT` | 22 |
| `PLANETARY_GEAR` | 1 |

### Comandos

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

### Licencia

- Código original, pruebas, scripts y documentación: Dominio Público bajo [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) ([LICENSE](LICENSE)).
- Texto fuente de Gardner D. Hiscox (1899 / 1921): Dominio Público. Los preliminares editoriales en `hiscox.txt` son material de terceros excluido de CC0.
- Los paquetes npm listados en `package.json` conservan sus licencias originales.

---

## English

2D planar kinematic solvers and React/Vite catalog viewer based on Gardner D. Hiscox's *Mechanical Movements, Powers, Devices, and Appliances* (1899).

### Contents

- `src/engine/`: TypeScript kinematic engine, 12 analytical solvers, and Vitest unit tests.
- `src/data/catalog.json`: 1,476 parsed entries (1,007 with kinematic models, 394 illustrative, 75 static).
- `src/pages/`, `src/components/`: catalog search/filtering, SVG viewer, parameter sliders, and live state readout.
- `scripts/`: OCR extraction and catalog mapping scripts.

### Solvers

| Solver | Count |
| --- | ---: |
| `CRANK_SLIDER` | 236 |
| `FOUR_BAR` | 218 |
| `SIMPLE_GEAR` | 209 |
| `BELT_PULLEY` | 122 |
| `SCREW` | 56 |
| `CAM_FOLLOWER` | 41 |
| `INTERMITTENT` | 32 |
| `SCOTCH_YOKE` | 25 |
| `RACK_PINION` | 23 |
| `ESCAPEMENT` | 22 |
| `DIRECT` | 22 |
| `PLANETARY_GEAR` | 1 |

### Commands

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

### License

- Original code, tests, scripts, and documentation: Public Domain under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) ([LICENSE](LICENSE)).
- Source text by Gardner D. Hiscox (1899 / 1921): Public Domain. Publisher frontmatter in `hiscox.txt` is third-party material excluded from CC0.
- npm packages in `package.json` retain their original licenses.
