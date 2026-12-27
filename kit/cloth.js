// A loom that never stops. Designs come off it as cloth, one after another: every thread is lit on its own.
// Cloth(canvas, { tape, n }) draws the hero. Cloth(canvas, { label }) draws one woven label stitched on black cloth.
window.Cloth = (cv, o) => {
  const g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) return null
  const HEAD = `precision highp float;uniform vec2 R,P,Fo;uniform float T,S,M,D;
float h1(float n){return fract(sin(n*91.345+7.1)*47453.5453);}float h2(vec2 a){return fract(sin(dot(a,vec2(12.9898,78.233)))*43758.5453);}
// one strand: a is across it, b is along it, both from -.5 to .5. u says whether it runs up or sideways.
vec4 yarn(float a,float b,float id,vec3 c,float u,vec2 bend){float w=.475,aa=1.3/(S*M),al=smoothstep(w,w-aa,abs(a)),k=clamp(abs(a)/w,0.,1.),z=sqrt(1.-k*k*.96),e=pow(min(1.,abs(b)*2.),3.);
float big=smoothstep(9.,30.,S*M),f1=sin((a*2.4+b*1.7)*13.+id*6.283),f2=sin((a*4.1-b*2.3)*29.+id*17.);float ax=a/w*.92+(f1*.2+f2*.1)*(.35+big);vec2 n2=u>.5?vec2(ax,sign(b)*e*.62):vec2(sign(b)*e*.62,ax);vec3 n=normalize(vec3(n2+bend,z+.28)),L=normalize(vec3(-.42,-.6,.86));float d=dot(n,L)/L.z,l=(.60+.60*d-.14*e*(1.-big*.4))*1.09;float s=pow(max(0.,dot(n,normalize(L+vec3(0.,0.,1.)))),26.);
vec3 q=c*clamp(l,.0,1.7)*(1.+.05*(h1(id*3.7)-.5));q/=max(1.,max(q.r,max(q.g,q.b)));return vec4(q+s*(.05+.1*big),al);}
vec2 sway(vec2 w){float x=w.x/R.y*D,y=w.y/R.y*D;return vec2(cos(x*3.1+y*1.4+T*.55)*.6+cos(x*6.3-y*2.6-T*.38)*.4,cos(y*4.2+x*1.9+T*.42)*.5+cos(y*7.7-x*3.2-T*.6)*.25);}
vec2 lift(vec2 w){vec2 d=(w-P)/(150.);float q=dot(d,d);return d*exp(-q)*2.2;}
`
  const F = o.label ? HEAD + `uniform sampler2D A;uniform vec4 B;
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,b=sway(p)*.26+lift(p)*.5;vec2 w=p+b*5.;
// the coat underneath
vec2 c=floor(w/(S*1.5)),f=fract(w/(S*1.5))-.5;float tw=step(2.,mod(c.x+c.y,4.));vec3 k=vec3(.074,.074,.082)*(1.+.55*h2(c));vec4 y=tw>.5?yarn(f.x,f.y,h1(c.x),k,1.,b):yarn(f.y,f.x,h1(c.y+9.),k*.8,0.,b);vec3 col=y.rgb*y.a+vec3(.02)*(1.-y.a);
vec2 q=(w-B.xy)/B.zw;vec2 ed=max(abs(q-.5)-.5,0.)*B.zw;float sh=exp(-dot(ed+vec2(0.,-3.)*step(1.,q.y),ed)/900.);col*=1.-.72*sh*step(.0001,ed.x+ed.y);
if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 a=w/S,i=floor(a),r=a-i-.5;vec2 m=(i+.5)*S;vec3 im=mix(texture2D(A,(m-B.xy)/B.zw).rgb,texture2D(A,q).rgb,.62);float lu=dot(im,vec3(.3,.59,.11));float ov=step(.5,mod(i.x+i.y,2.));vec4 z=ov>.5?yarn(r.x,r.y,h1(i.x),im,1.,b):yarn(r.y,r.x,h1(i.y+31.),im,0.,b);z.rgb*=1.10;col=mix(im*.72,z.rgb,z.a);float rim=min(min(q.x,1.-q.x)*B.z,min(q.y,1.-q.y)*B.w);col*=.72+.28*smoothstep(0.,9.,rim);col*=1.+.34*b.x-.42*b.y;col*=.93+.12*smoothstep(.0,.5,q.y)-.05*smoothstep(.6,1.,q.y);}
gl_FragColor=vec4(col,1.);}` : HEAD + `uniform sampler2D A,K;uniform vec3 C;uniform vec2 X;uniform float N,Hp,Kp,Pk,Sp,G;
vec3 art(vec2 t){float m=floor(t.y/Hp),v=1.-fract(t.y/Hp);vec2 u=vec2(t.x,v);if(abs(m-Kp)<.5)return texture2D(K,u).rgb;return texture2D(A,vec2(u.x,(mod(m,N)+clamp(v,.002,.998))/N)).rgb;}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,w=Fo+(p-Fo)/M;float W=X.y-X.x;vec2 b=sway(w)*.30+lift(w)*.62;float calmTop=smoothstep(C.x-10.,C.x+90.,w.y);vec2 z=w+b*8.*calmTop;
// where the cloth ends: the shuttle has passed this column, or it is still coming
float dir=mod(Sp,2.),fr=fract(C.z),sx=mix(X.x-130.,X.x+W+130.,dir>.5?1.-fr:fr),past=smoothstep(-26.,26.,dir>.5?z.x-sx:sx-z.x),top=(floor(C.z)+past)*Pk;
float ty=C.y+(C.x-z.y);float s=(z.x-X.x)/W;vec2 a=vec2((z.x-X.x)/S,ty/S),i=floor(a),f=fract(a)-.5;f.y=-f.y;float in1=step(X.x,z.x)*step(z.x,X.x+W);
vec3 bg=vec3(0.);float al=0.;vec3 col=vec3(0.);vec2 mid=vec2(((i.x+.5)*S)/W,(i.y+.5)*S);
float gv=h1(i.x+3.),gh=h1(i.y+57.),uv=step(.5,mod(i.x,2.)),pv=p.y/(R.y/D),ph=p.x/(R.x/D);
float V=G<=0.?1.:step(uv>.5?pv:1.-pv,1.25-G*(1.25+gv*.9)),Hh=G<=0.?1.:step(mod(i.y,2.)>.5?ph:1.-ph,1.25-G*(1.25+gh*.9));
if(ty<top){float ov=step(.5,mod(i.x+i.y,2.));vec3 im=mix(art(mid),art(vec2(s,ty)),.5*(1.-smoothstep(8.,24.,S*M)));
float side=0.;if(in1<.5){float out1=max(X.x-z.x,z.x-X.x-W);side=step(out1,4.+13.*h1(i.y*1.7+step(X.x,z.x)*9.));im=art(vec2(z.x<X.x?.012:.988,mid.y));}
if(in1>.5){float dv=smoothstep(3.4,11.,M);vec3 wf=mix(im*.97,vec3(.055,.055,.062)*(1.+.3*h1(i.y+5.)),dv);vec4 q1=yarn(f.x,f.y,h1(i.x),mix(im,mix(im,vec3(.97),step(.86,h1(i.x*1.3+2.))),dv),1.,b*calmTop),q2=yarn(f.y,f.x,h1(i.y+31.),wf,0.,b*calmTop);q1.a*=V;q2.a*=Hh;vec4 o1=ov>.5?q1:q2,o2=ov>.5?q2:q1;float un=.72;al=max(o1.a,o2.a);al=max(al,step(G,.001));col=mix(mix(im*.62*(1.-dv*.8),o2.rgb*un,o2.a),o1.rgb,o1.a);if(al<.99)col*=al;
float fo=dot(b,vec2(.62,-.78));col*=1.+(fo>0.?.42:.62)*fo*calmTop;
// it bends over the front beam and out of sight
float e=clamp((w.y-(R.y/D-96.))/96.,0.,1.);col*=1.-.62*e*e*step(M,1.02);}
else if(side>.5){vec4 q=yarn(f.y,f.x*.2,h1(i.y+31.),im,0.,vec2(0.));al=q.a*Hh;col=q.rgb*al;}
else{float out1=max(X.x-z.x,z.x-X.x-W);al=.17*exp(-out1*out1/900.)*smoothstep(top,top-60.,ty)*step(M,3.);}
}else if(in1>.5){// bare warp: the picture is already in the threads
float up=(ty-top);vec3 im=mix(art(vec2(mid.x,ty)),art(vec2(mid.x,top+3.)),smoothstep(14.,46.,up));float odd=mod(i.x,2.);float a1=f.x+ (odd-.5)*.10*exp(-up/40.);vec4 q=yarn(a1*1.9,0.,h1(i.x),im*mix(.86,1.06,odd),1.,vec2(0.));float fade=exp(-up/G2)*.92;al=q.a*fade*V;col=q.rgb*al;}
// the shuttle, with its thread running back to the cloth
if(M<1.6){vec2 q=vec2(z.x-sx,(top-ty));q=vec2(w.x-sx,w.y-(C.x+C.y-(floor(C.z)+.5)*Pk)+3.);float r=length(vec2(max(abs(q.x)-31.,0.)*(.42),q.y))-8.5;float sa=smoothstep(.8,-.8,r);if(sa>0.){float ny=q.y/8.5;vec3 wd=mix(vec3(.80,.95,.30),vec3(.62,.78,.16),smoothstep(-.7,1.,ny));wd+=.35*exp(-pow((ny+.45)*3.4,2.));float slot=smoothstep(1.,-1.,length(vec2(max(abs(q.x)-14.,0.),q.y))-3.4);wd=mix(wd,vec3(.10,.12,.05),slot*.85);col=mix(col,wd,sa);al=max(al,sa);}
float sd=exp(-pow(length(vec2(max(abs(q.x)-28.,0.),q.y-11.))/9.,2.))*.24*(1.-sa);col*=1.-sd;al=max(al,sd);}
gl_FragColor=vec4(col,al);}`.replace('G2', '58.')
  const sh = (t, c) => { const x = g.createShader(t); g.shaderSource(x, c); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(x)); return x }, Pg = g.createProgram()
  g.attachShader(Pg, sh(g.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}')); g.attachShader(Pg, sh(g.FRAGMENT_SHADER, F)); g.linkProgram(Pg); g.useProgram(Pg)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(Pg, 'v'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0)
  const U = {}, u = (n) => (n in U ? U[n] : (U[n] = g.getUniformLocation(Pg, n))), tx = [null, null]
  const put = (i, src) => { tx[i] = tx[i] || g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tx[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v) }
  const Q = { ok: 0, W: 0, H: 0, dpr: 1, put, size() { Q.dpr = Math.min(Q.max || o.dpr || 2, devicePixelRatio || 1); Q.W = cv.clientWidth; Q.H = cv.clientHeight; cv.width = Math.round(Q.W * Q.dpr); cv.height = Math.round(Q.H * Q.dpr); g.viewport(0, 0, cv.width, cv.height) },
    // v: numbers for the shader, by name
    draw(v) { if (!Q.ok) return; g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(u('R'), cv.width, cv.height); g.uniform1f(u('D'), Q.dpr); g.uniform1i(u('A'), 0); if (!o.label) g.uniform1i(u('K'), 1); for (const k in v) { const x = v[k]; if (typeof x === 'number') g.uniform1f(u(k), x); else g['uniform' + x.length + 'f'](u(k), ...x) } g.drawArrays(g.TRIANGLES, 0, 3) } }
  Q.size(); if (o.tape) { put(1, Object.assign(document.createElement('canvas'), { width: 2, height: 2 })); const m = new Image(); m.onload = () => { put(0, m); Q.ok = 1; o.ready && o.ready() }; m.src = o.tape }
  return Q
}
