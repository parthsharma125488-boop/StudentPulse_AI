// A tiny, deterministic model of an invoice-to-tag join for the sales walkthrough.
function joinExample(firstTags,secondTags,same){
 const rows=[]
 for(const [invoice,tags,amount] of [['A',firstTags,500],['B',secondTags,same?500:700]]){
   for(let j=1;j<=tags;j++)rows.push({invoice,tag:'Tag '+j,amount})
 }
 const sum=values=>Array.from(values).reduce((a,b)=>a+b,0)
 return {rows,joined:sum(rows.map(r=>r.amount)),unique:sum(new Set(rows.map(r=>r.amount))),actual:sum(new Map(rows.map(r=>[r.invoice,r.amount])).values())}
}
function mountJoinExample(box){
 if(!box)return
 const rupees=n=>'₹'+n.toLocaleString('en-IN')
 box.innerHTML='<div class="panel sandbox"><p class="eyebrow">Interactive SQL lab</p><h3>Can a tag change your revenue?</h3><p>Change the number of tags. Watch what happens to the joined rows and the three totals.</p><div class="sliders">'+['A','B'].map((name,j)=>'<label>Invoice '+name+' <output id="count'+name+'"></output><input type="range" min="1" max="4" step="1" id="tags'+name+'" value="'+(j+2)+'"></label>').join('')+'</div><label class="tick"><input type="checkbox" id="match" checked>Both invoices have the same price</label><div class="board" id="board"></div><div id="comparison" aria-live="polite"></div><details><summary>Show a safe query</summary><pre>SELECT SUM(amount)\nFROM invoices;</pre><p>For total invoice value, read from a table with one row per invoice ID. If the tags are needed for filtering, use a condition that checks for matching tags without duplicating the invoice.</p><pre>SELECT SUM(i.amount)\nFROM invoices AS i\nWHERE EXISTS (\n  SELECT 1 FROM tags AS t\n  WHERE t.invoice_id = i.id\n);</pre><p>This second query counts each tagged invoice once and excludes invoices without tags.</p></details></div>'
 function update(){
  const a=Number($('tagsA').value),b=Number($('tagsB').value)
  const v=joinExample(a,b,$('match').checked)
  $('countA').value=rupees(500)+' · '+a+(a===1?' tag':' tags')
  $('countB').value=rupees($('match').checked?500:700)+' · '+b+(b===1?' tag':' tags')
  $('board').innerHTML=['A','B'].map(inv=>'<div>'+v.rows.filter(r=>r.invoice===inv).map(r=>'<div><b>'+inv+'</b><span>'+r.tag+'</span><strong>'+rupees(r.amount)+'</strong></div>').join('')+'</div>').join('')
  $('comparison').innerHTML=[['Sum of joined rows',v.joined],['Sum of distinct prices',v.unique],['One row per invoice ID',v.actual]].map(([l,n])=>'<div class="row"><span>'+l+'</span><b>'+rupees(n)+'</b></div>').join('')+'<p class="callout">'+(v.joined===v.actual?'Each invoice has just one tag. Try adding another.':'The join overcounts by '+rupees(v.joined-v.actual)+'.')+' '+(v.unique<v.actual?'Distinct prices merge two different invoices.':'Different prices make a distinct sum look right. Give both invoices the same price to test it.')+'</p>'
 }
 box.querySelectorAll('input').forEach(el=>el.oninput=update)
 update()
}
mountJoinExample($('join-demo'))
