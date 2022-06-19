import { useEffect, useRef, useState } from 'react';
import { Mechanism } from '../engine/Mechanism';
import type { MechanismDefinition } from '../engine/types';
import { useLang } from '../i18n';
import { subscribeToTicker } from './ticker';
import { computeViewport, renderMechanismElements } from './renderMechanismSvg';
import { cleanExcerpt, formatFidelity } from '../utils/catalogHelpers';

interface MechanismThumbnailProps {
  def: MechanismDefinition;
  paused?: boolean;
}

export default function MechanismThumbnail({ def, paused = false }: MechanismThumbnailProps) {
  const { lang } = useLang();
  const [mech] = useState(() => new Mechanism(def));
  const [, setTick] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasVisuals = Boolean(def.visuals && def.visuals.length > 0);
  const isAnimated = hasVisuals && mech.driverKey !== null;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isAnimated || paused || !isVisible) return;

    return subscribeToTicker((dt) => {
      mech.advance(dt, 2.2);
      setTick((t) => (t + 1) % 10000);
    });
  }, [isAnimated, paused, isVisible, mech]);

  if (!hasVisuals) {
    return (
      <div className="plate-viewport plate-viewport--archival" ref={containerRef}>
        <div className="archival-label">{formatFidelity(def.fidelity, lang)}</div>
        <p className="archival-excerpt">{cleanExcerpt(def.source.originalDescription, 120)}</p>
      </div>
    );
  }

  const vp = computeViewport(mech, def, 400, 300, 26);

  return (
    <div className="plate-viewport" ref={containerRef}>
      <svg
        viewBox="0 0 400 300"
        className="plate-svg"
        role="img"
        aria-label={
          lang === 'es'
            ? `Diagrama cinemático de ${def.title}`
            : `Kinematic diagram of ${def.title}`
        }
      >
        {renderMechanismElements(mech, def, vp)}
      </svg>
    </div>
  );
}
