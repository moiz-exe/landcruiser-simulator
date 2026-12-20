# LC300 Dimension Validation Tests

This test layer provides deterministic checks for published wheel geometry targets and tyre-size arithmetic. It does not inspect Three.js meshes or prove that the rendered vehicle matches the Toyota body envelope.

## Run

```bash
npm run test:vehicle
```

## Covered checks

- Derives the nominal unloaded diameter for 265/55R20: **799.5 mm**.
- Measures wheelbase from the average front and rear axle Z positions.
- Measures front and rear track from left/right wheel-anchor X positions.
- Flags measurements outside a configurable tolerance (default: 2 mm).
- Rejects invalid tyre dimensions and negative tolerances.

The wheel-anchor fixture reflects the current development-branch targets: 2.850 m wheelbase, 1.667 m front track, and 1.668 m rear track. The test validates the calculation and fixture; it does not yet read live anchor coordinates from `index.html`. Runtime mesh-envelope validation remains a separate browser task.
