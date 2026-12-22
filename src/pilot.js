const withdrawal=new URLSearchParams(location.hash.substring(1)).get('withdraw')
if(withdrawal&&/^[0-9a-f]{32}$/.test(withdrawal)){
 $('formBox').innerHTML='<h2>Withdraw a request</h2><p>Remove the contact information attached to this campus inquiry. This does not cancel any existing agreement.</p><button id="delete" class="btn">Withdraw request</button><p id="message"></p>'
 $('delete').onclick=async()=>{try{await api('withdraw',{id:withdrawal});$('formBox').innerHTML='<h3>Request withdrawn</h3><p>Any associated inquiry contact data has been removed.</p>';history.replaceState({},'',location.pathname)}catch(e){$('message').textContent=e.message}}
}else{
 if(query.get('plan')==='programme')$('package').value='Programme'
 const size=$('lead').elements.cohort, pkg=$('package'), track=$('lead').elements.track
 const minPackage=()=>Math.max(0,size.selectedIndex-2)
 function sync(){
   if(pkg.selectedIndex<minPackage())pkg.selectedIndex=minPackage()
   Array.from(pkg.options).forEach((o,i)=>o.disabled=i<minPackage())
 }
 const students=Number(query.get('students'))
 if(Number.isInteger(students)&&students>=1&&students<=400)size.selectedIndex=[30,60,100,200,300,400].findIndex(x=>x>=students)
 if(['SQL','Python','Machine learning'].includes(query.get('track')))track.value=query.get('track')
 size.onchange=sync;sync()
 api('activity',{activity:'Pilot opened',source}).catch(()=>{})
 $('lead').onsubmit=async e=>{
   e.preventDefault()
   const b=Object.fromEntries(new FormData(e.target))
   if(pkg.selectedIndex<minPackage()){$('message').textContent='The pilot covers up to 100. Select four cohorts for a larger group.';return}
   const button=e.target.querySelector('button');button.disabled=true
   try{
     const result=await api('lead',{...b,source,consent:b.consent==='on'})
     $('formBox').innerHTML='<div class="badge">Campus pilot</div><h2>Request received.</h2><p>We have your request for a discussion. No payment was taken. Prepare a preferred track, a faculty lead and a possible workshop date.</p>'+(result.id?'<p class="note">Save this private link to withdraw your request later. Anyone with the link can remove the request.</p><a class="link" href="/pilot#withdraw='+result.id+'" target="_blank" rel="noreferrer">Private withdrawal link</a>':'<p>An earlier request for this institution and email is already on file.</p>')+'<div class="buttons"><a class="btn" href="/practice">Try a student round</a></div>'
     $('formBox').scrollIntoView({block:'center'})
   }catch(err){$('message').textContent=err.message;button.disabled=false}
 }
}
