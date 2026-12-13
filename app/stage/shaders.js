export const vertex = /* glsl */ `
uniform float clockTime, impulse, depth;
uniform vec2 pointer;
varying vec3 eyePosition, surfaceNormal;
varying float fold;
const float TAU = 6.28318530718;

// Gradient hash over the integer vertices of the tetrahedral lattice.
vec3 gradient(vec3 cell) {
  vec3 h = fract(cell * vec3(.1031, .11369, .13787));
  h += dot(h, h.yxz + 19.19);
  return normalize(fract((h.xxy + h.yzz) * h.zyx) * 2. - 1.);
}
float contribution(vec3 cell, vec3 p) {
  float w = max(.6 - dot(p,p), 0.);
  return w*w*w*w * dot(gradient(cell), p);
}
float simplex(vec3 p) {
  vec3 cell = floor(p + dot(p, vec3(1./3.)));
  vec3 x = p - cell + dot(cell, vec3(1./6.));
  vec3 rank = step(x.yzx, x.xyz);
  vec3 i = min(rank, 1. - rank.zxy);
  vec3 j = max(rank, 1. - rank.zxy);
  return 38. * (contribution(cell,x)
    + contribution(cell+i,x-i+1./6.)
    + contribution(cell+j,x-j+1./3.)
    + contribution(cell+1.,x-.5));
}

vec3 sculpture(vec2 st, out float field) {
  float u=TAU*st.x, v=TAU*st.y;
  float t=clockTime*.26+depth*1.3;
  vec3 axis=vec3(cos(u),sin(u),0.);
  float turn=depth*1.25+2.*u + .56*sin(3.*u+t) + .38*t;
  float sweep=.88+.14*sin(depth*3.) + .21*cos(3.*u+t) + .12*sin(2.*u-t);
  vec3 centre=sweep*axis+vec3(0.,0.,.43*sin(2.*u+.51*t));
  float wide=.64*cos(v), thin=.34*sin(v);
  vec3 offset=axis*(wide*cos(turn)-thin*sin(turn));
  offset.z=wide*sin(turn)+thin*cos(turn);
  vec3 p=centre+offset;
  float influence=exp(-1.8*dot(p.xy-pointer,p.xy-pointer));
  field=simplex(p*1.07+vec3(t,-t*.34,t*.4));
  float ripple=simplex(2.6*p+vec3(-t,.28*t,t));
  float drift=(.152+.09*sin(depth*2.))*field+.033*ripple;
  drift+=impulse*influence*(.16+.08*sin(7.*u+v+t));
  p+=normalize(offset)*drift;
  p.x+=.14*sin(2.8*p.y+t);
  p.y+=.15*sin(3.*p.z-t);
  return p;
}
void main() {
  float unused;
  vec3 p=sculpture(uv, fold);
  vec3 tangent=sculpture(uv+vec2(.00025,0.),unused)-p;
  vec3 across=sculpture(uv+vec2(0.,.00025),unused)-p;
  surfaceNormal=normalize(normalMatrix*cross(tangent,across));
  vec4 eye=modelViewMatrix*vec4(p,1.);
  eyePosition=eye.xyz;
  gl_Position=projectionMatrix*eye;
}`;

export const fragment = /* glsl */ `
uniform vec3 rimA, rimB, chrome, amber, fogTint;
uniform float fogDensity, depth;
varying vec3 eyePosition, surfaceNormal;
varying float fold;

float strip(float d, float radius) {
  return exp(-abs(d)/max(radius,fwidth(d)*.6));
}
vec3 studio(vec3 ray) {
  float ceiling=ray.y+.28*ray.x+.09*sin(5.*ray.z);
  float panel=ray.x-.25*ray.y+.21*sin(ray.z*3.);
  float key=smoothstep(.44,.54,ceiling)*(1.-smoothstep(.56,1.1,ceiling));
  float rim=strip(panel+.45,.028)+.25*strip(panel+.54,.013);
  float bounce=strip(ceiling+.22,.10)*.14;
  float gold=strip(ceiling+.54,.023)+.22*strip(ceiling+.62,.04);
  return chrome*(.004+key*1.6+rim*2.1+bounce)
        +amber*gold*smoothstep(-.6,.6,ray.z)*2.1;
}
void main() {
  vec3 n=normalize(surfaceNormal), v=normalize(-eyePosition);
  if(dot(n,v)<0.) n=-n;
  float facing=clamp(dot(n,v),0.,1.);
  float fresnel=pow(1.-facing,3.);
  vec3 reflected=reflect(-v,n);
  vec3 transmitted=refract(-v,n,1./1.46);
  float film=6.*facing+1.55*fold;
  vec3 interference=.93+.07*cos(vec3(0.,2.,4.)+film*3.);
  vec3 lacquer=studio(reflected)*interference;
  vec3 glass=studio(transmitted)*.16;
  float rim=pow(max(0.,dot(n,normalize(rimA))),8.);
  float edge=pow(max(0.,dot(n,normalize(rimB))),12.);
  vec3 color=mix(glass,lacquer,.68+.32*fresnel);
  color+=chrome*(.095*rim+.11*fresnel)+amber*edge*.34;
  float fog=1.-exp(-fogDensity*fogDensity*dot(eyePosition,eyePosition));
  float atIndex=1.-smoothstep(.05,.56,abs(depth-2.));
  float terminal=smoothstep(2.35,2.95,depth);
  color*=1.-.975*atIndex-.86*terminal;
  gl_FragColor=vec4(mix(color,fogTint,fog),1.);
  #include <colorspace_fragment>
}`;

export const lens = {
  uniforms: { tDiffuse: { value: null }, pixels: { value: null } },
  vertexShader: /* glsl */ `
    varying vec2 coords;
    void main(){coords=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 pixels;
    varying vec2 coords;
    void main(){
      vec2 radius=coords-.5;
      vec2 shift=radius*(.65+4.*dot(radius,radius))/pixels;
      gl_FragColor=vec4(texture2D(tDiffuse,coords+shift).r,
                        texture2D(tDiffuse,coords).g,
                        texture2D(tDiffuse,coords-shift).b,1.);
    }
  `,
};
