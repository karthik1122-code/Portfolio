export const vertex = /* glsl */ `
uniform float time, depth, speed;
uniform vec2 cursor;
varying vec3 vEye, vNormal;
const float TAU = 6.28318530718;

// A closed, three-lobed space curve. The second harmonic pulls the
// loop into a knot, then shifts its curvature during the final chapter.
vec3 spine(float u) {
  float k = 0.82 + 0.19*sin(depth*1.8 + time*.24);
  float phase = 3.*u + time*.28;
  float radius = 1.04 + .39*cos(phase) + .14*sin(5.*u+depth);
  return vec3(radius*cos(2.*u), radius*sin(2.*u),
              k*.70*sin(phase) + .16*cos(u+depth*2.));
}
vec3 shell(vec2 st) {
  float u=st.x*TAU, v=st.y*TAU;
  vec3 c=spine(u);
  vec3 t=normalize(spine(u+.002)-spine(u-.002));
  vec3 n=normalize(cross(t, vec3(0.,0.,1.)));
  vec3 b=cross(n,t);
  float wave=sin(5.*u + 2.*v + time*.64);
  float pulse=exp(-1.6*dot(c.xy-cursor,c.xy-cursor));
  float r=.365+.095*sin(3.*u+time*.48+depth)
    +.048*wave+.026*cos(8.*v+6.*u-time)
    +.025*sin(13.*u-3.*v+depth*4.)
    +speed*pulse*.18*sin(9.*u+v-time*3.);
  float twist=.46*sin(3.*u+depth+time*.21);
  vec3 p=c+r*(cos(v+twist)*n+sin(v+twist)*b);
  p.y+=.12*sin(p.x*2.7+depth*2.+time*.4);
  p.x+=.17*sin(p.z*3.+depth+time*.33);
  return p;
}
void main(){
  vec3 p=shell(uv);
  vec3 du=shell(uv+vec2(.0003,0.))-shell(uv-vec2(.0003,0.));
  vec3 dv=shell(uv+vec2(0.,.0003))-shell(uv-vec2(0.,.0003));
  vNormal=normalMatrix*normalize(cross(du,dv));
  vec4 eye=modelViewMatrix*vec4(p,1.);
  vEye=-eye.xyz;
  gl_Position=projectionMatrix*eye;
}`;

export const fragment = /* glsl */ `
varying vec3 vEye, vNormal;
uniform float depth;
float line(float x,float width){return exp(-abs(x)/width);}
void main(){
  vec3 n=normalize(vNormal), eye=normalize(vEye);
  vec3 r=reflect(-eye,n);
  float rim=pow(1.-abs(dot(n,eye)),3.);
  float a=r.y+.21*r.x-.09*sin(r.z*6.+depth);
  float b=r.x-.48*r.y+.14*sin(4.*r.z);
  float key=smoothstep(.18,.76,a)*(.48+.46*r.z);
  float strip=line(a-.42,.034)+.48*line(a-.33,.012);
  float edge=line(b+.52,.075)*smoothstep(-.55,.3,r.z);
  float ink=.008+.025*(1.+r.y)+key+strip+edge+.24*rim;
  vec3 metal=vec3(.91,.94,1.)*ink;
  float embers=line(a+.54,.065)*smoothstep(-.62,.2,-r.x);
  metal+=vec3(1.,.299,.0)*(embers+.52*line(b-.78,.018));
  gl_FragColor=vec4(metal,1.);
  #include <colorspace_fragment>
}`;
