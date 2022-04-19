import React, { useEffect, useRef, useState } from 'react';
import { Mechanism } from '../engine/Mechanism';
import type { MechanismDefinition } from '../engine/types';
import LiveMath from './LiveMath';
import { renderMechanismElements } from './renderMechanismSvg';

interface MechanismViewerProps {
  def: MechanismDefinition;
}

export default function MechanismViewer({ def }: MechanismViewerProps) {
  const [mech, setMech] = useState<Mechanism>(() => new Mechanism(def));
  const [, setTick] = useState(0);
  const animationRef = useRef<number>(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  useEffect(() => {
    const m = new Mechanism(def);
    setMech(m);
    setTick(t => t + 1);
  }, [def]);

  useEffect(() => {
    if (!mech || !isPlaying) return;
    
    let lastTime = performance.now();
    const loop = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;
      
      // Basic driver: increment theta
      if (mech.state['theta'] !== undefined) {
        // speed: 1 radian per sec
        mech.update('theta', mech.state['theta'] + dt * 2);
      }
      
      setTick(t => t + 1);
      animationRef.current = requestAnimationFrame(loop);
    };
    
    animationRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationRef.current!);
  }, [mech, isPlaying]);

  if (!mech) return null;

  // Viewport mapping (naive for now)
  const cx = 200;
  const cy = 200;
  const scale = 2; // e.g., if radius is 40, drawn as 80

  const handlePointerDown = (e: React.PointerEvent) => {
    // Only allow drag if paused
    if (isPlaying) return;
    setIsDragging(true);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - cx;
    const y = -(e.clientY - rect.top - cy); // invert y for math coordinates
    
    // Calculate new angle
    let angle = Math.atan2(y, x);
    if (angle < 0) angle += 2 * Math.PI;
    
    mech.update('theta', angle);
    setTick(t => t + 1);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as Element).releasePointerCapture(e.pointerId);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="bg-white border border-ink-light/20 shadow-sm mb-4">
        <svg 
          ref={svgRef}
          width="400" height="400" 
          className="block touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {renderMechanismElements(mech, def, cx, cy, scale)}
        </svg>
      </div>
      <div className="flex gap-4 mb-4 items-center">
        <button 
          className="px-4 py-2 bg-ink text-paper rounded hover:bg-ink-light transition-colors"
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        {!isPlaying && <span className="text-sm text-ink-light italic">Click and drag inside the canvas to move manually.</span>}
      </div>

      <div className="w-full max-w-md bg-white p-4 border border-ink-light/20 shadow-sm text-sm mb-4">
        <h4 className="font-bold mb-2">Parameters</h4>
        {def.parameters.map(p => (
          <div key={p.id} className="mb-2">
            <div className="flex justify-between">
              <label className="text-ink-light">{p.label}</label>
              <span className="font-mono">{mech.state[p.id]} {p.unit}</span>
            </div>
            <input 
              type="range" 
              min={p.min} 
              max={p.max} 
              step="1"
              value={mech.state[p.id]} 
              onChange={(e) => {
                mech.update(p.id, Number(e.target.value));
                setTick(t => t + 1);
              }}
              className="w-full"
            />
          </div>
        ))}
      </div>

      {def.equations && def.equations.map((eq, i) => (
        <LiveMath key={i} equation={eq} state={mech.state} />
      ))}
      <div className="w-full max-w-md bg-white p-4 border border-ink-light/20 shadow-sm text-sm mt-4">
        <h4 className="font-bold mb-2">State</h4>
        <pre className="font-mono">{JSON.stringify(mech.state, null, 2)}</pre>
      </div>
    </div>
  );
}
