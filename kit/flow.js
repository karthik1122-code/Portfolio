// Workflows drawn as vectors on a canvas, so they stay sharp however close you get. window.Flow(canvas) gives back a painter.
(()=>{const C=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ez=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
const LIME='#fff',GX=250,GY=200,S=58,ICON={};for(const k in window.FICON)ICON[k]=new Path2D(window.FICON[k])
// where each workflow sits on the map. the first one is in the middle.
const SPOT=[[0,0],[-1,-1],[0,-1],[1,-1],[1,0],[-1,1],[0,1],[1,1],[-1,0],[-1,-2],[0,2],[1,-2]]
const W=window.FLOWS.map(([name,line,N,E],i)=>{const mx=Math.max(...N.map(n=>n[1])),[gx,gy]=SPOT[i],ox=gx*1560-(mx*GX)/2+(gy%2?(gx?0:-60):0),oy=gy*690;const at={},nodes=N.map(n=>at[n[0]]={x:ox+n[1]*GX,y:oy+n[2]*GY,k:n[3],i:n[4],t:n[5],d:0,on:0,run:0});const wires=E.map(e=>({a:at[e[0]],b:at[e[1]]}));for(let r=0;r<9;r++)wires.forEach(w=>{w.b.d=Math.max(w.b.d,w.a.d+1)});return{name,line,nodes,wires,at,len:Math.max(...nodes.map(n=>n.d)),x:ox+mx*GX/2,y:oy,w:mx*GX+S*4,off:(i*.37)%1,per:5200+i*340,hot:0}})
const bez=(w,t)=>{const x1=w.a.x+S,y1=w.a.y,x2=w.b.x-S,y2=w.b.y,h=Math.max(40,(x2-x1)*.5),u=1-t;return[u*u*u*x1+3*u*u*t*(x1+h)+3*u*t*t*(x2-h)+t*t*t*x2,u*u*u*y1+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y2]}
window.Flow=cv=>{const x=cv.getContext('2d');let w=0,h=0,D=1;const F={W,size(){D=Math.min(2,devicePixelRatio||1);w=cv.clientWidth;h=cv.clientHeight;cv.width=w*D;cv.height=h*D},to(px,py,cam,z=0){const s=cam.s,c=Math.cos(cam.r),n=Math.sin(cam.r),dx=px-cam.x,dy=py-cam.y;return[w*cam.ax+(dx*c-dy*n)*s,h*cam.ay+((dx*n+dy*c)*cam.k)*s-z*s*Math.sqrt(1-cam.k*cam.k)]}}
const plane=(cam,px,py,z)=>{const s=cam.s,c=Math.cos(cam.r),n=Math.sin(cam.r),[X,Y]=F.to(px,py,cam,z);x.setTransform(D*s*c,D*s*n*cam.k,-D*s*n,D*s*c*cam.k,D*X,D*Y)}
const tile=(k)=>{x.beginPath();if(k==='t')x.roundRect(-S,-S,S*2,S*2,[S*.95,30,30,S*.95]);else if(k==='a')x.arc(0,0,S*1.04,0,7);else if(k==='q'){x.save();x.rotate(Math.PI/4);x.roundRect(-S*.8,-S*.8,S*1.6,S*1.6,22);x.restore()}else x.roundRect(-S,-S,S*2,S*2,30)}
F.draw=(cam,t,o={})=>{const list=o.only!=null?[W[o.only]]:W,tilt=Math.sqrt(1-cam.k*cam.k),TH=26*C(tilt*1.6);x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,w,h)
// dots
if(!o.nodots){const st=62,a=C((cam.s-.16)*3)*.16;if(a>.01){x.fillStyle=`rgba(255,255,255,${a})`;const R=Math.hypot(w,h)/cam.s*.62/Math.max(.4,cam.k),x0=Math.floor((cam.x-R)/st),x1=Math.ceil((cam.x+R)/st),y0=Math.floor((cam.y-R)/st),y1=Math.ceil((cam.y+R)/st);if((x1-x0)*(y1-y0)<9000)for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){const[X,Y]=F.to(i*st,j*st,cam);if(X>-4&&X<w+4&&Y>-4&&Y<h+4)x.fillRect(X-1,Y-1,2.2,2.2)}}}
const Q=[];for(const f of list){const[X,Y]=F.to(f.x,f.y,cam);if(X<-f.w*cam.s||X>w+f.w*cam.s||Y<-700*cam.s||Y>h+700*cam.s)continue
// how far along each run is: by scroll for the one you follow, by the clock for the rest
const lead=o.lead&&f===W[0]?o.lead.p:((t/f.per+f.off)%1)*(f.len+1.9),dim=o.dim&&f!==W[0]?o.dim:1;f.on=lead;f.hot+=((o.hover===f?1:0)-f.hot)*.18
plane(cam,0,0,0);x.lineCap='round';for(const e of f.wires){const a=C(lead-e.a.d-.32,0,.68)/.68,x1=e.a.x+S,y1=e.a.y,x2=e.b.x-S,y2=e.b.y,q=Math.max(40,(x2-x1)*.5);plane(cam,0,0,0);x.translate(0,0);x.lineWidth=5;x.strokeStyle=`rgba(255,255,255,${.3*dim})`;x.beginPath();x.moveTo(x1,y1);x.bezierCurveTo(x1+q,y1,x2-q,y2,x2,y2);x.stroke();const skip=e.no&&o.lead;if(a>0&&!skip){x.strokeStyle=LIME;x.globalAlpha=dim;x.beginPath();for(let i=0;i<=22;i++){const[u,v]=bez(e,a*i/22);i?x.lineTo(u,v):x.moveTo(u,v)}x.stroke();if(a<1){const[u,v]=bez(e,a);x.fillStyle='#fff';x.beginPath();x.arc(u,v,11,0,7);x.fill();x.fillStyle='#ffffff38';x.beginPath();x.arc(u,v,24,0,7);x.fill()}x.globalAlpha=1}}
for(const n of f.nodes){const[,yy]=F.to(n.x,n.y,cam);Q.push([yy,n,lead,f,dim])}
if(o.names){const a=o.names;x.globalAlpha=a*dim;plane(cam,f.x-f.w/2+S*.4,f.y-(f.nodes.some(n=>n.y<f.y-150)?292:232),0);x.fillStyle=f.hot>.4?'#fff':'#ffffffd0';x.font='560 62px M';x.letterSpacing='-3px';x.textAlign='left';x.fillText(f.name,0,0);x.globalAlpha=1}}
Q.sort((a,b)=>a[0]-b[0]);for(const[,n,lead,f,dim]of Q){const r=lead-n.d,run=C(r/.3)*(1-C((r-.3)/.1)),done=n.skip&&o.lead?0:C((r-.26)/.12),z=TH*(1-.62*run);x.globalAlpha=dim
if(tilt>.05){plane(cam,n.x+9,n.y+12,0);x.fillStyle='#0009';tile(n.k);x.fill();const st=Math.max(2,Math.ceil(z/4));for(let i=0;i<st;i++){plane(cam,n.x,n.y,z*i/st);x.fillStyle=done>.5?'#8b8f98':'#07080a';tile(n.k);x.fill()}}
plane(cam,n.x,n.y,z);x.fillStyle=done>.5?'#fff':'#15171bf2';tile(n.k);x.fill();if(done<.5){x.lineWidth=2.5;x.strokeStyle='#ffffff4a';x.stroke()}
if(run>0&&done<1){x.lineWidth=7;x.strokeStyle=LIME;x.globalAlpha=dim*run;x.save();x.scale(1.2,1.2);tile(n.k);x.setLineDash([70,56]);x.lineDashOffset=-t*.16;x.stroke();x.restore();x.globalAlpha=dim}
const c=done>.5?'#0a0a0b':'#fff',p=ICON[n.i];x.save();x.translate(-27,-27);x.scale(2.25,2.25);if(n.i[1]===':'){x.fillStyle=c;x.fill(p)}else{x.strokeStyle=c;x.lineWidth=2;x.lineCap=x.lineJoin='round';x.stroke(p)}x.restore()
if(n.k==='t'){x.save();x.translate(-S-34,-15);x.scale(1.2,1.2);x.strokeStyle=LIME;x.lineWidth=2.4;x.lineCap=x.lineJoin='round';x.globalAlpha=dim*.95;x.stroke(ICON.zap);x.restore()}
const la=(o.labels??C((cam.s-.34)*5))*dim;if(la>.01){x.globalAlpha=la;plane(cam,n.x,n.y+S+38,0);x.fillStyle='#fff';x.font='540 25px M';x.letterSpacing='-.8px';x.textAlign='center';x.fillText(n.t,0,0)}x.globalAlpha=1}
return Q.length};return F}})()
