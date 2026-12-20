/**
 * Procedural LC300 wheel-anchor source of truth.
 *
 * Values align to Toyota Indus 2025 published wheelbase and track targets.
 * These are anchor positions for the current procedural prototype, not
 * measured suspension hardpoints or wheel-centre locations from OEM CAD.
 */
export const LC300_WHEEL_ANCHORS = Object.freeze([
  Object.freeze({ name: "FL", x: 0.8335, z: 1.425, front: true, left: true }),
  Object.freeze({ name: "FR", x: -0.8335, z: 1.425, front: true, left: false }),
  Object.freeze({ name: "RL", x: 0.834, z: -1.425, front: false, left: true }),
  Object.freeze({ name: "RR", x: -0.834, z: -1.425, front: false, left: false }),
]);

export const LC300_WHEEL_AXLE_Z = Object.freeze({
  front: 1.425,
  rear: -1.425,
});

export const LC300_WHEEL_GEOMETRY_TARGETS = Object.freeze({
  wheelbaseM: 2.85,
  frontTrackM: 1.667,
  rearTrackM: 1.668,
});


/** Nominal unloaded geometry calculated from the published 265/55R20 tyre size. */
export const LC300_TYRE_GEOMETRY = Object.freeze({
  sectionWidthMm: 265,
  aspectRatioPercent: 55,
  rimDiameterInches: 20,
  nominalDiameterM: 0.7995,
  nominalRadiusM: 0.39975,
});
