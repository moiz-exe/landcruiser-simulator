# 2025 Pakistan LC300 ZX — Vehicle Asset Sourcing and Preparation Plan

**Target:** User-selected 2025 Toyota Land Cruiser 300 ZX petrol, Pakistan-market specification.  
**Cabin choice:** Toyota Indus brochure's **DARK RED (ZX grade-exclusive color)**.  
**Primary technical source:** [Toyota Indus 2025 LC300 specification sheet](https://toyota-indus.com/wp-content/uploads/2025/11/LC-300-Spec-Sheet.pdf).  
**Primary visual source:** [Toyota Indus LC300 brochure, colour/interior page](https://toyota-indus.com/wp-content/uploads/2022/11/LC-Brochure-Final-Rev.pdf#page=8).

> The 2025 specification sheet is the source for current published dimensions and equipment. The brochure is an earlier visual reference for the Pakistan-market colour presentation; it is not proof that every photographed detail remained unchanged in 2025. The 2025 sheet's vehicle code-to-retail-grade mapping still needs VIN/dealer confirmation. Do not label unverified details as factory-exact.

## Current implementation snapshot (2026-12-23)

The playable procedural vehicle already contains a **right-hand-drive cockpit blockout**: the steering wheel and driver camera are placed on the vehicle's right-hand side, with the driver-side pedals on that side as well. The cabin also has a seven-seat procedural layout. The interior palette includes a **Dark Red (ZX Exclusive)** option and the saved/default Pakistan ZX profile selects it.

This is a useful in-game blockout, not a completed OEM-accurate cabin. Seat shapes, dashboard geometry, control placement, trim boundaries, stitching, materials and camera ergonomics still need visual comparison against licensed Pakistan-market references. The current Dark Red hex value is a provisional art-direction colour, not a Toyota upholstery code. The inspected YOYO model remains excluded because its donor cockpit is left-hand drive.

## Uploaded donor review — YOYO "300 land cruiser" (2026-12-24)

The user-supplied archive `300_land_cruiser(1).zip` was inspected directly. It contains `scene.gltf`, `scene.bin`, and `license.txt`; no image/texture files are included.

| Inspection item | Result |
|---|---|
| Source | [YOYO — 300 land cruiser on Sketchfab](https://sketchfab.com/3d-models/300-land-cruiser-60b30561361645bc9e16a8f299ce8f28) |
| Licence in archive metadata | CC BY 4.0; attribution required; commercial use allowed under the stated licence |
| glTF | 2.0 |
| Scene structure | 204 nodes, 109 meshes, 40 materials |
| Geometry | approximately 710,600 vertices and 1,093,327 triangles |
| Embedded images | 0 |
| Approximate measured envelope from the donor inspection | 4.989 m long × 2.329 m wide including mirrors × 1.970 m high |
| Cabin handedness | Left-hand drive; incompatible with the Pakistan RHD target |

**Decision: do not integrate this archive as the simulator's vehicle or cabin.** The handedness is wrong, the donor dimensions and wheel geometry are not the target's measured geometry, and its triangle count is costly for a browser-first project. The archive's separate mesh nodes may be useful for visual comparison or carefully isolated part studies, but no part is approved for runtime reuse until its local transform, scale, orientation, material, and fit against the target geometry are individually verified. In particular, do not assume the donor wheels can be dropped onto the existing wheel anchors.

No donor files have been copied into `public/` or the production bundle. The current procedural RHD cockpit and wheel anchors remain authoritative.

If any donor geometry is later modified or redistributed, retain this attribution in the shipped credits and repository asset manifest:

> This work is based on "300 land cruiser" (https://sketchfab.com/3d-models/300-land-cruiser-60b30561361645bc9e16a8f299ce8f28) by YOYO (https://sketchfab.com/yarik031206), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).

## 1. Visual target lock

- Generation: Toyota Land Cruiser 300 (J300).
- Grade target: ZX, petrol, Pakistan-market.
- Cabin upholstery: DARK RED, explicitly labelled ZX grade-exclusive in the Toyota Indus brochure.
- Cabin layout: right-hand drive.
- Seating: seven places.
- Wheels/tyres: 20-inch 8J alloys, 265/55R20.
- Overall published envelope: 5.030 m long × 1.980 m wide × 1.960 m high.
- Wheelbase: 2.850 m.
- Front/rear tread: 1.667 m / 1.668 m.
- Ground clearance: 0.240 m.

Do not substitute a GR-S body kit, left-hand-drive cabin, 18-inch wheel package, diesel engine bay, or a different LC generation.

## 2. Reference capture matrix

Collect reference images/video for the exact target where possible. Record source URL, capture date, market, model year, grade confidence, camera angle, and whether the asset is allowed for redistribution.

| Area | Required views | What to verify |
|---|---|---|
| Exterior | front, front 3/4, both sides, rear 3/4, rear, roof | ZX grille, chrome/brightwork, lamps, bumpers, window trim, roof rails, spoiler |
| Wheels | front-on and side-on | 20-inch wheel face, 265/55R20 tyre profile |
| Front cabin | driver, passenger, rear-centre, door-open | RHD steering position, dashboard, displays, console, seat shape |
| Upholstery | close-up of each seating row | dark-red tone, leather grain, stitch layout, black/red boundaries |
| Rear cabin | second row and third row | 4:2:4 second-row split; 5:5 powered third-row split |
| Controls | steering wheel, shifter, climate, drive/off-road controls | button layout and labels |
| Functional parts | mirrors, doors, tailgate, sunroof, seats | pivots, hinges, travel and interaction limits |

Toyota reference photos are for measurement and visual matching. Do not bundle copyrighted brochure images into the shipped game unless explicit redistribution permission is obtained.

## 3. Asset sourcing decision tree

1. Search for a complete LC300 ZX model with explicit licence and inspect its geometry before committing.
2. If only an LC300 base model is available, use it only if the body shell, wheelbase, greenhouse and exterior proportions match. Replace grade-specific parts rather than applying a cosmetic badge.
3. If a suitable exterior exists but the interior does not, build the right-hand-drive cabin as a separate custom asset.
4. If no sufficiently accurate, redistributable model exists, use a custom Blender build based on permitted references. This is preferable to shipping a visually incorrect model.

A free download is not automatically an open licence. Record the exact licence and permission for modification, browser delivery, redistribution, attribution, and commercial use. Reject assets with unclear terms, non-commercial-only restrictions if commercial release is intended, or no redistribution rights.

## 4. Blender scene and model preparation

Use metres and apply object transforms before export. Set a documented local coordinate convention and convert consistently at the Three.js/Rapier boundary. The project convention is +Z forward and +Y up; with this heading, vehicle-left is +X and vehicle-right is −X. Keep this convention consistent in Blender exports, cockpit anchors, wheel anchors and Three.js transforms.

Suggested hierarchy (names are stable integration contracts):

```text
LC300_ZX_2025
├── Body
│   ├── Body_Main
│   ├── Hood
│   ├── Front_Bumper
│   ├── Rear_Bumper
│   ├── Grille
│   ├── Door_FL / Door_FR / Door_RL / Door_RR
│   ├── Tailgate
│   ├── Mirror_L / Mirror_R
│   ├── Glass_*
│   └── Roof_Rails / Spoiler
├── Wheels
│   ├── Wheel_FL / Wheel_FR / Wheel_RL / Wheel_RR
│   └── Tyre_FL / Tyre_FR / Tyre_RL / Tyre_RR
├── Lights
│   ├── Headlamp_L / Headlamp_R
│   ├── DRL_L / DRL_R
│   ├── Fog_L / Fog_R
│   └── Tail_L / Tail_R / Brake_L / Brake_R / Indicator_*
├── Interior
│   ├── Dashboard / Instrument_Cluster / Infotainment
│   ├── Steering_Wheel / Gear_Selector / Centre_Console
│   ├── Seat_Driver / Seat_Passenger
│   ├── Seat_Row2_L / Seat_Row2_C / Seat_Row2_R
│   ├── Seat_Row3_L / Seat_Row3_R
│   └── Door_Trim_* / Headliner / Carpet
└── Anchors
    ├── WheelCentre_*
    ├── SuspensionMount_*
    ├── Camera_Cockpit / Camera_Exterior
    ├── Driver_Eye
    └── Interaction_*
```

The hierarchy is a recommended contract, not a claim that all parts are already modelled. Keep moving parts separate. Place wheel centres and suspension mounts from measured geometry, not by scaling an arbitrary donor model.

## 5. Material plan — ZX Dark Red cabin

Create physically based materials with separate texture sets for:
- dark-red leather seat faces and bolsters;
- black leather / soft-touch dashboard and upper door trim;
- black hard plastic and lower trim;
- metallic and satin-chrome accents;
- wood-look steering-wheel/trim inserts where confirmed;
- carpet, headliner, glass, rubber and exterior paint.

The brochure identifies the colour family but does not publish an upholstery colour code. Therefore:
- use the Toyota Indus brochure image as the colour reference;
- derive a provisional display colour from a legally usable reference image;
- label the RGB/hex value as an art-direction estimate, not an OEM paint/material code;
- tune roughness, grain scale and stitching from close-up references;
- preserve black/dark-red boundaries rather than making the whole cabin red.

Do not bake lighting into the leather base-colour texture. Use normal/roughness maps for grain and stitching, and test under daylight, shade and warm interior lighting.

## 6. Geometry and scale validation

Before browser integration:
- verify the body bounding box against 5.030 × 1.980 × 1.960 m;
- verify wheelbase at 2.850 m;
- verify front/rear tread at 1.667/1.668 m;
- fit tyre outer diameter to the nominal 265/55R20 size (approximately 0.7995 m, before loaded-radius effects);
- check ride height and 0.240 m published minimum ground clearance with the selected reference condition documented;
- verify door, glass, mirror, lamp and wheel alignment from orthogonal views;
- inspect normals, smoothing, non-manifold geometry, UV overlap and texture seams.

Published dimensions are hard constraints for the outer envelope. Unpublished panel coordinates, wheel-centre offsets and suspension hardpoints must be measured or clearly marked estimated.

## 7. GLB export and browser performance

- Export glTF 2.0 / GLB with named nodes and PBR materials.
- Keep the high-detail source scene in Blender; export game-ready LODs.
- Use 2K textures for major cabin/exterior materials where needed; use 1K or smaller for secondary trim.
- Prefer KTX2/Basis texture compression and meshopt compression after validating browser support.
- Use separate collision meshes; do not use detailed render meshes as physics colliders.
- Keep glass, emissive lamps and transparent materials in separate, tested material groups.
- Validate the GLB in a clean browser scene before connecting it to vehicle physics.
- Record final GLB size, texture sizes, draw calls and load time.

## 8. Functional interaction hooks

Expose named pivots/anchors for:
- four doors;
- hood (only if engine-bay interaction is planned);
- powered tailgate;
- side mirrors;
- sunroof;
- steering wheel;
- gear selector;
- front-seat adjustment;
- second-row split/fold;
- third-row powered fold.

A visible part is not automatically a working feature. Each interaction needs an animation, input binding, state model, limits, and a test. Do not simulate a powered seat or tailgate by moving the whole cabin/body mesh.

## 9. Licence and provenance manifest

Create `public/models/lc300-zx-2025/ASSET-LICENSES.md` (or the project's equivalent asset manifest) before adding any third-party files. For every asset record:
- asset filename and version;
- author and source page;
- exact licence name and URL;
- attribution text, if required;
- modifications made;
- redistribution and commercial-use status;
- date checked;
- whether the asset is reference-only or shipped in the game.

No asset should be merged into the public build until its redistribution status is clear.

## 10. Integration milestones

1. **Reference gate:** exact-market reference matrix filled; grade/year confidence recorded.
2. **Blockout gate:** dimensionally correct exterior blockout and RHD cabin layout.
3. **Art gate:** ZX exterior details and Dark Red/black cabin materials approved against references.
4. **Rig gate:** doors, tailgate, mirrors, wheels, steering and seat pivots validated.
5. **Export gate:** GLB opens correctly in a minimal Three.js viewer; no missing textures or broken transforms.
6. **Physics gate:** wheel centres and suspension anchors align with the Rapier vehicle; collision geometry is stable.
7. **Performance gate:** browser load and frame-time budgets measured on the project's target hardware.

## 11. Explicit unknowns

Do not invent these as factory data:
- OEM leather RGB/hex/material code;
- detailed panel dimensions and interior hardpoints;
- suspension spring and damper curves;
- steering ratio and steering rack curve;
- full 10-speed gear ratios and shift schedule;
- engine torque curve beyond published peak output/torque;
- tyre force/slip curves;
- centre differential control logic;
- exact 2025 vehicle-code-to-ZX grade mapping.

Use measured data where possible; otherwise expose estimates as tuneable simulation parameters with provenance.
