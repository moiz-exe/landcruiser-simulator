/**
 * Pakistan-market 2025 LC300 ZX petrol engine torque approximation.
 *
 * Published anchors: 650 Nm at 2,000–3,600 rpm and 305 kW at 5,200 rpm.
 * The torque between published anchors, idle torque and post-peak-power
 * behaviour are explicitly estimated interpolation, not Toyota test data.
 */

export const LC300_PETROL_POWERTRAIN = Object.freeze({
  idleRpm: 680,
  redlineRpm: 6200,
  peakTorqueNm: 650,
  peakTorqueStartRpm: 2000,
  peakTorqueEndRpm: 3600,
  peakPowerKw: 305,
  peakPowerRpm: 5200,
  estimatedIdleTorqueNm: 320,
  interpolationStatus: "estimated-between-published-points",
});

function finite(name, value) {
  if (!Number.isFinite(value)) throw new RangeError(name + " must be finite.");
}

function lerp(a, b, t) {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

/** Returns torque and power at a requested crankshaft speed. */
export function calculateLc300PetrolOutput(rpm) {
  finite("rpm", rpm);
  if (rpm < 0) throw new RangeError("rpm must be non-negative.");

  const spec = LC300_PETROL_POWERTRAIN;
  const safeRpm = Math.min(spec.redlineRpm, Math.max(spec.idleRpm, rpm));
  const powerPeakTorqueNm =
    (spec.peakPowerKw * 1000) / (2 * Math.PI * (spec.peakPowerRpm / 60));

  let torqueNm;
  let region;
  if (safeRpm < spec.peakTorqueStartRpm) {
    torqueNm = lerp(
      spec.estimatedIdleTorqueNm,
      spec.peakTorqueNm,
      (safeRpm - spec.idleRpm) / (spec.peakTorqueStartRpm - spec.idleRpm),
    );
    region = "estimated-low-rpm-ramp";
  } else if (safeRpm <= spec.peakTorqueEndRpm) {
    torqueNm = spec.peakTorqueNm;
    region = "published-peak-torque-band";
  } else if (safeRpm <= spec.peakPowerRpm) {
    torqueNm = lerp(
      spec.peakTorqueNm,
      powerPeakTorqueNm,
      (safeRpm - spec.peakTorqueEndRpm) /
        (spec.peakPowerRpm - spec.peakTorqueEndRpm),
    );
    region = "estimated-torque-interpolation";
  } else {
    // Hold the published peak-power ceiling as a conservative provisional
    // envelope; Toyota's full post-peak torque curve is not public here.
    torqueNm = (spec.peakPowerKw * 1000) / (2 * Math.PI * (safeRpm / 60));
    region = "estimated-constant-power-envelope";
  }

  const powerKw = (torqueNm * 2 * Math.PI * (safeRpm / 60)) / 1000;
  return Object.freeze({
    rpm: safeRpm,
    torqueNm,
    powerKw,
    region,
    estimated: region !== "published-peak-torque-band",
  });
}
