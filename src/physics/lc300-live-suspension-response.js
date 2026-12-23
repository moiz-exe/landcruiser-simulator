/**
 * Per-corner damped suspension response used by the live kinematic chassis.
 *
 * This is a stable second-order response to sampled terrain displacement.
 * Parameters are game calibration values, not Toyota OEM spring/damper data.
 */
export const LC300_LIVE_SUSPENSION_TUNING = Object.freeze({
  naturalFrequencyRadPerSec: 14,
  dampingRatio: 0.88,
  maxTravelM: 0.32,
});

function finite(name, value) {
  if (!Number.isFinite(value)) throw new RangeError(name + " must be finite.");
}

/**
 * Advance one wheel's suspension toward its sampled terrain target.
 * State is stored on the wheel as { contactOffset, contactVelocityMps }.
 */
export function stepLc300SuspensionCorner(state, targetOffsetM, dt, tuning = LC300_LIVE_SUSPENSION_TUNING) {
  if (!state || typeof state !== "object") throw new TypeError("Suspension state is required.");
  finite("targetOffsetM", targetOffsetM);
  finite("dt", dt);
  finite("naturalFrequencyRadPerSec", tuning.naturalFrequencyRadPerSec);
  finite("dampingRatio", tuning.dampingRatio);
  finite("maxTravelM", tuning.maxTravelM);
  if (dt <= 0 || dt > 0.1) throw new RangeError("dt must be greater than 0 and no more than 0.1 seconds.");
  if (tuning.naturalFrequencyRadPerSec <= 0 || tuning.dampingRatio < 0 || tuning.maxTravelM <= 0) {
    throw new RangeError("Suspension tuning values are outside their valid range.");
  }

  const x = Number.isFinite(state.contactOffset) ? state.contactOffset : 0;
  const v = Number.isFinite(state.contactVelocityMps) ? state.contactVelocityMps : 0;
  const target = Math.max(-tuning.maxTravelM, Math.min(tuning.maxTravelM, targetOffsetM));
  const omega = tuning.naturalFrequencyRadPerSec;
  const acceleration = (target - x) * omega * omega - 2 * tuning.dampingRatio * omega * v;
  const nextVelocity = v + acceleration * dt;
  const nextOffset = Math.max(-tuning.maxTravelM, Math.min(tuning.maxTravelM, x + nextVelocity * dt));

  return Object.freeze({
    contactOffset: nextOffset,
    contactVelocityMps: nextOffset === x && nextVelocity * (x - target) > 0 ? 0 : nextVelocity,
    targetOffsetM: target,
    accelerationMps2: acceleration,
    atTravelLimit: Math.abs(nextOffset) >= tuning.maxTravelM,
  });
}
