;(()=>{
if(!document.querySelector('[data-offline]'))api('activity',{activity:'Toolkit opened',source}).catch(()=>{})
const offline=!!document.querySelector('[data-offline]')
window.addEventListener('beforeunload',e=>{if([...byCase.values()].some(rows=>rows.length)){e.preventDefault();e.returnValue=true}})
let task=cases[0],illustration=true,editing=null
const byCase=new Map(cases.map(c=>[c.id,[]]))
const records=()=>byCase.get(task.id)
const data=[[1,7],[5,15],[13,15],[10,10],[14,15],[12,14],[1,3],[3,7],[7,3],[15,15],[6,7],[3,3],[7,null],[15,null]].map(([a,b])=>({a,b}))
$('reviewCase').innerHTML=cases.map(c=>'<option value="'+c.id+'">'+safe(c.track+' · '+c.title)+'</option>').join('')
$('reviewCase').onchange=e=>{task=cases.find(c=>c.id===e.target.value);render()}
$('actual').onclick=$('useClass').onclick=()=>{illustration=false;render()}
$('illustration').onclick=()=>{illustration=true;render()}
function render(){
 $('illustration').setAttribute('aria-pressed',String(illustration));$('actual').setAttribute('aria-pressed',String(!illustration))
 $('entryPanel').hidden=illustration;$('facilitator').hidden=!illustration
 if(!offline)$('openCase').href='/interview?case='+task.id
 else $('openCase').onclick=e=>{e.preventDefault();$('topic').value=task.track;$('topic').dispatchEvent(new Event('change'));$('scenario').value=task.id;$('scenario').dispatchEvent(new Event('change'));location.hash='interview'}
 $('guide').innerHTML=[task.question,task.follow].map((q,i)=>'<h4>Round '+(i+1)+'</h4><p>'+safe(q[0])+'</p><p>'+safe(task.answer[i])+'</p>').join('')+'<ol>'+task.rubric.map(r=>'<li><b>'+safe(r[0])+'</b> · '+safe(r[1])+'</li>').join('')+'</ol><p>Give one mark for each accurate explanation. Use examples in a different order for a second reader. Discuss disagreements before looking at the paired result. Do not use automated matches as marks.</p>'
 $('axes').innerHTML='<div class="axis"><span>Aspect</span><span>First</span><span>Second</span></div>'+task.rubric.map(([t],i)=>'<div class="axis"><span>'+safe(t)+'</span>'+['a','b'].map((key,n)=>'<input type="checkbox" id="mark'+key+i+'" aria-label="'+safe(t)+' round '+(n+1)+'">').join('')+'</div>').join('')
 reset();report()
}
function report(){
 const r=pairedReport(illustration?data:records()),place=$('teacherReport')
 const heading='<p class="eyebrow">'+(illustration?'Illustrative data':'My class')+'</p><h3>'+safe(task.title)+'</h3><p>'+r.starts+' started · '+r.n+' paired · '+r.missing+' missing rechecks</p>'
 let html='<p class="callout">Add '+(10-r.n)+' more complete pairs to see the group results. A minimum of 10 helps protect individual learners.</p>'
 if(!r.withheld){
  const focus=r.gaps[0]
  html='<div class="outcomes"><div><strong>'+r.up+'</strong>Improved</div><div><strong>'+r.same+'</strong>Unchanged</div><div><strong>'+r.down+'</strong>Declined</div></div><p>Median change of '+(r.median>0?'+':'')+r.median+' on a four-point checklist.</p><h4>Missed in both attempts</h4>'+r.gaps.map(g=>'<div class="bar"><label>'+safe(task.rubric[g.i][0])+'<span>'+g.persistent+' / '+r.n+'</span></label><progress value="'+g.persistent+'" max="'+r.n+'"></progress></div>').join('')+
  '<p class="callout"><b>Next discussion</b><br>'+safe(focus.persistent+focus.newMiss>0?task.rubric[focus.i][1]:task.cross)+'</p><details><summary>View changes by aspect</summary><table><thead><tr><th>Aspect</th><th>Resolved</th><th>New misses</th></tr></thead><tbody>'+r.gaps.map(g=>'<tr><td>'+safe(task.rubric[g.i][0])+'</td><td>'+g.resolved+'</td><td>'+g.newMiss+'</td></tr>').join('')+'</tbody></table></details><p class="caption">Paired attempts only. Question difficulty, prior practice and missing follow-ups can affect the comparison. '+(illustration?'The same fictional marks illustrate each case.':'')+'</p><button class="text-btn" id="printReport">Print group report</button>'
 }
 place.innerHTML=heading+html
 if($('printReport'))$('printReport').onclick=()=>window.print()
 $('recordList').innerHTML=records().map(r=>'<div class="row"><span>'+r.code+' · '+(r.b===null?'First only':'Paired')+'</span><button type="button" class="text-btn" data-edit="'+r.code+'">Edit</button><button type="button" class="text-btn" data-remove="'+r.code+'">Remove</button></div>').join('')||'<p>Empty class</p>'
 $('exportClass').disabled=$('clearClass').disabled=!records().length
}
function marks(group){return [0,1,2,3].map(i=>$('mark'+group+i))}
$('hasSecond').onchange=()=>marks('b').forEach(b=>b.disabled=!$('hasSecond').checked)
function reset(){
 editing=null;$('reviewForm').reset();$('person').readOnly=false
 $('recordPair').textContent='Add participant';$('pairError').textContent='';$('hasSecond').onchange()
}
$('clearPair').onclick=reset
$('reviewForm').onsubmit=e=>{
 e.preventDefault()
 const code=$('person').value
 if(+code<1||+code>100||(!editing&&records().some(r=>r.code===code))){$('pairError').textContent='Use a new three-digit code from 001 to 100, or edit the existing entry below.';return}
 const value=g=>marks(g).reduce((s,b,i)=>s+(b.checked?1<<i:0),0)
 const row={code,a:value('a'),b:$('hasSecond').checked?value('b'):null}
 if(editing)Object.assign(editing,row)
 else records().push(row)
 reset();report();$('pairError').textContent='Saved '+code+' in this tab.';$('person').focus()
}
$('recordList').onclick=e=>{
 const {edit,remove}=e.target.dataset
 if(edit){
  editing=records().find(x=>x.code===edit)
  $('person').value=editing.code;$('person').readOnly=true
  $('hasSecond').checked=editing.b!==null;$('hasSecond').onchange()
  for(const g of ['a','b'])marks(g).forEach((b,i)=>b.checked=!!(editing[g]&(1<<i)))
  $('recordPair').textContent='Save changes';$('person').focus()
 }else if(remove&&confirm('Delete participant '+remove+' from this tab?')){
  byCase.set(task.id,records().filter(r=>r.code!==remove));reset();report()
 }
}
$('clearClass').onclick=()=>{if(confirm('Remove this case’s records from this tab?')){byCase.set(task.id,[]);render()}}
$('exportClass').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([formatClass(records(),task.id)],{type:'text/csv'}))
 a.download='StudentPulse-'+task.id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('importClass').onclick=()=>$('pickClass').click()
$('pickClass').onchange=async e=>{
 const f=e.target.files[0],chosen=task.id;e.target.value=''
 if(!f)return
 try{
  if(f.size>10000)throw Error('Choose a StudentPulse class file under 10 KB.')
  const rows=parseClass(await f.text(),chosen)
  if(chosen!==task.id)return
  if(records().length&&!confirm('Replace this case’s records with the imported file?'))return
  byCase.set(chosen,rows);render();$('pairError').textContent=rows.length+' records imported.'
 }catch(e){$('pairError').textContent=e.message}
}
function price(){
 const n=Number($('headcount').value)
 const quote=campusQuote(n)
 $('requestPlan').hidden=!quote
 $('cost').textContent=quote?quote.groups+' cohort'+(quote.groups>1?'s':'')+' · ₹'+quote.rupees.toLocaleString('en-IN')+' total · about ₹'+Math.round(quote.perStudent).toLocaleString('en-IN')+' per student':'Enter 1 to 400 students.'
 if(!quote)return
 if(!offline){
  $('requestPlan').href='/pilot?students='+n+'&track='+encodeURIComponent(task.track)
  $('requestPlan').textContent=quote.groups===1?'Discuss the pilot':'Discuss a programme'
 }
}
$('headcount').oninput=price
$('reviewCase').addEventListener('change',price)
render();price()
})()
