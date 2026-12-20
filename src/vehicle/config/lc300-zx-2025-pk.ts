/**
 * Published baseline for the user-selected 2025 Pakistan-market LC300 ZX petrol.
 *
 * Source: Toyota Indus LC 300 specification sheet, VJA300R-GNUZZ:
 * https://toyota-indus.com/wp-content/uploads/2025/11/LC-300-Spec-Sheet.pdf
 *
 * These are published vehicle targets, not calibrated simulation coefficients.
 * Do not add guessed gear ratios, spring rates, damping, torque curves or steering
 * ratios here. Keep provisional simulation tuning in a separate file.
 */

export const LC300_ZX_2025_PK = {
  identity: {
    modelYear: 2025,
    model: "Land Cruiser 300",
    grade: "ZX",
    market: "Pakistan",
    fuel: "gasoline",
    toyotaIndusVehicleCode: "VJA300R-GNUZZ",
    gradeCodeMappingNeedsVinOrDealerConfirmation: true,
  },

  dimensionsM: {
    length: 5.03,
    width: 1.98,
    height: 1.96,
    wheelbase: 2.85,
    frontTrack: 1.667,
    rearTrack: 1.668,
    frontOverhang: 0.97,
    rearOverhang: 1.21,
    minimumGroundClearance: 0.24,
    minimumTurningRadiusBody: 5.9,
  },

  massKg: {
    curbMin: 2525,
    curbMax: 2575,
    grossVehicleWeight: 3230,
  },

  engine: {
    code: "V35A-FTS",
    configuration: "V6",
    displacementCc: 3445,
    boreMm: 85.5,
    strokeMm: 100,
    compressionRatio: 10.4,
    fuelSystem: "Sequential Multiport Fuel Injection (SFI) D-4ST",
    maximumPowerKw: 305,
    maximumPowerRpm: 5200,
    maximumTorqueNm: 650,
    maximumTorqueRpmRange: [2000, 3600],
  },

  transmission: {
    type: "automatic",
    forwardGears: 10,
    modelCode: "AJA0F",
  },

  runningGear: {
    tyre: "265/55R20",
    wheelWidthInches: 8,
    frontSuspension: "double-wishbone",
    rearSuspension: "4-link with lateral rod",
    steering: "hydraulic with power steering motor",
    frontDifferential: { modelCode: "SD22A", ratio: 3.307 },
    rearDifferential: { modelCode: "BD24A", ratio: 3.307 },
    brakes: "ventilated-disc-front-and-rear",
    parkingBrake: "electric-with-brake-hold",
  },

  capacities: {
    seats: 7,
    fuelTankLitres: 110,
    maximumSpeedKmh: 210,
  },

  provenance: {
    status: "published-baseline",
    sourceName: "Toyota Indus LC 300 specification sheet",
    sourceUrl:
      "https://toyota-indus.com/wp-content/uploads/2025/11/LC-300-Spec-Sheet.pdf",
    sourceVehicleCode: "VJA300R-GNUZZ",
    notes:
      "Confirm the vehicle-code-to-ZX-grade mapping against a 2025 Pakistan-market VIN or Toyota dealer before asserting exact trim identity.",
  },
} as const;
