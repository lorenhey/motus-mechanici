import type { FidelityLevel, MechanismDefinition, SolverDefinition } from '../engine/types';

export type SolverType = SolverDefinition['type'];

export type CatalogFilter = 'ANIMATED' | 'ALL' | 'NON_KINEMATIC' | SolverType;

export interface SolverMeta {
  type: SolverType;
  label: string;
  shortLabel: string;
}

export const SOLVER_LIST: SolverMeta[] = [
  { type: 'CRANK_SLIDER', label: 'Crank-Slider', shortLabel: 'Crank-Slider' },
  { type: 'FOUR_BAR', label: 'Four-Bar Linkage', shortLabel: 'Four-Bar' },
  { type: 'SIMPLE_GEAR', label: 'Spur & Meshing Gears', shortLabel: 'Gear Pair' },
  { type: 'BELT_PULLEY', label: 'Belt & Pulley', shortLabel: 'Belt & Pulley' },
  { type: 'SCREW', label: 'Screw & Worm', shortLabel: 'Screw' },
  { type: 'CAM_FOLLOWER', label: 'Cam & Follower', shortLabel: 'Cam' },
  { type: 'INTERMITTENT', label: 'Intermittent & Ratchet', shortLabel: 'Intermittent' },
  { type: 'SCOTCH_YOKE', label: 'Scotch Yoke', shortLabel: 'Scotch Yoke' },
  { type: 'RACK_PINION', label: 'Rack & Pinion', shortLabel: 'Rack & Pinion' },
  { type: 'ESCAPEMENT', label: 'Escapement', shortLabel: 'Escapement' },
  { type: 'DIRECT', label: 'Direct Rotary', shortLabel: 'Rotary' },
  { type: 'PLANETARY_GEAR', label: 'Planetary Gear', shortLabel: 'Planetary' },
];

const SOLVER_MAP: Record<SolverType, SolverMeta> = Object.fromEntries(
  SOLVER_LIST.map((m) => [m.type, m])
) as Record<SolverType, SolverMeta>;

export function getSolverLabel(type: SolverType): string {
  return SOLVER_MAP[type]?.label ?? type;
}

export function getSolverShortLabel(type: SolverType): string {
  return SOLVER_MAP[type]?.shortLabel ?? type;
}

export function hasKinematicModel(entry: MechanismDefinition): boolean {
  return Boolean(entry.visuals && entry.visuals.length > 0);
}

export function formatFidelity(fidelity: FidelityLevel): string {
  switch (fidelity) {
    case 'EXACT':
      return 'Exact reconstruction';
    case 'KINEMATICALLY_RECONSTRUCTED':
      return 'Kinematically reconstructed';
    case 'INTERPRETATIVE':
      return 'Interpretative model';
    case 'ILLUSTRATIVE_ONLY':
      return 'Illustrative only';
    case 'STATIC':
    case 'STATIC_ASSET':
      return 'Static asset';
    default:
      return String(fidelity);
  }
}

export function cleanDisplayTitle(raw: string): string {
  const collapsed = raw
    .replace(/\s+/g, ' ')
    .replace(/[¬]+\s*$/g, '…')
    .replace(/[—-]\s*$/g, '')
    .trim();

  if (!collapsed) return 'Untitled Plate';

  // Convert all-caps OCR headings to readable sentence/title case while keeping short acronyms
  const letters = collapsed.replace(/[^A-Za-z]/g, '');
  if (letters.length > 4 && letters === letters.toUpperCase()) {
    return collapsed.charAt(0).toUpperCase() + collapsed.slice(1).toLowerCase();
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
