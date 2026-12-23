import type * as THREE from 'three';

export type Vec3 = [number, number, number];

/**
 * A picture is drawn from the time alone, never from the frame before it, so it can be
 * paused, slowed, or drawn at any single moment. `on` is false for the "without" version.
 */
export type Picture = ScenePicture | MotionPicture | PaintedPicture;

interface Timing {
  /** The moment shown while the picture is not playing, in seconds. Pick the most telling one. */
  still: number;
  /** Five moments, in seconds, for the agent image of anything that moves. */
  frames?: [number, number, number, number, number];
}

/** The fighter's 3D scene, for anything about how a picture looks. */
export interface ScenePicture extends Timing {
  kind: 'scene';
  /** What the word changes. */
  look: Look;
  /** Settings shared by "with" and "without", such as a night scene for a glow. */
  setting?: Look;
  /** Overrides for "without", when plain is not the right opposite (hard versus soft shadows). */
  opposite?: Look;
  /** Viewpoint. Defaults to a close-up of the fighter. */
  camera?: Shot | ((at: { time: number; aspect: number; on: boolean }) => Shot);
}

/** A flat 2D drawing, for anything about how something moves. The canvas is 760 by 520. */
export interface MotionPicture extends Timing {
  kind: 'motion';
  background: string;
  /** Seconds before it repeats. */
  loop: number;
  draw(pen: Pen, time: number, on: boolean): void;
  /** Does a little of any slow work needed before drawing, and returns true once it is all done. */
  prepare?(): boolean;
}

/** A shader that paints the whole picture, for materials, water, clouds and anything else the fighter's scene cannot show. */
export interface PaintedPicture extends Timing {
  kind: 'painted';
  /** Defines `vec3 picture(vec2 p)`. See painting.ts for what it can use. */
  glsl: string;
}

export interface Shot {
  from: Vec3;
  at: Vec3;
  /** How much of the world must fit, in world units, whatever shape the picture is. The fighter is 1.8 tall. */
  height: number;
  width: number;
  /** Roll in radians. */
  roll?: number;
}

export interface Look {
  surface?: 'smooth' | 'faceted' | 'toon' | 'white' | 'black';
  /** Rebuild round shapes from very few triangles. */
  lowPoly?: boolean;
  /** Ink outline thickness, in world units. About 0.034 reads well. */
  outline?: number;
  /** Colors at the top of the sky and at the horizon. Fog takes the horizon color. */
  sky?: [top: number, horizon: number];
  /** Sky used only on the browsing card, so the comparison still changes one thing. */
  cardSky?: [top: number, horizon: number];
  ambient?: number;
  sun?: number;
  sunFrom?: Vec3;
  sunColor?: number;
  /** Color of the light that comes from everywhere. */
  ambientColor?: number;
  /** Size of the light source. Above 0 the shadows blur; about 1.5 is a cloudy day. */
  sunSize?: number;
  backlight?: number;
  /** Brightness of ground, hills and clouds, 1 being daylight. */
  ground?: number;
  fog?: [near: number, far: number];
  /** Light given off by the sword and scarf. */
  glow?: { sword?: [color: number, strength: number]; scarf?: [color: number, strength: number] };
  /** Draw at this many rows and enlarge with hard squares. */
  pixelRows?: number;
  /** A pass over the finished frame. See effects.ts for what the GLSL can use. */
  effect?: { glsl: string; depth?: boolean };
  /** Extra objects, built once. */
  props?: (kit: PropKit) => THREE.Object3D;
  hide?: ('fighter' | 'stump' | 'nearTree')[];
}

export interface PropKit {
  THREE: typeof THREE;
  /** The scene's named colors. */
  colors: Record<string, number>;
}

export interface Pen {
  c: CanvasRenderingContext2D;
  width: 760;
  height: 520;
  /** The block with eyes. x is its middle, y its feet. */
  block(x: number, y: number, options?: BlockOptions): void;
  /** Ground from y down, optionally only between x and x + width. */
  floor(y: number, x?: number, width?: number): void;
  arrow(points: [number, number][], width: number): void;
  /** A block dropping onto the floor at 0.55 seconds: [x, y, stretch]. */
  drop(time: number, height?: number): [x: number, y: number, stretch: number];
  /** A bent line with round ends, such as an arm through its elbow. */
  limb(points: [number, number][], width: number, color: string): void;
  /** A button that shows when the player presses it. `down` runs from 0 to 1. */
  button(x: number, y: number, down: number): void;
  /** 0 to 1 with a soft start and stop. */
  ease(amount: number): number;
  mix(from: number, to: number, amount: number): number;
  clamp(value: number): number;
}

export interface BlockOptions {
  size?: number;
  /** Above 1 is taller and thinner, below 1 is flatter and wider. */
  stretch?: number;
  lean?: number;
  alpha?: number;
  color?: string;
  eyes?: boolean;
}
