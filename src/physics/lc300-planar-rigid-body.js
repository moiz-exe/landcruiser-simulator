/**
 * Planar rigid-body contact response for the LC300 prototype.
 *
 * The vehicle still uses a kinematic powertrain/steering target, but obstacle
 * contacts now use impulses with translational and yaw response. The collision
 * proxy is a circle for stable broad-phase overlap; its contact arm uses the
 * oriented rectangular vehicle footprint to generate impact yaw.
 * Parameters are provisional gameplay values, not OEM crash data.
 */
export const LC300_PLANAR_BODY = Object.freeze({
  massKg: 2700,
  yawInertiaKgM2: 6500,
  halfLengthM: 2.49,
  halfWidthM: 0.99,
  collisionRadiusM: 1.65,
  restitution: 0.08,
  friction: 0.42,
  positionCorrection: 0.82,
  penetrationSlopM: 0.012,
  yawDampingPerSecond: 1.8,
});

function finite(name, value) {
  if (!Number.isFinite(value)) throw new RangeError(name + " must be finite.");
}

/**
 * Resolve one circle-proxy vs static AABB contact using a 2D impulse.
 * Coordinates are world X/Z; yaw is angular velocity about +Y.
 */
export function resolveLc300StaticAabbContact({
  x, z, vx, vz, heading, yawRateRadPerSec = 0,
  minX, maxX, minZ, maxZ, radius = LC300_PLANAR_BODY.collisionRadiusM,
  massKg = LC300_PLANAR_BODY.massKg,
  yawInertiaKgM2 = LC300_PLANAR_BODY.yawInertiaKgM2,
}) {
  for (const [name, value] of Object.entries({
    x, z, vx, vz, heading, yawRateRadPerSec, minX, maxX, minZ, maxZ, radius, massKg, yawInertiaKgM2,
  })) finite(name, value);
  if (minX > maxX || minZ > maxZ || radius <= 0 || massKg <= 0 || yawInertiaKgM2 <= 0) {
    throw new RangeError("Invalid AABB or rigid-body dimensions.");
  }

  const closestX = Math.max(minX, Math.min(x, maxX));
  const closestZ = Math.max(minZ, Math.min(z, maxZ));
  let dx = x - closestX;
  let dz = z - closestZ;
  let distance = Math.hypot(dx, dz);
  if (distance >= radius) {
    return Object.freeze({ x, z, vx, vz, yawRateRadPerSec, collided: false, impactSpeedMps: 0, normalImpulseNs: 0 });
  }

  let nx;
  let nz;
  let penetration;
  if (distance > 1e-8) {
    nx = dx / distance;
    nz = dz / distance;
    penetration = radius - distance;
  } else {
    // Center is inside the box: choose the nearest face and push out through it.
    const faces = [
      { depth: x - minX, nx: -1, nz: 0 },
      { depth: maxX - x, nx: 1, nz: 0 },
      { depth: z - minZ, nx: 0, nz: -1 },
      { depth: maxZ - z, nx: 0, nz: 1 },
    ].sort((a, b) => a.depth - b.depth);
    nx = faces[0].nx;
    nz = faces[0].nz;
    penetration = radius + Math.max(0, faces[0].depth);
  }

  const body = LC300_PLANAR_BODY;
  const forwardX = Math.sin(heading);
  const forwardZ = Math.cos(heading);
  const rightX = Math.cos(heading);
  const rightZ = -Math.sin(heading);
  const normalRight = nx * rightX + nz * rightZ;
  const normalForward = nx * forwardX + nz * forwardZ;
  const armRight = -Math.sign(normalRight || 1) * body.halfWidthM;
  const armForward = -Math.sign(normalForward || 1) * body.halfLengthM;
  const rx = rightX * armRight + forwardX * armForward;
  const rz = rightZ * armRight + forwardZ * armForward;

  // v_contact = v + omega x r, where omega is about world +Y.
  const contactVx = vx + yawRateRadPerSec * rz;
  const contactVz = vz - yawRateRadPerSec * rx;
  const normalVelocity = contactVx * nx + contactVz * nz;
  const crossRN = rz * nx - rx * nz;
  const invMassNormal = 1 / massKg + (crossRN * crossRN) / yawInertiaKgM2;
  let impulseN = 0;
  let nextVx = vx;
  let nextVz = vz;
  let nextYaw = yawRateRadPerSec;

  if (normalVelocity < 0) {
    impulseN = -(1 + body.restitution) * normalVelocity / invMassNormal;
    nextVx += impulseN * nx / massKg;
    nextVz += impulseN * nz / massKg;
    nextYaw += impulseN * crossRN / yawInertiaKgM2;

    const tangentX = -nz;
    const tangentZ = nx;
    const contactAfterNormalX = contactVx + impulseN * nx / massKg + nextYaw * rz - yawRateRadPerSec * rz;
    const contactAfterNormalZ = contactVz + impulseN * nz / massKg - nextYaw * rx + yawRateRadPerSec * rx;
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

  const correction = Math.max(0, penetration - body.penetrationSlopM) * body.positionCorrection;
  return Object.freeze({
    x: x + nx * correction,
    z: z + nz * correction,
    vx: nextVx,
    vz: nextVz,
    yawRateRadPerSec: nextYaw,
    collided: true,
    impactSpeedMps: Math.max(0, -normalVelocity),
    normalImpulseNs: impulseN,
    normalX: nx,
    normalZ: nz,
    penetrationM: penetration,
  });
}

/** Exponential damping for collision-induced yaw after the impact step. */
export function dampLc300CollisionYaw(yawRateRadPerSec, dt) {
  finite("yawRateRadPerSec", yawRateRadPerSec);
  finite("dt", dt);
  if (dt < 0 || dt > 0.05) throw new RangeError("dt must be between 0 and 0.05 seconds.");
  return yawRateRadPerSec * Math.exp(-LC300_PLANAR_BODY.yawDampingPerSecond * dt);
}
