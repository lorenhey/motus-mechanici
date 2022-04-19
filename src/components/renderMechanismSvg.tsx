import type { Mechanism } from '../engine/Mechanism';
import type { MechanismDefinition } from '../engine/types';

export function renderMechanismElements(
  mech: Mechanism,
  def: MechanismDefinition,
  cx = 200,
  cy = 200,
  scale = 2
) {
  const drawPoint = (pKey: string) => {
    const p = mech.points[pKey];
    if (!p) return null;
    return <circle key={pKey} cx={cx + p.x * scale} cy={cy - p.y * scale} r={4} fill="#2b2a27" />;
  };

  const drawLine = (p1Key: string, p2Key: string, strokeWidth = 2, color = '#2b2a27') => {
    const p1 = mech.points[p1Key];
    const p2 = mech.points[p2Key];
    if (!p1 || !p2) return null;
    return (
      <line
        key={`${p1Key}-${p2Key}`}
        x1={cx + p1.x * scale}
        y1={cy - p1.y * scale}
        x2={cx + p2.x * scale}
        y2={cy - p2.y * scale}
        stroke={mech.valid ? color : 'red'}
        strokeWidth={strokeWidth}
      />
    );
  };

  return (
    <>
      {def.visuals &&
        def.visuals.map((v, i) => {
          if (v.type === 'line' && v.p1 && v.p2) {
            return drawLine(v.p1, v.p2, 4, v.color);
          }
          if (v.type === 'point' && v.p1) {
            return drawPoint(v.p1);
          }
          if (v.type === 'rect' && v.p1 && v.width && v.height) {
            const p = mech.points[v.p1];
            if (!p) return null;
            return (
              <rect
                key={i}
                x={cx + p.x * scale - v.width / 2}
                y={cy - p.y * scale - v.height / 2}
                width={v.width}
                height={v.height}
                fill="none"
                stroke="#2b2a27"
                strokeWidth="2"
              />
            );
          }
          if ((v.type === 'circle' || v.type === 'gear') && v.p1 && v.radius) {
            const p = mech.points[v.p1];
            if (!p) return null;
            const r = (mech.state[v.radius] || 10) * scale;
            const angle = v.angle ? mech.state[v.angle] || 0 : 0;

            return (
              <g key={i}>
                <circle
                  cx={cx + p.x * scale}
                  cy={cy - p.y * scale}
                  r={Math.abs(r)}
                  fill="none"
                  stroke={v.color || '#2b2a27'}
                  strokeWidth="2"
                  strokeDasharray={v.type === 'gear' ? '4 4' : ''}
                />
                {v.type === 'gear' && (
                  <line
                    x1={cx + p.x * scale}
                    y1={cy - p.y * scale}
                    x2={cx + p.x * scale + r * Math.cos(angle)}
                    y2={cy - p.y * scale - r * Math.sin(angle)}
                    stroke={v.color || '#2b2a27'}
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          }
          if (v.type === 'belt' && v.p1 && v.p2 && v.radius) {
            const p1 = mech.points[v.p1];
            const p2 = mech.points[v.p2];
            if (!p1 || !p2) return null;

            const radii = v.radius.split(',');
            const r1 = (mech.state[radii[0]] || 10) * scale;
            const r2 = (mech.state[radii[1]] || 10) * scale;
            const crossed = mech.state['crossed'] === 1;

            let path = '';
            if (crossed) {
              path = `M ${cx + p1.x * scale} ${cy - p1.y * scale - r1} L ${cx + p2.x * scale} ${cy - p2.y * scale + r2}`;
              path += ` M ${cx + p1.x * scale} ${cy - p1.y * scale + r1} L ${cx + p2.x * scale} ${cy - p2.y * scale - r2}`;
            } else {
              path = `M ${cx + p1.x * scale} ${cy - p1.y * scale - r1} L ${cx + p2.x * scale} ${cy - p2.y * scale - r2}`;
              path += ` M ${cx + p1.x * scale} ${cy - p1.y * scale + r1} L ${cx + p2.x * scale} ${cy - p2.y * scale + r2}`;
            }

            return (
              <path key={i} d={path} stroke={v.color || '#888'} strokeWidth="2" fill="none" />
            );
          }
          if (v.type === 'cam' && v.p1 && v.radius) {
            const p1 = mech.points[v.p1];
            if (!p1) return null;

            const radii = v.radius.split(',');
            const rBase = (mech.state[radii[0]] || 10) * scale;
            const rLift = (mech.state[radii[1]] || 10) * scale;
            const angle = v.angle ? mech.state[v.angle] || 0 : 0;

            const r = rBase + rLift / 2;
            const offset = rLift / 2;

            return (
              <g
                key={i}
                transform={`translate(${cx + p1.x * scale}, ${cy - p1.y * scale}) rotate(${(-angle * 180) / Math.PI})`}
              >
                <circle
                  cx={0}
                  cy={-offset}
                  r={Math.abs(r)}
                  fill="none"
                  stroke={v.color || '#b7410e'}
                  strokeWidth="2"
                />
                <line x1={0} y1={0} x2={0} y2={-offset} stroke={v.color || '#b7410e'} strokeWidth="2" />
              </g>
            );
          }
          return null;
        })}
      {/* Ground line (specifically for crank slider) */}
      <line
        x1="0"
        y1={cy - (mech.state['e'] || 0) * scale}
        x2="400"
        y2={cy - (mech.state['e'] || 0) * scale}
        stroke="#ccc"
        strokeDasharray="4 4"
      />
    </>
  );
}
