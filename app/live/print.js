// The Charminar as a live engraving: one ink, fine lines, moving clouds. The cursor is the sun.
// public/charminar.webp holds three lightings in red, green and blue (sun left, sun right, night), with the cut-out beside them.
const V = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const F = `precision highp float;uniform vec2 r,m;uniform float t,sun,night,rise,px;uniform vec4 at;uniform sampler2D tex;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.52;}return s/.96;}
vec3 ramp(float x){vec3 a=vec3(.016,.024,.094),b=vec3(.055,.086,.376),c=vec3(.094,.141,.714),d=vec3(.408,.463,.957),e=vec3(.804,.828,1.),f=vec3(.965,.969,1.);return x<.2?mix(a,b,x/.2):x<.46?mix(b,c,(x-.2)/.26):x<.68?mix(c,d,(x-.46)/.22):x<.87?mix(d,e,(x-.68)/.19):mix(e,f,(x-.87)/.13);}
void main(){vec2 q=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);float y=q.y/r.y;vec2 s=vec2(q.x/r.y+t*.006,y);
float w=fb(s*vec2(2.6,3.4)+11.),c=fb(s*vec2(2.6,3.6)+vec2(w*1.1,w*.4)+vec2(t*.008,0.)),c2=fb((s+vec2(-.004,-.016))*vec2(2.6,3.6)+vec2(w*1.1,w*.4)+vec2(t*.008,0.));
float lit=clamp((c-c2)*7.+.5,0.,1.),cl=smoothstep(.49,.68,c);float sky=mix(.26+.20*pow(y,1.3),.03+.20*pow(y,1.6),night),top=mix(.50+.46*lit,.09+.20*lit,night);float L=mix(sky,sky*.35+top*.65,cl);
vec2 u=(q-at.xy)/at.zw;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec3 k=texture2D(tex,vec2(u.x*.5,u.y)).rgb;float a=texture2D(tex,vec2(.5+clamp(u.x,.002,.998)*.5,u.y)).r;float b=mix(pow(clamp(mix(k.r,k.g,sun)*1.2+.05,0.,1.),.82),clamp(k.b*.84+.04,0.,1.),night);float hz=smoothstep(.78,1.04,y)*.34*(1.-night);L=mix(L,mix(b,.62,hz),smoothstep(.3,.7,a));}
float d=distance(q,m)/r.y;L+=(.10*exp(-d*d*16.))*(1.-night*.3);
float line=.5+.5*cos(6.2832*(q.y+L*13.*px+sin(d*60.-t*3.)*exp(-d*d*60.)*2.4*px)/(3.7*px)),mid=1.-pow(abs(2.*clamp(L,0.,1.)-1.),3.);
L=mix(.36,L,rise)+(line-.5)*.30*mid+(h(q+fract(t))-.5)*.025;gl_FragColor=vec4(ramp(clamp(L,0.,1.)),1.);}`;
/** @param {HTMLCanvasElement} canvas */
export function print(canvas, { still = false, night = 0 } = {}) {
  const g = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" }), gone = () => canvas.remove(); if (!g) { gone(); return () => {}; }
  const P = g.createProgram(); for (const [k, s] of /** @type {[number,string][]} */ ([[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, F]])) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); g.attachShader(P, o); } g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) { gone(); return () => {}; } g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const loc = g.getAttribLocation(P, "p"); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
  const U = (k) => g.getUniformLocation(P, k), T = U("t"), M = U("m"), S = U("sun"), G = U("rise"), A = U("at"), out = (x) => 1 - (1 - x) ** 4; g.uniform1f(U("night"), night);
  let W = 0, H = 0, k = 1, x = -9e3, y = -9e3, tx = x, ty = y, sun = 0.1, to = -1, up = still ? 1 : 0, time = 0, on = false, going = false, last = 0, ready = false, dead = false, box = [0, 0, 1, 1];
  const draw = () => { const e = out(up); g.uniform1f(T, time); g.uniform2f(M, x * k, y * k); g.uniform1f(S, sun); g.uniform1f(G, Math.min(1, up * 2)); g.uniform4f(A, box[0] * k, (box[1] + (1 - e) * H * 0.34) * k, box[2] * k, box[3] * k); g.drawArrays(g.TRIANGLES, 0, 3); };
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; if (!W) return; k = Math.min(W > 760 ? 1.25 : 2, devicePixelRatio || 1); canvas.width = W * k; canvas.height = H * k; g.viewport(0, 0, canvas.width, canvas.height); g.uniform2f(U("r"), W * k, H * k); g.uniform1f(U("px"), k); const wide = W > 760, h = wide ? H * (night ? 0.5 : 0.95) : Math.min(H * 0.5, W * 1.4), w = h * 750 / 955; box = [(wide && !night ? W * 0.735 : W / 2) - w * 0.47, H - h * 0.985, w, h]; if (ready) draw(); };
  const step = (now) => { if (!on || document.hidden || dead) { going = false; last = 0; return; } const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; time += dt; if (ready) { up = Math.min(1, up + dt / 2); sun += ((to < 0 ? 0.42 - 0.42 * Math.cos(time * 0.3) : to) - sun) * 0.05; if (tx < -8e3 || x < -8e3) { x = tx; y = ty; } else { x += (tx - x) * 0.1; y += (ty - y) * 0.1; } draw(); } requestAnimationFrame(step); };
  const wake = () => { if (!still && on && !going) { going = true; requestAnimationFrame(step); } };
  const img = new Image(); img.onload = () => { g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); ready = true; size(); }; img.src = "/charminar.webp";
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }), stop = new AbortController(), o = { signal: stop.signal }; ro.observe(canvas); io.observe(canvas); document.addEventListener("visibilitychange", wake, o);
  if (!still) { const host = canvas.parentElement; host.addEventListener("pointermove", (e) => { const b = canvas.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; to = Math.max(0, Math.min(1, tx / W)); }, o); host.addEventListener("pointerleave", () => { tx = ty = -9e3; to = -1; }, o); }
  return () => { dead = true; stop.abort(); ro.disconnect(); io.disconnect(); };
}
