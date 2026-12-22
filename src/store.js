;(()=>{
 const courses=['SQL','Python','Machine learning']
 let track=courses.includes(query.get('track'))?query.get('track'):'SQL'
 const money=n=>'₹'+n.toLocaleString('en-IN')
 const seats=$('seats')
 function estimate(){
  const n=Number(seats.value)
  const plan=campusQuote(n)
  document.querySelectorAll('[data-course]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.course===track)))
  document.querySelectorAll('.quick button').forEach(el=>el.setAttribute('aria-pressed',String(n===Number(el.textContent))))
  $('tryCourse').textContent='Try a free '+track+' case'
  $('tryCourse').href='/interview?track='+encodeURIComponent(track)
  $('planLink').hidden=$('printOffer').hidden=!plan
  if(!plan){$('costs').textContent='Choose a whole number between 1 and 400.';return}
  $('costs').innerHTML='<h3>'+safe(track)+' · '+plan.groups+' cohort'+(plan.groups>1?'s':'')+'</h3><p>'+n+' participants · Four weeks</p><strong>'+money(plan.rupees)+'</strong><p>About '+money(Math.round(plan.perStudent))+' per participant</p>'
  $('planLink').href='/pilot?'+new URLSearchParams({students:n,track,utm_source:source})
 }
 document.querySelectorAll('[data-course]').forEach(el=>el.onclick=()=>{track=el.dataset.course;estimate()})
 document.querySelectorAll('.quick button').forEach(el=>el.onclick=()=>{seats.value=el.textContent;estimate()})
 $('printOffer').onclick=()=>window.print()
 seats.oninput=estimate
 estimate()
 api('activity',{activity:'Store opened',source}).catch(()=>{})
 document.querySelectorAll('.free-exercise a[download]').forEach(el=>el.addEventListener('click',()=>api('activity',{activity:el.pathname.endsWith('sql')?'SQL worksheet click':'Python worksheet click',source}).catch(()=>{})))
})()
