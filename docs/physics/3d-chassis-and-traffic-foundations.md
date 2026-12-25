# LC300 physics and asset completion gates

## New engine-neutral physics foundations

- `src/physics/lc300-rigid-body-3d.js` provides a six-degree-of-freedom chassis integrator using SI units, quaternion orientation, diagonal body inertia, gyroscopic torque, and forces applied at individual wheel contact points. Its tyre helper applies a combined-slip friction circle.
- `src/physics/lc300-dynamic-traffic.js` provides equal-and-opposite impulses for two moving traffic bodies, including linear momentum, yaw response, friction, and mass-weighted penetration correction.
- Regression suites cover gravity, off-centre force moments, quaternion normalization, tyre saturation, traffic momentum conservation, yaw response, separation, and invalid states.

## Live sprung-chassis integration

The live four-corner suspension response now calls `stepLc300RigidBody3D` each fixed physics step. The four wheel spring/damper reactions are applied at their individual chassis anchor points, producing heave force plus pitch and roll moments. Vertical damping and the existing pitch/roll restoring terms are applied as forces/torques. The 3D solver advances sprung-body vertical position/velocity and quaternion orientation/angular velocity; the live suspension wrapper converts those results back into the existing pitch/roll state consumed by the rendered vehicle.

This is a real 3D rigid-body integration for the sprung body's heave, pitch, and roll, driven by four independently sampled wheel contacts. It is not yet a complete six-DOF player vehicle: planar X/Z translation and yaw remain in the existing hybrid handling layer, and wheel/ground tire constraints are not yet fully coupled to the 3D solver. The inertia, spring, damper, anti-roll, and restoring values remain provisional game tuning rather than measured OEM data.

## Live dynamic-traffic integration

The browser driving loop now imports and calls `resolveDynamicTrafficPair` for:
- traffic-versus-traffic contacts; and
- player-versus-traffic contacts, after the existing relative-motion swept-AABB check.

Traffic lane paths are now steering targets rather than hard position overwrites. Each traffic vehicle carries a planar position, velocity, mass, yaw inertia, yaw rate, and circular contact radius. A bounded path-following acceleration guides it toward its lane while collision impulses can change its velocity and yaw across subsequent frames. The pair solver applies equal-and-opposite impulses and positional correction.

This is a real live-loop integration, but it remains a low-cost planar traffic approximation: vehicles use circular contact bounds, lane-following forces are not a full autonomous-driving controller, and traffic bodies do not yet have independent 3D suspension or roll/pitch. The player chassis still uses the existing hybrid 2D translation plus four-corner suspension/pitch/roll path. The new six-DOF solver is not yet connected to the rendered player chassis; do not describe the simulator as full 3D rigid-body physics.

The existing swept-AABB path remains in place for fast player/traffic closing motion. It is translational CCD; rotational CCD is not implemented.

The current tyre helper is a friction-circle approximation. It is not a Pacejka/brush tyre model and is not calibrated to Toyota's supplied tyre compound. The sprung/unsprung mass split, centre of gravity, inertia tensor, suspension hardpoints, spring/damper curves, anti-roll rates, steering geometry, brake bias, and tyre coefficients require measured data or a defensible published source. The public vehicle specification sheet does not supply those values.

## Production RHD asset acceptance gate

Do not relabel the existing procedural blockout or the inspected left-hand-drive donor as a production Pakistan ZX model. An acceptable replacement must have:
- documented commercial-use rights and attribution obligations;
- right-hand-drive dashboard, steering column, pedals, instrument cluster, and driver seat;
- correct 2025 Pakistan-market ZX exterior/interior trim and Dark Red cabin;
- verified wheelbase, track, body envelope, wheel centres, and ground clearance;
- clean GLB/glTF materials, texture maps, UVs, normals, and reasonable polygon budget;
- no missing external buffers/textures; and
- a signed-off visual and dimensional review.

Until an approved asset is supplied or licensed, the current RHD procedural blockout must remain explicitly labelled as a placeholder. This is an asset provenance and accuracy gate, not something that can be truthfully completed by changing a filename or mirroring an LHD model.
