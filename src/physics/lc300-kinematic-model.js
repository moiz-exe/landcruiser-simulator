/**
 * Explicitly provisional parameters for the current 2D kinematic driving model.
 * These are gameplay tuning values inherited from the prototype, not Toyota OEM data.
 * Keep them separate from published vehicle specifications and replace only with
 * sourced measurements or documented calibration results.
 */
export const LC300_KINEMATIC_TUNING = Object.freeze({
  steering: Object.freeze({
    lowSpeedMaxRad: 0.56,
    highSpeedMaxRad: 0.22,
    speedReferenceKmh: 160,
    sportModeMultiplier: 0.96,
    dampingRate: 7.2,
  }),
  lateral: Object.freeze({
    dampingPerSecond: 8.2,
    handbrakeGripMultiplier: 0.36,
    handbrakeDriftSpeedMs: 6,
  }),
  yaw: Object.freeze({
    lowGripBaseFactor: 0.85,
    lowGripSensitivity: 0.12,
    handbrakeYawMultiplier: 1.48,
    handbrakeYawSpeedMs: 6,
  }),
  traction: Object.freeze({
    gravityMps2: 9.81,
    lowRangeMultiplier: 1.12,
    diffLockMultiplier: 1.10,
  }),
  terrainGrip: Object.freeze({
    rain: 0.78,
    crawlControl: 1.24,
    diffLock: 1.25,
  }),
});

function requireFinite(name, value) {
  if (!Number.isFinite(value)) throw new RangeError(name + " must be finite.");
}

export function calculateSteeringLimit(speedKmh, sportMode = false) {
  requireFinite("speedKmh", speedKmh);
  const t = LC300_KINEMATIC_TUNING.steering;
  const speedRatio = Math.max(0, Math.min(1, Math.abs(speedKmh) / t.speedReferenceKmh));
  const base = t.lowSpeedMaxRad + (t.highSpeedMaxRad - t.lowSpeedMaxRad) * speedRatio;
  return base * (sportMode ? t.sportModeMultiplier : 1);
}

export function calculateLateralDampingFactor(effectiveGrip, dt) {
  requireFinite("effectiveGrip", effectiveGrip);
  requireFinite("dt", dt);
  if (effectiveGrip < 0 || dt <= 0) throw new RangeError("Grip must be non-negative and dt must be positive.");
  return Math.exp(-effectiveGrip * LC300_KINEMATIC_TUNING.lateral.dampingPerSecond * dt);
}

export function calculateYawRate(forwardSpeedMs, wheelbaseM, steeringAngleRad, effectiveGrip) {
  for (const [name, value] of Object.entries({ forwardSpeedMs, wheelbaseM, steeringAngleRad, effectiveGrip })) requireFinite(name, value);
  if (wheelbaseM <= 0 || effectiveGrip < 0) throw new RangeError("Wheelbase must be positive and grip must be non-negative.");
  const t = LC300_KINEMATIC_TUNING.yaw;
  return (forwardSpeedMs / wheelbaseM) * Math.tan(steeringAngleRad) * (t.lowGripBaseFactor + (1 - effectiveGrip) * t.lowGripSensitivity);
}

export function calculateTractionLimit(effectiveGrip, lowRange, differentialLock) {
  requireFinite("effectiveGrip", effectiveGrip);
  if (effectiveGrip < 0) throw new RangeError("Grip must be non-negative.");
  const t = LC300_KINEMATIC_TUNING.traction;
  return t.gravityMps2 * effectiveGrip * (lowRange ? t.lowRangeMultiplier : 1) * (differentialLock ? t.diffLockMultiplier : 1);
}

export function calculateTerrainGripMultiplier(mode, enabled) {
  const value = LC300_KINEMATIC_TUNING.terrainGrip[mode];
  if (value === undefined) throw new RangeError("Unknown terrain grip mode: " + mode);
  return enabled ? value : 1;
}
