const inr=paise=>(paise/100).toLocaleString('en-IN',{currency:'INR',style:'currency',maximumFractionDigits:2,minimumFractionDigits:0})
const stages=['New','Discovery','Proposal','Approved','Declined']
function alertError(e){$('notice').textContent=e.message;$('notice').scrollIntoView({block:'center'})}
async function mutate(path,body){
 try{const res=await api('owner/'+path,body);await refresh();$('notice').textContent=res.message||'Saved.'}catch(e){alertError(e)}
}
function renderReport(c,r){
 let out='<section><p class="eyebrow">StudentPulse AI · Faculty review</p><h3>'+safe(c.label)+' · '+safe(c.track)+'</h3><p>'+r.starts+' started · '+r.n+' completed both · '+(r.starts-r.n)+' missing rechecks</p>'
 if(r.withheld)out+='<p>Scores are withheld until ten participants have completed both rounds.</p>'
 else{
  out+='<p>Median paired change of '+r.median+' points on a four-point scale.</p><div class="outcomes"><div><strong>'+r.up+'</strong>Improved</div><div><strong>'+r.equal+'</strong>Unchanged</div><div><strong>'+r.down+'</strong>Declined</div></div>'
  const sorted=r.patterns.map((v,i)=>({...v,i})).sort((a,b)=>b.both-a.both||b.newMiss-a.newMiss)
  out+='<h4>Missed concepts across '+r.n+' paired submissions</h4><table><thead><tr><th>Topic</th><th>Both rounds</th><th>First only</th><th>Second only</th></tr></thead><tbody>'+sorted.map(x=>'<tr><th>'+safe(r.topics[x.i])+'</th><td>'+x.both+'</td><td>'+x.resolved+'</td><td>'+x.newMiss+'</td></tr>').join('')+'</tbody></table>'
  const f=sorted[0]
  out+='<p class="callout"><b>Suggested next lab</b> · '+(f.both+f.newMiss?safe(r.exercises[f.i]):'Every recheck answer was correct. Ask learners to design a counterexample to a peer’s solution.')+'</p><p class="note">Each column counts people who missed that concept. Students correct in both rounds are omitted. An individual may appear under several topics.</p>'
 }
 return out+'<p class="note">One record per browser identifier. Different question difficulty, prior exposure and missing attempts can affect these results. This exercise cannot predict employment.</p></section><button class="link">Print group report</button>'
}
async function refresh(){
 const {leads,orders,detached,cohorts,events,merchant}=await api('owner')
 $('merchant').textContent=merchant?'Live Razorpay configured. Only issue links for confirmed terms. Verify again after refunds.':'Payments disabled. No live Razorpay credentials are configured. Requests, proposals and approvals do not count as payments.'
 $('totals').innerHTML=[['Verified collections',inr(orders.money),orders.paid+' paid orders · net of recorded refunds'],['Remaining to ₹10 lakh',inr(Math.max(0,100000000-orders.money)),'Excludes unsigned and unpaid work'],['Open inquiries',leads.filter(l=>!['Approved','Declined'].includes(l.stage)).length,'Counts exclude approvals and declines']].map(r=>'<article><h4>'+r[0]+'</h4><strong>'+r[1]+'</strong><p>'+r[2]+'</p></article>').join('')
 $('leads').innerHTML='<p class="note">Collections reflect the last payment check, before gateway fees, taxes and delivery costs. They are not bank settlements.</p>'
 if(!leads.length)$('leads').insertAdjacentHTML('beforeend','<p>No requests received yet.</p>')
 for(const lead of leads){
  const el=document.createElement('section')
  el.className='entry'
  el.innerHTML='<h4>'+safe(lead.campus)+' · '+safe(lead.plan)+'</h4><p>'+safe(lead.email)+' · '+safe(lead.track||'Track undecided')+' · '+safe(lead.cohort)+' students · '+safe(lead.source)+' · '+new Date(lead.created).toLocaleDateString('en-IN')+'</p><div class="buttons"><select aria-label="Inquiry stage">'+stages.map(s=>'<option '+(lead.stage===s?'selected':'')+'>'+s+'</option>').join('')+'</select><button class="link" data-draft>Copy reply</button><button class="link" data-delete>Delete contact</button></div>'
  el.querySelector('select').onchange=e=>mutate('stage',{id:lead.id,stage:e.target.value})
  el.querySelector('[data-delete]').onclick=async()=>{if(confirm('Delete this inquiry? Payment records are separate.')){try{await api('withdraw',{id:lead.id});await refresh()}catch(e){alertError(e)}}}
  el.querySelector('[data-draft]').onclick=async e=>{
   const draft='Thank you for requesting the StudentPulse AI '+lead.plan.toLowerCase()+' for '+lead.campus+'. I suggest starting with a '+(lead.track||'technical')+' case for '+lead.cohort+' students. Could we review one sample exercise together and agree a follow-up measure before setting dates? Please share a convenient time and the process for approving a department workshop.'
   try{await navigator.clipboard.writeText(draft);e.target.textContent='Copied'}catch{prompt('Copy this draft',draft)}
  }
  if(merchant&&(lead.short_url||lead.stage==='Approved')){
    const p=document.createElement('p')
    const b=document.createElement('button');b.className='btn'
    b.textContent=lead.short_url?'Verify payment':'Create payment link'
    b.onclick=async()=>{
      if(!lead.short_url&&!confirm('Create a live Razorpay payment link for this approved order? No message will be sent.'))return
      b.disabled=true;await mutate('pay',{id:lead.id,action:lead.short_url?'verify':'link',confirm:true});b.disabled=false
    }
    if(lead.short_url)p.innerHTML='<a href="'+safe(lead.short_url)+'" target="_blank" rel="noreferrer">'+safe(lead.short_url)+'</a> · '+inr(lead.gross-lead.refunded)+(lead.checked?' as of '+new Date(lead.checked).toLocaleString('en-IN'):'')
    el.append(p,b)
  }
  $('leads').append(el)
 }
 for(const order of detached){
  const el=document.createElement('section');el.className='entry'
  el.innerHTML='<h4>Order · '+safe(order.plan)+'</h4><p>'+safe(order.link)+' · '+inr(order.gross-order.refunded)+' · Contact deleted</p>'
  if(merchant){
   const b=document.createElement('button');b.className='link';b.textContent='Verify payment'
   b.onclick=()=>mutate('pay',{id:order.id,action:'verify'});el.append(b)
  }
  $('leads').append(el)
 }
 $('groups').innerHTML=''
 for(const c of cohorts){
   const el=document.createElement('section');el.className='entry'
   const closed=c.closed||Date.now()-c.created>35*86400000
   const invite=location.origin+'/practice?group='+c.id
   el.innerHTML='<div class="row"><h4>'+safe(c.label)+' · '+safe(c.track)+'</h4><span class="badge">'+(closed?'Closed':'Open')+'</span></div>'+(closed?'':'<label>Group link<input readonly value="'+safe(invite)+'"></label>')+'<div class="buttons"><button class="btn light">View results</button>'+(closed?'':'<button class="link" data-stop>Close group</button>')+'<button class="link" data-erase>Delete cohort</button></div><div class="report"></div>'
   el.querySelector('.btn').onclick=async()=>{
     try{
      const r=await api('owner/report?id='+c.id)
      const section=el.querySelector('.report')
      section.innerHTML=renderReport(c,r)
      section.querySelector('button').onclick=()=>{
       section.classList.add('printing')
       try{window.print()}finally{section.classList.remove('printing')}
      }
     }catch(e){alertError(e)}
   }
   if(!closed)el.querySelector('[data-stop]').onclick=()=>{if(confirm('Stop accepting responses for this cohort?'))mutate('close',{id:c.id})}
   el.querySelector('[data-erase]').onclick=()=>{if(confirm('Delete this group and all its attempts? This cannot be undone.'))mutate('purge',{id:c.id})}
   $('groups').append(el)
 }
 $('events').innerHTML=events.length?events.map(r=>'<p>'+safe(r.source)+' · '+safe(r.activity)+' · '+r.total+'</p>').join(''):'No activity recorded.'
}
$('cohort').onsubmit=async e=>{e.preventDefault();await mutate('cohort',Object.fromEntries(new FormData(e.target)));e.target.reset()}
$('reload').onclick=()=>refresh().catch(alertError)
refresh().catch(alertError)
