const pw=require('playwright-core')
const sites={ku:'karthikuppari.vercel.app',rs:'rekhchandsahu.com',ds:'dennissnellenberg.com'}
async function scan(b,engine,name,width){
 const mobile=width===390,id=engine+width+name
 const p=await b.newPage({viewport:{width,height:mobile?844:820},isMobile:mobile,hasTouch:mobile})
 p.setDefaultTimeout(5500)
 try{
 await p.addInitScript(()=>{
 window.samples=[];window.sounds=[];window.meters=[]
 const connect=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(dest,...rest){
 if(dest instanceof AudioDestinationNode){
 const a=this.context.createAnalyser();a.fftSize=2048
 connect.call(this,a);meters.push(a)
 }
 return connect.call(this,dest,...rest)
 }
 for(const node of [AudioBufferSourceNode,OscillatorNode]){
 const start=node.prototype.start
 node.prototype.start=function(...args){
 sounds.push([node.name,Math.round((this.buffer?.duration||0)*1000),this.context.state,Math.round(this.frequency?.value||0)])
 return start.apply(this,args)
 }
 }
 const data=new Float32Array(2048)
 window.peak=0
 setInterval(()=>{
 for(const a of meters){a.getFloatTimeDomainData(data);for(const x of data)peak=Math.max(peak,Math.abs(x))}
 },12)
 const frame=()=>{
 const e=document.querySelector('h1 b,h1 .hero-word,.home-header h1')
 if(e){const r=e.getBoundingClientRect();samples.push([Math.round(performance.now()),Math.round(r.x),Math.round(r.y),getComputedStyle(e).opacity])}
 if(performance.now()<9000)requestAnimationFrame(frame)
 };requestAnimationFrame(frame)
 })
 await p.goto('https://'+sites[name]+'/',{waitUntil:'domcontentloaded',timeout:30000})
 const read=async(label,delay)=>{
 await p.waitForTimeout(delay)
 console.log(id,label,JSON.stringify(await p.evaluate(()=>{
 const result={peak:+peak.toFixed(5),sounds:sounds.splice(0,8),animations:document.getAnimations().map(a=>a.effect?.getTiming().duration).slice(0,6),dialogs:document.querySelectorAll('dialog[open]').length}
 peak=0;return result
 })))
 }
 await read('intro',5200)
 console.log(id,'frames',JSON.stringify(await p.evaluate(()=>samples.filter((s,i)=>!i||s[1]!==samples[i-1][1]||s[2]!==samples[i-1][2]||s[3]!==samples[i-1][3]).filter((s,i)=>i%12===0).slice(0,15))))
 await p.mouse.click(6,190)
 await read('unlock',450)
 const act=async e=>mobile?e.tap():e.click()
 let link=p.locator(({ku:'.mast button:visible',rs:mobile?'#navProjectsTrigger':'a[aria-label="Projects"]:visible',ds:'.links-wrap a[href$="/work"]:visible'})[name]).nth(name==='ku'?1:0)
 if(name==='ds'&&!mobile)link=p.locator('a[data-strength="20"][href$="/work"]').first()
 if(!mobile){await link.hover();await read('hover',480)}
 if(name==='ds')return
 if(name==='ku'){
 const stack=p.locator('.work-stack')
 await act(stack);await read('stack',900)
 await p.keyboard.press('Escape');await read('exit-stack',850)
 }

 await act(link);await read('projects',1050);console.log(id,'expanded',await link.getAttribute('aria-expanded'))
 if(name==='ku'){
 if(mobile)await act(p.locator('[aria-label="Close projects"]'));await read('exit',650)
 const toggle=p.locator('[data-sound]')
 await act(toggle);await read('mute',350)
 await act(link);await read('muted-projects',700)
 await p.keyboard.press('Escape');await p.reload({waitUntil:'domcontentloaded',timeout:25000});await p.waitForTimeout(1200)
 console.log(id,'persisted',await toggle.getAttribute('aria-label'))
 }
 }catch(e){console.log(id,e.message.slice(0,170));process.exitCode=1}finally{await p.close()}
}
;(async()=>{for(const engine of ['chromium','webkit']){
 const b=await pw[engine].launch(engine==='chromium'?{channel:'chrome'}:{})
 for(const w of engine==='chromium'?[1280,390]:[390])await Promise.all(Object.keys(sites).map(n=>scan(b,engine,n,w)))
 await b.close()
}})()
