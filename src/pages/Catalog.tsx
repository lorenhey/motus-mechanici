import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import catalog from '../data/catalog.json';
import MechanismThumbnail from '../components/MechanismThumbnail';
import type { MechanismDefinition } from '../engine/types';
import { useLang } from '../i18n';
import {
  SOLVER_LIST,
  cleanDisplayTitle,
  getSolverLabel,
  getSolverShortLabel,
  hasKinematicModel,
  type CatalogFilter,
  type SolverType,
} from '../utils/catalogHelpers';

const ITEMS_PER_PAGE = 24;
const ALL_MECHANISMS = catalog as unknown as MechanismDefinition[];

const CORPUS_COUNTS = (() => {
  let animated = 0;
  let illustrative = 0;
  let staticAssets = 0;
  const bySolver: Record<SolverType, number> = {
    CRANK_SLIDER: 0,
    FOUR_BAR: 0,
    SIMPLE_GEAR: 0,
    BELT_PULLEY: 0,
    SCREW: 0,
    CAM_FOLLOWER: 0,
    INTERMITTENT: 0,
    SCOTCH_YOKE: 0,
    RACK_PINION: 0,
    ESCAPEMENT: 0,
    DIRECT: 0,
    PLANETARY_GEAR: 0,
  };

  for (const entry of ALL_MECHANISMS) {
    if (hasKinematicModel(entry)) {
      animated++;
      bySolver[entry.solver.type] = (bySolver[entry.solver.type] ?? 0) + 1;
    } else if (entry.fidelity === 'STATIC_ASSET' || entry.fidelity === 'STATIC') {
      staticAssets++;
    } else {
      illustrative++;
    }
  }

  return {
    total: ALL_MECHANISMS.length,
    animated,
    nonKinematic: ALL_MECHANISMS.length - animated,
    illustrative,
    staticAssets,
    bySolver,
  };
})();

export default function Catalog() {
  const { lang } = useLang();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<CatalogFilter>('ANIMATED');
  const [page, setPage] = useState(1);
  const [indexOpen, setIndexOpen] = useState(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(min-width: 981px)').matches;
    }
    return true;
  });
  const [paused, setPaused] = useState(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const filtered = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    return ALL_MECHANISMS.filter((entry) => {
      const animated = hasKinematicModel(entry);

      if (selectedFilter === 'ANIMATED') {
        if (!animated) return false;
      } else if (selectedFilter === 'NON_KINEMATIC') {
        if (animated) return false;
      } else if (selectedFilter !== 'ALL') {
        if (!animated || entry.solver.type !== selectedFilter) return false;
      }

      if (term) {
        const matchesId = entry.id.toLowerCase().includes(term);
        const matchesTitle = entry.title.toLowerCase().includes(term);
        const matchesDesc = entry.source.originalDescription.toLowerCase().includes(term);
        const matchesFamily = entry.families.some((f) => f.toLowerCase().includes(term));
        if (!matchesId && !matchesTitle && !matchesDesc && !matchesFamily) return false;
      }

      return true;
    });
  }, [searchTerm, selectedFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const currentEntries = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, currentPage]);

  const rangeStart = filtered.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const rangeEnd = Math.min(currentPage * ITEMS_PER_PAGE, filtered.length);

  const activeFilterLabel =
    selectedFilter === 'ANIMATED'
      ? lang === 'es'
        ? `Todos los animados (${CORPUS_COUNTS.animated})`
        : `All animated (${CORPUS_COUNTS.animated})`
      : selectedFilter === 'ALL'
        ? lang === 'es'
          ? `Corpus completo (${CORPUS_COUNTS.total})`
          : `Complete corpus (${CORPUS_COUNTS.total})`
        : selectedFilter === 'NON_KINEMATIC'
          ? lang === 'es'
            ? `Ilustrativos y estáticos (${CORPUS_COUNTS.nonKinematic})`
            : `Illustrative & static (${CORPUS_COUNTS.nonKinematic})`
          : `${getSolverLabel(selectedFilter, lang)} (${CORPUS_COUNTS.bySolver[selectedFilter]})`;

  const handleFilterChange = (next: CatalogFilter) => {
    setSelectedFilter(next);
    setPage(1);
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 980px)').matches) {
      setIndexOpen(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderPagination = (position: 'top' | 'bottom') => {
    if (totalPages <= 1 && position === 'bottom') return null;
    const posLabel =
      lang === 'es'
        ? position === 'top'
          ? 'superior'
          : 'inferior'
        : position;
    return (
      <nav
        className={`pagination-bar pagination-bar--${position}`}
        aria-label={lang === 'es' ? `Paginación (${posLabel})` : `Pagination (${position})`}
      >
        <span className="pagination-summary mono">
          {filtered.length === 0
            ? lang === 'es'
              ? '0 láminas'
              : '0 plates'
            : lang === 'es'
              ? `Láminas ${rangeStart}–${rangeEnd} de ${filtered.length}`
              : `Plates ${rangeStart}–${rangeEnd} of ${filtered.length}`}
        </span>
        {totalPages > 1 && (
          <div className="pagination-controls">
            <button
              type="button"
              className="btn"
              onClick={() => goToPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
            >
              {lang === 'es' ? '← Anterior' : '← Previous'}
            </button>
            <span className="pagination-page mono">
              {lang === 'es' ? `Página ${currentPage} / ${totalPages}` : `Page ${currentPage} / ${totalPages}`}
            </span>
            <button
              type="button"
              className="btn"
              onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
            >
              {lang === 'es' ? 'Siguiente →' : 'Next →'}
            </button>
          </div>
        )}
      </nav>
    );
  };

  return (
    <div className="catalog-layout">
      <aside
        className="catalog-sidebar"
        aria-label={lang === 'es' ? 'Índice del catálogo y filtros' : 'Catalog index and filters'}
      >
        <div className="sidebar-block">
          <label htmlFor="plate-search" className="field-label">
            {lang === 'es' ? 'Buscar lámina, título o texto' : 'Search plate, title, or text'}
          </label>
          <input
            id="plate-search"
            type="search"
            className="search-input"
            placeholder={lang === 'es' ? 'ej. HISCOX-0113, gear, cam…' : 'e.g. HISCOX-0113, gear, cam…'}
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>

        <details
          className="filter-disclosure"
          open={indexOpen}
          onToggle={(e) => setIndexOpen((e.currentTarget as HTMLDetailsElement).open)}
        >
          <summary className="filter-summary">
            <span>{lang === 'es' ? 'Índice de mecanismos' : 'Mechanism Index'}</span>
            <span className="filter-summary-current mono">{activeFilterLabel}</span>
          </summary>
          <ul className="filter-list">
            <li>
              <button
                type="button"
                className={`filter-item ${selectedFilter === 'ANIMATED' ? 'is-active' : ''}`}
                aria-pressed={selectedFilter === 'ANIMATED'}
                onClick={() => handleFilterChange('ANIMATED')}
              >
                <span>{lang === 'es' ? 'Todos los animados' : 'All animated'}</span>
                <span className="mono">{CORPUS_COUNTS.animated}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`filter-item ${selectedFilter === 'ALL' ? 'is-active' : ''}`}
                aria-pressed={selectedFilter === 'ALL'}
                onClick={() => handleFilterChange('ALL')}
              >
                <span>{lang === 'es' ? 'Corpus completo' : 'Complete corpus'}</span>
                <span className="mono">{CORPUS_COUNTS.total}</span>
              </button>
            </li>
            <li className="filter-divider" role="separator" />
            {SOLVER_LIST.map((solver) => (
              <li key={solver.type}>
                <button
                  type="button"
                  className={`filter-item ${selectedFilter === solver.type ? 'is-active' : ''}`}
                  aria-pressed={selectedFilter === solver.type}
                  onClick={() => handleFilterChange(solver.type)}
                >
                  <span>{lang === 'es' ? solver.labelEs : solver.label}</span>
                  <span className="mono">{CORPUS_COUNTS.bySolver[solver.type]}</span>
                </button>
              </li>
            ))}
            <li className="filter-divider" role="separator" />
            <li>
              <button
                type="button"
                className={`filter-item ${selectedFilter === 'NON_KINEMATIC' ? 'is-active' : ''}`}
                aria-pressed={selectedFilter === 'NON_KINEMATIC'}
                onClick={() => handleFilterChange('NON_KINEMATIC')}
              >
                <span>{lang === 'es' ? 'Ilustrativos y estáticos' : 'Illustrative & static'}</span>
                <span className="mono">{CORPUS_COUNTS.nonKinematic}</span>
              </button>
            </li>
          </ul>
        </details>

        <div className="sidebar-block">
          <button
            type="button"
            className="btn btn--full"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused
              ? lang === 'es'
                ? 'Reanudar movimiento'
                : 'Resume all motion'
              : lang === 'es'
                ? 'Pausar movimiento'
                : 'Pause all motion'}
          </button>
        </div>
      </aside>

      <section className="catalog-main" aria-label={lang === 'es' ? 'Galería de láminas' : 'Plate gallery'}>
        {renderPagination('top')}

        {currentEntries.length === 0 ? (
          <div className="empty-state">
            <p>
              {lang === 'es'
                ? 'No hay láminas que coincidan con el filtro y la búsqueda actuales.'
                : 'No plates match the current filter and search term.'}
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setSearchTerm('');
                setSelectedFilter('ANIMATED');
                setPage(1);
              }}
            >
              {lang === 'es' ? 'Restablecer filtros' : 'Reset filters'}
            </button>
          </div>
        ) : (
          <div className="plate-grid">
            {currentEntries.map((entry) => {
              const animated = hasKinematicModel(entry);
              return (
                <Link
                  key={entry.id}
                  to={`/mechanisms/${entry.id}`}
                  className="plate-card"
                >
                  <div className="plate-card-head">
                    <span className="plate-id mono">{entry.id}</span>
                    <span className="plate-type">
                      {animated
                        ? getSolverShortLabel(entry.solver.type, lang)
                        : lang === 'es'
                          ? 'Archivo'
                          : 'Archival'}
                    </span>
                  </div>

                  <MechanismThumbnail def={entry} paused={paused} />

                  <div className="plate-card-foot">
                    <h2 className="plate-title">{cleanDisplayTitle(entry.title, lang)}</h2>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {renderPagination('bottom')}
      </section>
    </div>
  );
}
