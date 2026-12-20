export type WheelAnchor = Readonly<{ x: number; z: number }>;

export type WheelGeometryTargets = Readonly<{
  wheelbaseM: number;
  frontTrackM: number;
  rearTrackM: number;
}>;

export type WheelGeometryMeasurement = Readonly<{
  wheelbaseM: number;
  frontTrackM: number;
  rearTrackM: number;
}>;

export type DimensionCheck = Readonly<{
  name: keyof WheelGeometryTargets;
  expectedM: number;
  measuredM: number;
  deltaM: number;
  withinTolerance: boolean;
}>;

export function nominalTyreDiameterMm(
  sectionWidthMm: number,
  aspectRatioPercent: number,
  rimDiameterInches: number,
): number {
  if (sectionWidthMm <= 0 || aspectRatioPercent <= 0 || rimDiameterInches <= 0) {
    throw new RangeError("Tyre dimensions must all be positive numbers.");
  }

  const rimDiameterMm = rimDiameterInches * 25.4;
  const sidewallHeightMm = sectionWidthMm * (aspectRatioPercent / 100);
  return rimDiameterMm + 2 * sidewallHeightMm;
}

export function measureWheelGeometry(anchors: {
  frontLeft: WheelAnchor;
  frontRight: WheelAnchor;
  rearLeft: WheelAnchor;
  rearRight: WheelAnchor;
}): WheelGeometryMeasurement {
  return {
    wheelbaseM: Math.abs(
      (anchors.frontLeft.z + anchors.frontRight.z) / 2 -
      (anchors.rearLeft.z + anchors.rearRight.z) / 2,
    ),
    frontTrackM: Math.abs(anchors.frontLeft.x - anchors.frontRight.x),
    rearTrackM: Math.abs(anchors.rearLeft.x - anchors.rearRight.x),
  };
}

export function checkWheelGeometry(
  measured: WheelGeometryMeasurement,
  targets: WheelGeometryTargets,
  toleranceM = 0.002,
): DimensionCheck[] {
  if (toleranceM < 0) {
    throw new RangeError("Tolerance cannot be negative.");
  }

  return (Object.keys(targets) as (keyof WheelGeometryTargets)[]).map((name) => {
    const expectedM = targets[name];
    const measuredM = measured[name];
    const deltaM = measuredM - expectedM;

    return {
      name,
      expectedM,
      measuredM,
      deltaM,
      withinTolerance: Math.abs(deltaM) <= toleranceM,
    };
  });
}
