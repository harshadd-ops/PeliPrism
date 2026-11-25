# PeliPrism AR — Coding Standards & Ponytail `full` Manifesto
> Project: PeliPrism AR · Owner: Principal Clean-Code Engineer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](./ARCHITECTURE.md) · [Testing](./TESTING.md) · [Git Workflow](./GIT_WORKFLOW.md) · [ADR-0002](./adr/ADR-0002-hexagonal-dry-ports-separation.md)

---

## 1. Engineering Manifesto: Strict TypeScript `5.8` + Ponytail `full`

PeliPrism AR is safety-critical low-vision mobility software built under hackathon time pressure (`Nov 25 – Dec 7, 2026`) on a path toward **IEC 62304 Class B** medical software. Every line of code must justify its existence under **Ponytail `full`** discipline:

1. **The Smallest Complete Change Wins:** Before writing code, list every file, caller, test, and fixture the change touches. Take the shortest clean implementation that solves the whole task—no speculative abstractions, no wrapper factories, no "for later" config flags nobody asked for.
2. **Deletion Beats Addition:** Keep values in the exact units and forms the platform gives you (`cm`, degrees, Lens Studio `-Z` forward via explicit `HeadPose` basis). Never add an npm dependency for 10 lines of TypeScript.
3. **Never Cut Safety, Validation, or Checks:** Ponytail `full` is lazy about *bloat*, never about *correctness*. You **NEVER** cut:
   - Trust-boundary validation (`isFiniteVec3`, `trackingValid`, `dtSec > 0`, `State 3: TRACKING_PAUSED`),
   - Clinical photophobia/seizure caps (`<= 1.8 Hz`, `100 ms` fade-in, `FOVEA_EXCLUSION_DEG = 2.8°`, `PROXIMITY_FLOOR_CM = 65`),
   - Accessibility collider geometry (`5.5 cm × 5.5 cm` / `3.5°` SIK targets),
   - Awaited LEAF assertions or Vitest unit checks (`lazy code without its check is unfinished`).
4. **Explicit Debt Tagging (`shortcut:`):** Whenever a deliberate MVP limit is taken, document it inline in the exact machine-greppable format:
   ```typescript
   // shortcut: <the limit>, <when to upgrade>
   // Example:
   // shortcut: finite-difference head velocity in Orchestrator, upgrade to 3-tap EMA if hardware IMU jitters in Phase 5
   ```

---

## 2. DRY Canonical Function Registry Law (Zero-Duplication Mandate)

Every mathematical, optical, kinematic, latching, and fixture function lives in **exactly ONE file under `Assets/Scripts/Core/`**. Rewriting any of these formulas in `Adapters/`, `StandIn/`, or `Assets/Tests/` is a **merge-blocking defect**:

| Canonical Export | Single Owning File | Forbidden Duplication Examples |
| :--- | :--- | :--- |
| `PELIPRISM_CONFIG`, `LIGHTING_PROFILES`, `TUNNEL_PRESETS_DEG` | `Assets/Scripts/Core/PeliPrismConfig.ts` | Hardcoding `110`, `0.832`, `6.40`, `8.00`, `9.61`, `2.5`, `1.5`, `65`, `45`, or `#FFB800` in any adapter or test |
| `degToRad`, `radToDeg`, `wrap360`, `angularDiffDeg`, `clamp`, `isFiniteVec3` | `Assets/Scripts/Core/MathPrimitives.ts` | Writing `* (Math.PI / 180)` or `((a % 360) + 360) % 360` anywhere outside `MathPrimitives.ts` |
| `dot3`, `sub3`, `len3`, `closestPointOnAabb` | `Assets/Scripts/Core/MathPrimitives.ts` | Ad-hoc AABB clamping or dot products in `StandInHazardSource` or `WorldQueryHazardSource` |
| `computeBiologicalTunnelRadiusCm`, `computeHorizonRingRadiusCm` | `Assets/Scripts/Core/MathPrimitives.ts` | Writing `110 * Math.tan(...)` in `HorizonRingRenderer` or `TunnelMaskOverlay` |
| `computeSweptAabbTtcSec`, `projectPointToHeadRetina` | `Assets/Scripts/Core/MathPrimitives.ts` | Recomputing TTC or `atan2(x, y)` clock angles in adapters or tests |
| `GazeAckLatch` | `Assets/Scripts/Core/GazeAckLatch.ts` | Maintaining separate cooldown maps in `HorizonRingRenderer` or `PeliPrismOrchestrator` |
| `TelemetryRingBuffer` | `Assets/Scripts/Core/TelemetryBuffer.ts` | Pushing frame objects onto unbounded arrays (`logs.push(...)`) |
| `CANONICAL_CORRIDOR_OBSTACLES`, `sampleCartXMinCm` | `Assets/Scripts/Core/CourseFixtures.ts` | Hardcoding `cabinet_01` or `cart_01` coordinates in `TunnelCourseStandIn.ts` or `PeliPrismLeafTests.ts` |

---

## 3. Zero Per-Frame Heap Allocation Law (`UpdateEvent` Hot Path)

Lens Studio runs JavaScript/TypeScript on a mobile/AR garbage collector. Uncontrolled allocations at 60 FPS trigger GC stop-the-world pauses that violate our `< 20 ms` motion-to-photon VIMS safety budget (`R-06`).

Inside `PeliPrismEngine.step()`, `PeliPrismOrchestrator.onUpdate()`, `HorizonRingRenderer.render()`, `SpatialAudioCueAdapter.emitCue()`, `StandInHazardSource.sampleHazards()`, and `WorldQueryHazardSource.sampleHazards()`:

| Forbidden Inside Per-Frame Loops | Required Zero-Allocation Pattern |
| :--- | :--- |
| `new vec3(...)`, `new vec4(...)`, `new quat(...)`, `{ x, y, z }` | Pre-allocate `private readonly scratchPos = vec3.zero()` in `onAwake()` / constructor and mutate `.x/.y/.z` in place |
| `obstacles.filter(...).map(...).sort(...)` | Fixed `for (let i = 0; i < count; i++)` loop writing into pre-allocated `activeArcPool[3]` via in-place insertion sort |
| `[...arr]`, `{ ...obj }`, `Object.values(map)` | Iterate by index or mutate caller-owned `outPose` / `outPool` / `outFrame` parameters |
| Per-frame template string logging (`` `frame ${n}: ${state}` ``) | Write numbers into `TelemetryRingBuffer.recordInPlace()`; format strings **only on state transitions** |
| Creating closures (`() => ...`) inside `UpdateEvent` | Bind event callbacks once in `onAwake()` |

---

## 4. TypeScript `5.8` Strict Compiler & ESLint `9.x` Configuration

### 4.1 `tsconfig.json` Compiler Laws
- `"strict": true`
- `"noUncheckedIndexedAccess": true`
- `"noImplicitReturns": true`
- `"noFallthroughCasesInSwitch": true`
- `"exactOptionalPropertyTypes": true`
- `"target": "ES2022"`, `"module": "ESNext"`, `"moduleResolution": "bundler"`
- Zero `any` in `Assets/Scripts/Core/` and `Assets/Scripts/Ports/` (`unknown` + type guard required at Lens Studio boundary only).

### 4.2 ESLint `9.x` Flat Config (`eslint.config.mjs`) Enforcement
Two rules are **hard CI merge blockers** (`.github/workflows/ci.yml`):
1. **`@typescript-eslint/no-floating-promises: "error"`** across `Assets/Tests/**` and `Assets/Scripts/**` — prevents un-awaited `interactor.trigger(...)` / `interactor.drag(...)` calls from causing false-green LEAF runs (`R-08`, `ADR-0005`).
2. **Hexagonal Boundary Guard (`no-restricted-imports` + CI `grep` Guard 1):** Forbids any import of Lens Studio SDK, SIK, `WorldQueryModule`, `fs`, `node:*`, or `fetch` inside `Assets/Scripts/Core/**` and `Assets/Scripts/Ports/**` (`ADR-0002`).

```javascript
// Key excerpts from eslint.config.mjs
export default [
  {
    files: ["Assets/Scripts/**/*.ts", "Assets/Tests/**/*.ts", "tests/**/*.ts"],
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "no-console": "off" // Lens Studio print()/console allowed only via transition logger
    }
  },
  {
    files: ["Assets/Scripts/Core/**/*.ts", "Assets/Scripts/Ports/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: ["*SpectaclesInteractionKit*", "*LensStudio*", "node:*"] }]
    }
  }
];
```

---

## 5. Naming, File Structure & Units Conventions

| Artifact | Convention | Example |
| :--- | :--- | :--- |
| **Physical unit suffix** | **Always** append unit suffix to physical constants & fields | `focalZCm`, `ringRadiusCm`, `clockDeg`, `eccDeg`, `ttcSec`, `dtSec`, `velCmS`, `pulseHz`, `cpuMs` |
| **Constants** | `UPPER_SNAKE_CASE` inside frozen `as const` objects | `PELIPRISM_CONFIG.PROXIMITY_FLOOR_CM`, `RING_INSET_RATIO` |
| **Interfaces / Ports** | `PascalCase`; hexagonal ports prefixed with `I` | `IPoseProvider`, `IHazardSource`, `IRingRenderer`, `IAudioCueSink`, `EngineFrame` |
| **Pure functions** | Verb-first `camelCase`; caller-owned output parameter named `out*` | `computeSweptAabbTtcSec(...)`, `projectPointToHeadRetina(pose, pt, outRetina)` |
| **Lens Studio Components** | `PascalCase.ts` matching exported `@component` class name | `HorizonRingRenderer.ts`, `SikControlPillAdapter.ts`, `SpatialAudioCueAdapter.ts` |
| **Vitest Suites** | `<Module>.test.ts` in `tests/core/` (strictly outside `Assets/`) | `tests/core/MathPrimitives.test.ts`, `tests/core/PeliPrismEngine.test.ts` |
| **LEAF Scenarios** | `Scenario<N>_<ExpectedBehavior>` in `Assets/Tests/PeliPrismLeafTests.ts` | `Scenario1_ClearCorridorShowsZeroPixels` |

---

## 6. Error Handling, Structured Logging & Clinical Safety Comments

### 6.1 Error Handling (Fail-Safe Never Throws)
- **MVP On-Device (`Core/` & `Adapters/`):** Never throw uncaught exceptions inside `UpdateEvent`. Validate inputs at the entry of `step()` and transition deterministically to `State 3: TRACKING_PAUSED` on `NaN`, `Infinity`, `dtSec <= 0`, or `trackingValid === false`. Null-guard optional Lens Studio `@input` references in `onAwake()`.
- **v1 Companion Service (`API-05`–`API-08`):** Map all domain errors to **RFC 9457 `application/problem+json`** with a `traceId`; never leak stack traces or internal SQL details.

### 6.2 Structured State-Transition-Only Logging
- **Forbidden:** Calling `print(...)` or `console.log(...)` every frame inside `UpdateEvent` (causes string allocation GC churn and drowns Lens Studio Logger).
- **Required:** Emit structured single-line logs **only on state transitions, preset changes, fail-safe trips, or LEAF assertions**, with **zero PII / zero raw coordinates of bystanders**:
  ```text
  [PeliPrism][T=12.40s] STATE CLEAR_PATH -> PERIPHERAL_CUE | id=cabinet_01 urgency=CAUTION clock=300.4deg ecc=19.2deg ttc=2.08s cpu=0.11ms
  [PeliPrism][T=14.15s] STATE PERIPHERAL_CUE -> TRACKING_PAUSED | reason=POSE_INVALID arcs=0
  ```

### 6.3 Clinical Safety Comment Rules
- Follow Ponytail: comment **only the *why* the code cannot show**, in one concise line.
- Every clinical safety cap **MUST** carry a 1-line rationale referencing its risk or standard ID (`R-01`..`R-06`, WCAG 2.3.1, `ADR-0004`):
  ```typescript
  // Hard cap <= 2.0 Hz per WCAG 2.2 SC 2.3.1 / ITU-R BT.1702 photosensitive seizure safety (R-06).
  URGENT_PULSE_HZ: 1.8,

  // 0.832 inset places ring on healthy perimacular retina inside RP scotoma rim while clearing 2.8 deg fovea (ADR-0004).
  RING_INSET_RATIO: 0.832,

  // Catches zero-velocity lean-in toward overhangs when TTC approaches Infinity (R-05).
  PROXIMITY_FLOOR_CM: 65,
  ```
- Never leave dead commented-out code, `TODO`s without an owner/date, or silent empty `catch {}` blocks.

---

## 7. Code & PR Review Checklist

Every PR (human-authored or CLAD/agent-authored) must pass all 10 checks before merge:

- [ ] **Ponytail Smallest Diff:** Does the change solve the entire task (including callers, tests, fixtures) with zero speculative abstractions or bloat?
- [ ] **DRY Registry Compliance:** Zero duplicated math (`Math.PI / 180`, `tan()`, TTC, `atan2`), color hexes, or obstacle coordinates outside `Assets/Scripts/Core/`?
- [ ] **Hexagonal Purity (`ADR-0002`):** Zero Lens Studio globals or Node imports in `Assets/Scripts/Core/` and `Assets/Scripts/Ports/`?
- [ ] **Zero-Alloc Hot Path:** Zero `new vec3/vec4/quat`, array `.map/.filter/.sort`, object spread, or per-frame string logging inside `UpdateEvent` / `step()` / `render()`?
- [ ] **Clinical Constants Intact:** `6.40/8.00/9.61 cm`, `Z = 110 cm`, `-11.5°` pill, `<= 1.8 Hz`, `100 ms` fade-in, `65 cm` floor, `State 3: TRACKING_PAUSED` untouched or explicitly updated in `PROJECT_BRIEF.md` first?
- [ ] **Coordinate Contract (`ADR-0003`):** Uses `-Z` viewing forward (`F_look = cameraTransform.back`) with zero sign-flip regressions?
- [ ] **Debt Tagged:** Any intentional MVP shortcut tagged with `// shortcut: <limit>, <when to upgrade>`?
- [ ] **LEAF Async Safety (`R-08`):** Every LEAF `interactor.*` call `await`ed and verified by ESLint `@typescript-eslint/no-floating-promises`?
- [ ] **Dual Tests Green:** `npx tsc --noEmit`, `npm run lint`, and `npx vitest run` (`24/24`) pass; Lens Studio `5.23.2` LEAF (`6/6`) transcript attached for any scene/adapter change?
- [ ] **Zero PHI / Zero Secrets:** No `.env` files, no API keys, no camera pixel capture or unredacted logs?
