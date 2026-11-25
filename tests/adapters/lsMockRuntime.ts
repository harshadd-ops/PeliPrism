/**
 * lsMockRuntime.ts — Minimal, strictly typed Lens Studio 5.23.2 runtime shim
 * for Vitest adapter integration tests (kept strictly outside Assets/).
 */

export class MockVec3 {
  public x: number;
  public y: number;
  public z: number;

  public constructor(x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  public static zero(): MockVec3 {
    return new MockVec3(0, 0, 0);
  }
  public static one(): MockVec3 {
    return new MockVec3(1, 1, 1);
  }
  public static up(): MockVec3 {
    return new MockVec3(0, 1, 0);
  }
  public static forward(): MockVec3 {
    return new MockVec3(0, 0, 1);
  }
  public static back(): MockVec3 {
    return new MockVec3(0, 0, -1);
  }
  public static right(): MockVec3 {
    return new MockVec3(1, 0, 0);
  }
}

export class MockVec4 {
  public x: number;
  public y: number;
  public z: number;
  public w: number;

  public constructor(x: number, y: number, z: number, w: number) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.w = w;
  }
}

export class MockQuat {
  public w: number;
  public x: number;
  public y: number;
  public z: number;

  public constructor(w: number, x: number, y: number, z: number) {
    this.w = w;
    this.x = x;
    this.y = y;
    this.z = z;
  }

  public static quatIdentity(): MockQuat {
    return new MockQuat(1, 0, 0, 0);
  }

  public static angleAxis(angleRad: number, axis: MockVec3): MockQuat {
    const half = angleRad * 0.5;
    const s = Math.sin(half);
    return new MockQuat(Math.cos(half), axis.x * s, axis.y * s, axis.z * s);
  }

  public static lookAt(forward: MockVec3, _up: MockVec3): MockQuat {
    return new MockQuat(1, forward.x, forward.y, forward.z);
  }

  public static fromEulerAngles(x: number, y: number, z: number): MockQuat {
    return new MockQuat(1, x, y, z);
  }
}

export class MockTransform {
  public forward = new MockVec3(0, 0, 1);
  public back = new MockVec3(0, 0, -1);
  public up = new MockVec3(0, 1, 0);
  public down = new MockVec3(0, -1, 0);
  public right = new MockVec3(1, 0, 0);
  public left = new MockVec3(-1, 0, 0);

  private worldPos = new MockVec3(0, 0, 0);
  private localPos = new MockVec3(0, 0, 0);
  private worldRot = MockQuat.quatIdentity();
  private localRot = MockQuat.quatIdentity();
  private localScale = new MockVec3(1, 1, 1);

  public getWorldPosition(): MockVec3 {
    return this.worldPos;
  }
  public setWorldPosition(p: MockVec3): void {
    this.worldPos = new MockVec3(p.x, p.y, p.z);
  }
  public getLocalPosition(): MockVec3 {
    return this.localPos;
  }
  public setLocalPosition(p: MockVec3): void {
    this.localPos = new MockVec3(p.x, p.y, p.z);
  }
  public getWorldRotation(): MockQuat {
    return this.worldRot;
  }
  public setWorldRotation(r: MockQuat): void {
    this.worldRot = r;
  }
  public getLocalRotation(): MockQuat {
    return this.localRot;
  }
  public setLocalRotation(r: MockQuat): void {
    this.localRot = r;
  }
  public getWorldScale(): MockVec3 {
    return this.localScale;
  }
  public getLocalScale(): MockVec3 {
    return this.localScale;
  }
  public setLocalScale(s: MockVec3): void {
    this.localScale = new MockVec3(s.x, s.y, s.z);
  }
}

export class MockMeshBuilder {
  public topology = 0;
  public indexType = 0;
  private vertCount = 0;
  private idxCount = 0;
  private readonly mesh = { name: "ProceduralMesh" };

  public constructor(_layout: { name: string; components: number }[]) {}
  public appendVerticesInterleaved(verts: number[]): void {
    this.vertCount += verts.length / 3;
  }
  public appendIndices(indices: number[]): void {
    this.idxCount += indices.length;
  }
  public getVerticesCount(): number {
    return this.vertCount;
  }
  public getIndicesCount(): number {
    return this.idxCount;
  }
  public isValid(): boolean {
    return this.vertCount > 0;
  }
  public updateMesh(): void {}
  public getMesh(): { name: string } {
    return this.mesh;
  }
}

export class MockPass {
  public baseColor = new MockVec4(1, 1, 1, 1);
  public blendMode = 0;
  public depthTest = true;
  public depthWrite = true;
  public twoSided = false;
}

export class MockMaterial {
  public name = "MockMaterial";
  public readonly mainPass = new MockPass();
  public clone(): MockMaterial {
    return new MockMaterial();
  }
}

export class MockBoxShape {
  public size = new MockVec3(1, 1, 1);
}

export class MockShape {
  public static createBoxShape(): MockBoxShape {
    return new MockBoxShape();
  }
}

export class MockComponent {
  public enabled = true;
  protected owner: MockSceneObject;

  public constructor(owner: MockSceneObject) {
    this.owner = owner;
  }
  public getSceneObject(): MockSceneObject {
    return this.owner;
  }
  public getTransform(): MockTransform {
    return this.owner.getTransform();
  }
  public destroy(): void {}
}

export class MockRenderMeshVisual extends MockComponent {
  public mesh: { name: string } | null = null;
  public mainMaterial: MockMaterial | null = null;
  public mainPass = new MockPass();
  public static getTypeName(): string {
    return "Component.RenderMeshVisual";
  }
}

export class MockText3D extends MockComponent {
  public text = "";
  public size = 1;
  public mainMaterial: MockMaterial | null = null;
  public static getTypeName(): string {
    return "Component.Text3D";
  }
}

export class MockColliderComponent extends MockComponent {
  public shape: MockBoxShape = new MockBoxShape();
  public intangible = false;
  public static getTypeName(): string {
    return "Physics.ColliderComponent";
  }
}

export class MockAudioComponent extends MockComponent {
  public audioTrack: { name: string } | null = null;
  public volume = 1;
  public readonly spatialAudio = {
    enabled: false,
    positionEffect: { enabled: false },
    distanceEffect: { enabled: false, minDistance: 0, maxDistance: 100 },
  };
  public playCalls = 0;
  public playing = false;

  public play(_loops: number): void {
    this.playCalls += 1;
    this.playing = true;
  }
  public stop(_fade: boolean): void {
    this.playing = false;
  }
  public isPlaying(): boolean {
    return this.playing;
  }
  public static getTypeName(): string {
    return "Component.AudioComponent";
  }
}

export class MockInteractable extends MockComponent {
  private readonly listeners: ((event: { interactable: MockInteractable }) => void)[] =
    [];

  public readonly onTriggerEnd = {
    add: (cb: (event: { interactable: MockInteractable }) => void) => {
      this.listeners.push(cb);
      return () => {
        const idx = this.listeners.indexOf(cb);
        if (idx >= 0) {
          this.listeners.splice(idx, 1);
        }
      };
    },
    remove: (cb: (event: { interactable: MockInteractable }) => void) => {
      const idx = this.listeners.indexOf(cb);
      if (idx >= 0) {
        this.listeners.splice(idx, 1);
      }
    },
  };

  public readonly onInteractorTriggerEnd = this.onTriggerEnd;

  public simulateTrigger(): void {
    for (let i = 0; i < this.listeners.length; i++) {
      this.listeners[i]!({ interactable: this });
    }
  }

  public static getTypeName(): string {
    return "SIK.Interactable";
  }
}

export class MockSceneEvent {
  public enabled = true;
  public callback: ((e: MockSceneEvent) => void) | null = null;
  public delaySec = 0;

  public bind(cb: (e: MockSceneEvent) => void): void {
    this.callback = cb;
  }
  public reset(delaySec: number): void {
    this.delaySec = delaySec;
  }
}

export class MockSceneObject {
  public name: string;
  public enabled = true;
  private parent: MockSceneObject | null = null;
  private readonly children: MockSceneObject[] = [];
  private readonly transform = new MockTransform();
  private readonly components = new Map<string, MockComponent>();

  public constructor(name: string) {
    this.name = name;
  }

  public getTransform(): MockTransform {
    return this.transform;
  }
  public getParent(): MockSceneObject | null {
    return this.parent;
  }
  public setParent(parent: MockSceneObject | null): void {
    this.parent = parent;
    if (parent !== null) {
      parent.children.push(this);
    }
  }
  public getChildrenCount(): number {
    return this.children.length;
  }
  public getChild(index: number): MockSceneObject {
    return this.children[index]!;
  }
  public destroy(): void {}

  public createComponent(typeName: string): MockComponent {
    let comp: MockComponent;
    if (typeName === MockRenderMeshVisual.getTypeName()) {
      comp = new MockRenderMeshVisual(this);
    } else if (typeName === MockAudioComponent.getTypeName()) {
      comp = new MockAudioComponent(this);
    } else if (typeName === MockColliderComponent.getTypeName()) {
      comp = new MockColliderComponent(this);
    } else if (typeName === MockText3D.getTypeName()) {
      comp = new MockText3D(this);
    } else if (typeName === MockInteractable.getTypeName()) {
      comp = new MockInteractable(this);
    } else {
      comp = new MockComponent(this);
    }
    this.components.set(typeName, comp);
    return comp;
  }

  public getComponent(typeName: string): MockComponent | null {
    return this.components.get(typeName) ?? null;
  }
}

export class MockBaseScriptComponent {
  public enabled = true;
  public sceneObject: MockSceneObject = new MockSceneObject("ScriptHost");
  public readonly events: MockSceneEvent[] = [];

  public getSceneObject(): MockSceneObject {
    return this.sceneObject;
  }
  public getTransform(): MockTransform {
    return this.sceneObject.getTransform();
  }
  public createEvent(_eventType: string): MockSceneEvent {
    const evt = new MockSceneEvent();
    this.events.push(evt);
    return evt;
  }
  public removeEvent(_event: MockSceneEvent): void {}
  public destroy(): void {}
  public static getTypeName(): string {
    return this.name;
  }
}

export interface MockRuntimeControls {
  createdObjects: MockSceneObject[];
  printedLogs: string[];
  setTimeSec: (t: number) => void;
  setDeltaTimeSec: (dt: number) => void;
  setEditorMode: (isEditor: boolean) => void;
}

export function installLensStudioMockRuntime(): MockRuntimeControls {
  const createdObjects: MockSceneObject[] = [];
  const printedLogs: string[] = [];
  let simTime = 0;
  let simDt = 1 / 60;
  let editorMode = true;

  const g = globalThis as Record<string, unknown>;
  g["component"] = () => {};
  g["input"] = () => {};
  g["allowUndefined"] = () => {};
  g["vec3"] = MockVec3;
  g["vec4"] = MockVec4;
  g["quat"] = MockQuat;
  g["MeshBuilder"] = MockMeshBuilder;
  g["MeshTopology"] = { Triangles: 0, Lines: 4 };
  g["MeshIndexType"] = { None: 0, UInt16: 1 };
  g["BlendMode"] = { Normal: 0, Add: 7 };
  g["Shape"] = MockShape;
  g["RenderMeshVisual"] = MockRenderMeshVisual;
  g["AudioComponent"] = MockAudioComponent;
  g["ColliderComponent"] = MockColliderComponent;
  g["Text3D"] = MockText3D;
  g["BaseScriptComponent"] = MockBaseScriptComponent;
  g["HitTestSessionOptions"] = { create: () => ({ filter: false }) };
  g["getTime"] = () => simTime;
  g["getDeltaTime"] = () => simDt;
  g["isNull"] = (v: unknown) => v === null || v === undefined;
  g["print"] = (msg: unknown) => {
    printedLogs.push(String(msg));
  };
  g["global"] = {
    scene: {
      createSceneObject: (name: string) => {
        const obj = new MockSceneObject(name);
        createdObjects.push(obj);
        return obj;
      },
      getRootObjectsCount: () => createdObjects.length,
      getRootObject: (i: number) => createdObjects[i],
    },
    deviceInfoSystem: {
      isEditor: () => editorMode,
      isSpectacles: () => !editorMode,
    },
  };

  return {
    createdObjects,
    printedLogs,
    setTimeSec: (t: number) => {
      simTime = t;
    },
    setDeltaTimeSec: (dt: number) => {
      simDt = dt;
    },
    setEditorMode: (isEditor: boolean) => {
      editorMode = isEditor;
    },
  };
}
