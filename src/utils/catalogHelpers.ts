import type { FidelityLevel, MechanismDefinition, SolverDefinition } from '../engine/types';
import type { Lang } from '../i18n';

export type SolverType = SolverDefinition['type'];

export type CatalogFilter = 'ANIMATED' | 'ALL' | 'NON_KINEMATIC' | SolverType;

export interface SolverMeta {
  type: SolverType;
  label: string;
  shortLabel: string;
  labelEs: string;
  shortLabelEs: string;
}

export const SOLVER_LIST: SolverMeta[] = [
  {
    type: 'CRANK_SLIDER',
    label: 'Crank-Slider',
    shortLabel: 'Crank-Slider',
    labelEs: 'Biela-manivela',
    shortLabelEs: 'Biela-manivela',
  },
  {
    type: 'FOUR_BAR',
    label: 'Four-Bar Linkage',
    shortLabel: 'Four-Bar',
    labelEs: 'Cuadrilátero articulado',
    shortLabelEs: '4 barras',
  },
  {
    type: 'SIMPLE_GEAR',
    label: 'Spur & Meshing Gears',
    shortLabel: 'Gear Pair',
    labelEs: 'Engranajes rectos y acoplados',
    shortLabelEs: 'Engranajes',
  },
  {
    type: 'BELT_PULLEY',
    label: 'Belt & Pulley',
    shortLabel: 'Belt & Pulley',
    labelEs: 'Correa y polea',
    shortLabelEs: 'Correa y polea',
  },
  {
    type: 'SCREW',
    label: 'Screw & Worm',
    shortLabel: 'Screw',
    labelEs: 'Tornillo y sinfín',
    shortLabelEs: 'Tornillo',
  },
  {
    type: 'CAM_FOLLOWER',
    label: 'Cam & Follower',
    shortLabel: 'Cam',
    labelEs: 'Leva y seguidor',
    shortLabelEs: 'Leva',
  },
  {
    type: 'INTERMITTENT',
    label: 'Intermittent & Ratchet',
    shortLabel: 'Intermittent',
    labelEs: 'Intermitente y trinquete',
    shortLabelEs: 'Intermitente',
  },
  {
    type: 'SCOTCH_YOKE',
    label: 'Scotch Yoke',
    shortLabel: 'Scotch Yoke',
    labelEs: 'Yugo escocés',
    shortLabelEs: 'Yugo escocés',
  },
  {
    type: 'RACK_PINION',
    label: 'Rack & Pinion',
    shortLabel: 'Rack & Pinion',
    labelEs: 'Piñón y cremallera',
    shortLabelEs: 'Cremallera',
  },
  {
    type: 'ESCAPEMENT',
    label: 'Escapement',
    shortLabel: 'Escapement',
    labelEs: 'Escape',
    shortLabelEs: 'Escape',
  },
  {
    type: 'DIRECT',
    label: 'Direct Rotary',
    shortLabel: 'Rotary',
    labelEs: 'Rotación directa',
    shortLabelEs: 'Rotativo',
  },
  {
    type: 'PLANETARY_GEAR',
    label: 'Planetary Gear',
    shortLabel: 'Planetary',
    labelEs: 'Engranaje planetario',
    shortLabelEs: 'Planetario',
  },
];

const SOLVER_MAP: Record<SolverType, SolverMeta> = Object.fromEntries(
  SOLVER_LIST.map((m) => [m.type, m])
) as Record<SolverType, SolverMeta>;

export function getSolverLabel(type: SolverType, lang: Lang = 'es'): string {
  const meta = SOLVER_MAP[type];
  if (!meta) return type;
  return lang === 'es' ? meta.labelEs : meta.label;
}

export function getSolverShortLabel(type: SolverType, lang: Lang = 'es'): string {
  const meta = SOLVER_MAP[type];
  if (!meta) return type;
  return lang === 'es' ? meta.shortLabelEs : meta.shortLabel;
}

export function hasKinematicModel(entry: MechanismDefinition): boolean {
  return Boolean(entry.visuals && entry.visuals.length > 0);
}

export function formatFidelity(fidelity: FidelityLevel, lang: Lang = 'es'): string {
  switch (fidelity) {
    case 'EXACT':
      return lang === 'es' ? 'Reconstrucción exacta' : 'Exact reconstruction';
    case 'KINEMATICALLY_RECONSTRUCTED':
      return lang === 'es' ? 'Reconstrucción cinemática' : 'Kinematically reconstructed';
    case 'INTERPRETATIVE':
      return lang === 'es' ? 'Modelo interpretativo' : 'Interpretative model';
    case 'ILLUSTRATIVE_ONLY':
      return lang === 'es' ? 'Solo ilustrativo' : 'Illustrative only';
    case 'STATIC':
    case 'STATIC_ASSET':
      return lang === 'es' ? 'Recurso estático' : 'Static asset';
    default:
      return String(fidelity);
  }
}

export function cleanDisplayTitle(raw: string, lang: Lang = 'es'): string {
  const collapsed = raw
    .replace(/\s+/g, ' ')
    .replace(/[¬]+\s*$/g, '…')
    .replace(/[—-]\s*$/g, '')
    .trim();

  if (!collapsed) return lang === 'es' ? 'Lámina sin título' : 'Untitled Plate';

  // Convert all-caps OCR headings to readable sentence case while preserving leading punctuation
  const letters = collapsed.replace(/[^A-Za-z]/g, '');
  if (letters.length > 4 && letters === letters.toUpperCase()) {
    return collapsed.toLowerCase().replace(/[a-z]/, (c) => c.toUpperCase());
  }
  return collapsed;
}

export function cleanExcerpt(raw: string, maxLen = 135): string {
  const cleaned = raw.replace(/\s+/g, ' ').replace(/¬\s*/g, '').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen).trimEnd()}…`;
}

export function formatNumber(value: number): string {
  if (Number.isNaN(value) || !Number.isFinite(value)) return '—';
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(3).replace(/\.?0+$/, '');
}
