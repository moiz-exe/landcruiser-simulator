# LC300 physics and asset completion gates

## New engine-neutral physics foundations

- `src/physics/lc300-rigid-body-3d.js` provides a six-degree-of-freedom chassis integrator using SI units, quaternion orientation, diagonal body inertia, gyroscopic torque, and forces applied at individual wheel contact points. Its tyre helper applies a combined-slip friction circle.
- `src/physics/lc300-dynamic-traffic.js` provides equal-and-opposite impulses for two moving traffic bodies, including linear momentum, yaw response, friction, and mass-weighted penetration correction.
- Regression suites cover gravity, off-centre force moments, quaternion normalization, tyre saturation, traffic momentum conservation, yaw response, separation, and invalid states.

## Important integration boundary

These are deterministic, tested physics primitives, not a claim that the playable browser loop has already migrated to them. The live scene still uses the existing hybrid movement/contact path until the renderer, wheel constraints, terrain contacts, traffic AI, and fixed-step accumulator are migrated together. Do not enable both old and new solvers on the same body.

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
