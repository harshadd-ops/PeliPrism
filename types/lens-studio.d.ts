/**
 * Ambient TypeScript declarations for Snap Lens Studio 5.23.2, SIK, and Leaf.lspkg.
 * Kept strictly OUTSIDE Assets/ so Lens Studio uses its own built-in StudioLib.d.ts
 * while Node tsc --noEmit and ESLint typecheck StandIn/, Adapters/, and Assets/Tests/.
 */

declare function component<T extends typeof BaseScriptComponent>(
  target: T,
  context: ClassDecoratorContext<T>,
): void;

declare function input(
  typeOverride?: string,
  defaultInitializerOverride?: string,
): (target: undefined, context: ClassFieldDecoratorContext) => void;
declare function input(
  target: undefined,
  context: ClassFieldDecoratorContext,
): void;

declare function allowUndefined(
  target: undefined,
  context: ClassFieldDecoratorContext,
): void;

declare class TypeName<Tp extends Component> extends String {
  private ["__TypeName__"]: void;
}

declare class vec2 {
  x: number;
  y: number;
  constructor(x: number, y: number);
  static zero(): vec2;
}

declare class vec3 {
  x: number;
  y: number;
  z: number;
  constructor(x: number, y: number, z: number);
  static zero(): vec3;
  static one(): vec3;
  static up(): vec3;
  static forward(): vec3;
  static back(): vec3;
  static right(): vec3;
}

declare class vec4 {
  x: number;
  y: number;
  z: number;
  w: number;
  constructor(x: number, y: number, z: number, w: number);
}

declare class quat {
  x: number;
  y: number;
  z: number;
  w: number;
  constructor(w: number, x: number, y: number, z: number);
  static quatIdentity(): quat;
  static angleAxis(angleRad: number, axis: vec3): quat;
  static lookAt(forward: vec3, up: vec3): quat;
  static fromEulerAngles(x: number, y: number, z: number): quat;
}

declare class ScriptObject {
  getTypeName(): string;
  isOfType(type: string): boolean;
  isSame(other: ScriptObject): boolean;
}

declare class Asset extends ScriptObject {
  name: string;
}

declare class AudioTrackAsset extends Asset {}

declare class RenderMesh extends Asset {}

declare enum BlendMode {
  Normal = 0,
  MultiplyLegacy = 1,
  AddLegacy = 2,
  Screen = 3,
  PremultipliedAlpha = 4,
  AlphaToCoverage = 5,
  Disabled = 6,
  Add = 7,
  AlphaTest = 8,
  ColoredGlass = 9,
  Multiply = 10,
  Min = 11,
  Max = 12,
  PremultipliedAlphaHardware = 13,
}

declare enum MeshTopology {
  Triangles = 0,
  TriangleStrip = 1,
  TriangleFan = 2,
  Points = 3,
  Lines = 4,
  LineStrip = 5,
}

declare enum MeshIndexType {
  None = 0,
  UInt16 = 1,
}

declare interface MeshAttributeLayout {
  name: string;
  components: number;
}

declare class MeshBuilder {
  constructor(layout: MeshAttributeLayout[]);
  topology: MeshTopology;
  indexType: MeshIndexType;
  appendVerticesInterleaved(verts: number[]): void;
  setVertexInterleaved(index: number, verts: number[]): void;
  appendIndices(indices: number[]): void;
  getVerticesCount(): number;
  getIndicesCount(): number;
  isValid(): boolean;
  updateMesh(): void;
  getMesh(): RenderMesh;
}

declare class Pass extends ScriptObject {
  baseColor: vec4;
  blendMode: BlendMode;
  depthTest: boolean;
  depthWrite: boolean;
  twoSided: boolean;
}

declare class Material extends Asset {
  readonly mainPass: Pass;
  clone(): Material;
}

declare class Transform extends ScriptObject {
  readonly forward: vec3;
  readonly back: vec3;
  readonly up: vec3;
  readonly down: vec3;
  readonly right: vec3;
  readonly left: vec3;
  getWorldPosition(): vec3;
  setWorldPosition(position: vec3): void;
  getLocalPosition(): vec3;
  setLocalPosition(position: vec3): void;
  getWorldRotation(): quat;
  setWorldRotation(rotation: quat): void;
  getLocalRotation(): quat;
  setLocalRotation(rotation: quat): void;
  getWorldScale(): vec3;
  setWorldScale(scale: vec3): void;
  getLocalScale(): vec3;
  setLocalScale(scale: vec3): void;
}

declare class Component extends ScriptObject {
  enabled: boolean;
  getSceneObject(): SceneObject;
  getTransform(): Transform;
  destroy(): void;
}

declare class Camera extends Component {
  static getTypeName(): TypeName<Camera>;
}

declare class RenderMeshVisual extends Component {
  mesh: RenderMesh | null;
  mainMaterial: Material | null;
  mainPass: Pass;
  static getTypeName(): TypeName<RenderMeshVisual>;
}

declare class Text3D extends Component {
  text: string;
  size: number;
  mainMaterial: Material | null;
  static getTypeName(): TypeName<Text3D>;
}

declare class Shape extends ScriptObject {
  static createBoxShape(): BoxShape;
}

declare class BoxShape extends Shape {
  size: vec3;
}

declare class ColliderComponent extends Component {
  shape: Shape;
  intangible: boolean;
  static getTypeName(): TypeName<ColliderComponent>;
}

declare class PositionEffect extends ScriptObject {
  enabled: boolean;
}

declare class DistanceEffect extends ScriptObject {
  enabled: boolean;
  minDistance: number;
  maxDistance: number;
}

declare class SpatialAudio extends ScriptObject {
  enabled: boolean;
  readonly positionEffect: PositionEffect;
  readonly distanceEffect: DistanceEffect;
}

declare class AudioComponent extends Component {
  audioTrack: AudioTrackAsset | null;
  volume: number;
  readonly spatialAudio: SpatialAudio;
  play(loops: number): void;
  stop(fade: boolean): void;
  isPlaying(): boolean;
  static getTypeName(): TypeName<AudioComponent>;
}

declare class SceneEvent extends ScriptObject {
  enabled: boolean;
  bind(callback: (eventData: SceneEvent) => void): void;
}

declare class UpdateEvent extends SceneEvent {
  getDeltaTime(): number;
}

declare class DelayedCallbackEvent extends SceneEvent {
  reset(delaySeconds: number): void;
}

declare interface EventNameMap {
  UpdateEvent: UpdateEvent;
  LateUpdateEvent: UpdateEvent;
  OnStartEvent: SceneEvent;
  OnDestroyEvent: SceneEvent;
  DelayedCallbackEvent: DelayedCallbackEvent;
}

declare class DeviceTracking extends Component {
  static getTypeName(): TypeName<DeviceTracking>;
}

declare interface ComponentNameMap {
  "Component.Camera": Camera;
  "Component.DeviceTracking": DeviceTracking;
  "Component.RenderMeshVisual": RenderMeshVisual;
  "Component.AudioComponent": AudioComponent;
  "Component.Text3D": Text3D;
  "Physics.ColliderComponent": ColliderComponent;
}

declare class SceneObject extends ScriptObject {
  name: string;
  enabled: boolean;
  getTransform(): Transform;
  getParent(): SceneObject | null;
  setParent(parent: SceneObject | null): void;
  getChildrenCount(): number;
  getChild(index: number): SceneObject;
  destroy(): void;
  getComponent<K extends keyof ComponentNameMap>(
    componentType: K,
  ): ComponentNameMap[K] | null;
  getComponent<T extends Component>(componentType: TypeName<T>): T | null;
  getComponents<T extends Component>(
    componentType: TypeName<T> | keyof ComponentNameMap,
  ): T[];
  createComponent<K extends keyof ComponentNameMap>(
    componentType: K,
  ): ComponentNameMap[K];
  createComponent<T extends Component>(componentType: TypeName<T>): T;
  getComponentInDescendants<K extends keyof ComponentNameMap>(
    componentType: K,
  ): ComponentNameMap[K] | null;
  getComponentInDescendants<T extends Component>(
    componentType: TypeName<T>,
  ): T | null;
}

declare class ScriptComponent extends Component {
  sceneObject: SceneObject;
  createEvent<K extends keyof EventNameMap>(eventType: K): EventNameMap[K];
  removeEvent(event: SceneEvent): void;
}

declare abstract class BaseScriptComponent extends ScriptComponent {
  onAwake?(): void;
  static getTypeName<T extends typeof BaseScriptComponent>(
    this: T,
  ): TypeName<InstanceType<T>>;
}

declare class WorldQueryHitTestResult extends ScriptObject {
  readonly position: vec3;
  readonly normal: vec3;
}

declare class HitTestSessionOptions extends ScriptObject {
  filter: boolean;
  static create(): HitTestSessionOptions;
}

declare class HitTestSession extends ScriptObject {
  hitTest(
    rayStart: vec3,
    rayEnd: vec3,
    hitCallback: (hit: WorldQueryHitTestResult | null) => void,
  ): void;
  start(): void;
  stop(): void;
}

declare class WorldQueryModule extends Asset {
  createHitTestSession(): HitTestSession;
  createHitTestSessionWithOptions(
    options: HitTestSessionOptions,
  ): HitTestSession;
}

declare namespace global {
  const scene: {
    createSceneObject(name: string): SceneObject;
    getRootObjectsCount(): number;
    getRootObject(index: number): SceneObject;
  };
  const deviceInfoSystem: {
    isEditor(): boolean;
    isSpectacles(): boolean;
  };
}

declare function getTime(): number;
declare function getDeltaTime(): number;
declare function print(message: unknown): void;
declare function isNull(value: unknown): boolean;
declare function require(moduleName: "LensStudio:WorldQueryModule"): WorldQueryModule;
declare function require(moduleName: string): unknown;

declare module "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable" {
  export interface InteractorEvent {
    interactable: Interactable;
  }

  export interface PublicEvent<T> {
    add(callback: (event: T) => void): () => void;
    remove(callback: (event: T) => void): void;
  }

  export class Interactable extends BaseScriptComponent {
    readonly onTriggerEnd: PublicEvent<InteractorEvent>;
    readonly onInteractorTriggerEnd: PublicEvent<InteractorEvent>;
    static getTypeName(): TypeName<Interactable>;
  }
}

declare module "Leaf.lspkg/Scenarios/scenario/ScenarioConfig" {
  export interface ScenarioConfig {
    parameters?: Record<string, string>;
  }
}

declare module "Leaf.lspkg/Scenarios/scenario/Scenario" {
  import type { ScenarioConfig } from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig";
  export abstract class Scenario extends BaseScriptComponent {
    abstract run(config?: ScenarioConfig): Promise<void>;
  }
}

declare module "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata" {
  import type { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
  export interface ScenarioMetadata {
    id: string;
    typename: TypeName<Scenario>;
    parameters?: Record<string, string>;
  }
}

declare module "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator" {
  import type { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata";
  export function scenariosIndex(
    target: undefined,
    context: ClassFieldDecoratorContext<unknown, ScenarioMetadata[]>,
  ): void;
}

declare module "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor" {
  import type { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
  export interface TriggerConfig {
    resetOnComplete?: boolean;
  }
  export class DefaultLeafInteractor {
    constructor(interactorName?: string);
    trigger(target: Interactable, config?: TriggerConfig): Promise<void>;
    hover(target: Interactable, durationMs?: number): Promise<void>;
    drag(target: Interactable, delta: vec3, durationMs?: number): Promise<void>;
  }
}

declare module "Leaf.lspkg/Utils/common/Expect" {
  export interface LeafExpectation {
    readonly not: LeafExpectation;
    toBe(expected: unknown): void;
    toEqual(expected: unknown): void;
    toBeNull(): void;
    toBeGreaterThan(expected: number): void;
    toBeLessThan(expected: number): void;
    toBeCloseTo(expected: number, numDigits?: number): void;
    toBeTruthy(): void;
    toBeFalsy(): void;
  }
  export function expect(value: unknown, message?: string): LeafExpectation;
}

declare module "Leaf.lspkg/Utils/common/Utils" {
  export function nextFrame(): Promise<void>;
  export function sleep(ms: number): Promise<void>;
}
