/**
 * StandInHazardSource.ts — Implements IHazardSource (API-02) from live
 * TunnelCourseStandIn AABBs into caller-owned ObstacleSnapshot[] with zero allocations.
 */

import type { RuntimeMode } from "../Core/PeliPrismConfig";
import type { HeadPose, ObstacleSnapshot } from "../Core/PeliPrismEngine";
import type { IHazardSource } from "../Ports/PeliPrismPorts";
import type { StandInObstacleProvider } from "./TunnelCourseStandIn";

export class StandInHazardSource implements IHazardSource {
  public readonly mode: RuntimeMode = "PREVIEW_STANDIN";
  private readonly provider: StandInObstacleProvider;

  public constructor(provider: StandInObstacleProvider) {
    this.provider = provider;
  }

  public sampleHazards(
    _pose: Readonly<HeadPose>,
    outPool: ObstacleSnapshot[],
  ): number {
    const live = this.provider.getLiveObstacles();
    const count = live.length < outPool.length ? live.length : outPool.length;

    for (let i = 0; i < count; i++) {
      const src = live[i]!;
      const dst = outPool[i]!;
      dst.id = src.id;
      dst.isDynamic = src.isDynamic;
      dst.sourceConfidence = 1.0;

      if (src.sceneObject !== null) {
        const pos = src.sceneObject.getTransform().getWorldPosition();
        dst.min.x = pos.x - src.halfExtents.x;
        dst.min.y = pos.y - src.halfExtents.y;
        dst.min.z = pos.z - src.halfExtents.z;
        dst.max.x = pos.x + src.halfExtents.x;
        dst.max.y = pos.y + src.halfExtents.y;
        dst.max.z = pos.z + src.halfExtents.z;
      } else {
        dst.min.x = src.min.x;
        dst.min.y = src.min.y;
        dst.min.z = src.min.z;
        dst.max.x = src.max.x;
        dst.max.y = src.max.y;
        dst.max.z = src.max.z;
      }

      dst.vel.x = src.vel.x;
      dst.vel.y = src.vel.y;
      dst.vel.z = src.vel.z;
    }

    return count;
  }
}
