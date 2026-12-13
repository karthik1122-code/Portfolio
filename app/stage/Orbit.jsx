import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, Vector3 } from "three";

// Two tilted measurement rings pass behind the glass using its real depth buffer.
export default function Orbit({ input, still }) {
  const group = useRef(null);
  const { size } = useThree();
  const uniforms = useMemo(
    () =>
      [0, 1].map((i) => ({
        phase: { value: i * 0.35 },
        fade: { value: 1 },
        ink: { value: new Color("#2536F6") },
      })),
    [],
  );
  const axis = useMemo(() => new Vector3(1, 0.35, 0).normalize(), []);
  useFrame((_, dt) => {
    const s = input.current,
      depth = s.depth ?? 0;
    const opacity = Math.max(0, 1 - depth * 1.55);
    group.current.visible = opacity > 0.001;
    if (!group.current.visible) return;
    group.current.scale.setScalar(Math.min(1, size.width / size.height));
    group.current.children.forEach((ring, i) => {
      const u = ring.material.uniforms;
      if (!still) u.phase.value += Math.min(dt, 0.05) * (0.047 + i * 0.017);
      u.fade.value = opacity * (i ? 0.56 : 0.9);
      ring.quaternion.setFromAxisAngle(
        axis,
        1.16 + 0.13 * i + 0.08 * Math.sin(u.phase.value * 5),
      );
      ring.rotateZ(u.phase.value * 0.55);
    });
  });
  return (
    <group ref={group}>
      {uniforms.map((u, i) => (
        <mesh key={i}>
          <ringGeometry args={[1.72 + i * 0.1, 1.745 + i * 0.1, 320]} />
          <shaderMaterial
            uniforms={u}
            transparent
            depthWrite={false}
            side={2}
            vertexShader={`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
            fragmentShader={`uniform float phase,fade;uniform vec3 ink;varying vec2 v;
    void main(){
      float a=atan(v.y,v.x)/6.2831853+.5;
      float head=fract(a-phase);
      float tick=step(.935,fract(a*96.));
      float r=abs(length(v)-${(1.7325 + i * 0.1).toFixed(4)});
      float alpha=1.-smoothstep(.0007,.0007+max(fwidth(r),.001),r);
      float glow=exp(-head*26.);
      gl_FragColor=vec4(mix(ink,vec3(1.),.12+glow*.8),fade*min(1.,alpha*(.56+glow)+tick*.4+glow*.65));
    }`}
          />
        </mesh>
      ))}
    </group>
  );
}
