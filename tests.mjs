import test from 'node:test'
import assert from 'node:assert/strict'
import {localdb} from './localdb.mjs'
import app from './dist/server/index.js'
const DB=localdb(),env={DB,OWNER_EMAIL:'owner@example.test'},host='https://example.test'
async function request(path,body,admin=false,extra={}){
 const r=await app.fetch(new Request(host+path,{method:body?'POST':'GET',headers:{origin:host,'x-pulse':'1','content-type':'application/json',...(admin?{'oai-authenticated-user-email':env.OWNER_EMAIL}:{}),...extra},body:body?JSON.stringify(body):undefined}),env)
 return {status:r.status,data:r.headers.get('content-type')?.includes('application/json')?await r.json():await r.text()}
}
const inquiry={campus:'Example university',email:'team@example.test',cohort:'31–60',plan:'Pilot',consent:true,source:'linkedin'}
const body={track:'SQL',phase:0,answers:[1,2,0,1]}
const owner=(path,b)=>request('/api/owner'+path,b,true)
test('Marketing pages, assets and owner isolation',async()=>{
 for(const p of ['/','/pilot','/practice','/privacy','/python-interview','/sql-join-interview','/sitemap.xml','/style.css','/practice.js','/landing.js','/pilot.js','/common.js','/launch.png'])assert.equal((await request(p)).status,200,p)
 for(const p of ['/studio','/studio.html','/api/owner','/api/owner/report','/kit-Campuses.csv'])assert.equal((await request(p)).status,403,p)
 assert.equal((await request('/studio',null,true)).status,200)
 assert.equal((await request('/not-a-page')).status,404)
})
test('No cross-origin writes, no arbitrary plans',async()=>{
 assert.equal((await request('/api/lead',inquiry,false,{origin:'https://other.test'})).status,403)
 for(const change of [{email:'wrong'},{consent:false},{website:'spam'},{plan:'__proto__'},{cohort:'101–400'}])assert.equal((await request('/api/lead',{...inquiry,...change})).status,400)
})
test('Consent, duplicate prevention, owner access and withdrawal',async()=>{
 const a=await request('/api/lead',inquiry),b=await request('/api/lead',inquiry)
 assert.equal(a.data.id.length,32);assert.equal(b.data.id,null)
 const report=(await owner('')).data
 assert.equal(report.leads.length,1);assert.equal(report.orders.money,0);assert.equal(report.merchant,false)
 await owner('/stage',{id:a.data.id,stage:'Approved'})
 assert.equal((await owner('/pay',{action:'link',id:a.data.id,confirm:true})).status,503)
 await request('/api/withdraw',{id:a.data.id})
 assert.equal((await owner('')).data.leads.length,0)
})
test('All six forms and server answer keys',async()=>{
 for(const track of ['SQL','Python','Machine learning'])for(const phase of [0,1]){
 const form=(await request('/api/questions?track='+encodeURIComponent(track)+'&phase='+phase)).data
 assert.equal(form.length,4)
 for(const item of form)assert.equal(item.length,2)
 const result=await request('/api/grade',{...body,track,phase,answers:(track==='SQL'?[[1,2,0,1],[0,1,2,0]]:[[1,0,2,1],[2,1,0,2]])[phase]})
 assert.equal(result.data.score,4)
 }
 assert.equal((await request('/api/grade',{...body,answers:[0]})).status,400)
})
test('Paired results, duplicate submission, n=10 threshold and withdrawal',async()=>{
 const id=(await owner('/cohort',{label:'Example',track:'SQL'})).data.id
 const data=(i,phase)=>({...body,cohort:id,participant:String(i).padStart(32,'0'),phase,consent:true,answers:phase?[0,1,2,0]:[1,2,0,1]})
 assert.equal((await request('/api/grade',data(1,1))).status,409)
 assert.equal((await request('/api/grade',{...data(1,0),consent:false})).status,400)
 for(let i=0;i<10;i++){
  for(const k of [0,1])assert.equal((await request('/api/grade',data(i,k))).status,200)
  if(i===8)assert.equal((await owner('/report?id='+id)).data.withheld,true)
 }
 assert.equal((await request('/api/grade',{...data(1,0),answers:[0,0,0,0]})).status,409)
 let r=(await owner('/report?id='+id)).data
 assert.equal(r.n,10);assert.equal(r.equal,10)
 await request('/api/forget',data(0,0))
 assert.equal((await owner('/report?id='+id)).data.withheld,true)
 await owner('/close',{id})
 assert.equal((await request('/api/grade',data(11,0))).status,409)
 await owner('/purge',{id})
 assert.equal((await owner('/report?id='+id)).status,404)
})
test('Simulated gateway only. An approval is not money. Deduct partial and complete refunds.',async()=>{
 const old=globalThis.fetch
 let refund=0
 const {id}=(await request('/api/lead',inquiry)).data
 try{
  globalThis.fetch=async url=>Response.json(url.includes('payment_links')?{reference_id:'sp'+id,amount:2500000,currency:'INR',id:'plink_Example',short_url:'https://rzp.io/demo',payments:[{status:'captured',payment_id:'pay_Demo'}]}:{id:'pay_Demo',status:'captured',captured:true,currency:'INR',amount:2500000,amount_refunded:refund})
  env.RAZORPAY_KEY_ID='rzp_live_MOCK';env.RAZORPAY_KEY_SECRET='fake'
  assert.equal((await owner('/pay',{id,action:'link',confirm:true})).status,400)
  await owner('/stage',{id,stage:'Approved'})
  assert.equal((await owner('/pay',{id,action:'link',confirm:true})).status,200)
  assert.equal((await owner('')).data.orders.money,0)
  for(refund of [0,0,200000,2500000]){assert.equal((await owner('/pay',{id,action:'verify'})).status,200);assert.equal((await owner('')).data.orders.money,2500000-refund)}
 }finally{globalThis.fetch=old;delete env.RAZORPAY_KEY_ID;delete env.RAZORPAY_KEY_SECRET}
})
test('Teaching report separates repeated, corrected and new misses. Hides small-group cells.',async()=>{
 const id=(await owner('/cohort',{label:'SQL lab',track:'SQL'})).data.id
 const b=(i,phase,answers)=>({...body,cohort:id,participant:String(200+i).padStart(32,'0'),phase,answers,consent:true})
 for(let i=0;i<10;i++){
  await request('/api/grade',b(i,0,i===0?[0,0,0,1]:[1,2,0,1]))
  await request('/api/grade',b(i,1,i===0?[1,1,0,0]:[0,1,2,0]))
  if(i<9)assert.equal((await owner('/report?id='+id)).data.patterns,undefined)
 }
 const report=(await owner('/report?id='+id)).data
 assert.deepEqual(report.patterns,[{both:1,resolved:0,newMiss:0},{both:0,resolved:1,newMiss:0},{both:0,resolved:0,newMiss:1},{both:0,resolved:0,newMiss:0}])
 await owner('/purge',{id})
})
test('Withdrawn contact still permits refund verification on original order',async()=>{
 const old=globalThis.fetch
 const {id}=(await request('/api/lead',{...inquiry,campus:'Campus B'})).data
 let refund=0
 try{
  globalThis.fetch=async url=>Response.json(url.includes('payment_links')?{reference_id:'sp'+id,amount:2500000,currency:'INR',id:'plink_Withdrawal',short_url:'https://rzp.io/demo',payments:[{status:'captured',payment_id:'pay_Withdrawal'}]}:{id:'pay_Withdrawal',status:refund?'refunded':'captured',captured:true,currency:'INR',amount:2500000,amount_refunded:refund})
  env.RAZORPAY_KEY_ID='rzp_live_MOCK';env.RAZORPAY_KEY_SECRET='fake'
  await owner('/stage',{id,stage:'Approved'})
  assert.equal((await owner('/pay',{id,action:'link',confirm:true})).status,200)
  assert.equal((await owner('/pay',{id,action:'verify'})).status,200)
  assert.equal((await owner('')).data.orders.money,2500000)
  await request('/api/withdraw',{id})
  assert.equal((await owner('')).data.detached.length,1)
  assert.equal((await owner('/pay',{id,action:'link',confirm:true})).status,404)
  refund=2500000;assert.equal((await owner('/pay',{id,action:'verify'})).status,200)
  assert.equal((await owner('')).data.orders.money,0)
 }finally{globalThis.fetch=old;delete env.RAZORPAY_KEY_ID;delete env.RAZORPAY_KEY_SECRET}
})
import {readFileSync,readdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
test('Every owner resource is protected, in the bundle and downloadable',async()=>{
 const page=(await request('/studio',null,true)).data
 for(const n of readdirSync('media').filter(n=>n.startsWith('kit-'))){
  assert.equal((await request('/'+n)).status,403)
  const response=await app.fetch(new Request(host+'/'+n,{headers:{'oai-authenticated-user-email':env.OWNER_EMAIL}}),env)
  assert.equal(response.status,200,n)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync('media/'+n))
  assert.ok(response.headers.get('Content-Disposition').includes('attachment'))
  if(!n.includes('Start-Here'))assert.ok(page.includes(n),n)
 }
})
test('Standalone lab works without storage or network and matches hosted scoring',async()=>{
 const html=readFileSync('media/kit-StudentPulse-Skills-Check.html','utf8')
 assert.ok(!/<(?:script|link|img)[^>]+(?:href|src)="https?:/.test(html))
 const actual=html.split('<script>')[1].split('</script>')[0]
 const ctx={URLSearchParams,document:{getElementById:id=>id==='join-demo'?null:{}}}
 const api=runInNewContext(actual+'\n;api',ctx)
 for(const track of ['SQL','Python','Machine learning'])for(const phase of [0,1]){
  const path='questions?track='+encodeURIComponent(track)+'&phase='+phase
  assert.deepEqual(JSON.parse(JSON.stringify(await api(path))),(await request('/api/'+path)).data)
  for(const answers of [[0,0,0,0],[1,1,1,1],[2,2,2,2]]){
   const b={track,phase,answers}
   assert.deepEqual(JSON.parse(JSON.stringify(await api('grade',b))),(await request('/api/grade',b)).data)
  }
 }
})
test('Interactive lab covers 32 invoice/tag combinations including coincident prices',async()=>{
 const fn=runInNewContext(readFileSync('src/joins.js','utf8')+'\n;joinExample',{$:()=>null})
 for(let a=1;a<=4;a++)for(let b=1;b<=4;b++)for(const same of [false,true]){
  const r=fn(a,b,same)
  assert.equal(r.rows.length,a+b)
  assert.equal(r.actual,same?1000:1200)
  assert.equal(r.joined,500*a+(same?500:700)*b)
  assert.equal(r.unique,same?500:1200)
 }
})
const modules=['cases','reviewer','reports'].map(n=>readFileSync('src/'+n+'.js','utf8')).join('\n')
const {cases,fitReviewer,pairedReport,formatClass,parseClass,campusQuote,scheduleFile}=runInNewContext(modules+'\n;({cases,fitReviewer,pairedReport,formatClass,parseClass,campusQuote,scheduleFile})')
test('Six interview cases, two bilingual forms each, local reviewer and unrelated answers',()=>{
 assert.equal(new Set(cases.map(t=>t.id)).size,6)
 for(const c of cases){
   assert.equal(c.rubric.length,4)
   for(const a of [c.question,c.follow,c.answer])assert.ok(a.length===2&&a.every(t=>t.length>45))
   const review=fitReviewer(c)
   for(const a of c.answer)assert.ok(review(a).filter(m=>m.found).length>=3,c.id)
   for(const a of ['','I enjoy playing cricket in my free time.','<img src=x onerror=alert(1)>'])assert.ok(!review(a).some(m=>m.found))
 }
 assert.ok(fitReviewer(cases[0])('Har tag se amount repeat hota hai.').at(0).found)
 assert.ok(fitReviewer(cases[2])('Both names point to one list.').at(0).found)
})
test('Fresh-case reminder crosses New Year and contains no answers',()=>{
 const ics=scheduleFile(cases[0],host,new Date(2026,11,29,12)).replaceAll('\r\n ','')
 assert.match(ics,/DTSTART;VALUE=DATE:20270105/)
 assert.ok(ics.includes(host+'/interview?case=totals&round=2'))
 assert.ok(!ics.includes('₹'))
})
test('Faculty report suppresses nine pairs, excludes missing rechecks and counts genuine changes',()=>{
 const pairs=Array.from({length:9},(_,i)=>({code:String(i+1).padStart(3,'0'),a:2,b:3}))
 pairs.push({code:'010',a:0,b:null})
 assert.equal(pairedReport(pairs).withheld,true)
 assert.equal(pairedReport(pairs).gaps,undefined)
 pairs.push({code:'011',a:15,b:2})
 const r=pairedReport(pairs)
 assert.deepEqual([r.up,r.down,r.same,r.n,r.missing,r.median],[9,1,0,10,1,1])
 assert.equal(r.gaps.find(g=>g.i===0).resolved,9)
 assert.equal(r.gaps.find(g=>g.i===0).newMiss,1)
 assert.equal(r.gaps[0].persistent,9)
 assert.deepEqual(JSON.parse(JSON.stringify(parseClass(formatClass(pairs,'copy'),'copy'))),pairs)
})
test('Import rejects wrong case, duplicates, invalid masks, unsafe cells and excess columns',()=>{
 const header='case,code,first_mask,second_mask\n'
 for(const bad of ['','copy,003,12,10','leak,001,12,1\nleak,1,2,3','leak,101,1,3','leak,000,4,3','leak,010,16,','leak,002,1,=3','leak,012,9,1,foo','leak,002,1'])assert.throws(()=>parseClass(header+bad,'leak'))
})
test('Capacity and server pricing agree for one to four cohorts',async()=>{
 for(const count of [0,-1,401,NaN,7.5])assert.equal(campusQuote(count),null)
 for(const n of [1,100,101,200,201,300,301,400]){
   const {groups,plan,rupees}=campusQuote(n)
   assert.equal(groups,Math.ceil(n/100));assert.equal(rupees,25000*groups)
   const lead={...inquiry,campus:'University '+n,track:'Python',cohort:['61–100','101–200','201–300','301–400'][groups-1],plan}
   if(groups>1)assert.equal((await request('/api/lead',{...lead,plan:'Pilot'})).status,400)
   assert.equal((await request('/api/lead',{...lead,track:'Unlisted'})).status,400)
   const {id}=(await request('/api/lead',lead)).data
   assert.ok(id)
   const actual=(await owner('')).data.leads.find(x=>x.id===id)
   assert.equal(actual.track,'Python');assert.equal(actual.plan,plan)
   await request('/api/withdraw',{id})
 }
})
test('Interview routes, private kit and restricted activity events',async()=>{
 for(const p of ['/interview','/faculty','/reports.js','/cases.js','/reviewer.js','/interview.js','/faculty.js'])assert.equal((await request(p)).status,200)
 assert.equal((await request('/kit-StudentPulse-Interview-Lab.html')).status,403)
 for(const b of [{activity:'Payment'},{activity:'Interview review',text:'my response'}])assert.equal((await request('/api/activity',b)).status,400)
 assert.equal((await request('/api/activity',{activity:'Interview review',source:'faculty'})).status,200)
 assert.equal((await owner('')).data.events.find(r=>r.source==='faculty'&&r.activity==='Interview review').total,1)
 assert.equal((await owner('')).data.orders.money,0)
 const portable=readFileSync('media/kit-StudentPulse-Interview-Lab.html','utf8')
 assert.ok(!/<(?:script|link|img)[^>]+(?:href|src)="https?:/.test(portable))
 assert.ok(!portable.includes('OWNER_EMAIL')&&!portable.includes('@kiet.edu')&&!portable.includes('fetch('))
})
test('Campus store only publishes two reviewed handouts, with seekable teaching film',async()=>{
 assert.equal((await request('/store')).status,200)
 for(const path of ['/worksheet/sql','/worksheet/python']){
   const r=await app.fetch(new Request(host+path),env)
   assert.equal(r.headers.get('content-type'),'application/pdf')
   assert.equal(Buffer.from(await r.arrayBuffer()).slice(0,4).toString(),'%PDF')
 }
 for(const p of ['/kit-Campuses.csv','/kit-StudentPulse-Launch.zip','/api/owner'])assert.equal((await request(p)).status,403)
 assert.equal((await request('/worksheet/Campuses.csv')).status,404)
 const resp=await app.fetch(new Request(host+'/sql-explained.mp4',{headers:{Range:'bytes=0-159'}}),env)
 assert.equal(resp.status,206);assert.equal((await resp.arrayBuffer()).byteLength,160)
 assert.equal((await request('/api/activity',{activity:'Store opened',source:'emart'})).status,200)
 assert.ok((await owner('')).data.events.some(e=>e.source==='emart'&&e.activity==='Store opened'))
})
