# PeliPrism AR — Performance Engineering, Budgets & SLOs
> Project: PeliPrism AR · Owner: Principal Clean-Code Engineer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](./ARCHITECTURE.md) · [Frontend](./FRONTEND.md) · [Backend](./BACKEND.md) · [Testing](./TESTING.md) · [ADR-0001](./adr/ADR-0001-deterministic-kinematic-core.md)

---

## 1. Clinical Performance Rationale (Why Latency Is a Safety Boundary)

For a low-vision wearer walking at `75 cm/s` (`0.75 m/s`), every `100 ms` of warning delay costs `7.5 cm` of stopping distance—and head-locked AR graphics exceeding **`20 ms` motion-to-photon latency** induce vestibulo-ocular mismatch and Visually Induced Motion Sickness (VIMS, `R-06`). Unlike cloud-VLM apps (`2,000–4,000 ms` latency), PeliPrism AR runs **100% deterministically on-device** with hard frame-time, allocation, and optical-power budgets.

---

## 2. Service Level Indicators (SLIs), Objectives (SLOs) & Error Budgets

### 2.1 On-Device Spatial Runtime SLOs (MVP & v1 Hardware)

| SLI Metric | Target SLO (p50 / p95 / p99) | Hard Ceiling / Alert | Error Budget (per 120s Load Run) | Measurement Source |
| :--- | :--- | :--- | :--- | :--- |
| **End-to-End Frame Rate** | `60.0 FPS` (`<= 16.67 ms/frame` p99) | `< 58 FPS` (`> 17.24 ms`) | `<= 0.5%` frames (`<= 36` of `7,200` frames) may exceed `16.67 ms` | Lens Studio Performance Monitor & Perfetto |
| **`PeliPrismEngine.step()` CPU Time (`M-01`)** | p50 `<= 0.08 ms` · p95 **`<= 0.15 ms`** · p99 **`<= 0.20 ms`** | `> 0.35 ms` | `0` frames `> 0.50 ms` | Vitest micro-benchmark (`Test 24`) + `TelemetryRingBuffer.cpuMs` |
| **Total TS Script Update (`Orchestrator + Adapters`)** | p50 `<= 0.8 ms` · p95 `<= 1.5 ms` · p99 `<= 2.0 ms` | `> 3.5 ms` | `<= 1%` frames `> 2.0 ms` | Perfetto JS/TS frame slice |
| **Per-Frame JS Heap Allocation (`UpdateEvent`)** | **`0 B / frame`** (steady state) | `> 0` recurring allocations/frame | `0` GC stop-the-world pauses `> 2.0 ms` | Perfetto JS Heap / Allocation Profiler |
| **Motion-to-Photon Latency (`R-06`)** | **`< 16.7 ms`** (1 frame at 60 FPS + hardware late-latching) | **`< 20.0 ms` hard clinical cap** | `0` frames violating `< 20 ms` on physical `SPECS 27` | Snap SPECS hardware compositor telemetry (v1) |
| **Urgent Cue Audio Trigger Latency** | `<= 25 ms` (core step + HRTF audio buffer) | `> 50 ms` | `<= 1%` cues | `SpatialAudioCueAdapter` timestamp diff |
| **Vitest CI Core Suite Runtime (`24` tests)** | `<= 300 ms` | `> 1,500 ms` | N/A | GitHub Actions `ci.yml` |

### 2.2 v1 Optional Clinic Companion API SLOs (Post-Hackathon Only — `GCP asia-south1`)

> **Network Immunity Rule:** The on-device mobility loop (`M-01`) makes **zero network calls** and operates identically at `0 kbps` offline. The targets below apply solely to optional v1 clinic calibration & IRB sync (`API-05`–`API-08`) over constrained Indian mobile networks (`2G/3G` / congested clinic Wi-Fi):

| v1 Endpoint | Payload Budget | Server Latency SLO (p50 / p95) | 3G End-to-End Target | Availability SLO |
| :--- | :--- | :--- | :--- | :--- |
| `API-05` `GET /v1/health` | `< 300 B` | `<= 15 ms` / `<= 40 ms` | `<= 250 ms` | `99.9%` (`43.2 min/mo` error budget) |
| `API-06` `GET/PUT /v1/profiles/{id}` | `< 1 KB` | `<= 35 ms` / `<= 120 ms` | `<= 600 ms` | `99.9%` |
| `API-07` `POST /v1/sessions/telemetry` | `< 2 KB` (numeric summary only) | `<= 45 ms` / `<= 150 ms` | `<= 800 ms` | `99.5%` (client queues offline) |
| `API-08` `POST consent` / `DELETE data` | `< 1 KB` | `<= 60 ms` / `<= 200 ms` | `<= 900 ms` | `99.9%` |

---

## 3. Rendering, Geometry & Memory Budgets

| Resource | Preview Budget (with `TunnelCourseStandIn`) | Hardware `SPECS 27` Budget (No Stand-In) | Enforcement Mechanism |
| :--- | :--- | :--- | :--- |
| **Draw Calls** | **`<= 35`** total (`0` hazard draw calls in `CLEAR_PATH`) | **`<= 10`** active (`0` in `CLEAR_PATH`, `<= 4` in `URGENT` + pill) | `HorizonRingRenderer` sets `enabled = false` on unused slots (`0` draw calls) |
| **Triangle Count** | **`<= 25,000`** triangles | **`<= 3,000`** triangles (3 arcs × 32 tris + 3 chevrons + 4 wireframes + SIK pill) | Procedural `16`-segment crescent meshes; no high-poly FBX props |
| **Texture Memory** | `<= 8 MB` (Stand-In matte materials + `TunnelMaskVignette`) | `<= 2 MB` (unlit additive vector shaders + SIK SDF font atlas) | Unlit additive materials without normal/roughness/AO PBR maps |
| **Audio Memory** | `<= 512 KB` (`3` short mono `16-bit 44.1 kHz` `.wav` files `< 350 ms` each) | `<= 512 KB` | Short `/build-sfx` wood-tap & chime clips |
| **Core Static RAM Footprint** | **`~24 KB`** fixed (`256`-slot `TelemetryRingBuffer` + `3` arcs + `4` contours + `32` obstacle pool + `GazeAckLatch` map) | **`~24 KB`** fixed | Pre-allocated in constructor; zero dynamic growth |

---

## 4. 120-Second Corridor Load Test & Perfetto Profiling Plan

Execute this load test in **Phase 5 (Dec 2)** prior to tagging `v0.9-rc1`, and repeat after any post-review optimization before `v1.0.0`:

```mermaid
flowchart LR
    S1["1. Launch Lens Studio 5.23.2\nOpen PeliPrismAR.esproj\nAdditive Preview ON"] --> S2["2. Open Performance Monitor\n& Attach Perfetto Trace\n(JS/TS + GPU + Memory)"]
    S2 --> S3["3. Run 120s Corridor Loop\n(7,200 frames @ 60 FPS)\nCycle all 4 hazards, gaze lock,\n3 presets, mask, & State 3"]
    S3 --> S4["4. Export Metrics & Audit\n• FPS >= 60 (p99 <= 16.67 ms)\n• step() <= 0.20 ms\n• 0 GC spikes > 2 ms\n• Draw calls <= 35, Tris <= 25k"]
```

### Pass/Fail Load Test Gates
1. **Steady-State Frame Time:** `p99 <= 16.67 ms` (`>= 60 FPS`) across all `7,200` frames (`120 s`), including simultaneous `3`-arc `URGENT` rendering + `cart_01` animation + `TunnelMaskOverlay ON`.
2. **Core Engine Headroom:** `TelemetryRingBuffer` reports `max(cpuMs) <= 0.20 ms` across the `120 s` run (`<= 1.2%` of total frame budget).
3. **Zero Memory Creep:** JS heap baseline at `t = 120 s` equals baseline at `t = 10 s` within `± 64 KB`, with **zero** GC pauses exceeding `2.0 ms`.
4. **Draw-Call Discipline:** Lens Studio Performance Monitor confirms draw calls drop by the exact arc/wireframe count immediately upon entering `State 0: CLEAR_PATH`.

### Measured Results Log (Updated in Phase 5 — Owner: Principal Clean-Code Engineer, Target: 2026-12-02)

| Run Tag | Environment | Mean FPS | p99 Frame (`ms`) | `step()` p95 (`ms`) | Draw Calls (Clear / Peak) | Triangles | GC Spikes (`>2 ms`) | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `v0.9-rc1` | Lens Studio `5.23.2` Preview (Win 11) | *Scheduled 2026-12-02* | *Scheduled 2026-12-02* | *Scheduled 2026-12-02* | *Scheduled 2026-12-02* | *Scheduled 2026-12-02* | *Scheduled 2026-12-02* | Pending Phase 5 |
| `v1.0.0` | Lens Studio `5.23.2` Preview (Win 11) | *Scheduled 2026-12-06* | *Scheduled 2026-12-06* | *Scheduled 2026-12-06* | *Scheduled 2026-12-06* | *Scheduled 2026-12-06* | *Scheduled 2026-12-06* | Pending Phase 6 |

---

## 5. Thermal & Battery Engineering on 132g Snap `SPECS 27`

Lightweight `132g` consumer waveguides (`SPECS 27`) are tightly thermally constrained at the temples (`< 41 °C` skin-contact comfort limit) and rely on compact temple batteries (`~45–90 min` active AR runtime). PeliPrism AR's architecture directly maximizes battery life and minimizes thermal dissipation:

1. **`> 85%` Blank Additive Duty Cycle (`F-04`):** On additive micro-displays, optical engine power scales linearly with lit pixel area and luminance. Because `CLEAR_PATH` outputs `#000000` (`0` photons) for `> 85%` of walking time—and even peak `3`-arc alerts light `< 3.5%` of the working tunnel—waveguide emitter power stays near idle floor.
2. **Photophobia Caps Double as Power Caps (`LightingProfile`):** Capping output to `<= 30 cd/m²` (`gain 0.35`) in dim environments and `<= 120 cd/m²` (`gain 0.75`) indoors cuts optical power draw by `25%–65%` compared to full-brightness HUDs while protecting RP retinas (`R-03`).
3. **Zero Neural Inference in Mobility Loop (`ADR-0001`):** Avoiding continuous on-device CNN/VLM inference (`1.5–3.0 W` NPU/GPU load) and instead running `0.15 ms` scalar TypeScript math keeps CPU load `< 2%`, avoiding temple overheating during 30-minute walks.
4. **Sparse 16-Ray `WorldQuery` Annulus (`F-09`):** Casting `16` targeted peripheral rays (`r_tunnel < θ_ecc <= 45°`) instead of requesting continuous full-room dense mesh reconstruction slashes depth-pipeline compute and memory bandwidth on physical hardware.
5. **Low-Battery Graceful Degradation (v1):** Below `15%` battery on physical `SPECS 27`, v1 automatically steps down `LightingProfile` to `DIM` (`0.35` gain) and speaks *"Battery 15%. Prepare primary cane."* while keeping the `< 0.20 ms` kinematic core fully active.

---

## 6. Caching & Cost-Performance Trade-Offs

| Design Lever | Choice in PeliPrism AR | Performance & Cost Outcome |
| :--- | :--- | :--- |
| **Mobility Collision Solver** | Pure deterministic TypeScript (`M-01`) vs. Cloud VLM (`M-02`) | **`20,000×` faster** (`0.15 ms` vs. `3,000 ms`), **`₹0/month`** vs. `₹300–₹900/user/month` API spend, `0%` hallucination (`ADR-0001`). |
| **Arc Geometry Scaling** | Pre-allocated unit-radius crescent meshes scaled via uniform transform (`R_ring / 8.00`) vs. per-frame `MeshBuilder` rebuild | **`0` vertex-buffer uploads/frame**, `0` GC churn, instant `8°/10°/12°` switching. |
| **Telemetry Storage** | Fixed `256`-slot circular buffer (`TelemetryRingBuffer`) vs. dynamic array/JSON logs | Constant `~16 KB` RAM regardless of walk duration (`120 s` or `120 min`). |
| **v1 Companion Caching** | Local encrypted keychain cache on device + direct PostgreSQL 16 (no Redis) | Saves `~₹4,500/month` managed Redis cost in v1 while maintaining `< 120 ms` p95 at `< 10 req/s`. |
