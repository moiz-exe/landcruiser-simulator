/**
 * Four-corner suspension force foundation for the LC300 prototype.
 *
 * Deterministic force calculator, not yet connected to the live chassis
 * integrator. All spring/damper/stop values are provisional tuning inputs.
 *
 * Sign convention: compression and increasing compression velocity are
 * positive; returned forces oppose compression / motion.
 */
function finite(name, value) {
  if (!Number.isFinite(value)) throw new RangeError(name + " must be finite.");
}
function nonNegative(name, value) {
  finite(name, value);
  if (value < 0) throw new RangeError(name + " must be non-negative.");
}
function zeroSafe(value) {
  return value === 0 ? 0 : value;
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
  const springForceN = zeroSafe(-springRateNPerM * limitedCompression);
  const damperForceN = zeroSafe(-dampingNsPerM * compressionVelocityMps);
  const bumpTravelM = Math.max(0, limitedCompression - bumpStopStartM);
  const bumpStopForceN = zeroSafe(-bumpStopRateNPerM * bumpTravelM * bumpTravelM);
  const totalForceN = zeroSafe(springForceN + damperForceN + bumpStopForceN);

  return Object.freeze({
    totalForceN,
    springForceN,
    damperForceN,
    bumpStopForceN,
    limitedCompressionM: limitedCompression,
    bumpTravelM,
    atCompressionLimit: compressionM > maxCompressionM,
    atDroopLimit: compressionM < -maxDroopM,
  });
}

/**
 * Equal-and-opposite axle anti-roll forces. Positive left-minus-right
 * compression means the left side is more compressed; the bar resists it.
 */
export function calculateAntiRollForces(leftCompressionM, rightCompressionM, rateNPerM) {
  finite("leftCompressionM", leftCompressionM);
  finite("rightCompressionM", rightCompressionM);
  nonNegative("rateNPerM", rateNPerM);
  const transferN = zeroSafe((leftCompressionM - rightCompressionM) * rateNPerM);
  return Object.freeze({
    leftForceN: zeroSafe(-transferN),
    rightForceN: transferN,
    netForceN: 0,
  });
}
