import type { MechanismDefinition, Point2D } from './types';
import { solveCrankSlider } from './solvers/CrankSliderSolver';
import { solveFourBar } from './solvers/FourBarSolver';
import { solveSimpleGear } from './solvers/SimpleGearSolver';
import { solveBeltPulley } from './solvers/BeltPulleySolver';
import { solvePlanetaryGear } from './solvers/PlanetaryGearSolver';
import { solveRackPinion } from './solvers/RackPinionSolver';
import { solveCamFollower } from './solvers/CamFollowerSolver';
import { solveScotchYoke } from './solvers/ScotchYokeSolver';
import { solveScrew } from './solvers/ScrewSolver';
import { solveIntermittent } from './solvers/IntermittentSolver';
import { solveEscapement } from './solvers/EscapementSolver';
import { solveDirect } from './solvers/DirectSolver';

const DRIVER_KEYS = ['theta', 'theta1', 'theta_s', 'theta2', 'theta_2', 'theta_1'] as const;

function normalizeAngle(rad: number): number {
  const twoPi = 2 * Math.PI;
  return ((rad % twoPi) + twoPi) % twoPi;
}

export class Mechanism {
  def: MechanismDefinition;

  // Current state of parameters and variables
  state: Record<string, number> = {};

  // Computed positions of all joints/points for rendering
  points: Record<string, Point2D> = {};

  // Validity of the current geometric configuration
  valid: boolean = true;

  // Internal continuous animation phase (radians)
  phase: number = 0;

  // Primary input variable key for this mechanism
  driverKey: string | null = null;

  constructor(def: MechanismDefinition) {
    this.def = def;
    this.reset();
  }

  reset() {
    this.state = {};
    this.points = {};
    this.phase = 0;
    for (const p of this.def.parameters) {
      this.state[p.id] = p.value;
    }
    for (const v of this.def.variables) {
      this.state[v.id] = 0;
    }
    this.driverKey = this.resolveDriverKey();
    this.solve();
  }

  private resolveDriverKey(): string | null {
    for (const key of DRIVER_KEYS) {
      if (this.state[key] !== undefined) {
        return key;
      }
    }
    return null;
  }

  get isReciprocating(): boolean {
    const t = this.def.solver.type;
    return t === 'SCREW' || t === 'RACK_PINION';
  }

  advance(dt: number, angularSpeed = 2.0) {
    if (!this.driverKey) return;
    this.phase += dt * angularSpeed;

    const solverType = this.def.solver.type;
    if (solverType === 'SCREW') {
      // Smooth reciprocating screw stroke within +/- 2.5 turns so nut stays in view
      this.state[this.driverKey] = Math.sin(this.phase * 0.55) * 2.5 * Math.PI;
    } else if (solverType === 'RACK_PINION') {
      // Smooth reciprocating pinion oscillation so rack remains engaged in frame
      this.state[this.driverKey] = Math.sin(this.phase * 0.65) * 1.6;
    } else if (solverType === 'PLANETARY_GEAR') {
      this.state['theta_s'] = this.phase;
      if (this.state['theta_c'] !== undefined) {
        this.state['theta_c'] = this.phase * 0.25;
      }
    } else {
      this.state[this.driverKey] = this.phase;
    }
    this.solve();
  }

  setDriverAngle(angle: number) {
    if (!this.driverKey) return;
    this.phase = angle;
    this.state[this.driverKey] = angle;
    if (this.def.solver.type === 'PLANETARY_GEAR' && this.state['theta_c'] !== undefined) {
      this.state['theta_c'] = angle * 0.25;
    }
    this.solve();
  }

  update(key: string, value: number) {
    this.state[key] = value;
    if (key === this.driverKey) {
      this.phase = value;
    }
    this.solve();
  }

  private resolveFourBarLengths(): { a: number; b: number; c: number; d: number } {
    if (
      this.state['a'] !== undefined &&
      this.state['b'] !== undefined &&
      this.state['c'] !== undefined &&
      this.state['d'] !== undefined
    ) {
      return {
        a: this.state['a'],
        b: this.state['b'],
        c: this.state['c'],
        d: this.state['d'],
      };
    }

    if (
      this.state['r1'] !== undefined &&
      this.state['r2'] !== undefined &&
      this.state['r3'] !== undefined &&
      this.state['r4'] !== undefined
    ) {
      // r1=ground, r2=crank, r3=coupler, r4=rocker
      return {
        d: this.state['r1'],
        a: this.state['r2'],
        b: this.state['r3'],
        c: this.state['r4'],
      };
    }

    if (
      this.state['L_1'] !== undefined &&
      this.state['L_2'] !== undefined &&
      this.state['L_3'] !== undefined &&
      this.state['L_4'] !== undefined
    ) {
      const l1Param = this.def.parameters.find((p) => p.id === 'L_1');
      const l1IsGround = l1Param?.label.toLowerCase().includes('ground') ?? false;
      if (l1IsGround) {
        return {
          d: this.state['L_1'],
          a: this.state['L_2'],
          b: this.state['L_3'],
          c: this.state['L_4'],
        };
      }
      return {
        a: this.state['L_1'],
        b: this.state['L_2'],
        c: this.state['L_3'],
        d: this.state['L_4'],
      };
    }

    return { a: 30, b: 80, c: 60, d: 90 };
  }

  solve() {
    const solverType = this.def.solver.type;

    if (solverType === 'CRANK_SLIDER') {
      const r = this.state['r'] ?? 40;
      const l = this.state['l'] ?? 100;
      const e = this.state['e'] ?? 0;
      const theta = this.state['theta'] ?? 0;

      const res = solveCrankSlider({ r, l, e, theta });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.points['p2'] = res.p2;
      this.valid = res.valid;
      this.state['x'] = res.p2.x;
    } else if (solverType === 'FOUR_BAR') {
      const { a, b, c, d } = this.resolveFourBarLengths();
      const theta =
        (this.driverKey ? this.state[this.driverKey] : undefined) ??
        this.state['theta'] ??
        0;
      const branch = this.state['branch'] || 1;

      const res = solveFourBar({ a, b, c, d, theta, branch });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.points['p2'] = res.p2;
      this.points['p3'] = res.p3;
      this.valid = res.valid;

      const phi = normalizeAngle(Math.atan2(res.p2.y - res.p3.y, res.p2.x - res.p3.x));
      const psi = normalizeAngle(Math.atan2(res.p2.y - res.p1.y, res.p2.x - res.p1.x));

      if (this.state['phi'] !== undefined) {
        this.state['phi'] = phi;
      }
      if (this.state['theta4'] !== undefined) {
        this.state['theta3'] = psi;
        this.state['theta4'] = phi;
      } else if (this.state['theta3'] !== undefined) {
        this.state['theta3'] = phi;
      }
      if (this.state['theta_4'] !== undefined) {
        this.state['theta_3'] = psi;
        this.state['theta_4'] = phi;
      } else if (this.state['theta_3'] !== undefined) {
        this.state['theta_2'] = psi;
        this.state['theta_3'] = phi;
      }
    } else if (solverType === 'DIRECT') {
      const speed = this.state['speed'] ?? 1;
      const theta = this.state['theta'] ?? 0;

      const res = solveDirect({ speed, theta });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.valid = res.valid;
      this.state['angle'] = res.angle;
    } else if (solverType === 'SIMPLE_GEAR') {
      const r1 = this.state['r1'] ?? 30;
      const r2 = this.state['r2'] ?? 30;
      const angle = this.state['angle'] ?? 0;
      const theta = this.state['theta'] ?? this.state['theta1'] ?? 0;
      const internal = this.state['internal'] === 1;

      const res = solveSimpleGear({ r1, r2, angle, theta, internal });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.valid = res.valid;
      this.state['theta2'] = res.theta2;
    } else if (solverType === 'BELT_PULLEY') {
      const r1 = this.state['r1'] ?? 30;
      const r2 = this.state['r2'] ?? 30;
      const dx = this.state['dx'] ?? this.state['d'] ?? 100;
      const dy = this.state['dy'] ?? 0;
      const theta = this.state['theta'] ?? this.state['theta1'] ?? 0;
      const crossed = this.state['crossed'] === 1;

      const res = solveBeltPulley({ r1, r2, dx, dy, theta, crossed });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.valid = res.valid;
      this.state['theta2'] = res.theta2;
    } else if (solverType === 'PLANETARY_GEAR') {
      const rs = this.state['rs'] ?? 30;
      const rp = this.state['rp'] ?? 20;
      const theta_s = this.state['theta_s'] ?? 0;
      const theta_c = this.state['theta_c'] ?? 0;

      const res = solvePlanetaryGear({ rs, rp, theta_s, theta_c });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.valid = res.valid;
      this.state['theta_r'] = res.theta_r;
      this.state['theta_p'] = res.theta_p;
    } else if (solverType === 'RACK_PINION') {
      const r = this.state['r'] ?? 30;
      const y0 = this.state['y0'] ?? -30;
      const theta = this.state['theta'] ?? 0;

      const res = solveRackPinion({ r, y0, theta });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.valid = res.valid;
      this.state['x'] = res.x;
    } else if (solverType === 'CAM_FOLLOWER') {
      const r_base = this.state['r_base'] ?? 30;
      const r_lift = this.state['r_lift'] ?? 20;
      const r_follower = this.state['r_follower'] ?? 5;
      const theta = this.state['theta'] ?? 0;

      const res = solveCamFollower({ r_base, r_lift, r_follower, theta });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.points['p2'] = res.p2;
      this.valid = res.valid;
      this.state['y'] = res.y;
    } else if (solverType === 'SCOTCH_YOKE') {
      const r = this.state['r'] ?? 30;
      const theta = this.state['theta'] ?? 0;
      const vertical = this.state['vertical'] === 1;

      const res = solveScotchYoke({ r, theta, vertical });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.points['p2'] = res.p2;
      this.valid = res.valid;
      this.state['pos'] = res.pos;
    } else if (solverType === 'SCREW') {
      const pitch = this.state['pitch'] ?? 10;
      const theta = this.state['theta'] ?? 0;

      const res = solveScrew({ pitch, theta });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.valid = res.valid;
      this.state['x'] = res.x;
    } else if (solverType === 'INTERMITTENT') {
      const teeth = this.state['teeth'] ?? 6;
      const theta = this.state['theta'] ?? 0;

      const res = solveIntermittent({ teeth, theta });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.valid = res.valid;
      this.state['theta_out'] = res.theta_out;
      this.state['theta_in'] = res.theta_in;
    } else if (solverType === 'ESCAPEMENT') {
      const teeth = this.state['teeth'] ?? 30;
      const amplitude = this.state['amplitude'] ?? 0.5;
      const theta = this.state['theta'] ?? 0;

      const res = solveEscapement({ teeth, amplitude, theta });
      this.points['p0'] = res.p0;
      this.points['p1'] = res.p1;
      this.valid = res.valid;
      this.state['pendulum_angle'] = res.pendulum_angle;
      this.state['wheel_angle'] = res.wheel_angle;
    }
  }
}
