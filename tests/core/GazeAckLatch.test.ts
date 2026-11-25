import { describe, expect, it } from "vitest";
import { GazeAckLatch } from "../../Assets/Scripts/Core/GazeAckLatch";
import { PELIPRISM_CONFIG } from "../../Assets/Scripts/Core/PeliPrismConfig";

describe("GazeAckLatch — Static Retention vs. Dynamic Re-Arming", () => {
  it("9. keeps a static hazard latched until BOTH dist > 250 cm AND 5.0 s cooldown elapse", () => {
    const latch = new GazeAckLatch();

    // Acquire static cabinet_01 at t = 1.0 s
    expect(
      latch.update("cabinet_01", true, 1.0, 0.016, 300, 2.0, 180, false),
    ).toBe(true);
    expect(latch.has("cabinet_01")).toBe(true);

    // Gaze leaves: close & short elapsed -> stays latched
    expect(
      latch.update("cabinet_01", false, 2.5, 0.016, 300, 1.8, 150, false),
    ).toBe(true);

    // Past 5.0 s cooldown, but still within 250 cm -> stays latched
    expect(
      latch.update(
        "cabinet_01",
        false,
        1.0 + PELIPRISM_CONFIG.STATIC_UNLATCH_COOLDOWN_SEC + 1.0,
        0.016,
        300,
        Infinity,
        PELIPRISM_CONFIG.STATIC_UNLATCH_DIST_CM - 10,
        false,
      ),
    ).toBe(true);

    // Beyond 250 cm, but cooldown not yet elapsed -> stays latched
    expect(
      latch.update(
        "cabinet_01",
        false,
        1.0 + PELIPRISM_CONFIG.STATIC_UNLATCH_COOLDOWN_SEC - 0.5,
        0.016,
        300,
        Infinity,
        PELIPRISM_CONFIG.STATIC_UNLATCH_DIST_CM + 40,
        false,
      ),
    ).toBe(true);
  });

  it("10. unlatches a static hazard cleanly once dist > 250 cm AND >= 5.0 s elapse", () => {
    const latch = new GazeAckLatch();

    latch.update("cabinet_01", true, 2.0, 0.016, 300, 2.0, 180, false);
    const stillLatched = latch.update(
      "cabinet_01",
      false,
      2.0 + PELIPRISM_CONFIG.STATIC_UNLATCH_COOLDOWN_SEC + 0.1,
      0.016,
      300,
      Infinity,
      PELIPRISM_CONFIG.STATIC_UNLATCH_DIST_CM + 10,
      false,
    );

    expect(stillLatched).toBe(false);
    expect(latch.has("cabinet_01")).toBe(false);

    // reset() clears active latches cleanly
    latch.update("stool_01", true, 10.0, 0.016, 150, 1.9, 140, false);
    expect(latch.has("stool_01")).toBe(true);
    latch.reset();
    expect(latch.has("stool_01")).toBe(false);
    expect(latch.getConfirmRemainingSec("stool_01")).toBe(0);
  });

  it("11. re-arms a dynamic hazard immediately when TTC drops > 0.1 s within 5.0 s", () => {
    const latch = new GazeAckLatch();

    latch.update("cart_01", true, 10.0, 0.016, 90, 1.8, 160, true);
    expect(latch.has("cart_01")).toBe(true);

    // 0.3 s later, cart accelerates / closes faster (TTC drops by 0.25 s > 0.1 s)
    const latched = latch.update("cart_01", false, 10.3, 0.016, 92, 1.55, 140, true);

    expect(latched).toBe(false);
    expect(latch.has("cart_01")).toBe(false);
  });

  it("12. re-arms a dynamic hazard immediately when bearing shifts > 15 deg (including 0/360 wrap)", () => {
    const latch = new GazeAckLatch();

    latch.update("cart_01", true, 5.0, 0.016, 355, 1.6, 150, true);
    expect(latch.has("cart_01")).toBe(true);

    // Bearing wraps from 355 deg to 12 deg -> angular shift = 17 deg > 15 deg
    const latched = latch.update("cart_01", false, 5.2, 0.016, 12, 1.6, 150, true);

    expect(latched).toBe(false);
    expect(latch.has("cart_01")).toBe(false);
  });
});
