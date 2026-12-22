import {
  calculateAntiRollForces,
  calculateCornerSuspensionForce,
} from "./lc300-suspension-model.js";

function finite(name, value) {
  if (!Number.isFinite(value)) {
    throw new RangeError(name + " must be finite.");
  }
}

/**
 * Evaluate all four independent suspension corners and their axle anti-roll
 * bars in one deterministic step.
 *
 * Corner inputs use calculateCornerSuspensionForce's parameter contract.
 * Anti-roll rates are provisional tuning inputs, not Toyota factory data.
 * Positive left-minus-right compression makes the bar push the left corner
 * upward and the right corner downward.
 */
export function calculateFourCornerSuspensionForces({
  frontLeft,
  frontRight,
  rearLeft,
  rearRight,
  frontAntiRollRateNPerM = 0,
  rearAntiRollRateNPerM = 0,
}) {
  for (const [name, value] of Object.entries({
    frontLeft, frontRight, rearLeft, rearRight,
  })) {
    if (!value || typeof value !== "object") {
      throw new TypeError(name + " suspension input is required.");
    }
  }
  finite("frontAntiRollRateNPerM", frontAntiRollRateNPerM);
  finite("rearAntiRollRateNPerM", rearAntiRollRateNPerM);
  if (frontAntiRollRateNPerM < 0 || rearAntiRollRateNPerM < 0) {
    throw new RangeError("Anti-roll rates must be non-negative.");
  }

  const base = {
    frontLeft: calculateCornerSuspensionForce(frontLeft),
    frontRight: calculateCornerSuspensionForce(frontRight),
    rearLeft: calculateCornerSuspensionForce(rearLeft),
    rearRight: calculateCornerSuspensionForce(rearRight),
  };

  const frontBar = calculateAntiRollForces(
    frontLeft.compressionM,
    frontRight.compressionM,
    frontAntiRollRateNPerM,
  );
  const rearBar = calculateAntiRollForces(
    rearLeft.compressionM,
    rearRight.compressionM,
    rearAntiRollRateNPerM,
  );

  const corners = Object.freeze({
    frontLeft: Object.freeze({
      ...base.frontLeft,
      antiRollForceN: frontBar.leftForceN,
      totalForceN: base.frontLeft.totalForceN + frontBar.leftForceN,
    }),
    frontRight: Object.freeze({
      ...base.frontRight,
      antiRollForceN: frontBar.rightForceN,
      totalForceN: base.frontRight.totalForceN + frontBar.rightForceN,
    }),
    rearLeft: Object.freeze({
      ...base.rearLeft,
      antiRollForceN: rearBar.leftForceN,
      totalForceN: base.rearLeft.totalForceN + rearBar.leftForceN,
    }),
    rearRight: Object.freeze({
      ...base.rearRight,
      antiRollForceN: rearBar.rightForceN,
      totalForceN: base.rearRight.totalForceN + rearBar.rightForceN,
    }),
  });

  const frontAxleForceN = corners.frontLeft.totalForceN + corners.frontRight.totalForceN;
  const rearAxleForceN = corners.rearLeft.totalForceN + corners.rearRight.totalForceN;

  return Object.freeze({
    corners,
    frontAxleForceN,
    rearAxleForceN,
    totalVerticalForceN: frontAxleForceN + rearAxleForceN,
    frontAntiRollNetForceN: frontBar.netForceN,
    rearAntiRollNetForceN: rearBar.netForceN,
  });
}
