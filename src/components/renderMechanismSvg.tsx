import React from 'react';
import type { Mechanism } from '../engine/Mechanism';
import type { MechanismDefinition, Point2D, Visual } from '../engine/types';

export interface ViewportTransform {
  width: number;
  height: number;
  cx: number;
  cy: number;
  scale: number;
}

export function resolveVisualNumber(
  mech: Mechanism,
  raw: string | number | undefined,
  fallback = 10
): number {
  if (raw === undefined) return fallback;
  if (typeof raw === 'number') return raw;
  if (mech.state[raw] !== undefined) return mech.state[raw];
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function mapStrokeColor(rawColor: string | undefined, valid: boolean): string {
  if (!valid) return 'var(--danger)';
  if (!rawColor) return 'var(--svg-ink)';
  const c = rawColor.toLowerCase().trim();
  if (c === '#b7410e' || c === '#ff0000' || c === 'red') {
    return 'var(--accent)';
  }
  if (c === '#ccc' || c === '#cccccc') {
    return 'var(--svg-guide)';
  }
  if (
    c === '#5a5854' ||
    c === '#888' ||
    c === '#888888' ||
    c === '#0000ff' ||
    c === '#00ff00'
  ) {
    return 'var(--svg-secondary)';
  }
  return 'var(--svg-ink)';
}

function getBounds(mech: Mechanism, def: MechanismDefinition) {
  const s = mech.state;
  const type = def.solver.type;

  if (type === 'CRANK_SLIDER') {
    const r = Math.abs(s['r'] ?? 40);
    const l = Math.abs(s['l'] ?? 100);
    const e = s['e'] ?? 0;
    return {
      minX: -r - 12,
      maxX: r + l + 24,
      minY: Math.min(-r, e - 16) - 10,
      maxY: Math.max(r, e + 16) + 10,
    };
  }

  if (type === 'FOUR_BAR') {
    // Use actual link lengths from points or params (supports mm and m scales)
    const p3x = Math.abs(mech.points['p3']?.x ?? 90) || 90;
    const p1 = mech.points['p1'] ?? { x: 30, y: 0 };
    const a = Math.hypot(p1.x, p1.y) || p3x * 0.35;
    const c =
      s['c'] ??
      s['r4'] ??
      (s['L_4'] !== undefined && s['L_1'] !== undefined
        ? Math.min(s['L_3'] ?? p3x * 0.7, s['L_4'])
        : p3x * 0.7);
    const maxR = Math.max(a, Math.abs(c), p3x * 0.5);
    const pad = Math.max(p3x, maxR) * 0.18;
    return {
      minX: -a - pad,
      maxX: p3x + Math.abs(c) * 0.85 + pad,
      minY: -maxR * 1.15 - pad,
      maxY: maxR * 1.15 + pad,
    };
  }

  if (type === 'SIMPLE_GEAR') {
    const r1 = Math.abs(s['r1'] ?? 30);
    const r2 = Math.abs(s['r2'] ?? 30);
    const angle = s['angle'] ?? 0;
    const internal = s['internal'] === 1;
    const d = internal ? Math.abs(r2 - r1) : r1 + r2;
    const x2 = d * Math.cos(angle);
    const y2 = d * Math.sin(angle);
    return {
      minX: Math.min(-r1, x2 - r2) - 8,
      maxX: Math.max(r1, x2 + r2) + 8,
      minY: Math.min(-r1, y2 - r2) - 8,
      maxY: Math.max(r1, y2 + r2) + 8,
    };
  }

  if (type === 'BELT_PULLEY') {
    const r1 = Math.abs(s['r1'] ?? 30);
    const r2 = Math.abs(s['r2'] ?? 30);
    const dx = s['dx'] ?? s['d'] ?? 100;
    const dy = s['dy'] ?? 0;
    return {
      minX: Math.min(-r1, dx - r2) - 10,
      maxX: Math.max(r1, dx + r2) + 10,
      minY: Math.min(-r1, dy - r2) - 10,
      maxY: Math.max(r1, dy + r2) + 10,
    };
  }

  if (type === 'PLANETARY_GEAR') {
    const rs = Math.abs(s['rs'] ?? 30);
    const rp = Math.abs(s['rp'] ?? 20);
    const rr = rs + 2 * rp;
    return {
      minX: -rr - 8,
      maxX: rr + 8,
      minY: -rr - 8,
      maxY: rr + 8,
    };
  }

  if (type === 'RACK_PINION') {
    const r = Math.abs(s['r'] ?? 30);
    const y0 = s['y0'] ?? -30;
    const halfW = Math.max(r * 2.8, 95);
    return {
      minX: -halfW,
      maxX: halfW,
      minY: Math.min(-r, y0 - 14) - 8,
      maxY: Math.max(r, y0 + 14) + 8,
    };
  }

  if (type === 'CAM_FOLLOWER') {
    const rBase = Math.abs(s['r_base'] ?? 30);
    const rLift = Math.abs(s['r_lift'] ?? 20);
    const rFollower = Math.abs(s['r_follower'] ?? 5);
    const rMax = rBase + rLift;
    return {
      minX: -rMax - 16,
      maxX: rMax + 16,
      minY: -rMax - 12,
      maxY: rMax + rFollower + 56,
    };
  }

  if (type === 'SCOTCH_YOKE') {
    const r = Math.abs(s['r'] ?? 30);
    const vertical = s['vertical'] === 1;
    const span = Math.max(r + 22, 58);
    return vertical
      ? { minX: -62, maxX: 62, minY: -span, maxY: span }
      : { minX: -span, maxX: span, minY: -62, maxY: 62 };
  }

  if (type === 'SCREW') {
    const pitch = Math.abs(s['pitch'] ?? 10);
    const travel = Math.max(pitch * 2.6 + 32, 68);
    return {
      minX: -travel,
      maxX: travel,
      minY: -36,
      maxY: 36,
    };
  }

  if (type === 'ESCAPEMENT') {
    return { minX: -58, maxX: 58, minY: -76, maxY: 56 };
  }

  if (type === 'INTERMITTENT') {
    return { minX: -48, maxX: 48, minY: -48, maxY: 48 };
  }

  // DIRECT or fallback
  return { minX: -52, maxX: 52, minY: -52, maxY: 52 };
}

export function computeViewport(
  mech: Mechanism,
  def: MechanismDefinition,
  width = 400,
  height = 300,
  padding = 24
): ViewportTransform {
  const b = getBounds(mech, def);
  const spanX = Math.max(b.maxX - b.minX, 1e-4);
  const spanY = Math.max(b.maxY - b.minY, 1e-4);
  const scale = Math.min((width - padding * 2) / spanX, (height - padding * 2) / spanY);
  const midX = (b.minX + b.maxX) / 2;
  const midY = (b.minY + b.maxY) / 2;
  return {
    width,
    height,
    cx: width / 2 - midX * scale,
    cy: height / 2 + midY * scale,
    scale,
  };
}

function renderGear(
  key: React.Key,
  x: number,
  y: number,
  rPx: number,
  angle: number,
  stroke: string,
  dashed = false
) {
  const r = Math.max(Math.abs(rPx), 4);
  const teethCount = Math.max(8, Math.min(28, Math.round(r / 3.4)));
  const tickInner = Math.max(r - 3.5, r * 0.84);
  const tickOuter = r + 3.5;

  const ticks: React.ReactNode[] = [];
  for (let t = 0; t < teethCount; t++) {
    const a = angle + (t * 2 * Math.PI) / teethCount;
    const cos = Math.cos(a);
    const sin = -Math.sin(a);
    ticks.push(
      <line
        key={t}
        x1={x + tickInner * cos}
        y1={y + tickInner * sin}
        x2={x + tickOuter * cos}
        y2={y + tickOuter * sin}
        stroke={stroke}
        strokeWidth="1.4"
      />
    );
  }

  return (
    <g key={key}>
      <circle
        cx={x}
        cy={y}
        r={r}
        fill="none"
        stroke={stroke}
        strokeWidth="1.6"
        strokeDasharray={dashed ? '4 3' : undefined}
      />
      {ticks}
      <line
        x1={x}
        y1={y}
        x2={x + r * 0.86 * Math.cos(angle)}
        y2={y - r * 0.86 * Math.sin(angle)}
        stroke={stroke}
        strokeWidth="1.8"
      />
      <circle cx={x} cy={y} r={3} fill="var(--svg-bg)" stroke={stroke} strokeWidth="1.5" />
    </g>
  );
}

function renderBeltPath(
  key: React.Key,
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number,
  crossed: boolean,
  stroke: string
) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const dist = Math.hypot(vx, vy);
  if (dist < 1e-3) return null;

  const alpha = Math.atan2(vy, vx);
  let d = '';

  if (crossed) {
    const ratio = Math.min(1, Math.max(-1, (r1 + r2) / dist));
    const beta = Math.acos(ratio);
    const a1 = alpha + beta;
    const a2 = alpha - beta;
    const p1a = { x: x1 + r1 * Math.cos(a1), y: y1 + r1 * Math.sin(a1) };
    const p2a = { x: x2 - r2 * Math.cos(a1), y: y2 - r2 * Math.sin(a1) };
    const p1b = { x: x1 + r1 * Math.cos(a2), y: y1 + r1 * Math.sin(a2) };
    const p2b = { x: x2 - r2 * Math.cos(a2), y: y2 - r2 * Math.sin(a2) };
    d = `M ${p1a.x} ${p1a.y} L ${p2a.x} ${p2a.y} M ${p1b.x} ${p1b.y} L ${p2b.x} ${p2b.y}`;
  } else {
    const ratio = Math.min(1, Math.max(-1, (r1 - r2) / dist));
    const beta = Math.acos(ratio);
    const a1 = alpha + beta;
    const a2 = alpha - beta;
    const p1a = { x: x1 + r1 * Math.cos(a1), y: y1 + r1 * Math.sin(a1) };
    const p2a = { x: x2 + r2 * Math.cos(a1), y: y2 + r2 * Math.sin(a1) };
    const p1b = { x: x1 + r1 * Math.cos(a2), y: y1 + r1 * Math.sin(a2) };
    const p2b = { x: x2 + r2 * Math.cos(a2), y: y2 + r2 * Math.sin(a2) };
    d = `M ${p1a.x} ${p1a.y} L ${p2a.x} ${p2a.y} M ${p1b.x} ${p1b.y} L ${p2b.x} ${p2b.y}`;
  }

  return <path key={key} d={d} stroke={stroke} strokeWidth="1.75" fill="none" />;
}

function hasExpressionVisuals(visuals: Visual[] | undefined): boolean {
  if (!visuals || visuals.length === 0) return false;
  return visuals.some(
    (v) =>
      (v.p1 !== undefined && v.p1.includes(',')) ||
      (v.p2 !== undefined && v.p2.includes(',')) ||
      (v.type as string) === 'link'
  );
}

export function renderMechanismElements(
  mech: Mechanism,
  def: MechanismDefinition,
  vp: ViewportTransform
) {
  const { cx, cy, scale, width } = vp;
  const toSvg = (p: Point2D) => ({ x: cx + p.x * scale, y: cy - p.y * scale });

  const drawJoint = (key: React.Key, p: Point2D, grounded = false) => {
    const s = toSvg(p);
    return (
      <circle
        key={key}
        cx={s.x}
        cy={s.y}
        r={grounded ? 4 : 3.2}
        fill={grounded ? 'var(--svg-ink)' : 'var(--svg-bg)'}
        stroke="var(--svg-ink)"
        strokeWidth="1.6"
      />
    );
  };

  const drawLineBetween = (
    key: React.Key,
    p1: Point2D,
    p2: Point2D,
    stroke: string,
    strokeWidth = 2.6,
    dashed = false
  ) => {
    const s1 = toSvg(p1);
    const s2 = toSvg(p2);
    return (
      <line
        key={key}
        x1={s1.x}
        y1={s1.y}
        x2={s2.x}
        y2={s2.y}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? '5 4' : undefined}
      />
    );
  };

  // Handle the 4 FOUR_BAR entries whose catalog visuals use raw coordinate expressions
  if (def.solver.type === 'FOUR_BAR' && hasExpressionVisuals(def.visuals)) {
    const { p0, p1, p2, p3 } = mech.points;
    if (!p0 || !p1 || !p2 || !p3) return null;
    return (
      <>
        {drawLineBetween('ground', p0, p3, 'var(--svg-guide)', 1.5, true)}
        {drawLineBetween('crank', p0, p1, mech.valid ? 'var(--accent)' : 'var(--danger)', 3)}
        {drawLineBetween('coupler', p1, p2, mech.valid ? 'var(--svg-ink)' : 'var(--danger)', 2.4)}
        {drawLineBetween('rocker', p2, p3, mech.valid ? 'var(--svg-secondary)' : 'var(--danger)', 2.4)}
        {drawJoint('j0', p0, true)}
        {drawJoint('j3', p3, true)}
        {drawJoint('j1', p1)}
        {drawJoint('j2', p2)}
      </>
    );
  }

  const elements: React.ReactNode[] = [];

  // Datum / guide line only for linear-rail mechanisms
  if (def.solver.type === 'CRANK_SLIDER') {
    const yGuide = cy - (mech.state['e'] || 0) * scale;
    elements.push(
      <line
        key="datum-slider"
        x1="12"
        y1={yGuide}
        x2={width - 12}
        y2={yGuide}
        stroke="var(--svg-guide)"
        strokeWidth="1"
        strokeDasharray="4 4"
      />
    );
  } else if (def.solver.type === 'SCREW') {
    elements.push(
      <line
        key="datum-screw"
        x1="16"
        y1={cy}
        x2={width - 16}
        y2={cy}
        stroke="var(--svg-guide)"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
    );
  } else if (def.solver.type === 'PLANETARY_GEAR' && mech.points['p0']) {
    const rs = Math.abs(mech.state['rs'] ?? 30);
    const rp = Math.abs(mech.state['rp'] ?? 20);
    const rr = (rs + 2 * rp) * scale;
    const c0 = toSvg(mech.points['p0']);
    elements.push(
      renderGear(
        'planetary-ring',
        c0.x,
        c0.y,
        rr,
        mech.state['theta_r'] ?? 0,
        'var(--svg-guide)',
        true
      )
    );
  }

  // Dedicated technical rendering for ESCAPEMENT (escape wheel + oscillating pendulum)
  if (def.solver.type === 'ESCAPEMENT' && mech.points['p1']) {
    const wheelCenter = toSvg(mech.points['p1']);
    const wheelR = 40 * scale;
    const wheelAngle = mech.state['wheel_angle'] ?? 0;
    const pendAngle = mech.state['pendulum_angle'] ?? 0;
    const pivot = toSvg({ x: 0, y: 44 });
    const rodLen = 92;
    const bob = toSvg({
      x: Math.sin(pendAngle) * rodLen,
      y: 44 - Math.cos(pendAngle) * rodLen,
    });
    const palletLeft = toSvg({
      x: Math.sin(pendAngle - 0.52) * 32,
      y: 44 - Math.cos(pendAngle - 0.52) * 32,
    });
    const palletRight = toSvg({
      x: Math.sin(pendAngle + 0.52) * 32,
      y: 44 - Math.cos(pendAngle + 0.52) * 32,
    });

    elements.push(
      renderGear('esc-wheel', wheelCenter.x, wheelCenter.y, wheelR, wheelAngle, 'var(--svg-secondary)'),
      <polyline
        key="esc-anchor"
        points={`${palletLeft.x},${palletLeft.y} ${pivot.x},${pivot.y} ${palletRight.x},${palletRight.y}`}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />,
      <line
        key="esc-pendulum"
        x1={pivot.x}
        y1={pivot.y}
        x2={bob.x}
        y2={bob.y}
        stroke="var(--accent)"
        strokeWidth="2"
      />,
      <circle
        key="esc-bob"
        cx={bob.x}
        cy={bob.y}
        r={7}
        fill="var(--svg-bg)"
        stroke="var(--accent)"
        strokeWidth="2"
      />,
      <circle
        key="esc-pivot"
        cx={pivot.x}
        cy={pivot.y}
        r={3.5}
        fill="var(--svg-ink)"
      />
    );
    return <>{elements}</>;
  }

  // Dedicated technical rendering for INTERMITTENT (Geneva / ratchet wheel + continuous driving pin)
  if (def.solver.type === 'INTERMITTENT' && mech.points['p0']) {
    const center = toSvg(mech.points['p0']);
    const rOut = 32 * scale;
    const rIn = 14 * scale;
    const thetaIn = mech.state['theta_in'] ?? mech.state['theta'] ?? 0;
    const thetaOut = mech.state['theta_out'] ?? 0;
    const pinX = center.x + rIn * Math.cos(thetaIn);
    const pinY = center.y - rIn * Math.sin(thetaIn);

    elements.push(
      renderGear('int-wheel', center.x, center.y, rOut, thetaOut, 'var(--svg-secondary)'),
      <circle
        key="int-driver"
        cx={center.x}
        cy={center.y}
        r={rIn}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.6"
        strokeDasharray="3 3"
      />,
      <line
        key="int-arm"
        x1={center.x}
        y1={center.y}
        x2={pinX}
        y2={pinY}
        stroke="var(--accent)"
        strokeWidth="2.2"
      />,
      <circle key="int-pin" cx={pinX} cy={pinY} r={3.5} fill="var(--accent)" />,
      <circle key="int-hub" cx={center.x} cy={center.y} r={3} fill="var(--svg-ink)" />
    );
    return <>{elements}</>;
  }

  // Render standard declarative visuals (draw lines/belts/shapes first, joints on top)
  const visuals = def.visuals ?? [];
  const pointsToDraw: { key: React.Key; p: Point2D; grounded: boolean }[] = [];

  visuals.forEach((v, i) => {
    const stroke = mapStrokeColor(v.color, mech.valid);

    if (v.type === 'line' && v.p1 && v.p2) {
      const p1 = mech.points[v.p1];
      const p2 = mech.points[v.p2];
      if (!p1 || !p2) return;
      const isGround = v.color?.toLowerCase() === '#ccc';
      elements.push(
        drawLineBetween(
          `line-${i}`,
          p1,
          p2,
          stroke,
          isGround ? 1.5 : 2.8,
          isGround
        )
      );
      return;
    }

    if (v.type === 'point' && v.p1) {
      const p = mech.points[v.p1];
      if (!p) return;
      pointsToDraw.push({ key: `pt-${i}`, p, grounded: v.p1 === 'p0' || v.p1 === 'p3' });
      return;
    }

    if (v.type === 'rect' && v.p1 && v.width && v.height) {
      const p = mech.points[v.p1];
      if (!p) return;
      const s = toSvg(p);
      const isScotchYoke = def.solver.type === 'SCOTCH_YOKE';
      const rectScale =
        def.solver.type === 'RACK_PINION' || isScotchYoke
          ? scale
          : Math.min(1.25, Math.max(0.7, scale * 0.65));
      const verticalYoke = isScotchYoke && mech.state['vertical'] === 1;
      const rw = (verticalYoke ? v.height : v.width) * rectScale;
      const rh = (verticalYoke ? v.width : v.height) * rectScale;
      elements.push(
        <rect
          key={`rect-${i}`}
          x={s.x - rw / 2}
          y={s.y - rh / 2}
          width={rw}
          height={rh}
          fill={isScotchYoke ? 'none' : 'var(--svg-bg)'}
          stroke={stroke}
          strokeWidth="1.8"
        />
      );
      return;
    }

    if (v.type === 'gear' && v.p1 && v.radius) {
      const p = mech.points[v.p1];
      if (!p) return;
      const s = toSvg(p);
      const rPx = resolveVisualNumber(mech, v.radius, 20) * scale;
      const angle = v.angle
        ? mech.state[v.angle] ??
          (v.angle === 'theta1' ? mech.state['theta'] : mech.state['theta1']) ??
          0
        : 0;
      elements.push(renderGear(`gear-${i}`, s.x, s.y, rPx, angle, stroke));
      return;
    }

    if (v.type === 'circle' && v.p1 && v.radius) {
      const p = mech.points[v.p1];
      if (!p) return;
      const s = toSvg(p);
      const rPx = Math.abs(resolveVisualNumber(mech, v.radius, 15) * scale);

      // Determine rotation angle for pulleys so rotation is visible
      let spokeAngle: number | null = null;
      if (v.angle && mech.state[v.angle] !== undefined) {
        spokeAngle = mech.state[v.angle];
      } else if (def.solver.type === 'BELT_PULLEY') {
        if (v.p1 === 'p0') {
          spokeAngle = mech.state['theta'] ?? mech.state['theta1'] ?? 0;
        } else if (v.p1 === 'p1') {
          spokeAngle = mech.state['theta2'] ?? 0;
        }
      }

      const circleStroke =
        def.solver.type === 'BELT_PULLEY' && v.p1 === 'p0' ? 'var(--accent)' : stroke;

      elements.push(
        <g key={`circle-${i}`}>
          <circle
            cx={s.x}
            cy={s.y}
            r={rPx}
            fill="var(--svg-bg)"
            stroke={circleStroke}
            strokeWidth="1.8"
          />
          {spokeAngle !== null && (
            <line
              x1={s.x}
              y1={s.y}
              x2={s.x + rPx * 0.85 * Math.cos(spokeAngle)}
              y2={s.y - rPx * 0.85 * Math.sin(spokeAngle)}
              stroke={circleStroke}
              strokeWidth="1.6"
            />
          )}
          <circle cx={s.x} cy={s.y} r={2.8} fill={circleStroke} />
        </g>
      );
      return;
    }

    if (v.type === 'belt' && v.p1 && v.p2) {
      const p1 = mech.points[v.p1];
      const p2 = mech.points[v.p2];
      if (!p1 || !p2) return;
      const s1 = toSvg(p1);
      const s2 = toSvg(p2);
      const radii = (v.radius ?? 'r1,r2').split(',');
      const r1 = Math.abs(resolveVisualNumber(mech, radii[0], 20) * scale);
      const r2 = Math.abs(resolveVisualNumber(mech, radii[1], 20) * scale);
      const crossed = mech.state['crossed'] === 1;
      elements.push(
        renderBeltPath(`belt-${i}`, s1.x, s1.y, r1, s2.x, s2.y, r2, crossed, 'var(--svg-ink)')
      );
      return;
    }

    if (v.type === 'cam' && v.p1 && v.radius) {
      const p1 = mech.points[v.p1];
      if (!p1) return;
      const s1 = toSvg(p1);
      const radii = v.radius.split(',');
      const rBase = resolveVisualNumber(mech, radii[0], 20) * scale;
      const rLift = resolveVisualNumber(mech, radii[1], 15) * scale;
      const angle = v.angle ? mech.state[v.angle] ?? 0 : 0;
      const r = Math.abs(rBase + rLift / 2);
      const offset = rLift / 2;
      const camStroke = mapStrokeColor(v.color ?? '#b7410e', mech.valid);

      elements.push(
        <g
          key={`cam-${i}`}
          transform={`translate(${s1.x}, ${s1.y}) rotate(${(-angle * 180) / Math.PI})`}
        >
          <circle
            cx={0}
            cy={-offset}
            r={r}
            fill="var(--svg-bg)"
            stroke={camStroke}
            strokeWidth="2"
          />
          <line x1={0} y1={0} x2={0} y2={-offset} stroke={camStroke} strokeWidth="1.8" />
          <circle cx={0} cy={0} r={3} fill="var(--svg-ink)" />
        </g>
      );
    }
  });

  // Draw joint dots last so they stay crisp above links
  for (const pt of pointsToDraw) {
    elements.push(drawJoint(pt.key, pt.p, pt.grounded));
  }

  return <>{elements}</>;
}
