"use client";
import { Sparkles } from "@react-three/drei/core/Sparkles";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  Vector2,
  Vector3,
  Color,
  DoubleSide,
  ACESFilmicToneMapping,
} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { vertex, fragment, lens } from "./shaders";

import gsap from "gsap";
import Orbit from "./Orbit";

// R3F manual mode takes elapsed seconds, the same units as the GSAP ticker.
function Dust({ input, still }) {
  const field = useRef(null);
  useFrame((_, dt) => {
    if (still) return;
    const { position, depth } = input.current;
    const r = field.current.rotation;
    const k = 1 - Math.exp(-4 * dt);
    r.x += (position.y * 0.12 - r.x) * k;
    r.y += (position.x * 0.12 + depth * 0.48 - r.y) * k;
  });
  return (
    <group ref={field}>
      <Sparkles
        count={168}
        scale={[8, 5, 4]}
        size={1.55}
        speed={0.18}
        color="#2536F6"
        opacity={0.58}
      />
    </group>
  );
}
function FrameClock({ still }) {
  const {
    advance,
    size,
    setDpr,
    viewport: { dpr },
  } = useThree();
  useLayoutEffect(() => {
    const limit = Math.min(
      window.devicePixelRatio,
      size.width < 760 ? 1.25 : 1.5,
    );
    let fastWindows = 0,
      frames = 0,
      total = 0;
    const draw = (time, ms) => {
      if (document.hidden) return;
      advance(time);
      if (still || ms > 120) return;
      total += ms;
      if (++frames === 90) {
        const mean = total / frames;
        fastWindows = mean < 17 ? fastWindows + 1 : 0;
        const next =
          mean > 20
            ? Math.max(0.75, dpr - 0.25)
            : fastWindows >= 2
              ? Math.min(limit, dpr + 0.25)
              : dpr;
        if (next !== dpr) setDpr(next);
        frames = total = 0;
      }
    };
    if (still) advance(gsap.ticker.time);
    else gsap.ticker.add(draw);
    return () => {
      gsap.ticker.remove(draw);
    };
  }, [advance, size, dpr, still, setDpr]);
  return null;
}
function Optics({ onReady, still }) {
  const painted = useRef(false);
  const {
    gl,
    scene,
    camera,
    size,
    viewport: { dpr },
    invalidate,
  } = useThree();
  const pipeline = useRef(null);
  useLayoutEffect(() => {
    if (!gl.extensions.has("EXT_color_buffer_float")) return;
    const composer = new EffectComposer(gl);
    const render = new RenderPass(scene, camera);
    const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.22, 0.36, 1.08);
    const split = new ShaderPass(lens);
    const output = new OutputPass();
    for (const pass of [render, bloom, output, split]) composer.addPass(pass);
    pipeline.current = { composer, split, lastY: window.scrollY, time: 0 };
    return () => {
      pipeline.current = null;
      for (const pass of composer.passes) pass.dispose();
      composer.dispose();
    };
  }, [gl, scene, camera]);
  useLayoutEffect(() => {
    if (!pipeline.current) return;
    const { composer, split } = pipeline.current;
    composer.setPixelRatio(gl.getPixelRatio());
    composer.setSize(size.width, size.height);
    split.uniforms.pixels.value = gl.getDrawingBufferSize(new Vector2());
    invalidate();
  }, [size, dpr, gl, invalidate]);
  useFrame((_, dt) => {
    const fx = pipeline.current;
    if (!fx) gl.render(scene, camera);
    else {
      const step = Math.min(dt, 0.05);
      const y = window.scrollY;
      const velocity = (y - fx.lastY) / Math.max(1, size.height * dt * 2.4);
      fx.lastY = y;
      const u = fx.split.uniforms;
      const target = Math.max(-1, Math.min(1, velocity));
      u.uVelocity.value = still
        ? 0
        : u.uVelocity.value +
          (target - u.uVelocity.value) * (1 - Math.exp(-11 * step));
      if (!still) fx.time += step;
      u.uFrame.value = Math.floor(fx.time * 24) % 256;
      fx.composer.render(step);
    }
    if (!painted.current) {
      painted.current = true;
      onReady?.();
    }
  }, 1);
  return null;
}

function Sculpture({ input, still }) {
  const mesh = useRef(null);
  const inertia = useMemo(
    () => ({ speed: new Vector2(), error: new Vector2() }),
    [],
  );
  const { scene, size } = useThree();
  const uniforms = useMemo(
    () => ({
      clockTime: { value: 0 },
      depth: { value: 0 },
      impulse: { value: 0 },
      pointer: { value: new Vector2() },
      rimA: { value: new Vector3(-1, 1, 0.15) },
      rimB: { value: new Vector3(0.9, -0.5, -0.12) },
      chrome: { value: new Color("#F4F3EE") },
      indigo: { value: new Color("#2536F6") },
      fogTint: { value: scene.fog?.color ?? new Color("#050507") },
      fogDensity: { value: 0.052 },
    }),
    [scene],
  );
  useFrame((state, delta) => {
    const s = input.current;
    const depth = s.depth ?? 0;
    const camera = state.camera;
    const mobile = size.width < 760;
    const d = mobile ? 5.6 : (s.distance ?? 5.4);
    const angle = s.angle ?? 0;
    camera.position.set(
      Math.sin(angle) * d,
      Math.sin(angle * 1.6) * 0.55,
      Math.cos(angle) * d,
    );
    camera.lookAt(0, 0, 0);
    const shift = mobile ? 0 : (s.shift ?? 0);
    camera.setViewOffset(
      size.width,
      size.height,
      shift * size.width,
      0,
      size.width,
      size.height,
    );
    const u = mesh.current.material.uniforms;
    u.depth.value = depth;
    const sweep = Math.sin(Math.PI * (s.trace ?? 0));
    u.rimB.value.set(0.9 - sweep * 0.75, -0.5 + sweep, 0.35 * sweep - 0.12);
    if (still && !u.clockTime.value) u.clockTime.value = 3;
    if (still) return;
    const dt = Math.max(0, Math.min(0.05, delta));
    u.clockTime.value += dt;
    const ease = 1 - Math.exp(-6 * dt);
    // Analytic critically damped spring with no per-frame allocations.
    const { speed, error } = inertia;
    const omega = 14,
      decay = Math.exp(-omega * dt);
    error.subVectors(u.pointer.value, s.position);
    speed.addScaledVector(error, omega);
    error.addScaledVector(speed, dt).multiplyScalar(decay);
    speed.multiplyScalar(decay).addScaledVector(error, -omega);
    u.pointer.value.copy(s.position).add(error);
    u.impulse.value += (input.current.speed - u.impulse.value) * ease;
    input.current.speed *= Math.exp(-4 * dt);
    mesh.current.rotation.x = 0.21 - u.pointer.value.y * 0.14;
    mesh.current.rotation.y =
      0.48 +
      Math.sin(u.clockTime.value * 0.24) * 0.32 +
      u.pointer.value.x * 0.2;
    mesh.current.rotation.z = -0.38 + Math.sin(u.clockTime.value * 0.13) * 0.19;
  });
  return (
    <mesh
      ref={mesh}
      frustumCulled={false}
      rotation={[0.28, 0.36, -0.24]}
      scale={Math.min(1, size.width / size.height) * 0.93}
    >
      <planeGeometry
        args={size.width < 760 ? [1, 1, 168, 72] : [1, 1, 288, 108]}
      />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        side={DoubleSide}
      />
    </mesh>
  );
}

export default function Engine({
  input,
  still,
  onReady = null,
  particles = false,
}) {
  return (
    <Canvas
      gl={{
        antialias: false,
        alpha: false,
        toneMapping: ACESFilmicToneMapping,
      }}
      camera={{ position: [0, 0, 5.4], fov: 43, near: 0.1, far: 30 }}
      dpr={[1, 1.5]}
      frameloop="never"
      fallback={<p>WebGL is unavailable.</p>}
    >
      <color attach="background" args={["#050507"]} />
      <fogExp2 attach="fog" args={["#050507", 0.052]} />
      <Orbit input={input} still={still} />
      <Sculpture input={input} still={still} />

      {particles && <Dust input={input} still={still} />}
      <Optics onReady={onReady} still={still} />
      <FrameClock still={still} />
    </Canvas>
  );
}
