export const vertex = /* glsl */ `
uniform float clockTime, impulse, depth;
uniform vec2 pointer;
varying vec3 eyePosition, surfaceNormal;
varying vec2 weave;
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

// A ranked 4-simplex has five corners. Time is independent of x, y and z.
float microCorner(vec4 cell, vec4 q){
  vec4 h=fract(cell*vec4(.1031,.1030,.0973,.1099));
  h+=dot(h,h.wzxy+33.33);
  vec4 g=fract((h.xxyz+h.yzzw)*h.zywx)*2.-1.;
  float k=max(.6-dot(q,q),0.);
  return k*k*k*k*dot(q,g)*inversesqrt(max(dot(g,g),.00001));
}
float simplex4(vec4 p){
  const float F=.309016994375, G=.138196601125;
  vec4 cell=floor(p+dot(p,vec4(F)));
  vec4 x=p-cell+dot(cell,vec4(G));
  vec3 a=step(x.yzw,x.xxx);
  vec3 b=step(x.zww,x.yyz);
  vec4 rank=vec4(a.x+a.y+a.z,1.-a.x+b.x+b.y,
                 2.-a.y-b.x+b.z,3.-a.z-b.y-b.z);
  vec4 i=step(vec4(3.),rank), j=step(vec4(2.),rank), k=step(vec4(1.),rank);
  return 46.*(microCorner(cell,x)+microCorner(cell+i,x-i+G)
    +microCorner(cell+j,x-j+2.*G)+microCorner(cell+k,x-k+3.*G)
    +microCorner(cell+1.,x-1.+4.*G));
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
  // One continuous swept solid. The opening cross-section follows a
  // superellipse, flattening into the original liquid knot on approach.
  vec2 a=vec2(cos(u),sin(u)), b=vec2(cos(v),sin(v));
  vec2 frame=a/pow(dot(pow(abs(a),vec2(4.)),vec2(1.)),.25);
  vec2 bevel=b/pow(dot(pow(abs(b),vec2(5.)),vec2(1.)),.2);
  float pitch=2.*u+.35*sin(2.*u+t)+.28*sin(t);
  vec2 bevelled=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*(bevel*vec2(.455,.285));
  vec3 block=vec3(frame*vec2(.73,1.14)+a*bevelled.x,bevelled.y+.32*sin(2.*u+.25*t));
  float melt=smoothstep(.08,.95,depth);
  vec3 p=mix(block,centre+offset,melt);
  float influence=exp(-1.8*dot(p.xy-pointer,p.xy-pointer));
  field=simplex(p*1.07+vec3(t,-t*.34,t*.4));
  float ripple=simplex(2.6*p+vec3(-t,.28*t,t));
  float drift=(.152+.09*sin(depth*2.))*field+.033*ripple;
  drift+=.0065*simplex4(vec4(p*4.85,clockTime*.19+depth*.43));
  drift+=impulse*influence*(.16+.08*sin(7.*u+v+t));
  p+=normalize(offset)*drift*mix(.3,1.,melt);
  p.x+=.075*sin(2.8*p.y+t);
  p.y+=.15*sin(3.*p.z-t);
  return p;
}
void main() {
  weave=uv;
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
uniform vec3 rimA, rimB, chrome, indigo, fogTint;
uniform float fogDensity, depth, clockTime;
varying vec3 eyePosition, surfaceNormal;
varying vec2 weave;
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
  float band=strip(ceiling+.54,.023)+.22*strip(ceiling+.62,.04);
  return chrome*(.004+key*1.6+rim*2.1+bounce)
        +indigo*(band*2.4+1.08*strip(panel-.4,.15)+.55*strip(ceiling+.61,.18))+vec3(.011,.022,.34)*(.28+.75*key);
}
void main() {
  vec3 n=normalize(surfaceNormal), v=normalize(-eyePosition);
  if(dot(n,v)<0.) n=-n;
  float facing=clamp(dot(n,v),0.,1.);
  float fresnel=.045+.955*pow(1.-facing,5.);
  vec3 reflected=reflect(-v,n);
  vec3 transmitted=refract(-v,n,1./1.46);
  float film=6.*facing+1.55*fold;
  vec3 interference=.93+.07*cos(vec3(0.,2.,4.)+film*3.);
  vec3 lacquer=studio(reflected)*interference;
  vec3 glass=studio(transmitted)*.16;
  float rim=pow(max(0.,dot(n,normalize(rimA))),8.);
  float edge=pow(max(0.,dot(n,normalize(rimB))),12.);
  vec3 color=mix(glass,lacquer,.68+.32*fresnel);
  color+=chrome*(.095*rim+.11*fresnel)+indigo*edge*.34;
  // Optical path in a thin dielectric coat, sampled at three wavelengths.
  float cosFilm=sqrt(1.-(1.-facing*facing)/(1.46*1.46));
  float path=2.*1.46*(390.+62.*fold)*cosFilm;
  vec3 tint=.5+.5*cos(6.2831853*path/vec3(650.,540.,460.));
  color+=fresnel*(chrome*(.11+.32*tint)+indigo*.29*tint.r);
  vec2 cell=weave*vec2(64.,24.);
  vec2 grid=abs(fract(cell-.5)-.5)/max(fwidth(cell),vec2(.0001));
  float wire=1.-smoothstep(.12,1.1,min(grid.x,grid.y));
  float fill=smoothstep(-.42,.24,clockTime*.94-1.72-eyePosition.y*.58+fold*.21+depth*1.2);
  color=mix(indigo*(.018+wire*1.6)+chrome*fresnel*.25,color,fill);
  float fog=1.-exp(-fogDensity*fogDensity*dot(eyePosition,eyePosition));
  float atIndex=1.-smoothstep(.05,.56,abs(depth-2.));
  float terminal=smoothstep(3.35,3.95,depth);
  color*=1.-.88*atIndex-.45*terminal;
  gl_FragColor=vec4(mix(color,fogTint,fog),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const lens = {
  uniforms: {
    tDiffuse: { value: null },
    pixels: { value: null },
    uVelocity: { value: 0 },
    uFrame: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 coords;
    void main(){coords=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 pixels;
    uniform float uVelocity, uFrame;
    varying vec2 coords;
    void main(){
      vec2 radius=coords-.5;
      float r2=dot(radius,radius);
      vec2 shift=radius*(.32+3.*r2+abs(uVelocity)*(1.6+7.*r2))/pixels;
      vec3 rgb=vec3(texture2D(tDiffuse,coords+shift).r,
                    texture2D(tDiffuse,coords).g,
                    texture2D(tDiffuse,coords-shift).b);
      // Display-referred, centered noise. Two percent peak to peak.
      vec2 pixel=floor(gl_FragCoord.xy)+vec2(17.,53.)*uFrame;
      float grain=fract(52.9829189*fract(dot(pixel,vec2(.06711056,.00583715))))-.5;
      gl_FragColor=vec4(clamp(rgb+.02*grain,0.,1.),1.);
    }
  `,
};
