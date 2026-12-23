/**
 * Procedural Pakistan-market RHD cabin layout.
 *
 * Coordinates use the simulator's local vehicle axes (X=width, Y=height, Z=forward).
 * Negative X is the driver's right-hand side for this model orientation.
 * These are art/layout anchors, not OEM CAD measurements.
 */
export const LC300_COCKPIT_LAYOUT = Object.freeze({
  driverSideX: -0.43,
  driverSeatCenterX: -0.44,
  passengerSeatCenterX: 0.44,
  steeringWheelPosition: Object.freeze({ x: -0.43, y: 1.075, z: 0.24 }),
  driverCameraPosition: Object.freeze({ x: -0.43, y: 1.44, z: -0.48 }),
  acceleratorPedalX: -0.54,
  brakePedalX: -0.41,
});

export const LC300_ZX_DARK_RED_INTERIOR = Object.freeze({
  id: "dark-red",
  displayName: "Dark Red (ZX Exclusive)",
  // Provisional art-direction colour sampled from a visual reference, not an OEM code.
  seatHex: 0x5b282b,
  dashboardHex: 0x1e1617,
  trimHex: 0x321e20,
});
