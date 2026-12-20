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

## AJA0F gearing and engine-speed coupling

The model now uses the AJA0F forward ratios (4.923, 3.257, 2.349, 1.944, 1.532, 1.193, 1.000, 0.801, 0.661, 0.613), 3.307 axle final-drive ratio and 2.618 low-range ratio. These values are documented in Toyota service information for the V35A-FTS ZX and AJA0F configuration: [Toyota service specification page](https://www.jdmfsm.info/Auto/Japan/Toyota/Land%20Cruiser/J300%20Land%20Cruiser%20300%20%282021-%29/2021-2022%20Land%20Cruiser%20VJA300%20GRJ300%20FJA300%20Service%20Manual%20General%20%28N00403%29/N00403/manual/ncf/contents/NM100000001W3U1.html). The final-drive ratio also matches the published Pakistan-market specification baseline.

Engine RPM is coupled to road speed through tyre radius, selected gear, final drive and transfer-case range. This is a locked-driveline kinematic estimate. The small low-speed converter flare is provisional; torque-converter slip and lock-up maps are not modelled.

## Runtime integration

The existing acceleration response remains the prototype's kinematic model. For the petrol engine only, its previous peak acceleration setting is scaled by the calculated torque divided by 650 Nm. Other selectable prototype powertrains retain their existing behaviour and are not represented as Pakistan-market ZX configurations.

## Not yet modelled

This does not yet include torque-converter slip/lock-up, measured 10-speed shift maps, OEM gear-dependent engine braking, calibrated turbo transient response, tyre force curves, or a validated rigid-body chassis. Do not present in-game acceleration or RPM as OEM performance test results.
