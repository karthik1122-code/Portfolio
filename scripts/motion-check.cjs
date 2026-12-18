const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
const targets=['cognispace','recoverflow','documind','agentgate','kvstore','tinygpt','evalkit','play','nanoscope','spendlog']
async function test(b,name,i,w){
const mobile=w===390,key=w+'-'+name
const p=await b.newPage({viewport:{width:w,height:mobile?844:900},isMobile:mobile,hasTouch:mobile});p.setDefaultTimeout(14000)
const shot=stage=>p.screenshot({path:'captures/'+key+stage+'.jpg',quality:78})
const hit=loc=>mobile?loc.tap():loc.click()
const logs=[]
p.on('pageerror',e=>logs.push(e.message))
p.on('response',r=>{if(r.status()>=400||['xhr','fetch'].includes(r.request().resourceType()))logs.push([r.status(),new URL(r.url()).pathname])})
const text=()=>p.locator('body').innerText(),wait=ms=>p.waitForTimeout(ms)
let first=''
try{
 await p.goto('https://karthikuppari.vercel.app/',{waitUntil:'domcontentloaded'})
 await wait(4900)
 if(i===0)await shot('hero')
 const sel=i===4?'a[href$="/kvstore"]':i===7?'.manifesto button':i===8?'a[href="/nanoscope/"]':i===5||i===6?'.more a[href*="'+name+'"]':'[data-slug="'+name+'"] .story-demo'
 const link=p.locator(sel).first()
 await link.evaluate(n=>n.scrollIntoView({block:'center'}));await wait(1500)
 if(i===2||i===8)await shot('list')
 await hit(link);await wait(3300)
 await shot('start')
 if(i===2){await hit(p.locator('a[href="/app"]:visible').first());await wait(1600)}
 first=await text()
 if(i===4)await wait(500)
 if(i===1){
 await hit(p.locator('[data-case="2"]'))
 await p.waitForFunction(()=>document.querySelector('#verdict').innerText.includes('EXCEPTION QUEUE'))
 }
 if(i===8){
 const before=await p.innerText('#detail')
 await hit(p.locator('#index button').nth(1))
 if(before===await p.innerText('#detail'))throw Error('selection failed')
 }
 if(i===9){
 await p.fill('[aria-label="What did you buy"]','QA chai')
 await p.fill('[aria-label="Amount in rupees"]','25')
 await p.getByRole('button',{name:'Add',exact:true}).click()
 await p.getByText('QA chai',{exact:true}).first().waitFor()
 }
 if(i===0){
 const demo=p.locator('button:visible,a:visible').filter({hasText:/demo|guest|try free/i}).first()
 await hit(demo)
 await p.getByText('Demo workspace',{exact:true}).first().waitFor({timeout:50000})
 }
 if(i===2){await p.fill('#q','How can I tell if response headers have been sent?');await hit(p.locator('#go'))}
 if(i===3)await hit(p.locator('#send'))
 if(i===5)await hit(p.locator('#generate'))
 if(i===6)await hit(p.locator('#swap'))
 if(i===7)await hit(p.locator('.choices button').nth(1))
 await wait(3000)
}catch(e){logs.push(e.message.slice(0,240))}
const last=await text()
const layout=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth])
fs.writeFileSync('captures/'+key+'.json',JSON.stringify({first,last,logs,url:p.url(),layout}))
await shot('end')
await p.close()
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});try{
const jobs=[1440,390].flatMap(w=>targets.map((n,i)=>()=>test(b,n,i,w)))
await Promise.all(Array.from({length:5},async()=>{while(jobs.length)await jobs.shift()()}))
}finally{await b.close()}})()
