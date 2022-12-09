import { useParams, Link } from 'react-router-dom';
import catalog from '../data/catalog.json';
import MechanismViewer from '../components/MechanismViewer';
import type { MechanismDefinition } from '../engine/types';
import {
  cleanDisplayTitle,
  formatFidelity,
  getSolverLabel,
  hasKinematicModel,
} from '../utils/catalogHelpers';

const ALL_MECHANISMS = catalog as unknown as MechanismDefinition[];

export default function MechanismDetail() {
  const { id } = useParams();

  const index = ALL_MECHANISMS.findIndex((e) => e.id === id);
  const entry = index >= 0 ? ALL_MECHANISMS[index] : undefined;

  if (!entry) {
    return (
      <div className="detail-shell">
        <p className="detail-not-found">Plate not found: {id ?? 'unknown'}.</p>
        <Link to="/" className="back-link">
          ← Return to plate index
        </Link>
      </div>
    );
  }

  const prevEntry = index > 0 ? ALL_MECHANISMS[index - 1] : null;
  const nextEntry = index < ALL_MECHANISMS.length - 1 ? ALL_MECHANISMS[index + 1] : null;
  const animated = hasKinematicModel(entry);
  const displayTitle = cleanDisplayTitle(entry.title);

  return (
    <article className="detail-shell">
      <div className="detail-top-nav">
        <Link to="/" className="back-link">
          ← Return to plate index
        </Link>
        <div className="detail-seq-links mono">
          {prevEntry && (
            <Link to={`/mechanisms/${prevEntry.id}`}>← {prevEntry.id}</Link>
          )}
          {nextEntry && (
            <Link to={`/mechanisms/${nextEntry.id}`}>{nextEntry.id} →</Link>
          )}
        </div>
      </div>

      <header className="detail-header">
        <div className="detail-title-row">
          <h2>{displayTitle}</h2>
          <span className="detail-id mono">{entry.id}</span>
        </div>
        <p className="detail-citation">
          Source: Gardner D. Hiscox ({entry.source.edition})
          {entry.source.page > 0 ? `, p. ${entry.source.page}` : ''}
          {entry.source.figureNumber ? `, Fig. ${entry.source.figureNumber}` : ''}
          {entry.source.url && (
            <>
              {' · '}
              <a href={entry.source.url} target="_blank" rel="noreferrer">
                Internet Archive scan
              </a>
            </>
          )}
        </p>
      </header>

      <div className="detail-grid">
        <div className="detail-primary">
          <MechanismViewer key={entry.id} def={entry} />
        </div>

        <div className="detail-notes">
          <section className="note-section">
            <h3>Original Text</h3>
            {entry.source.originalTitle &&
              entry.source.originalTitle.trim() !== displayTitle && (
                <p className="original-heading">{entry.source.originalTitle.replace(/\s+/g, ' ').trim()}</p>
              )}
            <p className="original-description">
              {entry.source.originalDescription || 'No original description recorded.'}
            </p>
          </section>

          <section className="note-section">
            <h3>Classification</h3>
            <dl className="meta-list">
              <div>
                <dt>Fidelity</dt>
                <dd>{formatFidelity(entry.fidelity)}</dd>
              </div>
              <div>
                <dt>Kinematic model</dt>
                <dd>{animated ? getSolverLabel(entry.solver.type) : 'None (non-kinematic)'}</dd>
              </div>
              <div>
                <dt>Degrees of freedom</dt>
                <dd className={animated && entry.degreesOfFreedom > 0 ? 'mono' : undefined}>
                  {!animated ? '—' : entry.degreesOfFreedom > 0 ? entry.degreesOfFreedom : 'Unknown'}
                </dd>
              </div>
              {entry.source.figureNumber && (
                <div>
                  <dt>Hiscox figure</dt>
                  <dd className="mono">{entry.source.figureNumber}</dd>
                </div>
              )}
            </dl>
          </section>

          {entry.assumptions && entry.assumptions.length > 0 && (
            <section className="note-section">
              <h3>Modeling Assumptions</h3>
              <ul className="assumptions-list">
                {entry.assumptions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <nav className="detail-bottom-nav" aria-label="Adjacent plates">
        <div>
          {prevEntry && (
            <Link to={`/mechanisms/${prevEntry.id}`}>
              ← {prevEntry.id}: {cleanDisplayTitle(prevEntry.title)}
            </Link>
          )}
        </div>
        <div>
          {nextEntry && (
            <Link to={`/mechanisms/${nextEntry.id}`}>
              {nextEntry.id}: {cleanDisplayTitle(nextEntry.title)} →
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
