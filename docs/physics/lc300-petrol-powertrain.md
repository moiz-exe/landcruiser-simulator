# LC300 ZX Petrol Powertrain Curve

## Scope

This module adds a data-driven crankshaft torque approximation for the 2025 Pakistan-market LC300 ZX petrol V35A-FTS. It is used as a torque-shape multiplier in the existing playable kinematic driving model; it does **not** turn that model into a rigid-body powertrain simulation.

## Published Toyota Indus anchors

- Maximum torque: 650 Nm at 2,000–3,600 rpm.
- Maximum power: 305 kW at 5,200 rpm.
- Engine: 3,445 cc V6 twin-turbo petrol.

The torque corresponding to 305 kW at 5,200 rpm is derived from (P=T\omega), approximately 560.3 Nm.

## Explicit estimates

Toyota's cited public specification sheet does not provide a complete dynamometer curve. Therefore:
- 680 rpm idle and 6,200 rpm redline are existing prototype settings, not confirmed ZX calibration values.
- 320 Nm at idle is a provisional estimate.
- Torque below 2,000 rpm is linearly interpolated to the published 650 Nm band.
- Torque between 3,600 and 5,200 rpm is interpolated to the torque derived from published peak power.
- Above 5,200 rpm, a 305 kW constant-power envelope is used as a provisional ceiling. This is not a claim about Toyota's actual post-peak curve.

Every result outside the published peak-torque band is marked estimated by the module.

## Runtime integration

The existing acceleration response remains the prototype's kinematic model. For the petrol engine only, its previous peak acceleration setting is scaled by the calculated torque divided by 650 Nm. Other selectable prototype powertrains retain their existing behaviour and are not represented as Pakistan-market ZX configurations.

## Not yet modelled

This does not yet include torque-converter slip/lock-up, measured 10-speed shift maps, OEM gear-dependent engine braking, calibrated turbo transient response, tyre force curves, or a validated rigid-body chassis. Do not present in-game acceleration or RPM as OEM performance test results.
