/**
 * TelemetryBuffer.ts — Pre-allocated 256-slot circular buffer (E-08).
 * Zero allocations on recordInPlace(); formats log lines only on state transitions.
 */

import { PELIPRISM_CONFIG, type EngineState } from "./PeliPrismConfig";
import type { EngineFrame } from "./PeliPrismEngine";

export interface TelemetrySnapshot {
  seq: number;
  timestampSec: number;
  state: EngineState;
  activeArcCount: number;
  acquiredCount: number;
  minTtcSec: number;
  ringRadiusCm: number;
  cpuMs: number;
}

export class TelemetryRingBuffer {
  public readonly capacity: number;
  private readonly slots: TelemetrySnapshot[];
  private writeIdx = 0;
  private count = 0;
  private seq = 0;

  public constructor(
    capacity: number = PELIPRISM_CONFIG.TELEMETRY_BUFFER_CAPACITY,
  ) {
    this.capacity = capacity;
    this.slots = new Array<TelemetrySnapshot>(capacity);
    for (let i = 0; i < capacity; i++) {
      this.slots[i] = {
        seq: 0,
        timestampSec: 0,
        state: "CLEAR_PATH",
        activeArcCount: 0,
        acquiredCount: 0,
        minTtcSec: Infinity,
        ringRadiusCm: 0,
        cpuMs: 0,
      };
    }
  }

  public recordInPlace(
    frame: Readonly<EngineFrame>,
    timestampSec: number,
    cpuMs: number,
  ): Readonly<TelemetrySnapshot> {
    let minTtc = Infinity;
    for (let i = 0; i < frame.activeArcCount; i++) {
      const arc = frame.activeArcs[i];
      if (arc !== undefined && arc.ttcSec < minTtc) {
        minTtc = arc.ttcSec;
      }
    }

    const slot = this.slots[this.writeIdx]!;
    this.seq += 1;
    slot.seq = this.seq;
    slot.timestampSec = timestampSec;
    slot.state = frame.state;
    slot.activeArcCount = frame.activeArcCount;
    slot.acquiredCount = frame.acquiredContourCount;
    slot.minTtcSec = minTtc;
    slot.ringRadiusCm = frame.ringRadiusCm;
    slot.cpuMs = cpuMs;

    this.writeIdx = (this.writeIdx + 1) % this.capacity;
    if (this.count < this.capacity) {
      this.count += 1;
    }

    return slot;
  }

  public getLastSnapshot(): Readonly<TelemetrySnapshot> | null {
    if (this.count === 0) {
      return null;
    }
    const lastIdx = (this.writeIdx - 1 + this.capacity) % this.capacity;
    return this.slots[lastIdx] ?? null;
  }

  public getRecentSnapshots(maxCount: number): readonly Readonly<TelemetrySnapshot>[] {
    const n = Math.min(Math.max(0, maxCount), this.count);
    const result: TelemetrySnapshot[] = new Array<TelemetrySnapshot>(n);
    const startIdx = (this.writeIdx - n + this.capacity) % this.capacity;
    for (let i = 0; i < n; i++) {
      result[i] = this.slots[(startIdx + i) % this.capacity]!;
    }
    return result;
  }

  public getCount(): number {
    return this.count;
  }

  public getBackingLength(): number {
    return this.slots.length;
  }

  public formatTransitionLog(
    prevState: EngineState,
    frame: Readonly<EngineFrame>,
    timestampSec: number,
    cpuMs: number,
    reason?: string,
  ): string {
    const head = `[PeliPrism][T=${timestampSec.toFixed(2)}s] STATE ${prevState} -> ${frame.state}`;
    if (frame.state === "TRACKING_PAUSED") {
      return `${head} | reason=${reason ?? "POSE_INVALID"} arcs=0`;
    }
    if (frame.activeArcCount > 0) {
      const top = frame.activeArcs[0]!;
      return `${head} | id=${top.hazardId} urgency=${top.urgency} clock=${top.clockDeg.toFixed(1)}deg ecc=${top.eccDeg.toFixed(1)}deg ttc=${top.ttcSec.toFixed(2)}s cpu=${cpuMs.toFixed(2)}ms`;
    }
    return `${head} | arcs=0 contours=${frame.acquiredContourCount} cpu=${cpuMs.toFixed(2)}ms`;
  }

  public reset(): void {
    this.writeIdx = 0;
    this.count = 0;
    this.seq = 0;
    for (let i = 0; i < this.capacity; i++) {
      const slot = this.slots[i]!;
      slot.seq = 0;
      slot.timestampSec = 0;
      slot.state = "CLEAR_PATH";
      slot.activeArcCount = 0;
      slot.acquiredCount = 0;
      slot.minTtcSec = Infinity;
      slot.ringRadiusCm = 0;
      slot.cpuMs = 0;
    }
  }
}
