/**
 * PeliPrismConfig.ts — Single Source of Truth for all optical, kinematic,
 * clinical safety, color, and ergonomic constants (ADR-0004).
 */

export const CORE_SCHEMA_VERSION = "1.0.0" as const;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Aabb3 {
  min: Vec3;
  max: Vec3;
}

export type EngineState =
  | "CLEAR_PATH"
  | "PERIPHERAL_CUE"
  | "HAZARD_ACQUIRED"
  | "TRACKING_PAUSED";

export type AlertUrgency = "NONE" | "CAUTION" | "URGENT";
export type CueUrgency = Exclude<AlertUrgency, "NONE">;
export type RuntimeMode = "PREVIEW_STANDIN" | "HARDWARE_WORLD_QUERY";
export type LightingProfileId = "DIM" | "INDOOR" | "OUTDOOR";
export type TunnelPresetDeg = 8 | 10 | 12 | 15;

/** MVP SIK Control Pill cycle order (10 deg default -> 12 deg -> 8 deg). */
export const TUNNEL_PRESETS_DEG = [10, 12, 8] as const;

/** All clinically valid tunnel diameters (8/10/12 MVP + 15 deg v1 POAG). */
export const VALID_TUNNEL_PRESETS_DEG: readonly TunnelPresetDeg[] = [
  8, 10, 12, 15,
] as const;

export const LIGHTING_PROFILES = {
  DIM: { gain: 0.35, maxNits: 30 },
  INDOOR: { gain: 0.75, maxNits: 120 },
  OUTDOOR: { gain: 1.0, maxNits: 600 },
} as const;

export const PELIPRISM_CONFIG = {
  // Optical placement (SPECS 27 optimal ~1.0 m focal plane, zero VAC).
  FOCAL_Z_CM: 110,
  // 0.832 inset places ring on healthy perimacular retina inside RP scotoma rim while clearing 2.8 deg fovea (ADR-0004).
  RING_INSET_RATIO: 0.832,
  // Zero pixels permitted inside central reading fovea during walking (R-04).
  FOVEA_EXCLUSION_DEG: 2.8,
  FOVEA_EXCLUSION_RADIUS_CM: 5.38,
  DEFAULT_TUNNEL_DIAM_DEG: 10 as TunnelPresetDeg,
  CRESCENT_SECTOR_DEG: 30,
  CRESCENT_STROKE_CM: 0.45,
  ACQUIRED_WIREFRAME_STROKE_CM: 1.5,
  PAUSE_GLYPH_SECTOR_DEG: 40,
  PAUSE_GLYPH_ALPHA: 0.35,

  // Photophobia & seizure safety caps (R-03, R-06).
  FADE_IN_MS: 100,
  FADE_IN_SEC: 0.1,
  ACQUIRE_DISMISS_SEC: 0.15,
  ACQUIRE_CONTOUR_HOLD_SEC: 1.0,
  // Hard cap <= 2.0 Hz per WCAG 2.2 SC 2.3.1 / ITU-R BT.1702 photosensitive seizure safety (R-06).
  URGENT_PULSE_HZ: 1.8,
  MAX_PULSE_HZ_CEILING: 2.0,

  // Kinematic collision envelope.
  TTC_CAUTION_SEC: 2.5,
  TTC_URGENT_SEC: 1.5,
  // Catches zero-velocity lean-in toward overhangs when TTC approaches Infinity (R-05).
  PROXIMITY_FLOOR_CM: 65,
  MIN_CLOSING_SPEED_CM_S: 15,
  BODY_CLEARANCE_RADIUS_CM: 45,
  BODY_Y_MIN_CM: 5,
  BODY_Y_MAX_CM: 185,
  MAX_SENSOR_ECC_DEG: 45.0,
  MAX_ACTIVE_RANGE_CM: 350,
  MAX_VISIBLE_ARCS: 3,
  MAX_ACQUIRED_CONTOURS: 4,

  // Gaze acquisition latch & dynamic re-arming.
  DYNAMIC_SPEED_THRESHOLD_CM_S: 10,
  STATIC_UNLATCH_DIST_CM: 250,
  STATIC_UNLATCH_COOLDOWN_SEC: 5.0,
  DYNAMIC_REARM_TTC_DROP_SEC: 0.1,
  DYNAMIC_REARM_BEARING_SHIFT_DEG: 15.0,

  // Fail-safe watchdog & recovery (R-01).
  MAX_DT_SEC: 0.25,
  DEPTH_STALE_TIMEOUT_MS: 500,
  DEPTH_STALE_TIMEOUT_SEC: 0.5,
  RECOVERY_VALID_FRAMES: 3,
  MIN_SOURCE_CONFIDENCE: 0.5,

  // Spatial audio timing & frequencies.
  AUDIO_CUE_COOLDOWN_MS: 450,
  AUDIO_CUE_COOLDOWN_SEC: 0.45,
  PAUSE_AUDIO_DEBOUNCE_SEC: 5.0,
  AUDIO_CAUTION_HZ: 440,
  AUDIO_URGENT_START_HZ: 880,
  AUDIO_URGENT_END_HZ: 1046,
  AUDIO_PAUSE_START_HZ: 330,
  AUDIO_PAUSE_END_HZ: 220,

  // Ergonomic single-hand SIK Control Pill placement (Z = 90 cm, -11.5 deg pitch).
  PILL_Z_CM: 90,
  PILL_PITCH_DEG: -11.5,
  PILL_Y_OFFSET_CM: -18.3,
  PILL_WIDTH_CM: 22,
  PILL_HEIGHT_CM: 6,
  PILL_BUTTON_SIZE_CM: 5.5,

  // Telemetry ring buffer capacity.
  TELEMETRY_BUFFER_CAPACITY: 256,

  // Additive waveguide palette (pure #000000 = 0 photons; tritanopia-safe dual-coded).
  COLORS: {
    VOID: "#000000",
    CAUTION_AMBER: "#FFB800",
    URGENT_CORAL: "#FF5252",
    ACQUIRED_CYAN: "#00F0FF",
    PAUSED_SLATE_AMBER: "#D9A05B",
  },
} as const;
