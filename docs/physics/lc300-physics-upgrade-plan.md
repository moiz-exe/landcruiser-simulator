# LC300 Physics Upgrade — Baseline Audit and Implementation Plan

**Target:** 2025 Pakistan-market Land Cruiser 300 ZX petrol (grade-to-VIN mapping still pending confirmation).  
**Status:** The prototype now combines force-based four-corner sprung-body suspension (vertical travel, pitch and roll), a kinematic powertrain/steering target, and a 2D planar rigid-body contact solver for oriented-rectangle obstacle impacts (normal/friction impulses and collision-induced yaw). It is a hybrid game-physics model, not a complete 3D rigid-body, four-wheel vehicle simulation. Dynamic tyre loads, wheel constraints and all suspension parameters remain provisional, not Toyota factory calibration.  
**Vehicle specification source:** [Toyota Indus 2025 LC300 specification sheet](https://toyota-indus.com/wp-content/uploads/2025/11/LC-300-Spec-Sheet.pdf).

## Roadmap progress audit (2026-12-24)

| Plan stage | Status | Evidence / remaining gate |
|---|---|---|
| A — data separation | <span>Partial</span> | Published spec, shared geometry targets, provisional kinematic tuning and centralized RHD cockpit anchors exist. Automated source-consistency tests and TypeScript checks are now in CI. Field-level tuning provenance and collision/render dimension unification remain. |
| B — physical chassis | Partial | Planar X/Z rigid-body contact now uses oriented-rectangle SAT, normal/friction impulses, yaw inertia and impact yaw. Powertrain/steering still set kinematic velocity targets; there is no full 3D rigid-body chassis, wheel constraints or calibrated collider geometry. |
| C — wheel and suspension | Partial | Four live wheel contacts now feed spring, damper, bump-stop and anti-roll forces; the resulting forces drive sprung-body vertical travel, pitch and roll. Wheel contact offsets remain kinematic terrain samples rather than rigid-body wheel constraints. |
| D — powertrain | Partial | Published torque/power anchors and provisional torque interpolation are tested; gear coupling exists. Full OEM gear ratios and calibration remain unverified. |
| E — tyres, brakes and stability | Partial | A provisional combined-slip friction-circle limiter, ABS brake release and yaw-limiting ESC layer now run in the kinematic update and have deterministic unit tests. No calibrated tyre curves, load transfer model or OEM intervention calibration. |
| F — validation and regression | Partial | Node tests, TypeScript type-check, Chromium browser smoke test and production build run in CI. Mobile controls now capture pointers, release safely on cancellation/focus loss, and pause when the page is backgrounded. Repeatable measured handling/performance test scenes and OEM comparisons remain. |

**Asset gate:** the current procedural seven-seat RHD cabin blockout and Dark Red default are present. They are not a substitute for an approved, dimensionally validated production vehicle model. The inspected YOYO asset is LHD and is not suitable as the complete vehicle.


### Collision regression coverage (2026-12-25)

The planar contact solver now has deterministic regression cases for:
- no contact when the oriented footprint is separated;
- head-on face impacts without spurious yaw;
- offset impacts that generate collision yaw;
- stationary penetration correction without injected kinetic energy;
- rotated-vehicle contact along the oriented SAT axes;
- overlapping but separating motion (position correction without a second impact impulse);
- invalid bounds / non-finite state rejection; and
- smooth collision-yaw damping with timestep validation.

The continuous translational sweep now checks the player footprint against static AABBs and moving traffic in the traffic-relative frame before discrete impulse resolution. Heading is held constant during each sweep, so angular sweep/rotational CCD is not implemented. Moving traffic remains an approximate kinematic contact target rather than a fully simulated second rigid body.

## 1. Current repository baseline (audited)

The current browser build is a standalone Three.js application in `index.html`. Three.js is loaded through an import map from jsDelivr. The current `package.json` does not declare Three.js, Rapier, or a React application entry point.

The existing `stepPhysics(dt, nowSec)` routine is a custom 2D/kinematic vehicle approximation:
- vehicle translation is integrated in the world X/Z plane;
- forward and lateral velocity are reconstructed from heading;
- yaw rate uses a bicycle-model expression and reads the shared 2.850 m wheelbase target from `src/vehicle/config/lc300-wheel-anchors.js`;
- steering angle is speed-limited and damped;
- grip is selected from surface presets and multiplied by rain / terrain-mode modifiers;
- static obstacle contact now uses an oriented rectangular X/Z footprint against AABBs, with separating-axis overlap, impulse-based normal/friction response and collision-induced yaw; the powertrain/steering integration remains kinematic.

This is a useful playable prototype, but it is not a four-wheel rigid-body simulation. The current source contains no Rapier integration, no individual wheel suspension bodies, no tyre slip model, and no measured LC300 suspension hardpoints. The comment describing it as a “realistic SUV physics engine” should be understood as a prototype label, not a validated physical claim.

## 2. Published vehicle constraints

Use these as fixed reference targets from the Toyota Indus specification sheet:
- wheelbase: 2.850 m;
- front/rear track: 1.667 m / 1.668 m;
- overall dimensions: 5.030 × 1.980 × 1.960 m;
- minimum ground clearance: 0.240 m;
- kerb mass range: 2,525–2,575 kg;
- gross vehicle mass: 3,230 kg;
- tyre: 265/55R20;
- engine: V35A-FTS, 3,445 cc twin-turbo V6 petrol;
- maximum power: 305 kW at 5,200 rpm;
- maximum torque: 650 Nm at 2,000–3,600 rpm;
- transmission: AJA0F 10-speed automatic.

The nominal unloaded tyre diameter derived from 265/55R20 is approximately 0.7995 m. This is a tyre-size calculation, not a measured loaded rolling radius.

Do not treat the minimum ground-clearance figure as a direct wheel-centre or suspension-hardpoint measurement.

## 3. Values that must remain provisional

Toyota's public sheet does not publish the full data needed to reproduce vehicle dynamics. Keep the following as named, versioned tuning parameters with provenance:
- front/rear sprung and unsprung mass distribution;
- centre-of-gravity position and height;
- suspension hardpoints, motion ratios, spring rates and damping;
- anti-roll bar stiffness;
- steering ratio, Ackermann geometry and steering assist curve;
- gear ratios, final-drive mapping by range, shift schedule and torque-converter behaviour;
- engine torque curve between published peak points;
- tyre vertical stiffness, longitudinal/lateral friction curves and relaxation;
- centre differential and axle differential torque distribution;
- brake bias and ABS / stability-control intervention curves.

A guessed value may be used for an early prototype only when it is explicitly labelled `estimated`, isolated from published specification data, and replaceable without code-wide edits.

## 4. Implemented foundations and remaining work

- Published-anchor petrol torque curve: 650 Nm at 2,000–3,600 rpm and 305 kW at 5,200 rpm. Interpolation outside the published anchors is explicitly estimated; see [petrol powertrain model](./lc300-petrol-powertrain.md).
- AJA0F gear, final-drive and 4L low-range ratios now drive the prototype's engine-speed coupling. Torque-converter behaviour remains estimated.
- Four-corner spring/damper/bump-stop and anti-roll forces are now connected to a live sprung-body integrator for vertical travel, pitch and roll. The integration is covered by deterministic equilibrium, asymmetric-contact, travel-limit and input-validation tests in `tests/vehicle/lc300-live-chassis-suspension.test.ts`; see [suspension foundation](./four-corner-suspension-foundation.md).
- A damped second-order response remains responsible for individual visual wheel travel, while the new `src/physics/lc300-live-chassis-suspension.js` applies the four-corner forces to a sprung-body vertical/pitch/roll response. The body integrator is force-based but is still layered over kinematic horizontal movement, not a full rigid-body chassis.
- Current live movement remains a hybrid prototype: force-based sprung-body suspension response, kinematic powertrain/steering targets, and a planar rigid-body solver for static obstacle impacts. A provisional combined-slip friction-circle limiter, ABS brake release and ESC yaw correction are integrated; these are gameplay approximations, not calibrated tyre curves or Toyota control logic. There is no full 3D rigid-body chassis, individual wheel constraints or OEM suspension hardpoint data.

## 5. Recommended implementation architecture

Keep the current game running while replacing the movement core in stages. Progress is deliberately gated: do not introduce a new physics engine or replace the vehicle mesh until the asset, coordinate and regression gates below can be verified.

### Stage A — data separation
1. **Implemented:** keep published vehicle specification in `src/vehicle/config/lc300-zx-2025-pk.ts`.
2. **Partially implemented:** keep estimated kinematic tuning separate in `src/physics/lc300-kinematic-model.js`; RHD cabin anchors and provisional Dark Red art direction are centralized in `src/vehicle/config/lc300-cockpit-layout.js`. Add field-level units, provenance and revision notes before treating tuning as a calibration dataset.
3. **Partially implemented:** shared wheelbase, track, tyre and body-dimension targets are checked against the published specification by `tests/vehicle/spec-source-consistency.test.ts`; extend this to collision dimensions and the final asset's measured anchors.
4. **Not complete:** render dimensions, collision dimensions and physics dimensions still need one validated coordinate convention after a production vehicle asset is approved.

### Stage B — physical chassis
1. **Partially implemented:** planar X/Z contact response uses an oriented rectangular vehicle footprint tested against static AABBs with SAT and translational swept-SAT time-of-impact checks.
2. **Partially implemented:** normal and friction impulses update translation and yaw using provisional mass and yaw inertia; collision-induced yaw decays smoothly and resets on mode spawn. Rotational CCD and fully dynamic traffic response remain incomplete.
3. **Not complete:** replace kinematic powertrain/steering targets with a fixed-step 3D rigid-body chassis only after the Rapier/browser integration and geometry gates are verified.
4. Add a simplified convex/compound collision shape, not the high-poly render mesh.
5. Set wheelbase and track from published dimensions; place wheel centres from an approved model or measured references.
6. Validate static ride height and ground clearance before tuning dynamic handling.

### Stage C — wheel and suspension model
1. Implement four independent wheel contact queries / suspension forces.
2. Add spring and damper forces with explicit compression and rebound limits.
3. Add anti-roll coupling only after single-wheel response is stable.
4. Use separate visual wheel transforms driven by physics suspension travel.
5. Validate kerb crossing, articulation, bump response and body roll at low speed.

### Stage D — powertrain
1. Implement a torque curve data table anchored to the published 650 Nm peak and 305 kW peak.
2. Keep the interpolated curve marked as estimated until OEM dynamometer data is available.
3. Implement 10 forward gear states and a documented shift controller; exact ratios remain unknown until sourced.
4. Model high/low transfer case and terrain modes as distinct driveline behaviours, not arbitrary grip multipliers.
5. Add engine braking, torque-converter slip and throttle response in separate steps.

### Stage E — tyres, brakes and stability
1. Start with a stable combined-slip tyre approximation.
2. Calibrate longitudinal and lateral grip independently by surface.
3. Add load sensitivity and transient response only after baseline handling is stable.
4. Add brake force distribution and ABS before stability-control intervention.
5. Ensure rain, sand, gravel, mud and rock modify tyre-ground interaction rather than granting unexplained global grip bonuses.

### Stage F — validation and regression
Create repeatable test scenes and record:
- 0–100 km/h acceleration (do not claim OEM accuracy without a verified reference);
- steady-state turning circle and steering response;
- braking distance at several speeds;
- body roll and pitch under repeatable manoeuvres;
- suspension travel over a standard bump;
- gradeability and low-speed crawl behaviour;
- split-friction braking / acceleration;
- frame-rate and physics-step stability on the target browser hardware.

Each test should store build hash, physics timestep, tuning revision, initial conditions and measured result. Compare to authoritative test data where available; otherwise report the result as an internal game target, not a real LC300 measurement.

## 6. Acceptance gates

- **Spec gate:** published values trace to Toyota Indus; estimates are explicitly marked.
- **Geometry gate:** chassis, wheelbase and track agree with validated model measurements.
- **Static gate:** stable suspension equilibrium with plausible ride height and no collider penetration.
- **Handling gate:** steering, braking and surface transitions are repeatable and do not rely on hidden speed boosts.
- **Performance gate:** physics remains stable at variable render frame rates using a fixed physics timestep.
- **Regression gate:** existing controls, camera modes, missions and environment remain usable after each migration stage.

## 6. Tyre, mobile and planar collision increments (2026-12-24)

- `src/physics/lc300-tyre-controls.js` provides a bounded combined-slip friction circle, brake-demand limiting for ABS, and yaw-error attenuation for ESC. The live kinematic step applies the lateral force envelope, grip-limited yaw target and ABS brake cap.
- `tests/vehicle/lc300-tyre-controls.test.ts` covers low-demand preservation, combined-slip saturation, ABS intervention, ESC correction and invalid inputs.
- The tyre model uses a provisional 2,700 kg reference load and surface grip coefficients inherited from the prototype. It does not distribute dynamic load across four tyre contact patches and must not be described as a measured tyre model.
- Mobile touch pedals use pointer capture and clear on pointer cancellation, lost capture, browser blur or hidden-page transition. The simulator pauses when the page is backgrounded.
- `src/physics/lc300-planar-rigid-body.js` now tests the oriented rectangular vehicle footprint against static AABBs with SAT, resolves normal and friction impulses using provisional mass/yaw inertia, and returns collision-induced yaw. Static obstacles and moving traffic contacts use relative velocity; swept-SAT translational checks are applied before the discrete solver to reduce tunnelling at high closing speeds. Traffic path velocity is estimated from successive positions, and collision-modified body-axis speeds are refreshed before wheel-spin and powertrain calculations. The yaw response is damped and reset at mode spawn. `tests/vehicle/lc300-planar-rigid-body.test.ts` covers separated geometry, face impacts, corner yaw, stationary depenetration and yaw damping.
- This is a 2D planar rigid-body contact layer only. Forward/lateral drive targets and steering yaw still come from the existing kinematic model; the vehicle is not yet a full 3D rigid body with independently constrained wheels.

## 8. Immediate next engineering task



The wheel-anchor helper, runtime mesh-envelope audit and browser smoke test now exist. The next gate is to capture and review the actual runtime envelope, then approve a dimensionally suitable, redistributable exterior asset and a separate right-hand-drive cabin. Do not add Rapier rigid-body dynamics, tune suspension rates, or connect donor wheel hardpoints until the selected model's body shell, wheel centres, coordinate orientation and licence pass review. The current YOYO donor remains rejected as a complete vehicle because its cockpit is left-hand drive and its measured wheelbase, track and tyre size differ from the target.


## 9. First procedural geometry correction (2026-12-20)

The existing procedural wheel anchors were inspected in `index.html`:
- front/rear wheel-centre Z coordinates are +1.425 m / −1.425 m, giving a 2.850 m wheelbase;
- original wheel-centre X offsets were ±0.870 m at both axles, giving a 1.740 m track and missing the published targets;
- the procedural tyre profile reached a 0.424 m outer radius (0.848 m diameter).

The current development branch now:
- sets front wheel-centre offsets to ±0.8335 m (1.667 m track);
- sets rear wheel-centre offsets to ±0.834 m (1.668 m track);
- scales the complete visual wheel group so its 0.424 m source radius becomes 0.39975 m.

The 265/55R20 nominal diameter calculation is:
`508 mm + 2 × (265 mm × 0.55) = 799.5 mm`.
This is a nominal geometric tyre diameter. Loaded rolling radius, tyre deflection, and actual tyre model still require calibration.

**Not yet completed:** full exterior bounding-box validation, suspension hardpoint validation, physics integration, browser build, and runtime testing. The change above aligns the wheel anchor track and nominal tyre envelope only; it does not make the current kinematic movement model physically validated.


## 8. Runtime geometry audit helper (2026-12-20)

A startup diagnostic has now been added to `index.html`. It traverses the procedural vehicle meshes, excludes the ground contact shadow and headlight beam cones, and reports:
- mesh envelope length, width and height;
- wheelbase from front/rear wheel anchor Z coordinates;
- front and rear track from wheel anchor X coordinates;
- visual tyre diameter from the first wheel group's world-space bounds;
- mesh count and reference targets.

The report is printed in the browser console and exposed as `window.lc300GeometryAudit` for inspection. The helper is a diagnostic, not a pass/fail OEM certification. The runtime report still needs to be collected in a browser, and the resulting envelope must be reviewed because procedural accessories can affect the outer dimensions.


## 9 Shared wheelbase source in runtime physics (2026-12-20)

The browser driving model now reads the wheelbase used by its bicycle-model yaw calculation and terrain-pitch estimate from `LC300_WHEEL_GEOMETRY_TARGETS.wheelbaseM` in `src/vehicle/config/lc300-wheel-anchors.js`. This removes two independent `2.85` literals from the runtime movement code and keeps those calculations aligned with the same published wheelbase target used by wheel-anchor validation.

A regression test checks that the browser runtime references the shared target and does not reintroduce either hard-coded wheelbase literal. This is a source-of-truth consistency improvement only; it does not upgrade the kinematic model into four-wheel rigid-body physics or validate real LC300 handling.


## 10 Parameterized kinematic model (2026-12-20)

The first physics-code extraction is implemented in `src/physics/lc300-kinematic-model.js`. It moves the current prototype's steering limit, lateral-velocity damping, bicycle-model yaw response, traction cap, and rain / Crawl Control / differential-lock grip multipliers into named pure functions with unit tests.

The values intentionally preserve the existing prototype behaviour. They are labelled provisional gameplay tuning, not OEM Toyota measurements. This change improves auditability and makes later calibration safer; it does **not** add suspension forces, four individual tyre-force models, chassis rigid-body dynamics, or a verified LC300 torque curve.

The current terrain body-roll estimate also now uses the published front track target rather than a separate hard-coded 1.74 m denominator. Rear track is 1.668 m and remains available in the shared geometry target for future axle-specific modelling.

Validation coverage added for steering taper, lateral damping bounds, yaw sign and wheelbase response, traction multipliers, terrain grip modes, and invalid numeric inputs. Browser smoke test and production build remain required CI gates for this change.


## 11 Shared tyre radius for rendering and wheel rotation (2026-12-20)

The nominal 265/55R20 tyre geometry is now represented once in `LC300_TYRE_GEOMETRY` (0.7995 m diameter, 0.39975 m radius). The procedural wheel mesh scaling and the wheel-spin angular-speed calculation both read this shared radius. This removes the previous 0.41 m wheel-spin radius, which was inconsistent with the nominal tyre-size calculation. It is still an unloaded nominal size; actual loaded rolling radius and tyre deflection remain uncalibrated.
