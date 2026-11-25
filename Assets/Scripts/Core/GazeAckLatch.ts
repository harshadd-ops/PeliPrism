/**
 * GazeAckLatch.ts — Per-hazard gaze-acquisition latch (E-06).
 * Static hazards (|v| < 10 cm/s) stay suppressed until dist > 250 cm AND 5.0 s elapsed.
 * Dynamic hazards (|v| >= 10 cm/s) re-arm immediately on TTC drop or > 15 deg bearing shift.
 */

import { PELIPRISM_CONFIG } from "./PeliPrismConfig";
import { angularDiffDeg } from "./MathPrimitives";

export interface AckRecord {
  hazardId: string;
  ackedAtSec: number;
  lastBearingDeg: number;
  lastTtcSec: number;
  isDynamic: boolean;
  confirmRemainingSec: number;
}

export class GazeAckLatch {
  private readonly records = new Map<string, AckRecord>();

  /**
   * Updates latch state for a single hazard. Returns true if the hazard is currently latched.
   */
  public update(
    hazardId: string,
    acquired: boolean,
    nowSec: number,
    dtSec: number,
    bearingDeg: number,
    ttcSec: number,
    distanceCm: number,
    isDynamic: boolean,
  ): boolean {
    const existing = this.records.get(hazardId);

    if (acquired) {
      if (existing === undefined) {
        this.records.set(hazardId, {
          hazardId,
          ackedAtSec: nowSec,
          lastBearingDeg: bearingDeg,
          lastTtcSec: ttcSec,
          isDynamic,
          confirmRemainingSec: PELIPRISM_CONFIG.ACQUIRE_CONTOUR_HOLD_SEC,
        });
      } else {
        existing.ackedAtSec = nowSec;
        existing.lastBearingDeg = bearingDeg;
        existing.lastTtcSec = ttcSec;
        existing.isDynamic = isDynamic;
        existing.confirmRemainingSec = Math.max(
          0,
          existing.confirmRemainingSec - dtSec,
        );
      }
      return true;
    }

    if (existing === undefined) {
      return false;
    }

    existing.confirmRemainingSec = Math.max(
      0,
      existing.confirmRemainingSec - dtSec,
    );

    // Dynamic hazards re-arm immediately when closing faster or shifting bearing > 15 deg.
    if (isDynamic || existing.isDynamic) {
      const ttcDropped =
        Number.isFinite(ttcSec) &&
        (!Number.isFinite(existing.lastTtcSec) ||
          existing.lastTtcSec - ttcSec >
            PELIPRISM_CONFIG.DYNAMIC_REARM_TTC_DROP_SEC);
      const bearingShifted =
        angularDiffDeg(bearingDeg, existing.lastBearingDeg) >
        PELIPRISM_CONFIG.DYNAMIC_REARM_BEARING_SHIFT_DEG;

      if (ttcDropped || bearingShifted) {
        this.records.delete(hazardId);
        return false;
      }
    }

    const elapsedSec = nowSec - existing.ackedAtSec;
    if (
      distanceCm > PELIPRISM_CONFIG.STATIC_UNLATCH_DIST_CM &&
      elapsedSec >= PELIPRISM_CONFIG.STATIC_UNLATCH_COOLDOWN_SEC
    ) {
      this.records.delete(hazardId);
      return false;
    }

    return true;
  }

  public has(hazardId: string): boolean {
    return this.records.has(hazardId);
  }

  public getConfirmRemainingSec(hazardId: string): number {
    return this.records.get(hazardId)?.confirmRemainingSec ?? 0;
  }

  public reset(): void {
    this.records.clear();
  }
}
