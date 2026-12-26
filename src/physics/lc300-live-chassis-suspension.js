import { calculateFourCornerSuspensionForces } from "./lc300-four-corner-suspension.js";
import { stepLc300RigidBody3D } from "./lc300-rigid-body-3d.js";

export const LC300_LIVE_CHASSIS_TUNING = Object.freeze({
  sprungMassKg: 2450,
  gravityMps2: 9.81,
  springRateNPerM: 50000,
  dampingNsPerM: 5000,
  bumpStopStartM: 0.145,
  bumpStopRateNPerM: 180000,
  maxCompressionM: 0.20,
  maxDroopM: 0.14,
  frontAntiRollRateNPerM: 12000,
  rearAntiRollRateNPerM: 10000,
  verticalDampingNsPerM: 2200,
  pitchInertiaKgM2: 4700,
  rollInertiaKgM2: 3300,
  pitchStiffnessNmPerRad: 190000,
  pitchDampingNmsPerRad: 26000,
  rollStiffnessNmPerRad: 155000,
  rollDampingNmsPerRad: 22000,
  maxBodyTravelM: 0.18,
  maxBodySpeedMps: 2.5,
  maxPitchRad: 0.14,
  maxRollRad: 0.14,
  maxAngularSpeedRadPerSec: 0.8,
});

const CORNERS = Object.freeze([
  Object.freeze({ id: "FL", xSign: 1, zSign: 1 }),
  Object.freeze({ id: "FR", xSign: -1, zSign: 1 }),
  Object.freeze({ id: "RL", xSign: 1, zSign: -1 }),
  Object.freeze({ id: "RR", xSign: -1, zSign: -1 }),
]);

function finite(name, value) {
  if (!Number.isFinite(value)) throw new RangeError(name + " must be finite.");
}

export function createLc300LiveChassisSuspensionState() {
  return Object.freeze({
    bodyTravelM: 0,
    bodyVelocityMps: 0,
    pitchRad: 0,
    pitchRateRadPerSec: 0,
    rollRad: 0,
    rollRateRadPerSec: 0,
  });
}

/**
 * Force-based sprung-body response driven by four independent terrain contacts.
 * Contact offsets are positive when the wheel is pushed upward relative to the
 * chassis reference plane. Tuning is provisional, not Toyota OEM calibration.
 */
export function stepLc300LiveChassisSuspension({
  state,
  wheelContacts,
  dt,
  targetPitchRad = 0,
  targetRollRad = 0,
}) {
  if (!state || typeof state !== "object") throw new TypeError("Chassis suspension state is required.");
  if (!Array.isArray(wheelContacts) || wheelContacts.length !== 4) {
    throw new TypeError("Exactly four wheel contact samples are required.");
  }
  finite("dt", dt);
  finite("targetPitchRad", targetPitchRad);
  finite("targetRollRad", targetRollRad);
  if (dt <= 0 || dt > 0.02) throw new RangeError("dt must be greater than 0 and no more than 0.02 seconds.");

  const tuning = LC300_LIVE_CHASSIS_TUNING;
  const byId = new Map(wheelContacts.map((contact) => [contact.id, contact]));
  const halfWheelbaseM = 2.85 / 2;
  const halfTrackM = 1.6675 / 2;
  const staticSagM = (tuning.sprungMassKg * tuning.gravityMps2 / 4) / tuning.springRateNPerM;

  const cornerInput = {};
  for (const corner of CORNERS) {
    const contact = byId.get(corner.id);
    if (!contact) throw new TypeError("Missing wheel contact: " + corner.id);
    finite(corner.id + ".offsetM", contact.offsetM);
    finite(corner.id + ".velocityMps", contact.velocityMps);
    const compressionM = staticSagM + contact.offsetM;
    cornerInput[cornerName(corner.id)] = {
      compressionM,
      compressionVelocityMps: contact.velocityMps,
      springRateNPerM: tuning.springRateNPerM,
      dampingNsPerM: tuning.dampingNsPerM,
      bumpStopStartM: tuning.bumpStopStartM,
      bumpStopRateNPerM: tuning.bumpStopRateNPerM,
      maxCompressionM: tuning.maxCompressionM,
      maxDroopM: tuning.maxDroopM,
    };
  }

  const suspension = calculateFourCornerSuspensionForces({
    ...cornerInput,
    frontAntiRollRateNPerM: tuning.frontAntiRollRateNPerM,
    rearAntiRollRateNPerM: tuning.rearAntiRollRateNPerM,
  });

  let verticalForceN = 0;
  let pitchMomentNm = 0;
  let rollMomentNm = 0;
  const cornerReactions = {};
  for (const corner of CORNERS) {
    const key = cornerName(corner.id);
    const reactionN = -suspension.corners[key].totalForceN;
    const xM = corner.xSign * halfTrackM;
    const zM = corner.zSign * halfWheelbaseM;
    verticalForceN += reactionN;
    pitchMomentNm -= zM * reactionN;
    rollMomentNm += xM * reactionN;
    cornerReactions[corner.id] = reactionN;
  }

  const bodyVelocity = Number.isFinite(state.bodyVelocityMps) ? state.bodyVelocityMps : 0;
  const pitchRate = Number.isFinite(state.pitchRateRadPerSec) ? state.pitchRateRadPerSec : 0;
  const rollRate = Number.isFinite(state.rollRateRadPerSec) ? state.rollRateRadPerSec : 0;
  const bodyTravel = Number.isFinite(state.bodyTravelM) ? state.bodyTravelM : 0;
  const pitch = Number.isFinite(state.pitchRad) ? state.pitchRad : 0;
  const roll = Number.isFinite(state.rollRad) ? state.rollRad : 0;

  // Convert the current sprung-body pitch/roll state to a unit quaternion.
  // Vehicle X is pitch, Z is roll; yaw/planar travel remain owned by the
  // vehicle handling layer until the complete wheel/ground constraint system
  // is migrated to six degrees of freedom.
  const hp = pitch * 0.5;
  const hr = roll * 0.5;
  const orientation = [
    Math.sin(hp) * Math.cos(hr),
    -Math.sin(hp) * Math.sin(hr),
    Math.cos(hp) * Math.sin(hr),
    Math.cos(hp) * Math.cos(hr),
  ];
  const forces = CORNERS.map((corner) => ({
    pointM: [
      corner.xSign * halfTrackM,
      0,
      corner.zSign * halfWheelbaseM,
    ],
    forceN: [0, cornerReactions[corner.id], 0],
  }));
  forces.push({
    pointM: [0, 0, 0],
    forceN: [0, -tuning.verticalDampingNsPerM * bodyVelocity, 0],
  });

  const rigidBodyStep = stepLc300RigidBody3D({
    state: {
      positionM: [0, bodyTravel, 0],
      linearVelocityMps: [0, bodyVelocity, 0],
      orientation,
      angularVelocityRadPerSec: [pitchRate, 0, rollRate],
    },
    dt,
    massKg: tuning.sprungMassKg,
    inertiaKgM2: [tuning.pitchInertiaKgM2, 6000, tuning.rollInertiaKgM2],
    forces,
    torqueNm: [
      -tuning.pitchStiffnessNmPerRad * (pitch - targetPitchRad)
        - tuning.pitchDampingNmsPerRad * pitchRate,
      0,
      -tuning.rollStiffnessNmPerRad * (roll - targetRollRad)
        - tuning.rollDampingNmsPerRad * rollRate,
    ],
    gravityMps2: tuning.gravityMps2,
    linearDampingPerSecond: 0,
    angularDampingPerSecond: 0,
  });

  const nextBodyVelocity = clamp(
    rigidBodyStep.linearVelocityMps[1],
    -tuning.maxBodySpeedMps,
    tuning.maxBodySpeedMps,
  );
  const nextPitchRate = clamp(
    rigidBodyStep.angularVelocityRadPerSec[0],
    -tuning.maxAngularSpeedRadPerSec,
    tuning.maxAngularSpeedRadPerSec,
  );
  const nextRollRate = clamp(
    rigidBodyStep.angularVelocityRadPerSec[2],
    -tuning.maxAngularSpeedRadPerSec,
    tuning.maxAngularSpeedRadPerSec,
  );
  const q = rigidBodyStep.orientation;
  const nextPitch = clamp(
    2 * Math.atan2(q[0], q[3]),
    -tuning.maxPitchRad,
    tuning.maxPitchRad,
  );
  const nextRoll = clamp(
    2 * Math.atan2(q[2], q[3]),
    -tuning.maxRollRad,
    tuning.maxRollRad,
  );
  const nextBodyTravel = clamp(
    rigidBodyStep.positionM[1],
    -tuning.maxBodyTravelM,
    tuning.maxBodyTravelM,
  );
  const nextState = Object.freeze({
    bodyTravelM: nextBodyTravel,
    bodyVelocityMps: nextBodyVelocity,
    pitchRad: nextPitch,
    pitchRateRadPerSec: nextPitchRate,
    rollRad: nextRoll,
    rollRateRadPerSec: nextRollRate,
  });
  const verticalAcceleration = rigidBodyStep.accelerationMps2[1];
  const pitchAcceleration = rigidBodyStep.angularAccelerationRadPerSec2[0];
  const rollAcceleration = rigidBodyStep.angularAccelerationRadPerSec2[2];

  return Object.freeze({
    state: nextState,
    cornerReactionsN: Object.freeze(cornerReactions),
    totalVerticalForceN: verticalForceN,
    verticalAccelerationMps2: verticalAcceleration,
    pitchAccelerationRadPerSec2: pitchAcceleration,
    rollAccelerationRadPerSec2: rollAcceleration,
    staticSagM,
    suspension,
  });
}

function cornerName(id) {
  return ({ FL: "frontLeft", FR: "frontRight", RL: "rearLeft", RR: "rearRight" })[id];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
