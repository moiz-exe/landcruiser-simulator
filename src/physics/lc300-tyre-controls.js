/**
 * Provisional combined-slip tyre envelope and simple ABS / ESC intervention.
 * This is a stable game model, not a Pacejka tyre fit or Toyota calibration.
 */
export const LC300_TYRE_CONTROL_TUNING = Object.freeze({
  absUtilization: 0.92,
  escYawErrorRadPerSec: 0.24,
  escCorrectionGain: 0.42,
  maxFrictionCoefficient: 1.35,
});

function finite(name, value) {
  if (!Number.isFinite(value)) throw new RangeError(name + " must be finite.");
}

/**
 * Limit requested longitudinal/lateral accelerations to a friction circle.
 * Braking demand is separated so ABS can release brake force before the
 * combined-slip limit is exceeded. All accelerations use vehicle-forward/right
 * axes; signs are preserved.
 */
export function calculateLc300TyreForceEnvelope({
  longitudinalAccelMps2,
  lateralAccelMps2,
  frictionCoefficient,
  normalLoadN,
  brakingDemandMps2 = 0,
  absEnabled = true,
}) {
  for (const [name, value] of Object.entries({
    longitudinalAccelMps2,
    lateralAccelMps2,
    frictionCoefficient,
    normalLoadN,
    brakingDemandMps2,
  })) finite(name, value);
  if (frictionCoefficient < 0 || normalLoadN <= 0 || brakingDemandMps2 < 0) {
    throw new RangeError("Tyre friction, normal load or braking demand is outside its valid range.");
  }

  const mu = Math.min(frictionCoefficient, LC300_TYRE_CONTROL_TUNING.maxFrictionCoefficient);
  const maxAccel = mu * normalLoadN / 2700;
  const brakeLimit = maxAccel * (absEnabled ? LC300_TYRE_CONTROL_TUNING.absUtilization : 1);
  const appliedBrake = Math.min(brakingDemandMps2, brakeLimit);
  const absActive = absEnabled && brakingDemandMps2 > brakeLimit;
  const requestedLong = longitudinalAccelMps2;
  const longMagnitude = Math.min(Math.abs(requestedLong), maxAccel);
  const signedLong = Math.sign(requestedLong) * longMagnitude;
  const remainingLateral = Math.sqrt(Math.max(0, maxAccel * maxAccel - signedLong * signedLong));
  const lateralMagnitude = Math.min(Math.abs(lateralAccelMps2), remainingLateral);
  const lateral = Math.sign(lateralAccelMps2) * lateralMagnitude;

  return Object.freeze({
    longitudinalAccelMps2: signedLong,
    lateralAccelMps2: lateral,
    maxAccelerationMps2: maxAccel,
    lateralLimitMps2: remainingLateral,
    appliedBrakeMps2: appliedBrake,
    absActive,
    escActive: lateralMagnitude + 1e-6 < Math.abs(lateralAccelMps2),
    frictionUtilization: maxAccel > 0
      ? Math.min(1, Math.hypot(signedLong, lateral) / maxAccel)
      : 0,
  });
}

/** Reduce requested yaw rate when it exceeds a grip-dependent bicycle target. */
export function applyLc300StabilityControl({
  requestedYawRateRadPerSec,
  targetYawRateRadPerSec,
  enabled = true,
}) {
  finite("requestedYawRateRadPerSec", requestedYawRateRadPerSec);
  finite("targetYawRateRadPerSec", targetYawRateRadPerSec);
  const error = requestedYawRateRadPerSec - targetYawRateRadPerSec;
  const active = enabled && Math.abs(error) > LC300_TYRE_CONTROL_TUNING.escYawErrorRadPerSec;
  const corrected = active
    ? targetYawRateRadPerSec + error * (1 - LC300_TYRE_CONTROL_TUNING.escCorrectionGain)
    : requestedYawRateRadPerSec;
  return Object.freeze({ yawRateRadPerSec: corrected, active, yawErrorRadPerSec: error });
}
