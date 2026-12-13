"use client";
import { Sparkles } from "@react-three/drei/core/Sparkles";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Vector2, Vector3, Color, DoubleSide, NoToneMapping } from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { vertex, fragment, lens } from "./shaders";

import Gallery from "./Gallery";
function Optics({ onReady }) {
  const painted = useRef(false);
  const { gl, scene, camera, size, invalidate } = useThree();
  const pipeline = useRef(null);
  useLayoutEffect(() => {
    if (!gl.extensions.has("EXT_color_buffer_float")) return;
    const composer = new EffectComposer(gl);
    const render = new RenderPass(scene, camera);
    const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.32, 0.48, 0.82);
    const split = new ShaderPass(lens);
    const output = new OutputPass();
    for (const pass of [render, bloom, split, output]) composer.addPass(pass);
    pipeline.current = { composer, split };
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
  }, [size, gl, invalidate]);
  useFrame((_, dt) => {
    if (pipeline.current) pipeline.current.composer.render(dt);
    else gl.render(scene, camera);
    if (!painted.current) {
      painted.current = true;
      onReady?.();
    }
  }, 1);
  return null;
}

function Sculpture({ input, still }) {
  const mesh = useRef(null);
  const { scene, size } = useThree();
  const uniforms = useMemo(
    () => ({
      clockTime: { value: 0 },
      depth: { value: 0 },
      impulse: { value: 0 },
      pointer: { value: new Vector2() },
      rimA: { value: new Vector3(-1, 1, 0.15) },
      rimB: { value: new Vector3(0.9, -0.5, -0.12) },
      chrome: { value: new Color("#e8e8ed") },
      amber: { value: new Color("#ff9d00") },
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
    if (still) return;
    const dt = Math.min(0.05, delta);
    u.clockTime.value += dt;
    const ease = 1 - Math.exp(-6 * dt);
    u.pointer.value.lerp(input.current.position, ease);
    u.impulse.value += (input.current.speed - u.impulse.value) * ease;
    input.current.speed *= Math.exp(-4 * dt);
    mesh.current.rotation.x = 0.28 - u.pointer.value.y * 0.14;
    mesh.current.rotation.y =
      0.36 +
      Math.sin(u.clockTime.value * 0.24) * 0.32 +
      u.pointer.value.x * 0.2;
    mesh.current.rotation.z = -0.24 + Math.sin(u.clockTime.value * 0.13) * 0.19;
  });
  return (
    <mesh
      ref={mesh}
      frustumCulled={false}
      rotation={[0.28, 0.36, -0.24]}
      scale={Math.min(1, size.width / size.height) * 0.93}
    >
      <planeGeometry args={[1, 1, 320, 112]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        side={DoubleSide}
      />
    </mesh>
  );
}

export default function Engine({ input, still, onReady, gallery = false }) {
  return (
    <Canvas
      gl={{ antialias: false, alpha: false, toneMapping: NoToneMapping }}
      camera={{ position: [0, 0, 5.4], fov: 43, near: 0.1, far: 30 }}
      dpr={[1, 1.5]}
      frameloop={still ? "demand" : "always"}
      fallback={<p>WebGL is unavailable.</p>}
    >
      <color attach="background" args={["#050507"]} />
      <fogExp2 attach="fog" args={["#050507", 0.052]} />
      <Sculpture input={input} still={still} />
      {gallery && <Gallery input={input} />}
      {gallery && (
        <Sparkles
          count={115}
          scale={[8, 5, 4]}
          size={1.25}
          speed={0.18}
          color="#ff9d00"
          opacity={0.48}
        />
      )}
      <Optics onReady={onReady} />
    </Canvas>
  );
}
