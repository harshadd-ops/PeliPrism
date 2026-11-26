/**
 * PeliPrismLeafHelpers.ts — Shared strictly awaited helpers for the 6 LEAF scenarios.
 */

import { nextFrame } from "Leaf.lspkg/Utils/common/Utils";
import {
  CANONICAL_CORRIDOR_OBSTACLES,
  type CourseObstacleDef,
} from "../Scripts/Core/CourseFixtures";
import type { Vec3 } from "../Scripts/Core/PeliPrismConfig";
import { PeliPrismOrchestrator } from "../Scripts/Adapters/PeliPrismOrchestrator";

export function requireOrchestrator(): PeliPrismOrchestrator {
  const orch = PeliPrismOrchestrator.getInstance();
  if (orch === null) {
    throw new Error("PeliPrismOrchestrator instance not initialized in scene.");
  }
  return orch;
}

export function requireCameraObject(orch: PeliPrismOrchestrator): SceneObject {
  const cam = orch.cameraObject;
  if (cam === undefined) {
    throw new Error("PeliPrismOrchestrator.cameraObject is not assigned.");
  }
  return cam;
}

export function getCabinetObstacleDef(): CourseObstacleDef {
  for (let i = 0; i < CANONICAL_CORRIDOR_OBSTACLES.length; i++) {
    const def = CANONICAL_CORRIDOR_OBSTACLES[i]!;
    if (def.id === "cabinet_01") {
      return def;
    }
  }
  throw new Error("Missing canonical cabinet_01 fixture.");
}

export async function waitFrames(count: number): Promise<void> {
  for (let i = 0; i < count; i++) {
    await nextFrame();
  }
}

/**
 * Smoothly advances camera along -Z at exact constant velZCmS across real Lens Studio
 * frames without async-microtask gaps, keeping finite-difference velocity exact at any FPS.
 */
export async function walkCameraStraight(
  cam: SceneObject,
  startPos: Vec3,
  velZCmS: number,
  frames: number,
): Promise<void> {
  const orch = requireOrchestrator();
  // Disable Preview DeviceTracking during deterministic LEAF camera traversal so it does not overwrite setWorldPosition.
  const tracking = cam.getComponent("Component.DeviceTracking");
  if (tracking !== null) {
    tracking.enabled = false;
  }

  const xf = cam.getTransform();
  xf.setWorldRotation(quat.quatIdentity());
  let z = startPos.z;
  xf.setWorldPosition(new vec3(startPos.x, startPos.y, z));
  orch.resetVelocityFilter();

  // Runs in UpdateEvent (strictly before PeliPrismOrchestrator's LateUpdateEvent) using the exact same getDeltaTime().
  let primed = false;
  const mover = orch.createEvent("UpdateEvent");
  mover.bind(() => {
    if (!primed) {
      primed = true;
      xf.setWorldPosition(new vec3(startPos.x, startPos.y, z));
      return;
    }
    const dt = getDeltaTime();
    if (Number.isFinite(dt) && dt > 0) {
      z += velZCmS * dt;
    }
    xf.setWorldPosition(new vec3(startPos.x, startPos.y, z));
  });

  try {
    for (let i = 0; i < frames; i++) {
      await nextFrame();
    }
  } finally {
    orch.removeEvent(mover);
  }
}
