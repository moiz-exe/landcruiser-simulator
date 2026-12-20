# 2025 Toyota Land Cruiser 300 ZX Petrol — Pakistan Specification Baseline

**Project target:** User-selected 2025 Toyota Land Cruiser 300 ZX, petrol, Pakistan-market specification.  
**Official reference:** Toyota Indus LC 300 specification sheet, vehicle code `VJA300R-GNUZZ`.  
**Source PDF:** https://toyota-indus.com/wp-content/uploads/2025/11/LC-300-Spec-Sheet.pdf

> Important: the Toyota Indus sheet identifies the vehicle code and its specification, but does not itself print the retail grade name "ZX". Confirm the vehicle-code-to-grade mapping against a 2025 Pakistan-market vehicle/VIN or Toyota dealer before calling every trim detail exact. This document separates published facts from assumptions.

## Published vehicle dimensions and mass

| Property | Published value |
|---|---:|
| Overall length | 5,030 mm |
| Overall width | 1,980 mm |
| Overall height | 1,960 mm |
| Wheelbase | 2,850 mm |
| Front tread | 1,667 mm |
| Rear tread | 1,668 mm |
| Front overhang | 970 mm |
| Rear overhang | 1,210 mm |
| Minimum running ground clearance | 240 mm |
| Seating capacity | 7 |
| Kerb weight | 2,525–2,575 kg (options dependent) |
| Gross vehicle weight | 3,230 kg |
| Fuel tank capacity | 110 L |
| Maximum speed | 210 km/h |
| Minimum turning radius (body) | 5.9 m |

## Published engine and transmission

| Property | Published value |
|---|---:|
| Engine code | V35A-FTS |
| Configuration | V6, V-type |
| Displacement | 3,445 cc |
| Bore × stroke | 85.5 × 100 mm |
| Compression ratio | 10.4:1 |
| Fuel | Gasoline |
| Fuel system | Sequential Multiport Fuel Injection (SFI) D-4ST |
| Maximum output | 305 kW @ 5,200 rpm |
| Maximum torque | 650 Nm @ 2,000–3,600 rpm |
| Transmission | 10-speed automatic, AJA0F |

## Published chassis and running gear

| Property | Published value |
|---|---|
| Front suspension | Double-wishbone |
| Rear suspension | 4-link with lateral rod |
| Stabilizer bar | Standard |
| Steering | Hydraulic with power steering motor |
| Tyres | 265/55R20 |
| Wheels | 8J aluminium |
| Brakes | Ventilated discs, front and rear |
| Parking brake | Electric parking brake with Brake Hold |

## Published exterior equipment

- LED daytime running light system.
- Headlamp light-control system with dynamic auto function.
- Front LED fog/driving lamps and rear fog lamp.
- Mirrors with remote adjustment, heater, reverse function, camera, light, electrochromic function and auto-retract.
- Automatic sunroof/moonroof with jam protection and remote control.
- Roof rails.
- Smart entry and push start.
- Power back door with pre-lock switch and kick sensor.
- Front and rear towing hooks.
- Silver-painted and plated radiator grille.
- Rear spoiler.
- Rain-sensor wiper control.
- LED rear combination lamps with sequential turn signals.

## Published interior equipment

- Driver seat: powered slide/vertical adjustment, powered lumbar support and memory.
- Passenger seat: powered slide/vertical adjustment.
- Second-row back: 4:2:4 split.
- Third-row back: 5:5 split, two-person reclining/power fold.
- Automatic four-seat independent climate control.
- Front, passenger and rear seat ventilation.
- Front and second-row seat heating.
- Smooth leather seat material.
- 12.3-inch full-TFT speedometer display.
- 12.3-inch EMV audio display.
- JBL 14-speaker audio system.
- Wireless front charger.
- Leather sequential shift lever.
- Electric tilt and telescopic steering column.
- Leather steering wheel with illuminated wood.
- Automatic day/night inside rear-view mirror.

## Published safety and off-road equipment

- ABS, Brake Assist, Active Traction Control and Vehicle Stability Control.
- Trailer Sway Control.
- Downhill Assist Control.
- Crawl Control.
- Turn Assist.
- Multi-Terrain Select.
- Front differential: SD22A, ratio 3.307.
- Rear differential: BD24A, ratio 3.307.
- Immobilizer and security horn.

The specification sheet does not provide full suspension spring/damper curves, individual gear ratios, brake torque curves, tyre force curves, steering ratio, centre differential control maps, or measured engine torque at every RPM. Do not invent these as factory data.

## Simulator coordinate and scale convention

Adopt SI units throughout the simulation:
- Distance: metres.
- Mass: kilograms.
- Time: seconds.
- Speed: metres per second internally; km/h in UI.
- Angles: radians internally.
- Vehicle local axes: +X right, +Y up, +Z forward (document and enforce consistently in all imported assets).

Set the vehicle's target bounding dimensions to 5.030 × 1.980 × 1.960 m. Use the published 2.850 m wheelbase and 1.667/1.668 m tread as geometry constraints. Confirm wheel-centre offsets and body origin after the chosen 3D model is measured; do not infer them from the current procedural vehicle.

## Asset acceptance checklist

- [ ] Model matches LC300 generation and 2025 Pakistan-market ZX exterior.
- [ ] Vehicle-code / grade mapping confirmed against VIN, dealer or original vehicle.
- [ ] Front, rear, both sides, roof and underbody references collected.
- [ ] Right-hand-drive cockpit and all three seating rows measured.
- [ ] All model dimensions checked in Blender against the published envelope.
- [ ] Doors, glass, mirrors, wheels, lights and tailgate are separate named objects.
- [ ] Every third-party model, texture, sound and reference asset has a recorded licence.
- [ ] GLB export is checked in a browser before integration.

## Evidence and confidence policy

Use the Toyota Indus PDF above as the primary source for all values in this document. Keep a provenance note beside every added measurement. Mark data as:
- **Published:** explicitly listed by Toyota Indus.
- **Measured:** taken from a verified 2025 Pakistan-market vehicle or a trustworthy dimensional reference.
- **Estimated:** used only as a provisional simulation parameter.
- **Unknown:** not to be presented as a factory specification.

This file is a specification baseline, not a claim that the simulator has already achieved factory-accurate geometry or physics.
