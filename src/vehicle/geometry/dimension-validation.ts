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

/** Measure a world-space envelope. Simulator axes: X=width, Y=height, Z=length. */
export function measureVehicleEnvelope(bounds: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } }) {
  for (const axis of ['x', 'y', 'z'] as const) {
    const min = bounds?.min?.[axis], max = bounds?.max?.[axis];
    if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) throw new TypeError('Invalid vehicle envelope bounds on axis ' + axis + '.');
  }
  return { length: bounds.max.z - bounds.min.z, width: bounds.max.x - bounds.min.x, height: bounds.max.y - bounds.min.y };
}

export function checkVehicleEnvelope(measured: { length: number; width: number; height: number }, targets: { length: number; width: number; height: number }, toleranceM = 0.02) {
  if (!Number.isFinite(toleranceM) || toleranceM < 0) throw new RangeError('Envelope tolerance must be finite and non-negative.');
  return (['length', 'width', 'height'] as const).map((name) => {
    const expectedM = targets?.[name], measuredM = measured?.[name];
    if (!Number.isFinite(expectedM) || expectedM <= 0 || !Number.isFinite(measuredM) || measuredM < 0) throw new TypeError('Invalid vehicle envelope dimension: ' + name + '.');
    const deltaM = measuredM - expectedM;
    // Allow only a few ULPs for floating-point representation at the boundary.
    const roundingAllowanceM = Number.EPSILON * Math.max(1, Math.abs(expectedM), Math.abs(measuredM)) * 4;
    return { name, expectedM, measuredM, deltaM, withinTolerance: Math.abs(deltaM) <= toleranceM + roundingAllowanceM };
  });
}
