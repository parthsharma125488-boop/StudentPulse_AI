const samples=[
 ['Which join keeps every customer, even those with no orders?',['customers INNER JOIN orders','customers LEFT JOIN orders','customers CROSS JOIN orders'],1,'A LEFT JOIN keeps every customer. If there is no matching order, the order fields are NULL.','Which join preserves customers even without orders?'],
 ['Which query keeps every course, including those with no enrolments?',['courses LEFT JOIN enrolments','courses INNER JOIN enrolments','enrolments LEFT JOIN courses'],0,'Put courses on the left so that every course survives the join. Right-side fields can then be NULL.','Preserve the courses table.']
]
function example(i){
 const [title,opts,correct,why]=samples[i]
 $('prompt').textContent=title
 $('quickOptions').innerHTML=opts.map((n,j)=>'<button><b>'+'ABC'[j]+'</b>'+n+'</button>').join('')
 const options=Array.from($('quickOptions').children)
 options.forEach((el,j)=>el.onclick=()=>{
  options.forEach((item,k)=>{item.disabled=true;item.classList.toggle('right',k===correct);item.classList.toggle('wrong',j!==correct&&k===j)})
  $('outcome').textContent='Answer checked'
  $('hint').innerHTML='<h3>'+(correct===j?'Exactly right.':'Keep the entire left table.')+'</h3><p>'+why+'</p>'
  $('again').hidden=false
  if(i===1)$('again').textContent='Start full practice'
 })
}
$('again').onclick=()=>{
 if($('again').textContent==='Start full practice'){location.assign('/practice');return}
 $('again').hidden=true;$('step').textContent='Second attempt';$('outcome').textContent='Awaiting answer'
 $('hint').innerHTML='<h3>Apply the same idea.</h3><p>Which rows would you still want if the enrolments table was empty?</p>'
 example(1)
}
example(0)
