"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Component, useMemo, useRef } from "react";
import { Vector2, MathUtils, DoubleSide } from "three";
import { vertex, fragment } from "./metal";

function Alloy({ signals, still }) {
  const mesh = useRef();
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      depth: { value: 0 },
      speed: { value: 0 },
      cursor: { value: new Vector2() },
    }),
    [],
  );
  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.05),
      target = signals.current;
    const u = uniforms;
    if (!still) u.time.value += dt;
    u.depth.value = MathUtils.damp(
      u.depth.value,
      still ? 0 : target.chapter,
      6,
      dt,
    );
    u.speed.value = MathUtils.damp(
      u.speed.value,
      still ? 0 : target.speed,
      9,
      dt,
    );
    target.speed *= Math.exp(-6 * dt);
    u.cursor.value.lerp(target.cursor, 1 - Math.exp(-7 * dt));
    const d = u.depth.value;
    const compact = size.width < 760;
    const angle = 0.21 + d * 1.76 + (still ? 0 : u.cursor.value.x * 0.075);
    const distance = compact ? 6.4 : 5.65;
    camera.position.set(
      Math.sin(angle) * distance,
      0.42 + Math.sin(d * 2.6) * 1.35,
      Math.cos(angle) * distance,
    );
    camera.lookAt(0, 0, 0);
    const w = size.width,
      h = size.height;
    const anchors = compact ? [0.5, 0.5, 0.5, 0.5] : [0.728, 0.239, 0.72, 0.5];
    const i = Math.min(2, Math.floor(d));
    const x = MathUtils.lerp(
      anchors[i],
      anchors[i + 1],
      MathUtils.smoothstep(d - i, 0, 1),
    );
    camera.setViewOffset(w, h, (0.5 - x) * w, compact ? -0.21 * h : 0, w, h);
    mesh.current.rotation.set(
      0.32 + Math.sin(d * 2.1) * 0.4,
      0.19 + u.time.value * 0.085,
      0.24 + d * 0.71,
    );
    mesh.current.scale.setScalar(
      (compact
        ? Math.min(0.9, (w / h) * 1.1, 0.52)
        : Math.min(1.08, (w / h) * 0.63)) *
        (1 + 0.16 * Math.sin(d * 2.8)),
    );
  });
  return (
    <mesh ref={mesh} frustumCulled={false}>
      <planeGeometry args={[1, 1, 320, 80]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        side={DoubleSide}
      />
    </mesh>
  );
}
class CanvasBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="fallback" />
    ) : (
      this.props.children
    );
  }
}
export default function Scene({ signals, still }) {
  return (
    <CanvasBoundary>
      <Canvas
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
        frameloop={still ? "demand" : "always"}
        camera={{ fov: 44, near: 0.1, far: 40 }}
        fallback={<div className="fallback" />}
      >
        <Alloy signals={signals} still={still} />
      </Canvas>
    </CanvasBoundary>
  );
}
