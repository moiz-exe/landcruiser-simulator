# Local simulator profile persistence

The browser build now remembers garage and driver preferences between reloads using a versioned `localStorage` lc300-simulator-profile-v1 key.

## Persisted fields

- Body paint, wheel design, rim finish, cabin colour, tint, suspension-height preset, headlight style and license-plate text.
- Selected prototype powertrain and drive mode.
- Automatic/manual transmission preference, 4H/4L selection and centre differential-lock toggle.
- Camera mode and field of view.

The Pakistan ZX Dark Red cabin remains the default when no saved profile exists or when an older/incomplete profile omits its interior selection.

## Safety and compatibility

- Values are validated against the current option counts before they are applied.
- Invalid indices fall back to safe defaults; the field of view is clamped to 48–82 degrees.
- License-plate text is stripped of angle brackets and control characters and limited to 12 characters.
- Corrupt JSON, blocked storage and private-browsing storage failures are non-fatal. The simulator continues with defaults and gameplay is never made dependent on persistence.
- Only preferences are saved. Vehicle position, fuel, damage, mission progress and other live gameplay state are not persisted.
- The storage key is versioned so a future schema migration can be explicit.

## Validation

`tests/vehicle/simulator-profile.test.ts` covers defaults, invalid values, plate sanitization, round-trip storage and unavailable/corrupt storage. The repository vehicle-test command includes this file through its `tests/vehicle/*.test.ts` glob.
