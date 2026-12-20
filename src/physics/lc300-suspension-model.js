/**
 * Four-corner suspension force foundation for the LC300 prototype.
 *
 * This is a deterministic force calculator, not yet connected to the live
 * chassis integrator. All spring/damper/stop values are provisional tuning
 * inputs and must be calibrated against measured vehicle data.
 *
 * Sign convention:
 * - compressionM >= 0 means the wheel is moving upward relative to the chassis;
 * - compressionVelocityMps > 0 means compression is increasing;
 * - returned spring/damper force is positive upward on the chassis.
 */

function finite(name, value) {
  if (!Number.isFinite(value)) throw new RangeError(name + " must be finite.");
}

function nonNegative(name, value) {
  finite(name, value);
  if (value < 0) throw new RangeError(name + " must be non-negative.");
}

export const LC300_SUSPENSION_TUNING_STATUS = Object.freeze({
  status: "provisional-estimated",
  note: "No public Toyota spring-rate, damper, motion-ratio or suspension-hardpoint data was used.",
});

export function calculateCornerSuspensionForce({
  compressionM,
  compressionVelocityMps,
  springRateNPerM,
  dampingNsPerM,
  bumpStopStartM = 0.12,
  bumpStopRateNPerM = 0,
  maxCompressionM = 0.18,
  maxDroopM = 0.14,
}) {
  for (const [name, value] of Object.entries({
    compressionM, compressionVelocityMps, springRateNPerM, dampingNsPerM,
    bumpStopStartM, bumpStopRateNPerM, maxCompressionM, maxDroopM,
  })) finite(name, value);
  nonNegative("springRateNPerM", springRateNPerM);
  nonNegative("dampingNsPerM", dampingNsPerM);
  nonNegative("bumpStopRateNPerM", bumpStopRateNPerM);
  nonNegative("bumpStopStartM", bumpStopStartM);
  nonNegative("maxCompressionM", maxCompressionM);
  nonNegative("maxDroopM", maxDroopM);
  if (bumpStopStartM > maxCompressionM) {
    throw new RangeError("bumpStopStartM cannot exceed maxCompressionM.");
  }

  const limitedCompression = Math.min(maxCompressionM, Math.max(-maxDroopM, compressionM));
  const springForceN = -springRateNPerM * limitedCompression;
  const damperForceN = -dampingNsPerM * compressionVelocityMps;
  const bumpTravelM = Math.max(0, limitedCompression - bumpStopStartM);
  const bumpStopForceN = -bumpStopRateNPerM * bumpTravelM * bumpTravelM;
  const atCompressionLimit = compressionM > maxCompressionM;
  const atDroopLimit = compressionM < -maxDroopM;

  return Object.freeze({
    totalForceN: springForceN + damperForceN + bumpStopForceN,
    springForceN,
    damperForceN,
    bumpStopForceN,
    limitedCompressionM: limitedCompression,
    bumpTravelM,
    atCompressionLimit,
    atDroopLimit,
  });
}

/**
 * Equal-and-opposite axle anti-roll forces. Positive left-minus-right
 * compression means the left side is more compressed; the bar resists it.
 * The caller supplies an equivalent wheel-rate stiffness in N/m.
 */
export function calculateAntiRollForces(leftCompressionM, rightCompressionM, rateNPerM) {
  finite("leftCompressionM", leftCompressionM);
  finite("rightCompressionM", rightCompressionM);
  nonNegative("rateNPerM", rateNPerM);
  const transferN = (leftCompressionM - rightCompressionM) * rateNPerM;
  return Object.freeze({
    leftForceN: -transferN,
    rightForceN: transferN,
    netForceN: 0,
  });
}
