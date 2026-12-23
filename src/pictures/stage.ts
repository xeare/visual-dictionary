import * as THREE from 'three';
import { createEffectPass } from './effects';
import { createPainter } from './painting';
import type { Look, PaintedPicture, ScenePicture, Shot } from './picture';
import { createWorld } from './world';

const maxWidth = 2048;
const maxHeight = 1400;
const softShadowSamples = 14;
const asPainted = 'vec3 effect(vec2 uv) { return texture2D(frame, uv).rgb; }';

const closeUp: Shot = { from: [1.2, 2, 6.7], at: [0.02, 1.17, 0], height: 1.72, width: 1.95 };

export interface SceneMoment {
  time: number;
  on: boolean;
  /** Browsing cards may use a sky of their own; comparisons never do. */
  asCard: boolean;
}

/** Draws scene pictures with one shared renderer, copying each result into the caller's canvas. */
export function createStage() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setSize(maxWidth, maxHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const world = createWorld();
  const camera = new THREE.PerspectiveCamera();
  const applyEffect = createEffectPass(renderer);
  const paint = createPainter(renderer);

  // Kept between draws because making one is slow; old sizes are dropped when there are many.
  const targets = new Map<string, THREE.WebGLRenderTarget>();
  function targetFor(width: number, height: number, kind: 'smooth' | 'pixels' | 'depth' | 'painted') {
    const key = `${width}x${height}-${kind}`;
    const known = targets.get(key);
    if (known) return known;
    if (targets.size > 24) {
      for (const old of targets.values()) old.dispose();
      targets.clear();
    }
    const filter = kind === 'pixels' ? THREE.NearestFilter : THREE.LinearFilter;
    const made = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      samples: kind === 'smooth' ? 4 : 0,
      minFilter: filter,
      magFilter: filter,
    });
    if (kind === 'depth') made.depthTexture = new THREE.DepthTexture(width, height, THREE.UnsignedIntType);
    targets.set(key, made);
    return made;
  }

  function aim(shot: Shot, aspect: number) {
    const distance = new THREE.Vector3(...shot.from).distanceTo(new THREE.Vector3(...shot.at));
    camera.aspect = aspect;
    camera.fov =
      2 * Math.atan(Math.max(shot.height, shot.width / aspect) / 2 / distance) * THREE.MathUtils.RAD2DEG;
    camera.near = Math.max(0.3, distance - 60);
    camera.far = distance + 300;
    camera.position.set(...shot.from);
    camera.lookAt(...shot.at);
    if (shot.roll) camera.rotateZ(shot.roll);
    camera.updateProjectionMatrix();
    return distance;
  }

  function shoot(canvas: HTMLCanvasElement, look: Look, time: number, opacity: number) {
    const { width, height } = canvas;
    const shrink = look.pixelRows ? height / look.pixelRows : 1;
    const w = Math.max(4, Math.round(width / shrink));
    const h = Math.max(4, Math.round(height / shrink));
    const target = targetFor(w, h, look.pixelRows ? 'pixels' : look.effect?.depth ? 'depth' : 'smooth');
    renderer.setRenderTarget(target);
    renderer.render(world.scene, camera);
    renderer.setRenderTarget(null);
    renderer.setViewport(0, 0, width, height);
    applyEffect(look.effect?.glsl, {
      frame: target.texture,
      depth: target.depthTexture,
      width: w,
      height: h,
      aspect: width / height,
      time,
      near: camera.near,
      far: camera.far,
    });
    deliver(canvas, opacity);
  }

  /** Copies what the renderer just drew into the caller's canvas. */
  function deliver(canvas: HTMLCanvasElement, opacity = 1) {
    const { width, height } = canvas;
    const c = canvas.getContext('2d');
    if (!c) return;
    c.globalAlpha = opacity;
    c.drawImage(renderer.domElement, 0, maxHeight - height, width, height, 0, 0, width, height);
    c.globalAlpha = 1;
  }

  return {
    /** Returns false when `patient` and the picture is still being prepared. */
    paint(
      canvas: HTMLCanvasElement,
      picture: PaintedPicture,
      { time, on, patient }: { time: number; on: boolean; patient: boolean },
    ) {
      const { width, height } = canvas;
      const finer = width * height < 600_000 ? 2 : 1.5;
      const target = targetFor(Math.round(width * finer), Math.round(height * finer), 'painted');
      renderer.setRenderTarget(target);
      const painted = paint(picture, { time, on, aspect: width / height, patient });
      renderer.setRenderTarget(null);
      if (!painted) return false;
      renderer.setViewport(0, 0, width, height);
      applyEffect(asPainted, {
        frame: target.texture,
        depth: null,
        width,
        height,
        aspect: width / height,
        time,
        near: 1,
        far: 2,
      });
      deliver(canvas);
      return true;
    },
    draw(canvas: HTMLCanvasElement, picture: ScenePicture, { time, on, asCard }: SceneMoment) {
      const look: Look = { ...picture.setting, ...(on ? picture.look : picture.opposite) };
      if (asCard && look.cardSky) look.sky = look.cardSky;
      const aspect = canvas.width / canvas.height;
      const { camera: chosen = closeUp } = picture;
      const distance = aim(typeof chosen === 'function' ? chosen({ time, aspect, on }) : chosen, aspect);
      world.arrange(look, time, distance);
      if (!look.sunSize) return shoot(canvas, look, time, 1);
      // A large light is many small ones averaged together.
      const { x, y, z } = world.sun.position.clone();
      for (let i = 0; i < softShadowSamples; i++) {
        const angle = i * 2.39996;
        const reach = Math.sqrt((i + 0.5) / softShadowSamples) * look.sunSize;
        world.sun.position.set(
          x + Math.cos(angle) * reach * 0.6,
          y + Math.sin(angle) * reach * 0.7,
          z + Math.cos(angle) * reach,
        );
        shoot(canvas, look, time, 1 / (i + 1));
      }
    },
  };
}
