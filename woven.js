// Webloom — the woven hero, drawn in code. A plain weave of threads, lit like draped silk.
(()=>{const cv=document.getElementById('weave');if(!cv)return;const g=cv.getContext('2d');let W,H,off,og,DPR,mx=0,my=0,tmx=0,tmy=0;
const warp=['#e8e3d6','#ded8c8','#d2ccbb'],weft=['#c8c3b4','#bdb8a9','#d8d2c2'];
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const shade=(base,k)=>{const m=base.match(/\w\w/g).map(h=>parseInt(h,16));return`rgb(${m.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')})`};
function bake(){const s=Math.max(13,Math.round(W/96)),tw=s*0.70;og.clearRect(0,0,off.width,off.height);og.save();og.scale(DPR,DPR);
 og.fillStyle='#0a0b0e';og.fillRect(0,0,W,H);
 const cols=Math.ceil(W/s)+1,rows=Math.ceil(H/s)+1,warpAt=i=>warp[i%3],weftAt=j=>weft[j%3];
 const vbar=i=>{const x=i*s,base=warpAt(i),lg=og.createLinearGradient(x-tw/2,0,x+tw/2,0);lg.addColorStop(0,shade(base,.52));lg.addColorStop(.4,shade(base,1.07));lg.addColorStop(.62,base);lg.addColorStop(1,shade(base,.46));og.fillStyle=lg;rr(og,x-tw/2,-s,tw,H+2*s,tw*.42)};
 const hbar=(j,x0,x1)=>{const y=j*s,base=weftAt(j),lg=og.createLinearGradient(0,y-tw/2,0,y+tw/2);lg.addColorStop(0,shade(base,.5));lg.addColorStop(.42,shade(base,1.04));lg.addColorStop(.64,base);lg.addColorStop(1,shade(base,.44));og.fillStyle=lg;rr(og,x0,y-tw/2,x1-x0,tw,tw*.42)};
 for(let i=0;i<cols;i++)vbar(i);
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if((i+j)&1)hbar(j,i*s-tw/2-0.5,i*s+tw/2+0.5);
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)if(!((i+j)&1)){const x=i*s,base=warpAt(i),lg=og.createLinearGradient(x-tw/2,0,x+tw/2,0);lg.addColorStop(0,shade(base,.52));lg.addColorStop(.4,shade(base,1.08));lg.addColorStop(.62,base);lg.addColorStop(1,shade(base,.46));og.fillStyle=lg;rr(og,x-tw/2,j*s-tw/2-0.5,tw,tw+1,tw*.4)}
 // light it: bright where it is hit, falling to near-dark at the edges
 const fx=W*0.70,fy=H*0.44,R=Math.hypot(W,H)*0.64,lit=og.createRadialGradient(fx,fy,0,fx,fy,R);
 lit.addColorStop(0,'#fffdf6');lit.addColorStop(.3,'#d7d2c3');lit.addColorStop(.56,'#595751');lit.addColorStop(.82,'#17171a');lit.addColorStop(1,'#0a0b0e');
 og.globalCompositeOperation='multiply';og.fillStyle=lit;og.fillRect(0,0,W,H);
 og.globalCompositeOperation='soft-light';const cast=og.createRadialGradient(fx,fy,0,fx,fy,R*0.8);cast.addColorStop(0,'#a7c08f66');cast.addColorStop(.5,'#d8c9a422');cast.addColorStop(1,'#00000000');og.fillStyle=cast;og.fillRect(0,0,W,H);
 // draped silk: angled folds of light and shadow so the cloth reads as fabric, not a flat grid
 og.globalCompositeOperation='soft-light';og.save();og.translate(W/2,H/2);og.rotate(-0.13);
 const fg=og.createLinearGradient(-W*0.75,0,W*0.75,0);
 [[0,'#00000000'],[0.10,'#fff6e6aa'],[0.19,'#04060acc'],[0.30,'#fff6e688'],[0.40,'#04060abb'],[0.52,'#fff6e69a'],[0.63,'#04060ab0'],[0.74,'#fff6e680'],[0.85,'#04060aa8'],[0.95,'#fff6e66a'],[1,'#00000000']].forEach(s=>fg.addColorStop(s[0],s[1]));
 og.fillStyle=fg;og.fillRect(-W*0.75,-H,W*1.5,H*2);og.restore();
 // a second, finer fold set crossing the first, for woven-cloth ripple
 og.globalCompositeOperation='soft-light';og.save();og.translate(W/2,H/2);og.rotate(0.05);
 const fg2=og.createLinearGradient(0,-H*0.7,0,H*0.7);
 [[0,'#00000000'],[0.2,'#ffffff30'],[0.4,'#00000038'],[0.6,'#ffffff26'],[0.8,'#0000002e'],[1,'#00000000']].forEach(s=>fg2.addColorStop(s[0],s[1]));
 og.fillStyle=fg2;og.fillRect(-W,-H*0.7,W*2,H*1.4);og.restore();
 og.globalCompositeOperation='source-over';og.restore();}
function size(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=cv.parentElement.offsetHeight||innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';off=off||document.createElement('canvas');off.width=W*DPR;off.height=H*DPR;og=off.getContext('2d');bake()}
size();addEventListener('resize',size);
addEventListener('pointermove',e=>{tmx=e.clientX/W-.5;tmy=e.clientY/H-.5});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let vis=true;
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
const t0=performance.now();
function frame(now){if(vis&&!document.hidden){const t=(now-t0)/1000;mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
 const px=mx*18*DPR,py=my*12*DPR;g.drawImage(off,-px,-py,cv.width+2*Math.abs(px)+40,cv.height+2*Math.abs(py)+40);
 if(!calm){g.save();g.scale(DPR,DPR);
  const a=t*0.06,cxp=(0.5+Math.cos(a)*0.6)*W,cyp=(0.5+Math.sin(a*1.3)*0.6)*H,sheen=g.createRadialGradient(cxp,cyp,0,cxp,cyp,W*0.6);
  sheen.addColorStop(0,'rgba(255,252,240,0.14)');sheen.addColorStop(.5,'rgba(255,252,240,0.04)');sheen.addColorStop(1,'rgba(255,252,240,0)');
  g.globalCompositeOperation='soft-light';g.fillStyle=sheen;g.fillRect(0,0,W,H);
  const a2=t*0.04+2,c2x=(0.5+Math.cos(a2)*0.7)*W,c2y=(0.5-Math.sin(a2)*0.5)*H,sh2=g.createRadialGradient(c2x,c2y,0,c2x,c2y,W*0.5);
  sh2.addColorStop(0,'rgba(167,192,143,0.09)');sh2.addColorStop(1,'rgba(167,192,143,0)');g.fillStyle=sh2;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.restore();}
 }
 requestAnimationFrame(frame);}
requestAnimationFrame(frame);})();
