const {chromium}=require('playwright-core'), fs=require('fs'),cp=require('child_process')
fs.mkdirSync('captures',{recursive:true})
async function run(b,w,ref=false){
 const h=w===390?844:900,id=(ref?'ref':'')+w
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390})
 const wait=t=>p.waitForTimeout(t), shot=n=>p.screenshot({path:'captures/'+id+n+'.jpg',quality:85})
 const url=ref?'https://rekhchandsahu.com/':'https://karthikuppari.vercel.app/'
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
 window.hits={}
 function check(){
 for(const s of ['.hx-claim b','.browse-work .type-word','.research-list .type-char','.manifesto .type-word','.type-line','#experience-title .type-word','.sheet h3 .type-word','#skills-title .type-word']){
 const el=document.querySelector(s)
 if(el && +getComputedStyle(el).opacity>0 && +getComputedStyle(el).opacity<1)window.hits[s]=1
 }
 requestAnimationFrame(check)
 }
 requestAnimationFrame(check)
 })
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
 for(const key of ['manifesto','personal','record','skills','terminal']){
 await p.locator('.'+key).first().evaluate(n=>n.scrollIntoView({block:'center'}));await wait(1250);await shot(key)
 }
 const skill=p.locator('.skill-line').first()
 if(w===1440)await skill.hover();else await skill.focus()
 await wait(450)
 data.push(await skill.locator('strong').evaluate(el=>getComputedStyle(el).transform))
 await p.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await wait(500)
 data.push(await p.evaluate(()=>[window.hits,innerWidth,document.body.scrollWidth,getComputedStyle(document.querySelector('.closemark span')).letterSpacing]))
 await p.emulateMedia({reducedMotion:'reduce'});await wait(650)
 data.push(await p.locator('.type-word,.type-char,.type-line').count(),errors)
 fs.writeFileSync('captures/'+id+'.json',JSON.stringify(data))
 await p.close()
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await Promise.all([390,1440].map(width=>run(b,width)))}finally{await b.close()}})()
