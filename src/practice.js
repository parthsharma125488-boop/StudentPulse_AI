const cohort=query.get('group')||''
const storage='sp-rounds-'+(cohort||'solo')
let record=saved(storage)||{participant:id()}, track='SQL',questions=[],phase=0,pos=0,picks=[],consent=false
const lab=$('lab')
async function setup(){
 if(cohort){
  $('begin').disabled=true
  try{
   const c=await api('cohort?id='+encodeURIComponent(cohort))
   $('track').value=c.track;$('track').disabled=true
   $('group').innerHTML='<label class="tick"><input type="checkbox" required id="share"><span>I am 18+ and agree to share my scores and missed concepts under a random browser ID for a group report. <a href="/privacy" target="_blank">Data use</a></span></label><p class="note">Use this browser for both attempts. One submission per round. Keep this link private.</p>'
   $('begin').disabled=false
  }catch(e){$('message').textContent=e.message}
 }else if(['SQL','Python','Machine learning'].includes(query.get('track'))) $('track').value=query.get('track')
 if(record.rounds?.length){
  $('resume').innerHTML='<h3>Saved practice · '+safe(record.track)+'</h3><button class="btn light" id="review">Open my results</button> <button class="link" id="clear">'+(cohort?'Remove my cohort data':'Clear results')+'</button>'
  $('review').onclick=()=>{track=record.track;report(record.rounds[record.rounds.length-1])}
  $('clear').onclick=async()=>{
   if(!confirm('Remove your saved results'+(cohort?' and group contributions':'')+'?'))return
   try{if(cohort)await api('forget',{cohort,participant:record.participant});save(storage,null);location.reload()}catch(e){$('message').textContent=e.message}
  }
  if(cohort)$('start').hidden=true
 }
 $('start').onsubmit=e=>{
  e.preventDefault()
  if(cohort&&!save(storage,record)){$('message').textContent='Group practice requires browser storage for both rounds. Enable storage or try individual practice.';return}
  track=$('track').value;consent=!!$('share')?.checked
  if(record.rounds?.length&&!confirm('Start over and replace the saved results on this browser?'))return
  record={participant:record.participant,track,rounds:[],consent}
  begin(0)
 }
}
async function begin(n){
 phase=n;picks=[];pos=0
 lab.innerHTML='<p>Preparing round…</p>';$('coach').innerHTML=''
 try{
  questions=await api('questions?track='+encodeURIComponent(track)+'&phase='+n)
  show()
 }catch(e){lab.innerHTML='<p>'+safe(e.message)+'</p><a class="link" href="">Return to practice</a>'}
}
function show(){
 const [title,opts]=questions[pos]
 lab.innerHTML='<div class="row"><h2>'+safe(track)+'</h2><span class="badge">'+(phase?'Recheck':'Baseline')+' · '+(pos+1)+' / 4</span></div><progress max="4" value="'+(pos+1)+'"></progress><div class="panel"><h3>'+safe(title)+'</h3><div class="options">'+opts.map((x,j)=>'<button aria-pressed="'+(picks[pos]===j)+'"><b>'+'ABC'[j]+'</b>'+safe(x)+'</button>').join('')+'</div><div class="row"><button class="link" id="back">'+(pos?'Previous':'Exit')+'</button><button class="btn" id="next">'+(pos===3?'See results':'Next question')+'</button></div><p id="message" role="alert"></p></div>'
 $('next').disabled=picks[pos]===undefined
 const options=document.querySelectorAll('.options button')
 options.forEach((btn,i)=>btn.onclick=()=>{picks[pos]=i;options.forEach((item,j)=>item.setAttribute('aria-pressed',i===j?'true':'false'));$('next').disabled=false})
 $('back').onclick=()=>{if(pos){pos--;show()}else location.reload()}
 $('next').onclick=async()=>{
  if(pos<3){pos++;show();return}
  $('next').disabled=true;$('back').disabled=true
  options.forEach(btn=>btn.disabled=true)
  try{
   const result=await api('grade',{track,phase,answers:picks,source,cohort,participant:record.participant,consent:record.consent})
   result.at=Date.now()
   record.rounds[phase]=result
   const ok=save(storage,record)
   report(result)
   if(!ok)lab.insertAdjacentHTML('afterbegin','<p>Storage unavailable. Print this page before leaving the tab.</p>')
  }catch(e){$('message').textContent=e.message;$('next').disabled=false;$('back').disabled=false;options.forEach(btn=>btn.disabled=false)}
 }
}
function report(r){
 const focus=r.notes.find(x=>!x.correct)||r.notes[0]
 const first=record.rounds[0]
 lab.innerHTML='<div class="row"><h1 class="small">'+safe(track)+'</h1><span class="badge">'+(r.phase?'Recheck':'Baseline')+'</span></div><div class="panel score"><strong>'+(r.phase?first.score+'/4 → ':'')+r.score+'/4</strong><h3>'+(r.score===4?'Extend your practice':'Focus on '+safe(focus.name.toLowerCase()))+'</h3><p>'+safe(focus.tip)+'</p><div class="callout"><b>Project exercise</b> · '+safe(focus.exercise)+'</div><p>Explain your choice, one alternative and how you checked the result. Ask a classmate to challenge one assumption.</p></div><h3>Answer review</h3>'+
 r.notes.map(x=>'<details><summary>'+(x.correct?'✓ Correct':'Review')+' · '+safe(x.name)+'</summary><p><b>'+safe(x.answer)+'</b></p><p>'+safe(x.why)+'</p></details>').join('')+
 (r.phase?'<p class="note">These short rounds are practice measures. Changes may reflect different question difficulty or prior exposure.</p>':'<p>Practise first. For a delayed check, reopen this page in the same browser next week. You can also try the second round now.</p>')+
 '<div class="buttons">'+(r.phase?'':'<button id="retest" class="btn">Try fresh questions</button>')+'<button class="btn light" id="print">Print my plan</button><a class="link" href="">Practice home</a></div>'
 if(!r.phase)$('retest').onclick=()=>begin(1)
 if(location.protocol!=='file:'&&typeof source!=='undefined'&&source!=='local'){
  const casesByTopic={'Counting matches':'empty','Join direction':'empty','Shared references':'copy','Default values':'copy','Metric choice':'recall','Generalisation':'recall'}
  const slug=casesByTopic[focus.name]||({SQL:'totals',Python:'stream','Machine learning':'leak'})[track]
  lab.insertAdjacentHTML('beforeend','<div class="callout"><b>Practise explaining your answer</b><br><a class="link" href="/interview?case='+slug+'" target="_blank" rel="noopener">Try a related interview question</a></div>')
 }
 $('print').onclick=()=>window.print()
 coach(r,focus)
 window.scrollTo(0,0)
}
// An on-device nearest-neighbour model using TF-IDF weighted character n-grams.
// Fit to the current assessment explanations. No prompts leave the browser.
function coach(r,focus){
 const panel=$('coach')
 panel.innerHTML='<div class="panel"><h3>Pulse Coach</h3><p>Ask about a concept in this round or type “Aaj kya karu?”. The local model matches questions to explanations on this page.</p><form id="ask"><label>Study question<input id="question" required maxlength="280" placeholder="What should I practise?"></label><button class="btn">Ask Pulse</button></form><p class="callout" hidden id="answer" role="status"></p></div>'
 const corpus=r.notes.map(n=>[n.name+' '+n.tip+' '+n.why+' '+n.answer,n.why+' '+n.exercise])
 corpus.push(['study next plan what should I practise today gap improve practice how can i get better',focus.tip+' '+focus.exercise],['aaj kya karu mujhe kaise padhna hai kis par focus karun','Aaj '+focus.name+' par focus karo. Pehle ek example banao, phir apna answer kisi dost ko samjhao. '+focus.exercise])
 function tokens(s){const text=' '+s.toLowerCase().replace(/\s+/g,' ')+' ';const f=new Map();for(let i=0;i<text.length-2;i++){const t=text.slice(i,i+3);f.set(t,(f.get(t)||0)+1)}return f}
 const docs=corpus.map(x=>tokens(x[0]))
 const idf=k=>1+Math.log((1+docs.length)/(1+docs.filter(d=>d.has(k)).length))
 function vector(d){let norm=0;const v=new Map();d.forEach((n,k)=>{const t=Math.sqrt(n)*idf(k);v.set(k,t);norm+=t*t});v.forEach((n,k)=>v.set(k,n/Math.sqrt(norm)));return v}
 const model=docs.map(vector)
 $('ask').onsubmit=e=>{
  e.preventDefault();const q=vector(tokens($('question').value))
  let max=.095,result='Try asking about '+focus.name+' or your next practice task.'
  model.forEach((d,i)=>{let s=0;q.forEach((n,k)=>s+=n*(d.get(k)||0));if(s>max){max=s;result=corpus[i][1]}})
  $('answer').hidden=false;$('answer').textContent=result
 }
}
setup()
