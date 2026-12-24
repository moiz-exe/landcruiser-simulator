/**
 * Planar rigid-body contact response for the LC300 prototype.
 *
 * The vehicle footprint is an oriented rectangle tested against static AABBs
 * with the separating-axis theorem. Contacts use normal/friction impulses and
 * yaw inertia. This is a 2D X/Z body, not a complete 3D chassis simulation.
 * All mass, inertia and contact parameters are provisional gameplay estimates.
 */
export const LC300_PLANAR_BODY = Object.freeze({
  massKg: 2700,
  yawInertiaKgM2: 6500,
  halfLengthM: 2.515,
  halfWidthM: 0.99,
  restitution: 0.08,
  friction: 0.42,
  positionCorrection: 0.82,
  penetrationSlopM: 0.012,
  yawDampingPerSecond: 1.8,
});

function finite(name, value) {
  if (!Number.isFinite(value)) throw new RangeError(name + " must be finite.");
}

function dot(ax, az, bx, bz) {
  return ax * bx + az * bz;
}

/**
 * Resolve one oriented-vehicle-rectangle vs static AABB contact.
 * Coordinates are world X/Z; yaw is angular velocity about +Y.
 */
export function resolveLc300StaticAabbContact({
  x, z, vx, vz, heading, yawRateRadPerSec = 0,
  minX, maxX, minZ, maxZ,
  massKg = LC300_PLANAR_BODY.massKg,
  yawInertiaKgM2 = LC300_PLANAR_BODY.yawInertiaKgM2,
}) {
  for (const [name, value] of Object.entries({
    x, z, vx, vz, heading, yawRateRadPerSec, minX, maxX, minZ, maxZ, massKg, yawInertiaKgM2,
  })) finite(name, value);
  if (minX > maxX || minZ > maxZ || massKg <= 0 || yawInertiaKgM2 <= 0) {
    throw new RangeError("Invalid AABB or rigid-body dimensions.");
  }

  const body = LC300_PLANAR_BODY;
  const forwardX = Math.sin(heading);
  const forwardZ = Math.cos(heading);
  const rightX = Math.cos(heading);
  const rightZ = -Math.sin(heading);
  const boxX = (minX + maxX) * 0.5;
  const boxZ = (minZ + maxZ) * 0.5;
  const boxHalfX = (maxX - minX) * 0.5;
  const boxHalfZ = (maxZ - minZ) * 0.5;
  const deltaX = x - boxX;
  const deltaZ = z - boxZ;

  // SAT axes: world AABB axes plus the vehicle's local right/forward axes.
  const axes = [
    { x: 1, z: 0 },
    { x: 0, z: 1 },
    { x: rightX, z: rightZ },
    { x: forwardX, z: forwardZ },
  ];
  let minimumOverlap = Infinity;
  let normalX = 0;
  let normalZ = 0;
  for (const axis of axes) {
    const vehicleRadius = body.halfWidthM * Math.abs(dot(rightX, rightZ, axis.x, axis.z))
      + body.halfLengthM * Math.abs(dot(forwardX, forwardZ, axis.x, axis.z));
    const boxRadius = boxHalfX * Math.abs(axis.x) + boxHalfZ * Math.abs(axis.z);
    const centerDistance = dot(deltaX, deltaZ, axis.x, axis.z);
    const overlap = vehicleRadius + boxRadius - Math.abs(centerDistance);
    if (overlap <= 0) {
      return Object.freeze({ x, z, vx, vz, yawRateRadPerSec, collided: false, impactSpeedMps: 0, normalImpulseNs: 0 });
    }
    if (overlap < minimumOverlap) {
      minimumOverlap = overlap;
      const direction = centerDistance === 0
        ? (dot(vx, vz, axis.x, axis.z) > 0 ? -1 : 1)
        : Math.sign(centerDistance);
      normalX = axis.x * direction;
      normalZ = axis.z * direction;
    }
  }

  const normalRight = dot(normalX, normalZ, rightX, rightZ);
  const normalForward = dot(normalX, normalZ, forwardX, forwardZ);
  const contactPointX = Math.max(minX, Math.min(x, maxX));
  const contactPointZ = Math.max(minZ, Math.min(z, maxZ));
  const contactOffsetX = contactPointX - x;
  const contactOffsetZ = contactPointZ - z;
  // The normal selects the contacted face; the closest AABB point determines
  // the tangential offset, so a corner strike generates the correct yaw moment.
  let armRight;
  let armForward;
  if (Math.abs(normalRight) >= Math.abs(normalForward)) {
    armRight = -Math.sign(normalRight || 1) * body.halfWidthM;
    armForward = Math.max(-body.halfLengthM, Math.min(body.halfLengthM,
      dot(contactOffsetX, contactOffsetZ, forwardX, forwardZ)));
  } else {
    armForward = -Math.sign(normalForward || 1) * body.halfLengthM;
    armRight = Math.max(-body.halfWidthM, Math.min(body.halfWidthM,
      dot(contactOffsetX, contactOffsetZ, rightX, rightZ)));
  }
  const rx = rightX * armRight + forwardX * armForward;
  const rz = rightZ * armRight + forwardZ * armForward;

  const contactVx = vx + yawRateRadPerSec * rz;
  const contactVz = vz - yawRateRadPerSec * rx;
  const normalVelocity = contactVx * normalX + contactVz * normalZ;
  const crossRN = rz * normalX - rx * normalZ;
  const invMassNormal = 1 / massKg + (crossRN * crossRN) / yawInertiaKgM2;
  let impulseN = 0;
  let nextVx = vx;
  let nextVz = vz;
  let nextYaw = yawRateRadPerSec;

  if (normalVelocity < 0) {
    impulseN = -(1 + body.restitution) * normalVelocity / invMassNormal;
    nextVx += impulseN * normalX / massKg;
    nextVz += impulseN * normalZ / massKg;
    nextYaw += impulseN * crossRN / yawInertiaKgM2;

    const tangentX = -normalZ;
    const tangentZ = normalX;
    const contactAfterNormalX = contactVx + impulseN * normalX / massKg + (nextYaw - yawRateRadPerSec) * rz;
    const contactAfterNormalZ = contactVz + impulseN * normalZ / massKg - (nextYaw - yawRateRadPerSec) * rx;
    const tangentVelocity = contactAfterNormalX * tangentX + contactAfterNormalZ * tangentZ;
    const crossRT = rz * tangentX - rx * tangentZ;
    const invMassTangent = 1 / massKg + (crossRT * crossRT) / yawInertiaKgM2;
    const requestedTangentImpulse = -tangentVelocity / invMassTangent;
    const maxTangentImpulse = body.friction * impulseN;
    const impulseT = Math.max(-maxTangentImpulse, Math.min(maxTangentImpulse, requestedTangentImpulse));
    nextVx += impulseT * tangentX / massKg;
    nextVz += impulseT * tangentZ / massKg;
    nextYaw += impulseT * crossRT / yawInertiaKgM2;
  }

  const correction = Math.max(0, minimumOverlap - body.penetrationSlopM) * body.positionCorrection;
  return Object.freeze({
    x: x + normalX * correction,
    z: z + normalZ * correction,
    vx: nextVx,
    vz: nextVz,
    yawRateRadPerSec: nextYaw,
    collided: true,
    impactSpeedMps: Math.max(0, -normalVelocity),
    normalImpulseNs: impulseN,
    normalX,
    normalZ,
    penetrationM: minimumOverlap,
  });
}

/** Exponential damping for collision-induced yaw after the impact step. */
export function dampLc300CollisionYaw(yawRateRadPerSec, dt) {
  finite("yawRateRadPerSec", yawRateRadPerSec);
  finite("dt", dt);
  if (dt < 0 || dt > 0.05) throw new RangeError("dt must be between 0 and 0.05 seconds.");
  return yawRateRadPerSec * Math.exp(-LC300_PLANAR_BODY.yawDampingPerSecond * dt);
}
