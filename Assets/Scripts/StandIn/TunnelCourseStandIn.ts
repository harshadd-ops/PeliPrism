/**
 * TunnelCourseStandIn.ts — 1:1 cm Preview obstacle course (800 x 220 cm, -Z forward).
 * Spawns all 5 canonical obstacles and corridor bounds strictly from CourseFixtures.ts
 * with zero duplicated coordinates and zero per-frame heap allocations.
 */

import {
  CANONICAL_CORRIDOR_OBSTACLES,
  CART_TRAJECTORY,
  CORRIDOR_BOUNDS_CM,
  sampleCartVelXCmS,
  sampleCartXMinCm,
  type CourseObstacleDef,
} from "../Core/CourseFixtures";
import type { Vec3 } from "../Core/PeliPrismConfig";

export interface LiveStandInObstacle {
  id: string;
  min: Vec3;
  max: Vec3;
  vel: Vec3;
  halfExtents: Vec3;
  isDynamic: boolean;
  sceneObject: SceneObject | null;
}

export interface StandInObstacleProvider {
  getLiveObstacles(): readonly LiveStandInObstacle[];
}

const WALL_THICKNESS_CM = 10;

/**
 * Pure helper creating the canonical corridor obstacle + parallel-wall list
 * strictly from CourseFixtures.ts (reused by both Lens Studio scene & Vitest).
 */
export function createCanonicalLiveObstacles(): LiveStandInObstacle[] {
  const list: LiveStandInObstacle[] = [];

  for (let i = 0; i < CANONICAL_CORRIDOR_OBSTACLES.length; i++) {
    const def = CANONICAL_CORRIDOR_OBSTACLES[i]!;
    list.push({
      id: def.id,
      min: { x: def.min.x, y: def.min.y, z: def.min.z },
      max: { x: def.max.x, y: def.max.y, z: def.max.z },
      vel: { x: 0, y: 0, z: 0 },
      halfExtents: {
        x: (def.max.x - def.min.x) * 0.5,
        y: (def.max.y - def.min.y) * 0.5,
        z: (def.max.z - def.min.z) * 0.5,
      },
      isDynamic: def.isDynamic,
      sceneObject: null,
    });
  }

  // Parallel corridor walls derived directly from CORRIDOR_BOUNDS_CM (|X| = 110 cm > 45 cm clearance).
  const wallHalfY = (CORRIDOR_BOUNDS_CM.maxY - CORRIDOR_BOUNDS_CM.minY) * 0.5;
  const wallHalfZ = (CORRIDOR_BOUNDS_CM.maxZ - CORRIDOR_BOUNDS_CM.minZ) * 0.5;
  list.push(
    {
      id: "wall_left",
      min: {
        x: CORRIDOR_BOUNDS_CM.minX - WALL_THICKNESS_CM,
        y: CORRIDOR_BOUNDS_CM.minY,
        z: CORRIDOR_BOUNDS_CM.minZ,
      },
      max: {
        x: CORRIDOR_BOUNDS_CM.minX,
        y: CORRIDOR_BOUNDS_CM.maxY,
        z: CORRIDOR_BOUNDS_CM.maxZ,
      },
      vel: { x: 0, y: 0, z: 0 },
      halfExtents: { x: WALL_THICKNESS_CM * 0.5, y: wallHalfY, z: wallHalfZ },
      isDynamic: false,
      sceneObject: null,
    },
    {
      id: "wall_right",
      min: {
        x: CORRIDOR_BOUNDS_CM.maxX,
        y: CORRIDOR_BOUNDS_CM.minY,
        z: CORRIDOR_BOUNDS_CM.minZ,
      },
      max: {
        x: CORRIDOR_BOUNDS_CM.maxX + WALL_THICKNESS_CM,
        y: CORRIDOR_BOUNDS_CM.maxY,
        z: CORRIDOR_BOUNDS_CM.maxZ,
      },
      vel: { x: 0, y: 0, z: 0 },
      halfExtents: { x: WALL_THICKNESS_CM * 0.5, y: wallHalfY, z: wallHalfZ },
      isDynamic: false,
      sceneObject: null,
    },
  );

  return list;
}

/** Updates cart_01 AABB & velocity in place from CourseFixtures.ts (0 allocs). */
export function updateLiveCartInPlace(
  cart: LiveStandInObstacle,
  elapsedSec: number,
): void {
  const xMin = sampleCartXMinCm(elapsedSec);
  const velX = sampleCartVelXCmS(elapsedSec);
  cart.min.x = xMin;
  cart.max.x = xMin + CART_TRAJECTORY.widthCm;
  cart.vel.x = velX;
  cart.vel.y = 0;
  cart.vel.z = 0;
}

/** Builds a single unit cube RenderMesh [-0.5..+0.5]^3 once at startup. */
function buildUnitBoxMesh(): RenderMesh {
  const builder = new MeshBuilder([{ name: "position", components: 3 }]);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;
  builder.appendVerticesInterleaved([
    -0.5, -0.5, -0.5,
     0.5, -0.5, -0.5,
     0.5,  0.5, -0.5,
    -0.5,  0.5, -0.5,
    -0.5, -0.5,  0.5,
     0.5, -0.5,  0.5,
     0.5,  0.5,  0.5,
    -0.5,  0.5,  0.5,
  ]);
  builder.appendIndices([
    0, 2, 1, 0, 3, 2,
    4, 5, 6, 4, 6, 7,
    0, 1, 5, 0, 5, 4,
    2, 3, 7, 2, 7, 6,
    0, 4, 7, 0, 7, 3,
    1, 2, 6, 1, 6, 5,
  ]);
  builder.updateMesh();
  return builder.getMesh();
}

@component
export class TunnelCourseStandIn
  extends BaseScriptComponent
  implements StandInObstacleProvider
{
  @input
  @allowUndefined
  public corridorMaterial: Material | undefined;

  @input
  @allowUndefined
  public obstacleMaterial: Material | undefined;

  @input
  @allowUndefined
  public cartMaterial: Material | undefined;

  @input
  @allowUndefined
  public mugMaterial: Material | undefined;

  private readonly liveObstacles: LiveStandInObstacle[] =
    createCanonicalLiveObstacles();
  private cartEntry: LiveStandInObstacle | null = null;
  private elapsedSec = 0;
  private deterministicCartTimeSec: number | null = null;
  private cartPosScratch: vec3 | null = null;
  private unitBoxMesh: RenderMesh | null = null;

  public onAwake(): void {
    this.unitBoxMesh = buildUnitBoxMesh();
    this.cartPosScratch = new vec3(0, 0, 0);

    const root = this.getSceneObject();
    this.spawnCorridorShell(root);
    this.spawnFarCounterAndMug(root);
    this.spawnCanonicalObstacles(root);

    const updateEvent = this.createEvent("UpdateEvent");
    updateEvent.bind(() => {
      this.onUpdate(getDeltaTime());
    });
  }

  public getLiveObstacles(): readonly LiveStandInObstacle[] {
    return this.liveObstacles;
  }

  public getObstacleById(id: string): LiveStandInObstacle | null {
    for (let i = 0; i < this.liveObstacles.length; i++) {
      const obs = this.liveObstacles[i]!;
      if (obs.id === id) {
        return obs;
      }
    }
    return null;
  }

  /** Locks cart_01 to a deterministic phase for LEAF Scenario 4 (null restores live motion). */
  public setDeterministicCartTimeSec(sec: number | null): void {
    this.deterministicCartTimeSec = sec;
    if (sec !== null) {
      this.syncCartAtTime(sec);
    }
  }

  public onUpdate(dtSec: number): void {
    if (this.deterministicCartTimeSec !== null) {
      this.syncCartAtTime(this.deterministicCartTimeSec);
      return;
    }
    if (Number.isFinite(dtSec) && dtSec > 0) {
      this.elapsedSec += dtSec;
    }
    this.syncCartAtTime(this.elapsedSec);
  }

  private syncCartAtTime(tSec: number): void {
    const cart = this.cartEntry;
    if (cart === null) {
      return;
    }
    updateLiveCartInPlace(cart, tSec);

    if (cart.sceneObject !== null && this.cartPosScratch !== null) {
      this.cartPosScratch.x = (cart.min.x + cart.max.x) * 0.5;
      this.cartPosScratch.y = (cart.min.y + cart.max.y) * 0.5;
      this.cartPosScratch.z = (cart.min.z + cart.max.z) * 0.5;
      cart.sceneObject.getTransform().setWorldPosition(this.cartPosScratch);
    }
  }

  private spawnCorridorShell(parent: SceneObject): void {
    const lengthZ = CORRIDOR_BOUNDS_CM.maxZ - CORRIDOR_BOUNDS_CM.minZ;
    const widthX = CORRIDOR_BOUNDS_CM.maxX - CORRIDOR_BOUNDS_CM.minX;
    const heightY = CORRIDOR_BOUNDS_CM.maxY - CORRIDOR_BOUNDS_CM.minY;
    const centerZ = (CORRIDOR_BOUNDS_CM.minZ + CORRIDOR_BOUNDS_CM.maxZ) * 0.5;
    const centerY = (CORRIDOR_BOUNDS_CM.minY + CORRIDOR_BOUNDS_CM.maxY) * 0.5;

    // Floor & ceiling planes (outside BODY_Y_MIN..MAX envelope, visual enclosure only).
    this.spawnBox(
      parent,
      "CorridorFloor",
      0,
      CORRIDOR_BOUNDS_CM.minY - 2,
      centerZ,
      widthX + WALL_THICKNESS_CM * 2,
      4,
      lengthZ,
      this.corridorMaterial,
    );
    this.spawnBox(
      parent,
      "CorridorCeiling",
      0,
      CORRIDOR_BOUNDS_CM.maxY + 2,
      centerZ,
      widthX + WALL_THICKNESS_CM * 2,
      4,
      lengthZ,
      this.corridorMaterial,
    );
    this.spawnBox(
      parent,
      "CorridorBackWall",
      0,
      centerY,
      CORRIDOR_BOUNDS_CM.minZ - WALL_THICKNESS_CM * 0.5,
      widthX,
      heightY,
      WALL_THICKNESS_CM,
      this.corridorMaterial,
    );

    // Attach visual boxes to live wall_left and wall_right entries.
    for (let i = 0; i < this.liveObstacles.length; i++) {
      const obs = this.liveObstacles[i]!;
      if (obs.id === "wall_left" || obs.id === "wall_right") {
        obs.sceneObject = this.spawnBoxFromAabb(
          parent,
          obs.id,
          obs.min,
          obs.max,
          this.corridorMaterial,
        );
      }
    }
  }

  private spawnFarCounterAndMug(parent: SceneObject): void {
    // Far counter & high-contrast mug anchor centered on -Z boresight for 0:00-0:04 hook.
    const counterZ = CORRIDOR_BOUNDS_CM.minZ + 30;
    this.spawnBox(
      parent,
      "FarCounter",
      0,
      68,
      counterZ,
      140,
      136,
      50,
      this.corridorMaterial,
    );
    this.spawnBox(
      parent,
      "FarCounterMugAnchor",
      0,
      CORRIDOR_BOUNDS_CM.defaultEyeHeightCm - 14,
      counterZ + 10,
      12,
      14,
      12,
      this.mugMaterial ?? this.obstacleMaterial,
    );
  }

  private spawnCanonicalObstacles(parent: SceneObject): void {
    for (let i = 0; i < this.liveObstacles.length; i++) {
      const obs = this.liveObstacles[i]!;
      if (obs.id === "wall_left" || obs.id === "wall_right") {
        continue;
      }
      const def = this.findCanonicalDef(obs.id);
      const mat =
        def !== null && def.isDynamic
          ? (this.cartMaterial ?? this.obstacleMaterial)
          : this.obstacleMaterial;
      obs.sceneObject = this.spawnBoxFromAabb(
        parent,
        obs.id,
        obs.min,
        obs.max,
        mat,
      );
      if (obs.id === "cart_01") {
        this.cartEntry = obs;
      }
    }
  }

  private findCanonicalDef(id: string): CourseObstacleDef | null {
    for (let i = 0; i < CANONICAL_CORRIDOR_OBSTACLES.length; i++) {
      const def = CANONICAL_CORRIDOR_OBSTACLES[i]!;
      if (def.id === id) {
        return def;
      }
    }
    return null;
  }

  private spawnBoxFromAabb(
    parent: SceneObject,
    name: string,
    min: Readonly<Vec3>,
    max: Readonly<Vec3>,
    material: Material | undefined,
  ): SceneObject {
    return this.spawnBox(
      parent,
      name,
      (min.x + max.x) * 0.5,
      (min.y + max.y) * 0.5,
      (min.z + max.z) * 0.5,
      max.x - min.x,
      max.y - min.y,
      max.z - min.z,
      material,
    );
  }

  private spawnBox(
    parent: SceneObject,
    name: string,
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number,
    material: Material | undefined,
  ): SceneObject {
    const obj = global.scene.createSceneObject(name);
    obj.setParent(parent);
    const xf = obj.getTransform();
    xf.setWorldPosition(new vec3(cx, cy, cz));
    xf.setLocalScale(new vec3(sx, sy, sz));

    const visual = obj.createComponent(RenderMeshVisual.getTypeName());
    visual.mesh = this.unitBoxMesh;
    if (material !== undefined) {
      visual.mainMaterial = material.clone();
    }
    return obj;
  }
}
