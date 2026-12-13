"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { TextureLoader, SRGBColorSpace } from "three";
import { details } from "../projects";

// A clip-space plane keeps the preview aligned with the index as the camera crosses the core.
const vertex = `
 uniform float clockTime, bend, aspect, reveal;
 uniform vec2 anchor;
 varying vec2 tex;
 void main(){
   tex=uv;
   vec2 p=position.xy;
   p.y += .035*bend*sin(uv.x*5.+clockTime*4.);
   p.x += .018*bend*sin(uv.y*6.+clockTime*3.);
   p.y *= smoothstep(0.,1.,reveal);
   gl_Position=vec4(p*vec2(.79,.494*aspect)+anchor,0.,1.);
 }`;
const fragment = `
 uniform sampler2D photo;
 uniform float bend, clockTime, reveal;
 varying vec2 tex;
 void main(){
   vec2 p=tex;
   float wave=sin(7.*p.y+clockTime*3.)*.016*bend;
   p.x+=wave;
   vec2 offset=vec2(.009*bend,0.);
   gl_FragColor=vec4(texture2D(photo,p+offset).r,texture2D(photo,p).g,
       texture2D(photo,p-offset).b,reveal);
   // Keep light screenshots below the studio bloom threshold.
   gl_FragColor.rgb *= .68;
 }`;
export default function Gallery({ input }) {
  const plane = useRef();
  const { size } = useThree();
  const maps = useRef(new Map());
  const uniforms = useMemo(
    () => ({
      photo: { value: null },
      clockTime: { value: 0 },
      bend: { value: 0 },
      aspect: { value: 1 },
      anchor: { value: [0.46, 0] },
      reveal: { value: 0 },
    }),
    [],
  );
  useEffect(() => {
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
  }, []);
  useFrame((_, dt) => {
    const s = input.current,
      u = plane.current.material.uniforms;
    const selected = maps.current.get(s.preview);
    const amount =
      selected && size.width >= 760 && s.depth > 1.7 && s.depth < 2.3 ? 1 : 0;
    if (selected && selected !== u.photo.value) {
      u.photo.value = selected;
      u.bend.value = 1;
      u.reveal.value = 0.12;
    }
    const ease = 1 - Math.exp(-12 * dt);
    u.reveal.value += (amount - u.reveal.value) * ease;
    plane.current.visible = Boolean(u.photo.value) && u.reveal.value > 0.015;
    u.clockTime.value += dt;
    u.bend.value += (s.speed - u.bend.value) * ease;
    u.aspect.value = Math.min(1.95, size.width / size.height);
    u.anchor.value[1] += (s.position.y * 0.085 - u.anchor.value[1]) * ease;
  });
  return (
    <mesh ref={plane} visible={false} frustumCulled={false} renderOrder={10}>
      <planeGeometry args={[1, 1, 48, 24]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}
