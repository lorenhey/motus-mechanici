import React, { useEffect, useRef, useState } from 'react';
import { Mechanism } from '../engine/Mechanism';
import type { MechanismDefinition, Parameter } from '../engine/types';
import { useLang } from '../i18n';
import LiveMath from './LiveMath';
import { computeViewport, renderMechanismElements } from './renderMechanismSvg';
import { formatNumber } from '../utils/catalogHelpers';

interface MechanismViewerProps {
  def: MechanismDefinition;
}

function getSliderBounds(p: Parameter): { min: number; max: number; step: number } {
  const hasMin = typeof p.min === 'number' && Number.isFinite(p.min);
  const hasMax = typeof p.max === 'number' && Number.isFinite(p.max);
  const min = hasMin ? p.min : p.value > 0 ? Number((p.value * 0.25).toFixed(3)) : -50;
  const max = hasMax ? p.max : p.value > 0 ? Number((p.value * 2.5).toFixed(3)) : 50;
  const span = Math.abs(max - min);
  const step = span <= 1 ? 0.01 : span <= 10 ? 0.1 : 1;
  return { min, max, step };
}

export default function MechanismViewer({ def }: MechanismViewerProps) {
  const { lang } = useLang();
  const [mech] = useState<Mechanism>(() => new Mechanism(def));
  const [, setTick] = useState(0);
  const animationRef = useRef<number>(0);
  const [isPlaying, setIsPlaying] = useState(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const svgRef = useRef<SVGSVGElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const hasVisuals = Boolean(def.visuals && def.visuals.length > 0);
  const canAnimate = hasVisuals && mech.driverKey !== null;

  useEffect(() => {
    if (!canAnimate || !isPlaying) return;

    let lastTime = performance.now();
    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;
      mech.advance(dt, 2.0);
      setTick((t) => (t + 1) % 10000);
      animationRef.current = requestAnimationFrame(loop);
    };

    animationRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationRef.current);
  }, [mech, canAnimate, isPlaying]);

  const vp = computeViewport(mech, def, 400, 300, 26);

  const updateAngleFromPointer = (e: React.PointerEvent) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * vp.width;
    const svgY = ((e.clientY - rect.top) / rect.height) * vp.height;
    const x = svgX - vp.cx;
    const y = -(svgY - vp.cy);

    let angle = Math.atan2(y, x);
    if (angle < 0) angle += 2 * Math.PI;
    mech.setDriverAngle(angle);
    setTick((t) => (t + 1) % 10000);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!canAnimate || isPlaying) return;
    setIsDragging(true);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    updateAngleFromPointer(e);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    updateAngleFromPointer(e);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    (e.currentTarget as Element).releasePointerCapture(e.pointerId);
  };

  const handleReset = () => {
    mech.reset();
    setTick((t) => (t + 1) % 10000);
  };

  if (!hasVisuals) {
    return (
      <section
        className="viewer-section"
        aria-label={lang === 'es' ? 'Estado del diagrama' : 'Diagram status'}
      >
        <div className="archival-plate-notice">
          <p className="archival-plate-title">
            {lang === 'es'
              ? 'Sin simulación cinemática disponible para esta lámina'
              : 'No kinematic simulation available for this plate'}
          </p>
          <p className="muted">
            {lang === 'es'
              ? 'Esta entrada está clasificada como no cinemática o solo ilustrativa en el corpus. Consultar la descripción original de Hiscox y el enlace al escaneo de archivo para ver la figura grabada.'
              : "This entry is classified as non-kinematic or illustrative only in the corpus. Refer to Hiscox's original description and archival scan link for the engraved figure."}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="viewer-section"
      aria-label={lang === 'es' ? 'Simulación cinemática interactiva' : 'Interactive kinematic simulation'}
    >
      <div className={`canvas-frame ${!isPlaying ? 'canvas-frame--interactive' : ''}`}>
        <svg
          ref={svgRef}
          viewBox="0 0 400 300"
          className="viewer-svg"
          role="img"
          aria-label={
            lang === 'es'
              ? `Simulación interactiva de ${def.title}`
              : `Interactive simulation of ${def.title}`
          }
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {renderMechanismElements(mech, def, vp)}
        </svg>
      </div>

      <div className="viewer-toolbar">
        <div className="viewer-buttons">
          <button type="button" className="btn btn--primary" onClick={() => setIsPlaying(!isPlaying)}>
            {isPlaying
              ? lang === 'es'
                ? 'Pausar'
                : 'Pause'
              : lang === 'es'
                ? 'Reproducir'
                : 'Play'}
          </button>
          <button type="button" className="btn" onClick={handleReset}>
            {lang === 'es' ? 'Reiniciar' : 'Reset'}
          </button>
        </div>
        <span className="viewer-hint">
          {!mech.valid ? (
            <span className="status-invalid">
              {lang === 'es'
                ? 'Configuración geométricamente inválida'
                : 'Geometrically invalid configuration'}
            </span>
          ) : isPlaying ? (
            lang === 'es'
              ? 'Pausar para arrastrar el eslabón de entrada manualmente'
              : 'Pause to drag input link manually'
          ) : lang === 'es' ? (
            'Arrastrar dentro del marco para ajustar el ángulo de entrada'
          ) : (
            'Drag inside frame to scrub input angle'
          )}
        </span>
      </div>

      {def.parameters.length > 0 && (
        <fieldset className="spec-fieldset">
          <legend>{lang === 'es' ? 'Parámetros' : 'Parameters'}</legend>
          <div className="param-list">
            {def.parameters.map((p) => {
              const value = mech.state[p.id] ?? p.value;
              if (p.unit === 'bool') {
                return (
                  <label key={p.id} className="param-checkbox">
                    <input
                      type="checkbox"
                      checked={value === 1}
                      onChange={(e) => {
                        mech.update(p.id, e.target.checked ? 1 : 0);
                        setTick((t) => (t + 1) % 10000);
                      }}
                    />
                    <span>{p.label}</span>
                  </label>
                );
              }

              const { min, max, step } = getSliderBounds(p);
              return (
                <div key={p.id} className="param-row">
                  <div className="param-header">
                    <label htmlFor={`param-${p.id}`}>{p.label}</label>
                    <span className="mono">
                      {formatNumber(value)} {p.unit}
                    </span>
                  </div>
                  <input
                    id={`param-${p.id}`}
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={(e) => {
                      mech.update(p.id, Number(e.target.value));
                      setTick((t) => (t + 1) % 10000);
                    }}
                  />
                </div>
              );
            })}
          </div>
        </fieldset>
      )}

      {def.equations && def.equations.length > 0 && (
        <div className="equations-section">
          <h3>{lang === 'es' ? 'Ecuaciones de gobierno' : 'Governing Equations'}</h3>
          {def.equations.map((eq, i) => (
            <LiveMath key={i} equation={eq} state={mech.state} />
          ))}
        </div>
      )}

      {def.variables.length > 0 && (
        <div className="state-section">
          <h3>{lang === 'es' ? 'Estado cinemático en vivo' : 'Live Kinematic State'}</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Variable</th>
                <th>{lang === 'es' ? 'Símbolo' : 'Symbol'}</th>
                <th className="num">{lang === 'es' ? 'Valor' : 'Value'}</th>
                <th>{lang === 'es' ? 'Unidad' : 'Unit'}</th>
              </tr>
            </thead>
            <tbody>
              {def.variables.map((v) => (
                <tr key={v.id}>
                  <td>{v.label}</td>
                  <td className="mono">{v.id}</td>
                  <td className="mono num">{formatNumber(mech.state[v.id] ?? 0)}</td>
                  <td className="mono">{v.unit || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
