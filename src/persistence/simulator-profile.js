const STORAGE_KEY = "lc300-simulator-profile-v1";

const DEFAULT_PROFILE = Object.freeze({
  paintIdx: 0,
  wheelDesign: 0,
  rimIdx: 0,
  interiorIdx: 3,
  tintIdx: 1,
  suspIdx: 1,
  headlightIdx: 0,
  plate: "ICT · 300",
  engineIdx: 0,
  driveModeIdx: 1,
  transMode: "auto",
  transferCase: "4H",
  diffLock: false,
  cameraIdx: 0,
  fov: 62,
});

function validIndex(value, count, fallback) {
  return Number.isInteger(value) && value >= 0 && value < count ? value : fallback;
}

export function sanitizeSimulatorProfile(input, limits) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const custom = input.custom && typeof input.custom === "object" ? input.custom : input;
  const plate = typeof custom.plate === "string"
    ? Array.from(custom.plate).filter((character) => {
      const code = character.charCodeAt(0);
      return character !== "<" && character !== ">" && code >= 32 && code !== 127;
    }).join("").trim().slice(0, 12)
    : DEFAULT_PROFILE.plate;

  return Object.freeze({
    paintIdx: validIndex(custom.paintIdx, limits.paint, DEFAULT_PROFILE.paintIdx),
    wheelDesign: validIndex(custom.wheelDesign, limits.wheelDesign, DEFAULT_PROFILE.wheelDesign),
    rimIdx: validIndex(custom.rimIdx, limits.rim, DEFAULT_PROFILE.rimIdx),
    interiorIdx: validIndex(custom.interiorIdx, limits.interior, DEFAULT_PROFILE.interiorIdx),
    tintIdx: validIndex(custom.tintIdx, limits.tint, DEFAULT_PROFILE.tintIdx),
    suspIdx: validIndex(custom.suspIdx, limits.suspension, DEFAULT_PROFILE.suspIdx),
    headlightIdx: validIndex(custom.headlightIdx, limits.headlight, DEFAULT_PROFILE.headlightIdx),
    plate: plate || DEFAULT_PROFILE.plate,
    engineIdx: validIndex(input.engineIdx, limits.engine, DEFAULT_PROFILE.engineIdx),
    driveModeIdx: validIndex(input.driveModeIdx, limits.driveMode, DEFAULT_PROFILE.driveModeIdx),
    transMode: input.transMode === "manual" ? "manual" : "auto",
    transferCase: input.transferCase === "4L" ? "4L" : "4H",
    diffLock: input.diffLock === true,
    cameraIdx: validIndex(input.cameraIdx, limits.camera, DEFAULT_PROFILE.cameraIdx),
    fov: Number.isFinite(input.fov) ? Math.min(82, Math.max(48, Math.round(input.fov))) : DEFAULT_PROFILE.fov,
  });
}

export function readSimulatorProfile(storage, limits) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return null;
    return sanitizeSimulatorProfile(JSON.parse(raw), limits);
  } catch {
    return null;
  }
}

export function writeSimulatorProfile(storage, state, limits) {
  try {
    const profile = sanitizeSimulatorProfile(state, limits);
    if (!profile || !storage || typeof storage.setItem !== "function") return false;
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, ...profile, custom: {
      paintIdx: profile.paintIdx,
      wheelDesign: profile.wheelDesign,
      rimIdx: profile.rimIdx,
      interiorIdx: profile.interiorIdx,
      tintIdx: profile.tintIdx,
      suspIdx: profile.suspIdx,
      headlightIdx: profile.headlightIdx,
      plate: profile.plate,
    }}));
    return true;
  } catch {
    return false;
  }
}

export { STORAGE_KEY as SIMULATOR_PROFILE_STORAGE_KEY };
