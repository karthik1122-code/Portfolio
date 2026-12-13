"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { TextureLoader, SRGBColorSpace } from "three";
import { details } from "../projects";

// A clip-space plane keeps the preview aligned with the index as the camera crosses the core.
const vertex = `
 uniform float clockTime, bend, aspect, reveal, tilt, layer;
 uniform vec2 anchor;
 varying vec2 tex;
 void main(){
   tex=uv;
   vec2 p=position.xy;
   p.y += .035*bend*sin(uv.x*5.+clockTime*4.);
   p.x += .018*bend*sin(uv.y*6.+clockTime*3.);
   p.y *= smoothstep(0.,1.,reveal);
   float z=1.+tilt*p.x+.1*p.y*(1.-reveal);
   vec2 span=vec2(.77,.481*aspect)*(1.-layer*.046);
   p.y+=p.x*(tilt*.13+layer*.027);
   gl_Position=vec4(p*span+(anchor+vec2(layer*.018,layer*.055))*z,0.,z);
 }`;
const fragment = `
 uniform sampler2D photo;
 uniform float bend, clockTime, reveal, layer;
 varying vec2 tex;
 void main(){
   vec2 p=tex;
   float wave=sin(7.*p.y+clockTime*3.)*.016*bend;
   p.x+=wave;
   vec2 offset=vec2(.009*bend,0.);
   gl_FragColor=vec4(texture2D(photo,p+offset).r,texture2D(photo,p).g,
       texture2D(photo,p-offset).b,reveal);
   // Keep light screenshots below the studio bloom threshold.
   gl_FragColor.rgb *= .68*exp(-layer*.92);
   vec2 border=min(tex,1.-tex)/max(fwidth(tex),vec2(.0001));
   if(min(border.x,border.y)<1.)gl_FragColor.rgb=vec3(.22,.24,.38);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;
export default function Gallery({ input }) {
  const planes = useRef([]);
  const { size } = useThree();
  const maps = useRef(new Map());
  const uniforms = useMemo(
    () =>
      [0, 1, 2].map((layer) => ({
        layer: { value: layer },
        tilt: { value: 0 },
        photo: { value: null },
        clockTime: { value: 0 },
        bend: { value: 0 },
        aspect: { value: 1 },
        anchor: { value: [0.46, 0] },
        reveal: { value: 0 },
      })),
    [],
  );
  const showDeck =
    size.width >= 760 && size.height > 530 && size.width > 0.8 * size.height;
  useEffect(() => {
    if (!showDeck) return;
    const loader = new TextureLoader();
    const textures = maps.current;
    let active = true;
    Object.entries(details).forEach(([id, item]) => {
      loader.load("/assets/" + item.img + ".webp", (texture) => {
        if (!active) {
          texture.dispose();
          return;
        }
        texture.colorSpace = SRGBColorSpace;
        textures.set(Number(id), texture);
      });
    });
    return () => {
      active = false;
      textures.forEach((t) => t.dispose());
      textures.clear();
    };
  }, [showDeck]);
  useFrame((_, dt) => {
    const s = input.current;
    const ids = s.ids ?? [2, 3, 1, 0, 4];
    const first = Math.max(0, ids.indexOf(s.preview ?? s.defaultId));
    const ease = 1 - Math.exp(-12 * dt);
    const show = showDeck && s.depth > 1.58 && s.depth < 2.42;
    planes.current.forEach((plane, i) => {
      const u = plane.material.uniforms;
      const selected = maps.current.get(ids[(first + i) % ids.length]);
      if (selected && selected !== u.photo.value) {
        u.photo.value = selected;
        u.bend.value = 0.86;
        u.tilt.value = -0.4;
        u.reveal.value = 0.38;
      }
      u.reveal.value += ((show ? 1 : 0) - u.reveal.value) * ease;
      plane.visible = !!u.photo.value && u.reveal.value > 0.015;
      if (!plane.visible) return;
      u.clockTime.value += dt;
      u.bend.value +=
        (Math.min(1, s.speed + 0.22 * Math.abs(s.scrollSpeed ?? 0)) -
          u.bend.value) *
        ease;
      u.tilt.value +=
        (Math.max(-0.12, Math.min(0.12, s.position.x * 0.055)) +
          0.05 -
          u.tilt.value) *
        ease;
      u.aspect.value = Math.min(1.95, size.width / size.height);
      u.anchor.value[1] +=
        (s.position.y * 0.04 - 0.045 - u.anchor.value[1]) * ease;
    });
  });
  return (
    <>
      {uniforms.map((u, i) => (
        <mesh
          key={i}
          ref={(el) => {
            planes.current[i] = el;
          }}
          visible={false}
          frustumCulled={false}
          renderOrder={12 - i}
        >
          <planeGeometry args={[1, 1, 48, 24]} />
          <shaderMaterial
            uniforms={u}
            vertexShader={vertex}
            fragmentShader={fragment}
            transparent
            depthTest={false}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}
