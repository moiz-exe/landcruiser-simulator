# Live wheel-anchor validation

The procedural vehicle and the automated tests now consume the same source file:
`src/vehicle/config/lc300-wheel-anchors.js`.

The browser imports that module to build its four wheel assemblies. The test suite imports the same values and checks the resulting wheelbase and axle tracks against the published Toyota Indus targets. This avoids a separate hard-coded test fixture silently drifting away from the game.

Run locally:

```bash
npm install
npm run test:vehicle
```

A GitHub Actions workflow runs the same test command when relevant vehicle geometry files change.

## Scope

This verifies the configured wheel anchor coordinates used by the procedural scene. It does not validate suspension hardpoints, tyre deformation, the rendered body envelope, actual runtime transforms after animation, or vehicle dynamics. Those still require browser inspection and model validation.
