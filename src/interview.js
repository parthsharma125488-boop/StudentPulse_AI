;(()=>{
const offline=!!document.querySelector('[data-offline]')
const tracks=[...new Set(cases.map(c=>c.track))]
const initial=cases.find(c=>c.id===query.get('case'))||cases.find(c=>c.track===query.get('track'))||cases[0]
let current=initial,round=query.get('round')==='2'?1:0,lang=0
const records=new Map()
const key=()=>current.id+'-'+round
function state(){
 if(!records.has(key()))records.set(key(),{text:'',ms:0,start:0})
 return records.get(key())
}
function signal(activity){
 if(!offline)api('activity',{activity,source}).catch(()=>{})
}
function displayClock(){
 const r=state(), seconds=Math.floor((r.ms+(r.start?Date.now()-r.start:0))/1000)
 $('time').textContent=seconds||r.start?(r.start?'Pause ':'Resume ')+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Start timer'
}
function pause(){
 const r=state()
 if(r.start){r.ms+=Date.now()-r.start;r.start=0}
 displayClock()
}
$('clock').onclick=()=>{if(state().start)pause();else{state().start=Date.now();displayClock()}}
setInterval(displayClock,1000)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
const setPressed=(type,val)=>document.querySelectorAll('[data-'+type+']').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset[type])===val)))
function facts(data){
 const [title,head,...rows]=data
 if(title==='Python 3'||title==='Pipeline')return '<div class="code-head">'+safe(title)+'</div><pre>'+[head,...rows].map((s,i)=>'<span>'+(i+1)+'</span>'+safe(s)).join('\n')+'</pre>'
 const tr=(s,t)=>'<tr>'+s.split('|').map(x=>'<'+t+'>'+safe(x)+'</'+t+'>').join('')+'</tr>'
 return '<table><caption>'+safe(title)+'</caption><thead>'+tr(head,'th')+'</thead><tbody>'+rows.map(s=>tr(s,'td')).join('')+'</tbody></table>'
}
function show(){
 $('topic').value=current.track
 $('scenario').innerHTML=cases.filter(c=>c.track===current.track).map(c=>'<option value="'+c.id+'">'+safe(c.title)+'</option>').join('')
 $('scenario').value=current.id
 setPressed('round',round);setPressed('lang',lang)
 $('context').textContent=current.track
 $('roundName').textContent=round?'Fresh problem':'First attempt'
 $('askCase').textContent=(round?current.follow:current.question)[lang]
 $('askCase').lang=lang?'hi-Latn':'en'
 $('facts').innerHTML=facts(round?current.next:current.evidence)
 $('cue').textContent=current.rubric[0][1]+' '+current.rubric[3][1]
 $('manual').href=current.link;$('manual').textContent=current.doc
 $('response').value=state().text
 $('response').placeholder=lang?'Sabse pehle main…':'I would start by…'
 $('responseLabel').textContent=lang?'Aapka jawab':'Your answer'
 $('check').textContent=lang?'Jawab review karo':'Review my answer'
 $('error').textContent=''
 document.querySelectorAll('.under-card details').forEach(d=>d.open=false)
 displayClock();update()
}
function go(c,n){pause();current=c;round=n;show()}
$('topic').innerHTML=tracks.map(t=>'<option>'+safe(t)+'</option>').join('')
$('topic').onchange=e=>go(cases.find(c=>c.track===e.target.value),0)
$('scenario').onchange=e=>go(cases.find(c=>c.id===e.target.value),0)
document.querySelectorAll('[data-round]').forEach(b=>b.onclick=()=>go(current,Number(b.dataset.round)))
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=Number(b.dataset.lang);show()})
$('response').oninput=()=>{
 const r=state()
 r.text=$('response').value
 delete r.marks;delete r.clues
 $('error').textContent=''
 update()
}
$('erase').onclick=()=>{if(!state().text||confirm('Clear this answer and review?')){records.delete(key());show();$('response').focus()}}
$('resetLab').onclick=()=>{if(confirm('Remove all interview answers and reviews from this tab?')){records.clear();show()}}
$('check').onclick=()=>{
 const r=state()
 if(r.text.trim().length<15||r.text.trim().split(/\s+/).length<3){
  $('error').textContent=lang?'Ek poora sentence likho.':'Write at least one sentence with three words and 15 characters.'
  $('response').focus();return
 }
 pause()
 if(!r.marks){
  r.clues=fitReviewer(current)(r.text)
  r.marks=r.clues.map(x=>x.found)
  signal(round?'Interview recheck':'Interview review')
 }
 update()
 $('feedback').focus({preventScroll:true})
 $('feedback').scrollIntoView({block:'nearest'})
}
$('printLab').onclick=()=>window.print()
function update(){
 const r=state(),panel=$('feedback')
 $('length').textContent=r.text.length.toLocaleString('en-IN')+' / 1,800'
 $('sessions').textContent=Array.from(records.values()).filter(x=>x.marks).length+' of 12 answers reviewed in this tab'
 panel.hidden=$('printLab').hidden=!r.marks
 panel.innerHTML=''
 $('recall').innerHTML=''
 $('recall').hidden=true
 if(!r.marks)return
 panel.innerHTML='<div class="row"><h3>Pulse Coach</h3><span class="badge" id="covered"></span></div><p class="note">These are suggested matches. Tick only the ideas you actually explained correctly.</p><p class="printonly">'+safe(r.text)+'</p><div class="checks">'+current.rubric.map(([title,hint],i)=>
 '<label class="tick"><input type="checkbox" '+(r.marks[i]?'checked':'')+'><span><b>'+safe(title)+'</b><br>'+safe(hint)+(r.clues[i].found?'<small>Matched terms · '+safe(r.clues[i].terms.join(', '))+'</small>':'')+'</span></label>').join('')+'</div>'+
 '<p class="callout" id="probe"></p><details><summary>Compare with a worked answer</summary><p>'+safe(current.answer[round])+'</p></details>'+
 '<div class="buttons"><button id="revise" class="text-btn">Revise answer</button><button id="advance" class="btn">'+(round?'Try another case':'Try round 2')+'</button></div>'+
 (round?'':'<button id="calendar" class="text-btn">Download a reminder for next week (.ics)</button>')
 panel.querySelectorAll('input').forEach((b,i)=>b.onchange=()=>{r.marks[i]=b.checked;summary()})
 $('revise').onclick=()=>{$('response').focus();$('response').scrollIntoView({block:'center'})}
 $('advance').onclick=()=>{
  if(round)go(cases[(cases.indexOf(current)+1)%cases.length],0)
  else go(current,1)
  $('askCase').scrollIntoView({block:'center'})
 }
 if(!round)$('calendar').onclick=()=>{
  const blob=new Blob([scheduleFile(current,offline?'':location.origin)],{type:'text/calendar;charset=utf-8'})
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='StudentPulse-'+current.id+'.ics';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 summary()
}
function summary(){
 const r=state(),i=r.marks.indexOf(false)
 $('covered').textContent=r.marks.filter(Boolean).length+' / 4 covered'
 $('probe').textContent=i<0?'Next challenge · '+(round?'Which part of your solution would break at 100 times the scale?':current.cross):'Try adding one sentence · '+current.rubric[i][1]
 const first=records.get(current.id+'-0'),second=records.get(current.id+'-1')
 if(!first?.marks||!second?.marks)return
 $('recall').hidden=false
 const idx=second.marks.indexOf(false)
 $('recall').innerHTML='<h3>Both attempts</h3><p>Review your own checklist across the two cases.</p><table><thead><tr><th>Focus</th><th>First</th><th>Second</th></tr></thead><tbody>'+current.rubric.map(([topic],j)=>'<tr><th>'+safe(topic)+'</th>'+[first,second].map(t=>'<td>'+(t.marks[j]?'Covered':'Revisit')+'</td>').join('')+'</tr>').join('')+'</tbody></table><p class="note">'+(idx<0?'Ask a peer to find a counterexample.':'Practise next · '+safe(current.rubric[idx][1]))+' This is a reflection exercise. It cannot predict interview success.</p>'
}
show()
})()
