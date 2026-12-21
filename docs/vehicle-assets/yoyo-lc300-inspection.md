# YOYO LC300 model — archive inspection report

**Inspection date:** 2026-12-21  
**Candidate:** [“300 land cruiser” by YOYO](https://sketchfab.com/3d-models/300-land-cruiser-60b30561361645bc9e16a8f299ce8f28)  
**Decision:** **Do not integrate as the complete Pakistan-market 2025 ZX vehicle.** Keep as an exterior/base-mesh candidate only, subject to art and topology review.

## Licence and attribution

The downloaded archive's own `license.txt` identifies the source page, author YOYO, and **Creative Commons Attribution 4.0 International (CC BY 4.0)**. It explicitly states that commercial use is allowed and author credit is required.

Required attribution:

> This work is based on "300 land cruiser" (https://sketchfab.com/3d-models/300-land-cruiser-60b30561361645bc9e16a8f299ce8f28) by YOYO (https://sketchfab.com/yarik031206) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)

The archive metadata and licence file agree on title, author, source URL and licence. Preserve this attribution in the shipped game's credits and asset manifest if any part of the model is redistributed.

## Archive contents

| File | Uncompressed size | Purpose |
|---|---:|---|
| `scene.gltf` | 213,950 bytes | glTF 2.0 scene and mesh/material definitions |
| `scene.bin` | 35,859,124 bytes | Geometry buffer referenced by the glTF |
| `license.txt` | 682 bytes | Source and licence notice |

There are no image or texture files in the archive.

## Geometry inspection

The glTF scene contains:

- 204 nodes and 109 meshes;
- approximately 1,093,327 triangles and 710,600 position vertices;
- 40 named materials;
- no embedded images, textures, animations or skins;
- four separate tyre meshes and four separate wheel-chrome meshes;
- named interior-related mesh groups, but no rigged/animated cabin controls.

The 40 materials have the same neutral base-colour factor in the glTF; there are no image textures or vertex-colour attributes. The model therefore needs a substantial material/art pass before it can meet the game's visual target.

Measured scene envelope (metres, after the glTF scene transforms):

| Measurement | Candidate | Pakistan ZX target | Assessment |
|---|---:|---:|---|
| Length | 4.989 m | 5.030 m | Close; candidate is about 0.8% shorter |
| Height | 1.970 m | 1.960 m | Close |
| Width including mirrors | 2.329 m | 1.980 m body width | Not directly comparable; mirror-inclusive candidate envelope |
| Wheelbase from tyre centres | 2.892 m | 2.850 m | About 42 mm longer |
| Front track from tyre centres | 1.618 m | 1.667 m | About 49 mm narrower |
| Rear track from tyre centres | 1.634 m | 1.668 m | About 34 mm narrower |
| Tyre outer diameter | 0.841 m | 0.7995 m nominal | About 5.2% oversized |

These are measurements of this downloaded mesh, not OEM measurements. The scene envelope includes mirrors and attached geometry, so width must not be compared to Toyota's body-width figure without isolating the body shell. Wheel-centre measurements are approximate mesh-derived centres, not OEM suspension hardpoints.

## Drive-side inspection — important rejection

The model's vehicle nose/hood and engine are on source +X, so source +X is forward and +Y is up. With that orientation, the vehicle's right-hand side is source +Z. The steering-wheel marker is at approximately source (0.322, 1.277, -0.422) m, on the **left-hand-drive side**.

**Result: this candidate is not a verified RHD cockpit.** Do not mirror the complete model to fake RHD: that would reverse dashboard lettering, controls and other asymmetric cabin details. A viable use would be to retain only approved exterior geometry and use a separately built/verified RHD cockpit, or obtain a true RHD donor.

## Pakistan ZX suitability

This archive does not establish that the donor is a 2025 Pakistan-market ZX. It does not prove ZX-specific grille/brightwork, exact 20-inch wheel design, factory Dark Red upholstery, Pakistan-market equipment or the precise model year. Its interior is not approved for the game.

The user-selected target remains:
- 2025 Toyota Land Cruiser 300 ZX petrol, Pakistan market;
- right-hand-drive cockpit;
- ZX-exclusive Dark Red cabin;
- Toyota Indus published dimensions and 265/55R20 tyre specification.

## Integration decision and next gates

1. **Do not replace the current procedural vehicle with this full model.**
2. Inspect the exterior and interior in Blender from front, rear, side and cockpit views; the archive-only numeric inspection is not a substitute for visual art review.
3. If the exterior is acceptable, separate and retain only the exterior/body parts; discard the LHD donor cockpit and rebuild/retain the game's RHD cabin.
4. Rework tyre geometry and wheel-centre placement to the published Pakistan ZX targets. Do not use donor wheel centres as physics hardpoints.
5. Rebuild materials and textures, including the required Dark Red/black cabin, using properly licensed or original art.
6. Export an optimized GLB and verify it in a clean browser scene before replacing any live vehicle geometry.

**Current status:** inspected and classified; not integrated. The project runtime must continue using its existing procedural vehicle until a corrected exterior + RHD cabin asset passes the above gates.
