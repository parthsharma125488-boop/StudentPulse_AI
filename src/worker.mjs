const prices={Pilot:2500000,Double:5000000,Triple:7500000,Programme:10000000}
const allowedTracks=Object.keys(bank)
const DAY=86400000
const common={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; frame-ancestors 'self'"}
function json(value,status=200){return new Response(JSON.stringify(value),{status,headers:{...common,'Content-Type':'application/json;charset=UTF-8'}})}
function fail(message,status=400){throw json({error:message},status)}
function requireValue(test,msg='Check the submitted values.',status){if(!test)fail(msg,status)}
function key(){return crypto.randomUUID().replaceAll('-','')}
function clean(s,max=90){return typeof s==='string'&&s.trim().length<=max&& !/[<>\x00-\x1f]/.test(s)?s.trim():''}
function tracking(s){return ['emart','linkedin','email','faculty','webinar','partner','student','qr','guide'].includes(s)?s:'direct'}
function validId(id){return typeof id==='string'&&/^[0-9a-f]{32}$/.test(id)}
function owner(request,env){
 const mail=request.headers.get('oai-authenticated-user-email')
 return !!(env.OWNER_EMAIL&&mail&&mail.toLowerCase()===env.OWNER_EMAIL.toLowerCase())
}
const hasMerchant=env=>Boolean(env.RAZORPAY_KEY_ID?.startsWith('rzp_live_')&&env.RAZORPAY_KEY_SECRET)
async function gateway(env,path,body){
 requireValue(hasMerchant(env),'A verified live merchant account is required.',503)
 const r=await fetch('https://api.razorpay.com/v1/'+path,{method:body?'POST':'GET',headers:{'Authorization':'Basic '+btoa(env.RAZORPAY_KEY_ID+':'+env.RAZORPAY_KEY_SECRET),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,redirect:'error'})
 requireValue(r.ok,'Payment service unavailable. Check the merchant dashboard before retrying.',502)
 return r.json()
}
async function payment(env,b,q){
 const order=await q('SELECT * FROM orders WHERE id=?',b.id).first()
 const lead=await q('SELECT * FROM inquiries WHERE id=?',b.id).first()
 const amount=prices[order?.plan||lead?.plan]
 const reference='sp'+b.id
 if(b.action==='link'){
   requireValue(lead,'Inquiry missing.',404)
   requireValue(lead.stage==='Approved'&&b.confirm===true,'Confirm an approved order first.')
   if(order?.short_url)return json({url:order.short_url})
   const l=await gateway(env,'payment_links',{amount,currency:'INR',accept_partial:false,reference_id:reference,description:'StudentPulse AI campus '+lead.plan,notify:{sms:false,email:false},reminder_enable:false})
   requireValue(l.reference_id===reference&&l.amount===amount&&/^plink_[A-Za-z0-9]+$/.test(l.id)&&/^https:\/\/(rzp\.io|rzp\.to|razorpay\.com)\//.test(l.short_url),'Check the link in Razorpay. Could not confirm its details.',502)
   await q('INSERT OR IGNORE INTO orders(id,plan,link,short_url) VALUES(?,?,?,?)',lead.id,lead.plan,l.id,l.short_url).run()
   return json({url:l.short_url})
 }
 requireValue(order?.link,'No link for this request.')
 const l=await gateway(env,'payment_links/'+order.link)
 requireValue(l.id===order.link&&l.currency==='INR'&&l.reference_id===reference&&l.amount===amount,'The payment link did not match the agreed order.',409)
 const id=order.gateway_id || l.payments?.find(v=>v.status==='captured'||v.status==='refunded')?.payment_id
 if(!id)return json({message:'No captured payment yet.'})
 requireValue(/^pay_[A-Za-z0-9]+$/.test(id),'Unknown payment identifier.')
 const p=await gateway(env,'payments/'+id)
 requireValue(p.id===id&&p.currency==='INR'&&p.amount===amount&&['captured','refunded'].includes(p.status)&&p.captured===true&&Number.isInteger(p.amount_refunded)&&p.amount_refunded>=0&&p.amount_refunded<=amount,'Payment is pending or the amount differs. Review it in Razorpay.',409)
 await q('UPDATE orders SET gateway_id=?,gross=?,refunded=MAX(refunded,?),checked=? WHERE id=?',id,p.amount,p.amount_refunded,Date.now(),b.id).run()
 return json({message:'Verified with Razorpay.'})
}
function stats(rows){
 const results=[]
 for(const row of rows){
  const {a,b}=row
  if(a!==null&&b!==null)results.push(row)
 }
 const n=results.length
 if(n<10)return {starts:rows.length,n,withheld:true}
 const changes=results.map(r=>r.b-r.a).sort((a,b)=>a-b)
 return {starts:rows.length,n,median:(changes[Math.floor((n-1)/2)]+changes[Math.floor(n/2)])/2,up:changes.filter(x=>x>0).length,equal:changes.filter(x=>x===0).length,down:changes.filter(x=>x<0).length,patterns:[1,2,4,8].map(bit=>{
    const count=fn=>results.filter(fn).length
    return {both:count(r=>(r.m&bit)&&(r.z&bit)),resolved:count(r=>!(r.m&bit)&&(r.z&bit)),newMiss:count(r=>(r.m&bit)&&!(r.z&bit))}
  })}
}
function sendFile(path){
 if(!Object.hasOwn(files,path))fail('Page unavailable.',404)
 const [type,data]=files[path]
 const binary=atob(data)
 const body=new Uint8Array(binary.length)
 for(let i=0;i<binary.length;i++)body[i]=binary.charCodeAt(i)
 return new Response(body,{headers:{...common,'Content-Type':type,...(type.startsWith('image/')||type.startsWith('font/')?{'Cache-Control':'public,max-age=86400'}:{}),...(path.startsWith('/kit-')?{'Content-Disposition':'attachment; filename="'+path.slice(5)+'"'}:{})}})
}
async function serve(req,env){
 const url=new URL(req.url),path=url.pathname
 const admin=owner(req,env)
 if(path==='/studio'||path.startsWith('/api/owner')||path.startsWith('/kit-')||path==='/studio.html'){
   if(!admin){
     if((path==='/studio'||path==='/studio.html')&&!req.headers.get('oai-authenticated-user-email')&&req.headers.get('accept')?.includes('text/html'))return Response.redirect(url.origin+'/signin-with-chatgpt?return_to=%2Fstudio',302)
     fail('Owner access required. Sign in with the site owner account.',403)
   }
 }
 const q=(sql,...args)=>args.length?env.DB.prepare(sql).bind(...args):env.DB.prepare(sql)
 const now=Date.now()
 const tally=(name,src)=>q('INSERT INTO events(day,activity,source,n) VALUES(?,?,?,1) ON CONFLICT(day,activity,source) DO UPDATE SET n=n+1',new Date().toISOString().slice(0,10),name,tracking(src)).run()
 if(req.method==='GET'||req.method==='HEAD'){
   if(path==='/api/owner'){
    await q("DELETE FROM inquiries WHERE created<? AND id NOT IN (SELECT id FROM orders)",now-90*DAY).run()
    const leads=await q('SELECT i.id,i.email,i.campus,i.track,i.plan,i.cohort,i.source,i.stage,i.created,o.short_url,o.gross,o.refunded,o.checked FROM inquiries i LEFT JOIN orders o ON i.id=o.id ORDER BY i.created DESC').all()
    const orders=await q('SELECT COALESCE(SUM(gross-refunded),0) AS money,COUNT(CASE WHEN gross>refunded THEN 1 END) AS paid FROM orders').first()
    const detached=(await q('SELECT id,plan,link,gross,refunded,checked FROM orders WHERE id NOT IN (SELECT id FROM inquiries)').all()).results
    const cohorts=(await q('SELECT * FROM cohorts ORDER BY created DESC LIMIT 60').all()).results
    const eventTotals=await q('SELECT activity,source,SUM(n) AS total FROM events GROUP BY activity,source').all()
    return json({leads:leads.results,merchant:hasMerchant(env),orders,detached,cohorts,events:eventTotals.results})
   }
   if(path==='/api/owner/report'){
    const id=url.searchParams.get('id')
    const c=await q('SELECT * FROM cohorts WHERE id=?',id||'').first()
    requireValue(c,'Cohort not found.',404)
    const rows=await q('SELECT MAX(CASE WHEN phase=0 THEN score END) a, MAX(CASE WHEN phase=1 THEN score END) b, MAX(CASE WHEN phase=0 THEN missed END) z, MAX(CASE WHEN phase=1 THEN missed END) m FROM attempts WHERE cohort=? GROUP BY participant',id).all()
    return json({...stats(rows.results),topics:bank[c.track].map(v=>v[0]),exercises:bank[c.track].map(v=>v[2])})
   }
   if(path==='/api/cohort'){
    const id=url.searchParams.get('id')||''
    const c=await q('SELECT track FROM cohorts WHERE id=? AND closed=0 AND created>?',id,now-35*DAY).first()
    requireValue(c,'This cohort link is not active.',404);return json(c)
   }
   if(path==='/api/questions'){
    const track=url.searchParams.get('track'),phase=Number(url.searchParams.get('phase'))
    requireValue(allowedTracks.includes(track)&&[0,1].includes(phase))
    return json(bank[track].map(row=>row[3+phase].slice(0,2)))
   }
   // Only these two self-contained teaching PDFs are public. No arbitrary kit paths.
   if(path==='/worksheet/sql')return sendFile('/kit-SQL-Workshop.pdf')
   if(path==='/worksheet/python')return sendFile('/kit-Python-Workshop.pdf')
   if(path==='/sql-explained.mp4'){
     const data=sendFile(path)
     const full=new Uint8Array(await data.arrayBuffer()),size=full.length
     const headers=new Headers(data.headers)
     headers.set('Accept-Ranges','bytes')
     headers.set('Cache-Control','public,max-age=86400')
     const range=req.headers.get('Range')
     if(!range){headers.set('Content-Length',size);return new Response(req.method==='HEAD'?null:full,{headers})}
     const m=/^bytes=(\d+)-(\d*)$/.exec(range)
     const lo=m?Number(m[1]):-1,hi=m&&m[2]?Math.min(Number(m[2]),size-1):size-1
     if(lo<0||hi<lo||lo>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
     headers.set('Content-Range','bytes '+lo+'-'+hi+'/'+size)
     headers.set('Content-Length',hi-lo+1)
     return new Response(req.method==='HEAD'?null:full.slice(lo,hi+1),{status:206,headers})
   }
   const routes={'/':'/index.html','/store':'/store.html','/interview':'/interview.html','/faculty':'/faculty.html','/studio':'/studio.html','/pilot':'/pilot.html','/practice':'/practice.html','/privacy':'/privacy.html','/sql-join-interview':'/sql-join-interview.html','/python-interview':'/python-interview.html'}
   return sendFile(routes[path]||path)
 }
 requireValue(req.method==='POST','Method unavailable.',405)
 requireValue(req.headers.get('content-type')?.startsWith('application/json')&&req.headers.get('origin')===url.origin&&req.headers.get('x-pulse')==='1','Use the form on this site.',403)
 const raw=await req.text()
 requireValue(raw.length<4096,'Submission too long.',413)
 let b
 try{ b=JSON.parse(raw) }catch{fail('Invalid request.')}
 requireValue(b&&typeof b==='object'&&!Array.isArray(b))
 if(path==='/api/activity'){
   requireValue(['Interview review','Interview recheck','Toolkit opened','Pilot opened','Store opened','SQL worksheet click','Python worksheet click'].includes(b.activity)&&Object.keys(b).every(k=>['source','activity'].includes(k)))
   await tally(b.activity,b.source)
   return json({ok:true})
 }
 if(path==='/api/lead'){
   const campus=clean(b.campus),email=clean(b.email,130).toLowerCase()
   requireValue(!b.website&&b.consent===true&&campus.length>=3&&/^[a-z0-9][a-z0-9.+_-]*@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)&&!email.includes('..')&&['1–30','31–60','61–100','101–200','201–300','301–400','101–400'].includes(b.cohort)&&Object.hasOwn(prices,b.plan),'Use a valid work email, institution name, cohort size and contact consent.')
   const minFee={'101–200':5000000,'201–300':7500000,'301–400':10000000,'101–400':10000000}
   requireValue(prices[b.plan]>=(minFee[b.cohort]||0),'Choose a package that covers the group size.')
   requireValue(b.track===undefined||allowedTracks.includes(b.track),'Choose a skill track.')
   const recent=await q('SELECT COUNT(*) n FROM inquiries WHERE created>?',now-60000).first()
   requireValue(recent.n<15,'Please try again in a minute.',429)
   const id=key()
   const written=await q('INSERT OR IGNORE INTO inquiries(id,campus,email,cohort,plan,source,created,consent,track) VALUES(?,?,?,?,?,?,?,?,?)',id,campus,email,b.cohort,b.plan,tracking(b.source),now,'pilot-v2',b.track||null).run()
   if(written.meta.changes)await tally('Inquiry',b.source)
   return json({id:written.meta.changes?id:null})
 }
 if(path==='/api/withdraw'){
   requireValue(validId(b.id))
   await q('DELETE FROM inquiries WHERE id=?',b.id).run()
   return json({deleted:true})
 }
 if(path==='/api/forget'){
  requireValue(validId(b.cohort)&&validId(b.participant))
  await q('DELETE FROM attempts WHERE cohort=? AND participant=?',b.cohort,b.participant).run()
  return json({removed:true})
 }
 if(path==='/api/grade'){
  const {track,phase,answers}=b
  requireValue(allowedTracks.includes(track)&&[0,1].includes(phase)&&Array.isArray(answers)&&answers.length===4&&answers.every(v=>Number.isInteger(v)&&v>=0&&v<3))
  const notes=bank[track].map((row,i)=>{
   const [name,tip,exercise]=row,[prompt,choices,correct,why]=row[3+phase]
   return {name,tip,exercise,correct:answers[i]===correct,answer:choices[correct],why}
  })
  const score=notes.filter(x=>x.correct).length
  if(b.cohort){
   requireValue(validId(b.cohort)&&validId(b.participant)&&b.consent===true)
   const c=await q('SELECT track FROM cohorts WHERE id=? AND closed=0 AND created>?',b.cohort,now-35*DAY).first()
   requireValue(c&&c.track===track,'This cohort is closed or uses a different track.',409)
   const missed=notes.reduce((n,v,i)=>n+(v.correct?0:1<<i),0)
   if(phase===1)requireValue(await q('SELECT 1 FROM attempts WHERE cohort=? AND participant=? AND phase=0',b.cohort,b.participant).first(),'Finish the baseline first.',409)
   const r=await q('INSERT OR IGNORE INTO attempts(cohort,participant,phase,score,missed) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM attempts WHERE cohort=? AND phase=?)<100',b.cohort,b.participant,phase,score,missed,b.cohort,phase).run()
   if(!r.meta.changes){
    const prior=await q('SELECT score,missed FROM attempts WHERE cohort=? AND participant=? AND phase=?',b.cohort,b.participant,phase).first()
    requireValue(prior&&prior.missed===missed,'This attempt is already submitted or the group is full.',409)
   }
  }else await tally(phase?'Recheck':'Baseline',b.source)
  return json({score,notes,track,phase})
 }
 if(path==='/api/owner/cohort'){
  requireValue(allowedTracks.includes(b.track)&&clean(b.label,65).length>2)
  const id=key()
  await q('INSERT INTO cohorts(id,label,track,created) VALUES(?,?,?,?)',id,clean(b.label,65),b.track,now).run()
  return json({id})
 }
 if(path==='/api/owner/purge'){
  requireValue(validId(b.id))
  await env.DB.batch([q('DELETE FROM attempts WHERE cohort=?',b.id),q('DELETE FROM cohorts WHERE id=?',b.id)])
  return json({deleted:true})
 }
 if(path==='/api/owner/close'){
  requireValue(validId(b.id))
  await q('UPDATE cohorts SET closed=1 WHERE id=?',b.id).run()
  return json({closed:true})
 }
 if(path==='/api/owner/stage'){
  requireValue(validId(b.id)&&['New','Discovery','Proposal','Approved','Declined'].includes(b.stage))
  await q('UPDATE inquiries SET stage=? WHERE id=?',b.stage,b.id).run()
  return json({ok:true})
 }
 if(path==='/api/owner/pay'){
  requireValue(validId(b.id)&&['link','verify'].includes(b.action));return payment(env,b,q)
 }
 fail('Unavailable.',404)
}
export default{async fetch(request,env){try{return await serve(request,env)}catch(e){return e instanceof Response?e:json({error:'Could not complete the request. Please retry.'},503)}}}
