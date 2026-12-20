# Four-corner suspension force foundation

**Status:** deterministic force-calculation module added; not yet connected to the live vehicle integrator.

## Implemented

- Per-corner linear spring force.
- Per-corner velocity-dependent damper force.
- Progressive quadratic bump-stop force after an engagement point.
- Compression and droop travel clamps with explicit limit flags.
- Equal-and-opposite axle anti-roll force calculator.
- Input validation and deterministic unit tests.

## Important limitations

The functions require compression, compression velocity and coefficients as inputs. They do not calculate wheel contact, suspension kinematics, chassis motion, tyre forces, or ground reaction. The current browser game still uses its existing kinematic movement model. These helpers are a tested foundation for a later four-wheel solver, not a claim that live suspension simulation is complete.

No Toyota OEM spring rates, damper curves, motion ratios, bump-stop curves, anti-roll stiffnesses or suspension hardpoints are published in the project's current source references. Any coefficients used by a future runtime integration must remain explicitly estimated until measured or authoritatively sourced.

## Sign convention

Compression is positive when a wheel moves upward relative to the chassis. Compression velocity is positive when compression is increasing. Spring and damper forces returned by the corner function are signed forces on the chassis and oppose compression / motion.

## Validation

Run `npm run test:vehicle`. The tests cover neutral equilibrium, spring direction, damper direction, bump-stop engagement, travel limits, anti-roll force balance, invalid parameters and provisional-data labelling.
