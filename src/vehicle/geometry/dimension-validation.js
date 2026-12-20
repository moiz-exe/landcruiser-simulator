export function nominalTyreDiameterMm(sectionWidthMm, aspectRatioPercent, rimDiameterInches) {
  if (![sectionWidthMm, aspectRatioPercent, rimDiameterInches].every(Number.isFinite) ||
      sectionWidthMm <= 0 || aspectRatioPercent <= 0 || rimDiameterInches <= 0) {
    throw new RangeError("Tyre dimensions must be finite positive numbers.");
  }
  return rimDiameterInches * 25.4 + 2 * sectionWidthMm * (aspectRatioPercent / 100);
}

export function measureWheelGeometry(anchors) {
  const required = ["frontLeft", "frontRight", "rearLeft", "rearRight"];
  for (const key of required) {
    if (!anchors?.[key] || !Number.isFinite(anchors[key].x) || !Number.isFinite(anchors[key].z)) {
      throw new TypeError(`Missing or invalid wheel anchor: ${key}`);
    }
  }

  return {
    wheelbaseM: Math.abs((anchors.frontLeft.z + anchors.frontRight.z) / 2 -
      (anchors.rearLeft.z + anchors.rearRight.z) / 2),
    frontTrackM: Math.abs(anchors.frontLeft.x - anchors.frontRight.x),
    rearTrackM: Math.abs(anchors.rearLeft.x - anchors.rearRight.x),
  };
}

export function checkWheelGeometry(measured, targets, toleranceM = 0.002) {
  if (!Number.isFinite(toleranceM) || toleranceM < 0) {
    throw new RangeError("Tolerance must be a finite non-negative number.");
  }
  return Object.keys(targets).map((name) => {
    const expectedM = targets[name];
    const measuredM = measured[name];
    const deltaM = measuredM - expectedM;
    return { name, expectedM, measuredM, deltaM, withinTolerance: Math.abs(deltaM) <= toleranceM };
  });
}
