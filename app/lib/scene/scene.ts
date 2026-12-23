// One 3D scene for every world: a camera, depth, real light levels and a soft glow at the end.
// Positions are ordinary numbers in whatever unit a world likes. They are measured from the eye
// before they reach the graphics card, so a ship beside a planet stays steady.

import { createNoiseTexture, createPass, createProgram, createTarget, disposeTarget, setUniforms, type Pass, type Target, type Uniforms } from "./gl.ts";
import { createEarthMap } from "./earth-map.ts";
import * as glsl from "./glsl.ts";
import type { Mesh } from "./mesh.ts";
import { add, cross, dot, length, normalize, scale, sub, type Vec3 } from "./vector.ts";

export type Color = readonly [red: number, green: number, blue: number];

export interface Camera {
  readonly eye: Vec3;
  readonly right: Vec3;
  readonly up: Vec3;
  readonly ahead: Vec3;
  /** 1 is a wide view, 3 is a long lens. */
  readonly focal: number;
  /** Moves the middle of the picture, so panels do not cover it. From -1 to 1. */
  readonly shift: readonly [number, number];
}

export function lookFrom(eye: Vec3, target: Vec3, focal = 1.6, shift: readonly [number, number] = [0, 0], roll = 0): Camera {
  const ahead = normalize(sub(target, eye));
  const flat = normalize(cross(ahead, Math.abs(ahead[1]) > .9995 ? [0, 0, -1] : [0, 1, 0]));
  const top = cross(flat, ahead);
  const c = Math.cos(roll), s = Math.sin(roll);
  return { eye, ahead, focal, shift, right: add(scale(flat, c), scale(top, s)), up: sub(scale(top, c), scale(flat, s)) };
}

export type BallKind = "earth" | "moon" | "star" | "planet" | "dark" | "glass" | "cells";
export interface Ball {
  readonly at: Vec3;
  readonly radius: number;
  /** Direction towards the sunlight. */
  readonly sun?: Vec3;
  readonly tint?: Color;
  readonly spin?: number;
  readonly tilt?: number;
  readonly clouds?: number;
  readonly power?: number;
}
export interface Line {
  readonly color: Color;
  readonly width?: number;
  readonly power?: number;
  /** Strength at the start and the end of the line. */
  readonly fade?: readonly [number, number];
  readonly dash?: number;
  /** How much still shows through solid things in front. */
  readonly behind?: number;
  /** A colour for each point, instead of one for the whole line. */
  readonly colors?: (index: number, count: number) => readonly [number, number, number, number];
}
export interface Pose { readonly at: Vec3; readonly size?: number; readonly forward?: Vec3; readonly up?: Vec3 }
export interface Solid extends Pose { readonly sun: Vec3; readonly fill?: Color; readonly fillWay?: Vec3; readonly power?: number }
export interface LandLook extends Pose {
  /** Up to eight hills, slopes and waves, in the form the shader reads. */
  readonly features: readonly Readonly<{ a: readonly number[]; b: readonly number[] }>[];
  readonly pulse: boolean;
  readonly time: number;
  readonly pivot: readonly [number, number];
  /** How tall one unit of height is drawn, and how low the block reaches. */
  readonly rise: number;
  readonly base: number;
  readonly sun?: Vec3;
  readonly lamp: Vec3;
  readonly ghost?: boolean;
  /** Slide x, slide y, turn, wait. */
  readonly shift?: readonly [number, number, number, number];
  readonly fade?: number;
}
export interface Sheet extends Pose {
  readonly low: Color;
  readonly high: Color;
  readonly lines: readonly [number, number];
  readonly glass?: boolean;
  readonly fade?: number;
  readonly flow?: number;
  readonly sun?: Vec3;
  readonly band?: readonly [from: number, to: number, strength: number];
  /** Fades a flat net out towards its corners. */
  readonly edge?: number;
}
export interface Hole {
  readonly at: Vec3;
  /** The size of the horizon, in the scene's own units. */
  readonly radius: number;
  readonly disk?: number;
  /** The direction the disk's axis points. */
  readonly axis?: Vec3;
  readonly time: number;
  readonly sky?: number;
  /** 0 hovers, 1 falls freely from far away. Needed when the eye is close to or inside the horizon. */
  readonly fall?: number;
  readonly steps?: number;
  /** Lets you see things inside the horizon, for pictures that explain it. */
  readonly open?: boolean;
}

/** Many short strokes of light, drawn together. */
export class Streaks {
  readonly data: Float32Array;
  count = 0;
  constructor(readonly room: number) { this.data = new Float32Array(room * 14); }
  clear(): void { this.count = 0; }
  add(from: Vec3, to: Vec3, color: Color, start: number, end: number): void {
    if (this.count >= this.room) return;
    const { data } = this, i = this.count * 14;
    data[i] = from[0]; data[i + 1] = from[1]; data[i + 2] = from[2]; data[i + 3] = to[0]; data[i + 4] = to[1]; data[i + 5] = to[2];
    data[i + 6] = data[i + 10] = color[0]; data[i + 7] = data[i + 11] = color[1]; data[i + 8] = data[i + 12] = color[2];
    data[i + 9] = start; data[i + 13] = end;
    this.count += 1;
  }
}

/** Points of light. Each holds x, y, z, size (pixels, or scene units when negative), red, green, blue, strength. */
export class Dust {
  readonly data: Float32Array;
  count = 0;
  constructor(readonly room: number) { this.data = new Float32Array(room * 8); }
  clear(): void { this.count = 0; }
  add(at: Vec3, size: number, color: Color, strength = 1): void {
    if (this.count >= this.room) return;
    const { data } = this, i = this.count * 8;
    data[i] = at[0]; data[i + 1] = at[1]; data[i + 2] = at[2]; data[i + 3] = size;
    data[i + 4] = color[0]; data[i + 5] = color[1]; data[i + 6] = color[2]; data[i + 7] = strength;
    this.count += 1;
  }
}

const CORNERS = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
const LINE_CORNERS = new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]);
const DAY: Vec3 = normalize([-.72, .28, .64]);
const WHITE: Color = [1, 1, 1];

interface Loaded { readonly vao: WebGLVertexArrayObject; readonly vertices: WebGLBuffer; readonly indices: WebGLBuffer; readonly count: number }
type Program = Readonly<{ program: WebGLProgram; units: ReadonlyMap<string, number> }>;

export class Scene {
  readonly software: boolean;
  width = 1;
  height = 1;
  /** Device pixels for one CSS pixel. */
  ratio = 1;
  camera: Camera = lookFrom([0, 0, 5], [0, 0, 0]);
  exposure = 1;

  private readonly gl: WebGL2RenderingContext;
  private readonly bright: boolean;
  private readonly programs = new Map<string, Program>();
  private readonly passes = new Map<string, Pass>();
  private readonly meshes = new Map<Mesh, Loaded>();
  private readonly noise: WebGLTexture;
  private readonly galaxy: WebGLTexture;
  private earth: WebGLTexture | null = null;
  private gas: WebGLTexture | null = null;
  private readonly ballVao: WebGLVertexArrayObject;
  private readonly lineVao: WebGLVertexArrayObject;
  private readonly lineBuffer: WebGLBuffer;
  private readonly dustVao: WebGLVertexArrayObject;
  private readonly dustBuffer: WebGLBuffer;
  private readonly buffers: WebGLBuffer[] = [];
  private lineData = new Float32Array(16 * 512);
  private samples: { framebuffer: WebGLFramebuffer; color: WebGLRenderbuffer; depth: WebGLRenderbuffer } | null = null;
  private image: Target | null = null;
  private history: [Target, Target] | null = null;
  private down: Target[] = [];
  private up: Target[] = [];
  private later: (() => void)[] = [];
  private lastPose = "";
  private frame = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL 2 is not available.");
    this.gl = gl;
    this.bright = Boolean(gl.getExtension("EXT_color_buffer_float"));
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    this.software = /swiftshader|software|llvmpipe|basic render/iu.test(info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "");
    this.noise = this.makeNoise();
    this.ballVao = this.makeVao([[0, 2, 0, 0, 0]], CORNERS);
    this.lineBuffer = this.makeBuffer();
    this.lineVao = this.makeVao([[0, 2, 0, 0, 0]], LINE_CORNERS);
    [3, 3, 4, 4, 2].reduce((offset, size, index) => { this.point(index + 1, size, 64, offset * 4, 1); return offset + size; }, this.use(this.lineBuffer));
    this.dustBuffer = this.makeBuffer();
    this.dustVao = gl.createVertexArray()!;
    gl.bindVertexArray(this.dustVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dustBuffer);
    this.point(0, 4, 32, 0, 0);
    this.point(1, 4, 32, 16, 0);
    gl.bindVertexArray(null);
    this.galaxy = this.paintGalaxy();
  }

  /** Starts a new picture. */
  begin(cssWidth: number, cssHeight: number, ratio: number, camera: Camera): void {
    const { gl, canvas } = this;
    const width = Math.max(2, Math.round(cssWidth * ratio)), height = Math.max(2, Math.round(cssHeight * ratio));
    this.ratio = ratio;
    this.camera = camera;
    this.frame += 1;
    this.later = [];
    if (canvas.width !== width || canvas.height !== height || !this.image) this.resize(width, height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.samples!.framebuffer);
    gl.viewport(0, 0, width, height);
    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 1);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }

  sky(power = 1): void {
    this.state(false, false, false);
    this.fill("sky", glsl.SKY_FRAGMENT, { uBright: power });
  }

  ball(kind: BallKind, { at, radius, sun = DAY, tint = WHITE, spin = 0, tilt = 0, clouds = 0, power = 1 }: Ball): void {
    const centre = this.toEye(at), away = length(centre), { gl } = this;
    const reach = kind === "star" ? 5 : kind === "dark" ? 1.9 : kind === "cells" ? 1.5 : 1.004;
    const sources = { earth: glsl.EARTH_FRAGMENT, moon: glsl.MOON_FRAGMENT, star: glsl.STAR_FRAGMENT, planet: glsl.PLANET_FRAGMENT, dark: glsl.DARK_FRAGMENT, glass: glsl.GLASS_FRAGMENT, cells: glsl.CELLS_FRAGMENT };
    const uniforms = { uSun: sun, uTint: tint, uPose: [spin, tilt, clouds, this.clock], uRadius: radius, uPower: power, uCentre: centre };
    const paint = (name: string, source: string, size: number, solid: boolean) => {
      this.state(true, solid, true);
      const { program } = this.program(name, glsl.BALL_VERTEX, source);
      if (name === "earth") this.texture(program, "uMap", this.earthMap());
      gl.bindVertexArray(this.ballVao);
      this.uniforms(program, { ...uniforms, ...this.cover(centre, away, radius * size) });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const solid = kind === "earth" || kind === "moon" || kind === "planet";
    if (solid) paint(kind, sources[kind], reach, true);
    else this.later.push(() => paint(kind, sources[kind], reach, kind !== "glass"));
    if (kind === "earth") this.later.push(() => paint("air", glsl.AIR_FRAGMENT, 1.05, false));
  }

  /** Draws a path through a list of points. */
  line(points: readonly Vec3[], { color, width = 3.2, power = 1, fade = [1, 1], dash = 0, behind = 0, colors }: Line): void {
    if (points.length < 2) return;
    this.later.push(() => {
      const count = points.length - 1, { eye } = this.camera;
      if (this.lineData.length < count * 16) this.lineData = new Float32Array(count * 32);
      const data = this.lineData;
      let travelled = 0, index = 0;
      const strength = (at: number) => fade[0] + (fade[1] - fade[0]) * at / count;
      for (let i = 0; i < count; i += 1) {
        const a = points[i]!, b = points[i + 1]!;
        const step = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const ca = colors ? colors(i, count + 1) : [color[0], color[1], color[2], strength(i)];
        const cb = colors ? colors(i + 1, count + 1) : [color[0], color[1], color[2], strength(i + 1)];
        data[index] = a[0] - eye[0]; data[index + 1] = a[1] - eye[1]; data[index + 2] = a[2] - eye[2];
        data[index + 3] = b[0] - eye[0]; data[index + 4] = b[1] - eye[1]; data[index + 5] = b[2] - eye[2];
        for (let part = 0; part < 4; part += 1) {
          const lift = part < 3 ? power : 1;
          data[index + 6 + part] = ca[part]! * lift; data[index + 10 + part] = cb[part]! * lift;
        }
        data[index + 14] = travelled; data[index + 15] = travelled + step;
        travelled += step; index += 16;
      }
      this.drawSegments(count, width, dash, behind);
    });
  }

  private drawSegments(count: number, width: number, dash: number, behind: number): void {
    const { gl } = this;
    this.state(true, false, true);
    const { program } = this.program("line", glsl.LINE_VERTEX, glsl.LINE_FRAGMENT);
    gl.bindVertexArray(this.lineVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.lineData.subarray(0, count * 16), gl.STREAM_DRAW);
    this.uniforms(program, { uWidth: width * this.ratio, uDash: dash, uHidden: 1 });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    if (behind <= 0) return;
    gl.depthFunc(gl.GREATER);
    this.uniforms(program, { uHidden: behind });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    gl.depthFunc(gl.LEQUAL);
  }

  streaks(strokes: Streaks, width = 2.4, behind = 0): void {
    if (!strokes.count) return;
    this.later.push(() => {
      const { eye } = this.camera, count = strokes.count;
      if (this.lineData.length < count * 16) this.lineData = new Float32Array(count * 32);
      const data = this.lineData, from = strokes.data;
      for (let i = 0; i < count; i += 1) {
        const a = i * 16, b = i * 14;
        for (let part = 0; part < 6; part += 1) data[a + part] = from[b + part]! - eye[part % 3]!;
        for (let part = 6; part < 14; part += 1) data[a + part] = from[b + part]!;
        data[a + 14] = 0; data[a + 15] = 1;
      }
      this.drawSegments(count, width, 0, behind);
    });
  }

  /** With `through`, the lights shine through solid things in front of them. */
  dust(cloud: Dust, origin: Vec3 = [0, 0, 0], through = false): void {
    if (!cloud.count) return;
    this.later.push(() => {
      const { gl } = this;
      this.state(true, false, !through);
      const { program } = this.program("dust", glsl.DUST_VERTEX, glsl.DUST_FRAGMENT);
      gl.bindVertexArray(this.dustVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dustBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, cloud.data.subarray(0, cloud.count * 8), gl.STREAM_DRAW);
      this.uniforms(program, { uOrigin: this.toEye(origin), uDot: this.ratio });
      gl.drawArrays(gl.POINTS, 0, cloud.count);
    });
  }

  /** A single soft light. */
  glow(at: Vec3, size: number, color: Color, strength = 1, through = false): void {
    const one = new Dust(1);
    one.add([0, 0, 0], size, color, strength);
    this.dust(one, at, through);
  }

  solid(mesh: Mesh, { sun, fill = [.1, .12, .2], fillWay = [0, -1, 0], power = 1, ...pose }: Solid): void {
    this.state(false, true, true);
    const { program } = this.program("solid", glsl.SOLID_VERTEX, glsl.SOLID_FRAGMENT);
    this.uniforms(program, { ...this.pose(pose), uSun: normalize(sun), uFill: fill, uFillWay: normalize(fillWay), uPower: power });
    this.drawMesh(mesh);
  }

  sheet(mesh: Mesh, { low, high, lines, glass = false, fade = 1, flow = 0, sun = DAY, band = [0, 0, 0], edge = 0, ...pose }: Sheet): void {
    const paint = () => {
      this.state(glass, !glass, true);
      const { program } = this.program("sheet", glsl.SHEET_VERTEX, glsl.SHEET_FRAGMENT);
      this.uniforms(program, { ...this.pose(pose), uLow: low, uHigh: high, uLines: lines, uGlass: glass ? 1 : 0, uFade: fade, uFlow: flow, uSun: normalize(sun), uBand: [...band, edge] });
      this.drawMesh(mesh);
    };
    if (glass) this.later.unshift(paint); else paint();
  }

  /** A landscape of heights. With `ghost` it is a glass copy that glows red where it no longer fits the land. */
  land(mesh: Mesh, { features, pulse, time, pivot, rise, base, sun = DAY, lamp, ghost = false, shift = [0, 0, 0, 0], fade = 1, ...pose }: LandLook): void {
    const a = new Array<number>(32).fill(0), b = new Array<number>(32).fill(0);
    features.forEach((feature, index) => { feature.a.forEach((value, part) => { a[index * 4 + part] = value; }); feature.b.forEach((value, part) => { b[index * 4 + part] = value; }); });
    const paint = (power: number) => {
      const { program } = this.program("land", glsl.LAND_VERTEX, glsl.LAND_FRAGMENT);
      this.uniforms(program, { ...this.pose(pose), uA: a, uB: b, uCount: features.length, uPulse: pulse ? 1 : 0, uTime: time, uPivot: pivot, uShift: shift, uRise: rise, uBase: base, uSun: normalize(sun), uLamp: this.toEye(lamp), uGhost: ghost ? 1 : 0, uFade: power });
      this.drawMesh(mesh);
    };
    if (!ghost) { this.state(false, true, true); paint(1); return; }
    this.later.unshift(() => {
      const { gl } = this;
      this.state(true, false, true); paint(fade);
      gl.depthFunc(gl.GREATER); paint(fade * .3); gl.depthFunc(gl.LEQUAL);
    });
  }

  /** One slice of curved space, drawn as a tiled disc. Slices are laid down in the order they are called. */
  disc(mesh: Mesh, { fade, flow, age, ...pose }: Pose & Readonly<{ fade: number; flow: number; age: number }>): void {
    this.later.push(() => {
      this.state(true, false, true);
      const { program } = this.program("disc", glsl.SHEET_VERTEX, glsl.DISC_FRAGMENT);
      this.uniforms(program, { ...this.pose(pose), uFade: fade, uFlow: flow, uAge: age });
      this.drawMesh(mesh);
    });
  }

  /** The sky as it looks around a black hole. Call it instead of sky(), before anything else. */
  hole({ at, radius, disk = 1, axis = [0, 1, 0], time, sky = 1, fall = 0, steps = 260, open = false }: Hole): void {
    const { gl, camera, width, height } = this;
    const unit = radius / 2, top = normalize(axis);
    const side = normalize(cross(Math.abs(top[2]) > .9 ? [1, 0, 0] : [0, 0, 1], top)), front = cross(side, top);
    const from = scale(sub(camera.eye, at), 1 / unit), distance = Math.max(.05, length(from));
    const river = Math.sqrt(2 / distance), speed = Math.min(fall * river, fall >= 1 ? 9 : .995);
    const factor = fall >= 1 ? 1 : Math.sqrt(Math.max(1e-4, 1 - river * river) / (1 - speed * speed));
    const pose = [...from, ...camera.ahead, ...camera.up, camera.focal, ...camera.shift, fall].map((value) => value.toFixed(3)).join();
    const keep = this.lastPose ? (pose === this.lastPose ? .86 : .35) : 0;
    this.lastPose = pose;
    this.gas ??= createNoiseTexture(gl);
    this.history ??= [createTarget(gl, width, height, this.bright), createTarget(gl, width, height, this.bright)];
    const [past, next] = this.history, turn = this.frame % 16 + 1;
    const halton = (index: number, base: number) => { let f = 1, value = 0; for (let i = index; i > 0; i = Math.floor(i / base)) { f /= base; value += f * (i % base); } return value - .5; };
    gl.bindFramebuffer(gl.FRAMEBUFFER, next.framebuffer);
    this.state(false, false, false);
    this.fill("hole", glsl.HOLE_FRAGMENT, {
      uEye: [dot(from, side), dot(from, top), dot(from, front)], uTurnX: side, uTurnY: top, uTurnZ: front,
      uFall: [speed, factor], uJitter: [halton(turn, 2), halton(turn, 3)], uTime: time, uSteps: steps, uDisk: disk, uKeep: keep, uFrame: this.frame % 64, uBright: sky,
    }, { uGas: this.gas, uHistory: past.texture });
    this.history = [next, past];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.samples!.framebuffer);
    this.state(false, true, false);
    this.fill("backdrop", glsl.BACKDROP_FRAGMENT, { uCentre: this.toEye(at), uRadius: open ? 0 : radius }, { uImage: next.texture });
  }

  /** Forgets earlier frames of the traced sky, for when the view jumps. */
  jump(): void { this.lastPose = ""; }

  /** Adds the glow and puts the picture on the screen. */
  end(glow = .075): void {
    const { gl, width, height } = this;
    if (gl.isContextLost()) return;
    this.later.forEach((paint) => paint());
    this.later = [];
    gl.bindVertexArray(null);
    this.state(false, false, false);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.samples!.framebuffer);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.image!.framebuffer);
    gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    let source = this.image!;
    this.down.forEach((target, level) => {
      this.pass("shrink", glsl.SHRINK_FRAGMENT).draw(target, target.width, target.height, { uSize: [target.width, target.height], uTexel: [1 / source.width, 1 / source.height], uCut: level === 0 ? (this.bright ? .9 : .7) : 0 }, { uImage: source.texture });
      source = target;
    });
    for (let level = this.down.length - 2; level >= 0; level -= 1) {
      const target = this.up[level]!;
      this.pass("grow", glsl.GROW_FRAGMENT).draw(target, target.width, target.height, { uSize: [target.width, target.height], uTexel: [1 / source.width, 1 / source.height] }, { uImage: source.texture, uDetail: this.down[level]!.texture });
      source = target;
    }
    this.pass("finish", glsl.FINISH_FRAGMENT).draw(null, width, height, { uSize: [width, height], uFrame: this.frame % 97, uGlow: glow, uExposure: this.exposure }, { uImage: this.image!.texture, uBloom: source.texture });
  }

  /** Where a point lands on the screen in CSS pixels, or null when it is behind the eye. */
  place(at: Vec3): readonly [x: number, y: number, depth: number] | null {
    const { right, up, ahead, focal, shift } = this.camera, p = this.toEye(at), z = dot(p, ahead);
    if (z <= 1e-6) return null;
    const x = dot(p, right) * focal / (this.width / this.height) / z + shift[0], y = dot(p, up) * focal / z + shift[1];
    return [(x + 1) / 2 * this.width / this.ratio, (1 - y) / 2 * this.height / this.ratio, z];
  }

  /** Seconds, for things that move by themselves such as clouds and flames. */
  clock = 0;

  dispose(): void {
    const { gl } = this;
    this.clear();
    this.programs.forEach(({ program }) => gl.deleteProgram(program));
    this.passes.forEach((pass) => pass.dispose());
    this.meshes.forEach((mesh) => this.unload(mesh));
    this.buffers.forEach((buffer) => gl.deleteBuffer(buffer));
    [this.ballVao, this.lineVao, this.dustVao].forEach((vao) => gl.deleteVertexArray(vao));
    [this.noise, this.galaxy, this.earth, this.gas].forEach((texture) => gl.deleteTexture(texture));
  }

  private toEye(at: Vec3): Vec3 { return sub(at, this.camera.eye); }

  private pose({ at, size = 1, forward = [0, 0, -1], up = [0, 1, 0] }: Pose): Uniforms {
    // Models point along -z with +y up.
    const z = normalize(scale(forward, -1)), x = normalize(cross(Math.abs(dot(z, normalize(up))) > .999 ? [1, 0, 0] : up, z)), y = cross(z, x);
    return { uOrigin: this.toEye(at), uAxisX: scale(x, size), uAxisY: scale(y, size), uAxisZ: scale(z, size) };
  }

  /** The square that just covers a ball. When the eye is close, the whole screen. */
  private cover(centre: Vec3, away: number, radius: number): Uniforms {
    if (away < radius * 1.06) return { uWhole: 1, uAcross: [1, 0, 0], uAlong: [0, 1, 0] };
    const toward = scale(centre, 1 / away), size = radius / Math.sqrt(1 - (radius / away) ** 2) * 1.02 + away * 3 / this.height;
    const across = normalize(cross(toward, Math.abs(toward[1]) > .95 ? [1, 0, 0] : [0, 1, 0]));
    return { uWhole: size > away * 40 ? 1 : 0, uAcross: scale(across, size), uAlong: scale(cross(across, toward), size) };
  }

  private state(blend: boolean, writeDepth: boolean, testDepth: boolean): void {
    const { gl } = this;
    if (blend) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND);
    if (testDepth || writeDepth) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(testDepth ? gl.LEQUAL : gl.ALWAYS); } else gl.disable(gl.DEPTH_TEST);
    gl.depthMask(writeDepth);
  }

  private uniforms(program: WebGLProgram, values: Uniforms): void {
    const { right, up, ahead, focal, shift } = this.camera;
    setUniforms(this.gl, program, { uRight: right, uUp: up, uAhead: ahead, uLens: [focal, this.width / this.height, shift[0], shift[1]], uSize: [this.width, this.height], ...values });
  }

  private fill(name: string, fragment: string, values: Uniforms, textures: Readonly<Record<string, WebGLTexture>> = {}): void {
    const { gl } = this, { program } = this.program(name, glsl.BALL_VERTEX, fragment);
    Object.entries(textures).forEach(([key, texture]) => this.texture(program, key, texture));
    gl.bindVertexArray(this.ballVao);
    this.uniforms(program, { uWhole: 1, ...values });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private texture(program: WebGLProgram, name: string, texture: WebGLTexture): void {
    const { gl } = this, unit = { uMap: 2, uGas: 3, uHistory: 4, uImage: 5 }[name] ?? 6;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  }

  private program(name: string, vertex: string, fragment: string): Program {
    const { gl } = this;
    let known = this.programs.get(name);
    if (!known) { known = { program: createProgram(gl, vertex, fragment, ATTRIBUTES[name] ?? ATTRIBUTES.ball!), units: new Map() }; this.programs.set(name, known); }
    gl.useProgram(known.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_3D, this.noise);
    gl.uniform1i(gl.getUniformLocation(known.program, "uNoise"), 0);
    if (this.galaxy) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.galaxy);
      gl.uniform1i(gl.getUniformLocation(known.program, "uGalaxy"), 1);
    }
    return known;
  }

  private pass(name: string, source: string): Pass {
    let known = this.passes.get(name);
    if (!known) { known = createPass(this.gl, source); this.passes.set(name, known); }
    return known;
  }

  private drawMesh(mesh: Mesh): void {
    const { gl } = this;
    let loaded = this.meshes.get(mesh);
    if (!loaded) {
      if (this.meshes.size > 24) { const [oldest, old] = this.meshes.entries().next().value!; this.unload(old); this.meshes.delete(oldest); }
      const vao = gl.createVertexArray()!, vertices = gl.createBuffer()!, indices = gl.createBuffer()!;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
      const stride = (6 + mesh.extra) * 4;
      this.point(0, 3, stride, 0, 0); this.point(1, 3, stride, 12, 0); this.point(2, mesh.extra, stride, 24, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
      loaded = { vao, vertices, indices, count: mesh.indices.length };
      this.meshes.set(mesh, loaded);
    }
    gl.bindVertexArray(loaded.vao);
    gl.drawElements(gl.TRIANGLES, loaded.count, gl.UNSIGNED_INT, 0);
  }

  private unload({ vao, vertices, indices }: Loaded): void {
    this.gl.deleteVertexArray(vao); this.gl.deleteBuffer(vertices); this.gl.deleteBuffer(indices);
  }

  private makeBuffer(): WebGLBuffer { const buffer = this.gl.createBuffer()!; this.buffers.push(buffer); return buffer; }
  private use(buffer: WebGLBuffer): number { this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer); return 0; }
  private point(index: number, size: number, stride: number, offset: number, every: number): void {
    const { gl } = this;
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, stride, offset);
    gl.vertexAttribDivisor(index, every);
  }
  private makeVao(points: readonly (readonly [number, number, number, number, number])[], data: Float32Array<ArrayBuffer>): WebGLVertexArrayObject {
    const { gl } = this, vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.makeBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    points.forEach((point) => this.point(...point));
    return vao;
  }

  private makeNoise(): WebGLTexture {
    const { gl } = this, size = 64, pixels = new Uint8Array(size ** 3 * 4);
    let seed = 0x9e3779b9;
    for (let i = 0; i < pixels.length; i += 1) { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; pixels[i] = seed >>> 24; }
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_3D, texture);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, size, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, key, gl.REPEAT);
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, key, gl.LINEAR);
    return texture;
  }

  private paintGalaxy(): WebGLTexture {
    const { gl } = this, size = this.software ? 256 : 768, texture = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, texture);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 1, this.bright ? gl.RGBA16F : gl.RGBA8, size, size);
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_CUBE_MAP, key, gl.LINEAR);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_CUBE_MAP, key, gl.CLAMP_TO_EDGE);
    const framebuffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, size, size);
    this.state(false, false, false);
    const { program } = this.program("galaxy", glsl.BALL_VERTEX, glsl.GALAXY_FRAGMENT);
    gl.bindVertexArray(this.ballVao);
    const faces: readonly (readonly [Vec3, Vec3, Vec3])[] = [
      [[0, 0, -1], [0, -1, 0], [1, 0, 0]], [[0, 0, 1], [0, -1, 0], [-1, 0, 0]],
      [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, -1, 0]],
      [[1, 0, 0], [0, -1, 0], [0, 0, 1]], [[-1, 0, 0], [0, -1, 0], [0, 0, -1]],
    ];
    faces.forEach(([x, y, z], face) => {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, texture, 0);
      setUniforms(gl, program, { uWhole: 1, uFaceX: x, uFaceY: y, uFaceZ: z, uFaceSize: size });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(framebuffer);
    return texture;
  }

  private earthMap(): WebGLTexture {
    this.earth ??= createEarthMap(this.gl);
    return this.earth;
  }

  private resize(width: number, height: number): void {
    const { gl, canvas } = this;
    this.clear();
    canvas.width = this.width = width;
    canvas.height = this.height = height;
    const count = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
    const framebuffer = gl.createFramebuffer()!, color = gl.createRenderbuffer()!, depth = gl.createRenderbuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, count, this.bright ? gl.RGBA16F : gl.RGBA8, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, count, gl.DEPTH_COMPONENT24, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    this.samples = { framebuffer, color, depth };
    gl.activeTexture(gl.TEXTURE7);
    this.image = createTarget(gl, width, height, this.bright);
    for (let level = 1; level <= 6; level += 1) {
      const w = Math.max(2, width >> level), h = Math.max(2, height >> level);
      this.down.push(createTarget(gl, w, h, this.bright));
      this.up.push(createTarget(gl, w, h, this.bright));
    }
    this.lastPose = "";
  }

  private clear(): void {
    const { gl } = this;
    if (this.samples) { gl.deleteFramebuffer(this.samples.framebuffer); gl.deleteRenderbuffer(this.samples.color); gl.deleteRenderbuffer(this.samples.depth); }
    [this.image, ...(this.history ?? []), ...this.down, ...this.up].forEach((target) => disposeTarget(gl, target));
    this.samples = null; this.image = null; this.history = null; this.down = []; this.up = [];
  }
}

const ATTRIBUTES: Readonly<Record<string, readonly string[]>> = {
  ball: ["aCorner"],
  line: ["aCorner", "aFrom", "aTo", "aFromColor", "aToColor", "aLength"],
  dust: ["aPlace", "aColor"],
  solid: ["aPosition", "aNormal", "aPaint"],
  sheet: ["aPosition", "aNormal", "aTone"],
  disc: ["aPosition", "aNormal", "aTone"],
  land: ["aPosition", "aNormal", "aTone"],
};
