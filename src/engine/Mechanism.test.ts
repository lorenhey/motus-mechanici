import { describe, it, expect } from 'vitest';
import catalog from '../data/catalog.json';
import { Mechanism } from './Mechanism';
import type { MechanismDefinition } from './types';

const allMechanisms = catalog as unknown as MechanismDefinition[];

describe('Mechanism catalog integrity', () => {
  it('solves and advances every animated mechanism without NaN coordinates', () => {
    const animated = allMechanisms.filter((e) => e.visuals && e.visuals.length > 0);
    expect(animated.length).toBe(1007);

    for (const def of animated) {
      const m = new Mechanism(def);
      expect(m.driverKey, `${def.id} (${def.solver.type}) should have a driverKey`).not.toBeNull();

      m.advance(0.5);

      const pointKeys = Object.keys(m.points);
      expect(pointKeys.length, `${def.id} should produce computed points`).toBeGreaterThan(0);

      for (const key of pointKeys) {
        const pt = m.points[key];
        expect(Number.isFinite(pt.x), `${def.id}.${key}.x finite`).toBe(true);
        expect(Number.isFinite(pt.y), `${def.id}.${key}.y finite`).toBe(true);
      }
    }
  });

  it('handles non-standard Four-Bar parameter schemas (HISCOX-0008, 0012, 0013, 0044)', () => {
    for (const id of ['HISCOX-0008', 'HISCOX-0012', 'HISCOX-0013', 'HISCOX-0044']) {
      const def = allMechanisms.find((e) => e.id === id)!;
      const m = new Mechanism(def);
      expect(m.points['p0']).toBeDefined();
      expect(m.points['p1']).toBeDefined();
      expect(m.points['p2']).toBeDefined();
      expect(m.points['p3']).toBeDefined();
      expect(m.points['p3'].x).toBeGreaterThan(0);

      const x1Before = m.points['p1'].x;
      m.advance(0.4);
      expect(m.points['p1'].x).not.toBe(x1Before);
    }
  });

  it('handles BELT_PULLEY with d parameter and theta1 driver (HISCOX-0018)', () => {
    const def = allMechanisms.find((e) => e.id === 'HISCOX-0018')!;
    const m = new Mechanism(def);
    expect(m.driverKey).toBe('theta1');
    expect(m.points['p1'].x).toBe(100);
    expect(m.valid).toBe(true);

    m.advance(0.5);
    expect(m.state['theta2']).not.toBe(0);
  });

  it('handles SIMPLE_GEAR with theta1 driver (HISCOX-0026) and PLANETARY_GEAR (HISCOX-0980)', () => {
    const gearDef = allMechanisms.find((e) => e.id === 'HISCOX-0026')!;
    const gear = new Mechanism(gearDef);
    expect(gear.driverKey).toBe('theta1');
    gear.advance(0.5);
    expect(gear.state['theta2']).toBeLessThan(0);

    const planetaryDef = allMechanisms.find((e) => e.id === 'HISCOX-0980')!;
    const planetary = new Mechanism(planetaryDef);
    expect(planetary.driverKey).toBe('theta_s');
    const p1Before = { ...planetary.points['p1'] };
    planetary.advance(0.5);
    expect(planetary.points['p1'].y).not.toBe(p1Before.y);
  });
});
