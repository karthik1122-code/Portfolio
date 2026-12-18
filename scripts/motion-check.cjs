const {chromium}=require('playwright-core'),fs=require('fs'),cp=require('child_process')
fs.mkdirSync('captures',{recursive:true})
cp.execSync('npm ci --no-audit --no-fund && npm run build',{stdio:'inherit'})
const server=cp.spawn('python3',['-m','http.server','8899','--directory','out'],{stdio:'ignore'})
async function test(b,w){
 const p=await b.newPage({viewport:{width:w,height:w===390?844:900},isMobile:w===390,hasTouch:w===390})
 const wait=t=>p.waitForTimeout(t)
 await p.goto('http://localhost:8899/');await wait(5200)
 const cards=p.locator('.work-entry')
 const stats=[]
 for(let i=0;i<8;i++){
 const el=cards.nth(i)
 await el.evaluate(n=>{
 const list=n.closest('.research-list')
 const pos=list&&innerWidth<760?list.querySelector('article').getBoundingClientRect().top+list.clientWidth/3+Array.from(list.querySelectorAll('article')).indexOf(n)*(n.querySelector('.work-caption').offsetHeight+52):n.getBoundingClientRect().top+n.clientHeight/2
 scrollBy({top:pos-innerHeight*.52,behavior:'instant'})
 })
 await wait(1350)
 await p.screenshot({path:'captures/'+w+'card'+i+'.jpg',quality:86})
 const links=el.locator('.work-links a')
 for(let j=0;j<await links.count();j++)stats.push(await links.nth(j).evaluate(a=>{const r=a.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('a')===a}))
 }
 fs.writeFileSync('captures/'+w+'.json',JSON.stringify(stats))
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{await Promise.all([390,1440].map(w=>test(b,w)))}finally{await b.close();server.kill()}})()
