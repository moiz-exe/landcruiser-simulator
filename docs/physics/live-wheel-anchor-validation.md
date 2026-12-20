# LC300 geometry validation

The procedural scene startup audit measures its mesh envelope, wheel anchors and visual tyre geometry. Exterior-dimension targets are centralized and checked through a reusable world-space envelope function.

## Reference targets

Toyota Indus publishes these 2025 LC 300 baseline dimensions:

- Length: 5.03 m
- Width: 1.98 m
- Height: 1.96 m

Source: [Toyota Indus LC 300 specification sheet](https://toyota-indus.com/wp-content/uploads/2025/11/LC-300-Spec-Sheet.pdf), vehicle code VJA300R-GNUZZ.

The simulator axis convention is X = width, Y = height and Z = length. The measurement helper accepts a Three.js Box3-compatible object with world-space min and max vectors. The check helper returns target, measured value, delta and tolerance result for each dimension.

## Interpretation and limitations

The procedural audit measures the current mesh envelope, including included accessories. It does not establish OEM body-panel dimensions or homologation compliance. Mirrors, roof rails, steps, bumpers, underbody parts and other add-ons may cause the rendered envelope to differ from Toyota’s published overall dimensions. The 0.02 m threshold is a diagnostic tolerance, not a Toyota manufacturing tolerance.

Wheel-anchor checks validate configured prototype coordinates against published wheelbase and track targets; they do not validate OEM suspension hardpoints or vehicle dynamics.

Run locally:

```bash
npm install
npm run test:vehicle
```
