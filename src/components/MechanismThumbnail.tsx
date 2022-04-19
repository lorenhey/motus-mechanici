import { useEffect, useState } from 'react';
import { Mechanism } from '../engine/Mechanism';
import type { MechanismDefinition } from '../engine/types';
import { subscribeToTicker } from './ticker';
import { renderMechanismElements } from './renderMechanismSvg';

interface MechanismThumbnailProps {
  def: MechanismDefinition;
}

export default function MechanismThumbnail({ def }: MechanismThumbnailProps) {
  const [mech] = useState(() => new Mechanism(def));
  const [, setTick] = useState(0);

  const hasVisuals = Boolean(def.visuals && def.visuals.length > 0);
  const isAnimated = hasVisuals && mech.state['theta'] !== undefined;

  useEffect(() => {
    if (!isAnimated) return;

    return subscribeToTicker((dt) => {
      mech.update('theta', mech.state['theta'] + dt * 2.5);
      setTick((t) => (t + 1) % 10000);
    });
  }, [isAnimated, mech]);

  if (!hasVisuals) {
    return (
      <div className="w-full h-36 bg-paper/60 border-b border-ink-light/10 flex flex-col items-center justify-center text-ink-light/60 p-4">
        <svg className="w-8 h-8 mb-1 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
        </svg>
        <span className="text-[11px] font-mono uppercase tracking-wider">Historical Diagram</span>
      </div>
    );
  }

  return (
    <div className="w-full h-36 bg-white border-b border-ink-light/10 flex items-center justify-center overflow-hidden relative">
      <svg
        viewBox="0 0 400 400"
        className="w-full h-full p-2 pointer-events-none select-none"
      >
        {renderMechanismElements(mech, def)}
      </svg>
      {isAnimated && (
        <span className="absolute bottom-1 right-2 text-[9px] font-mono text-ink-light/40 uppercase tracking-widest pointer-events-none">
          Live
        </span>
      )}
    </div>
  );
}
