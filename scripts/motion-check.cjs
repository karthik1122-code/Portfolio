const {chromium}=require('playwright-core'),fs=require('fs')
fs.mkdirSync('captures',{recursive:true})
const urls=['https://cognispace-sigma.vercel.app','https://recoverflow-ten.vercel.app/#demo','https://documind-opal-alpha.vercel.app/app','https://agentgate-lake.vercel.app','https://spendlog-e525.onrender.com',...['labs/tinygpt/','labs/evalkit/','#play','nanoscope/','demos/spendlog/'].map(u=>'https://karthikuppari.vercel.app/'+u)]
const names=['cognispace','recoverflow','documind','agentgate',null,'tinygpt','evalkit','play','nanoscope','spendlog']
async function film(b,i){
const n=names[i],p=await b.newPage({viewport:{width:1200,height:750}})
p.setDefaultTimeout(15000)
await p.goto(urls[i],{waitUntil:'domcontentloaded'})
const wait=t=>p.waitForTimeout(t)
await wait(2300)
if(i===0){await p.locator('button:visible').filter({hasText:/demo/i}).first().click();await p.getByText('Demo workspace',{exact:true}).first().waitFor({timeout:60000})}
if(i===3)await p.locator('#send').evaluate(e=>e.scrollIntoView({block:'center'}))
if(i===2){await p.fill('#q','How do I download a file?');await p.click('#go')}
if(i===5)await p.click('#generate')
if(i===8)await p.waitForSelector('#index button')
if(i===7)await p.waitForSelector('.choices button')
await wait(1800)
await p.screenshot({path:'captures/'+n+'.png'})
const actions=[
 ()=>p.getByText('Sprint board',{exact:true}).last().click(),
 ()=>p.click('[data-case="2"]'),
 async()=>{await p.fill('#q','How do I serve static files?');await p.click('#go')},
 ()=>p.click('#send'),null,()=>p.click('#generate'),()=>p.click('#swap'),
 ()=>p.locator('.choices button').nth(1).click(),
 ()=>p.locator('#index button').nth(2).click(),
 async()=>{await p.fill('[aria-label="What did you buy"]','Metro ticket');await p.fill('[aria-label="Amount in rupees"]','45');await p.getByRole('button',{name:'Add',exact:true}).click()}
]
const stream=fs.createWriteStream('/tmp/'+n+'.mjpg')
for(let j=0;j<48;j++){
 if(j===8)await actions[i]()
 if(j===26)await p.mouse.wheel(0,i===7?0:345)
 if(j===39)await p.mouse.wheel(0,-345)
 stream.write(await p.screenshot({type:'jpeg',quality:90}))
 await wait(65)
}
await new Promise(r=>stream.end(r))
require('child_process').execFileSync('/tmp/check/node_modules/@ffmpeg-installer/linux-x64/ffmpeg',['-loglevel','error','-f','mjpeg','-r','8','-i','/tmp/'+n+'.mjpg','-c:v','libx264','-pix_fmt','yuv420p','-crf','19','-movflags','+faststart','captures/'+n+'.mp4'])
await p.close()
}
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});const tasks=[9,8,6,5,1,7,2,3,0];await Promise.all([1,2,3].map(async()=>{while(tasks.length){const i=tasks.shift();try{await film(b,i)}catch(e){console.log(names[i],e.message.slice(0,300))}}}));await b.close()})()
