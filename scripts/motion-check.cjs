const {chromium}=require('playwright-core'), fs=require('fs'),cp=require('child_process')
fs.mkdirSync('captures',{recursive:true})
async function run(b,w,ref=false){
 const h=w===390?844:900,id=(ref?'ref':'')+w
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390})
 const wait=t=>p.waitForTimeout(t), shot=n=>p.screenshot({path:'captures/'+id+n+'.jpg',quality:85})
 const url=ref?'https://rekhchandsahu.com/':'https://karthikuppari.vercel.app/'
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
 await wait(5300)
 await shot('hero')
 const cards=p.locator(ref?'.case-card':'.work-edition > .work-entry'),rows=p.locator(ref?'.more-project-item':'.research-row')
 const scroll=async(n,f,ms)=>n.evaluate((el,[f,ms])=>new Promise(done=>{
 const r=el.getBoundingClientRect(), start=scrollY,delta=(el.classList.contains('research-row') && innerWidth<760 ? el.parentElement.querySelector('article').getBoundingClientRect().top + el.clientWidth/3+ Array.from(el.parentElement.querySelectorAll('article')).indexOf(el)*(el.querySelector('.work-caption').offsetHeight+52) : r.top+r.height/2)-innerHeight*f,t=performance.now()
 function go(now){const x=Math.min(1,(now-t)/ms);window.scrollTo({top:start+delta*(x*x*(3-2*x)),behavior:'instant'});if(x<1)requestAnimationFrame(go);else done()}
 requestAnimationFrame(go)
 }),[f,ms])
 await scroll(cards.first(),1.23,180);await wait(550)
 const data=[]
 let c,ff,clock,last
 if(!ref){
 c=await p.context().newCDPSession(p)
 ff=cp.spawn('/tmp/check/node_modules/@ffmpeg-installer/linux-x64/ffmpeg',['-loglevel','error','-f','image2pipe','-framerate','20','-i','pipe:0','-pix_fmt','yuv420p','-c:v','libx264','-threads','2','-preset','veryfast','-crf','22','-movflags','+faststart','captures/'+id+'.mp4'],{stdio:['pipe','inherit','inherit']})
 c.on('Page.screencastFrame',e=>{last=Buffer.from(e.data,'base64');c.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})})
 await c.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:1440,maxHeight:900})
 clock=setInterval(()=>{if(last)ff.stdin.write(last)},50)
 }
 for(const [i,f] of [[0,.86],[0,.5],[1,.5],[2,.48],[3,.5]]){
 await scroll(cards.nth(i),f,ref?450:i===2?2350:850);await wait(460)
 await shot('top'+i+f)
 data.push(await cards.nth(i).evaluate(n=>[n.getBoundingClientRect().top,getComputedStyle(n.querySelector('.cover,.case-card-thumb')).clipPath]))
 }
 for(const i of [0,1,2,3,2,1,0]){
 const row=rows.nth(i)
 await scroll(row,.52,ref?370:i===0&&data.length===5?2000:760)
 if(ref&&w===1440)await row.hover()
 await wait(860)
 await shot('row'+i+'at'+data.length)
 data.push(await row.evaluate(n=>[n.getAttribute('aria-label'),n.hasAttribute('data-current'),n.querySelector('video')?.currentTime]))
 }
 if(!ref){
 clearInterval(clock);await c.send('Page.stopScreencast');ff.stdin.end();await new Promise(r=>ff.on('close',r))
 data.push(await p.evaluate(()=>[innerWidth,document.body.scrollWidth]))
 fs.writeFileSync('captures/'+id+'.json',JSON.stringify(data))
 for(let i=0;i<4;i++) {
 const entry=cards.nth(i)
 await scroll(entry,.5,250);await wait(1200)
 if(w===1440)await entry.locator('button').hover()
 await wait(1000)
 await shot('hover'+i)
 const clip=await entry.locator('video').evaluate(v=>v.currentTime)
 const hit=await entry.locator('.work-links a').evaluateAll(aa=>aa.map(a=>{const r=a.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('a')===a}))
 const delta=await entry.evaluate(n=>{
 const middle=s=>{const r=n.querySelector(s).getBoundingClientRect();return r.y+r.height/2}
 return middle("summary")-middle(".work-links a")
 })
 data.push({i,clip,hit,delta})
 await p.mouse.move(0,0)
 }
 fs.writeFileSync('captures/'+id+'.json',JSON.stringify(data))
 for(const key of ['manifesto','personal','record','skills','terminal']){
 await p.locator('.'+key).first().evaluate(n=>n.scrollIntoView({block:'center'}));await wait(1600);await shot(key)
 }
 await scroll(rows.first(),.52,500);await wait(900)
 await rows.first().locator('.work-name').click()
 await p.waitForSelector('#facts dd',{timeout:12000})
 await shot('lab')
 await p.goto(url,{waitUntil:'domcontentloaded'});await wait(5000)
 await scroll(rows.nth(1),.52,190);await wait(700)
 await rows.nth(1).locator('.work-name').click()
 await p.waitForSelector('#result .summary',{timeout:12000});await shot('eval')
 }else fs.writeFileSync('captures/'+id+'.json',JSON.stringify(data))
 await p.close()
}
;(async()=>{cp.execSync('npm install --prefix /tmp/check @ffmpeg-installer/linux-x64 --no-audit --no-fund');const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await Promise.all([390,1440].map(async width=>{for(const ref of [false])try{await run(b,width,ref)}catch(e){console.log(width,ref,e.message);fs.writeFileSync('captures/'+width+ref+'.txt',e.message)}}))}finally{await b.close();process.exit()}})()
