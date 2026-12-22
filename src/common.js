const $=id=>document.getElementById(id)
const query=new URLSearchParams(location.search)
const safe=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x])
const id=()=>crypto.randomUUID().replaceAll('-','')
function saved(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function save(k,data){try{data?localStorage.setItem(k,JSON.stringify(data)):localStorage.removeItem(k);return true}catch{return false}}
const channel=query.get('utm_source')
let source=['emart','linkedin','email','faculty','webinar','partner','student','qr','guide'].includes(channel)?channel:'direct'
try{if(source!=='direct')sessionStorage.setItem('channel',source)
else source=sessionStorage.getItem('channel')||'direct'}catch{}
async function api(path,body){
 const r=await fetch('/api/'+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-pulse':'1'},body:body?JSON.stringify(body):undefined})
 const j=await r.json().catch(()=>({error:'Please try again later.'}))
 if(!r.ok||j.error)throw new Error(j.error||'Please retry.')
 return j
}
$('hamb').onclick=()=>{const on=$('nav').classList.toggle('shown');$('hamb').setAttribute('aria-expanded',String(on))}
$('nav').onclick=()=>$('nav').classList.remove('shown')
document.querySelectorAll('.print').forEach(b=>b.onclick=()=>window.print())
