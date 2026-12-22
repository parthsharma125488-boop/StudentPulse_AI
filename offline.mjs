import {readFileSync as read,writeFileSync as write} from 'node:fs'
const source=name=>read('src/'+name,'utf8')
const data=(file,type='font/woff2')=>'data:'+type+';base64,'+read('media/'+file).toString('base64')
const css=source('style.css').replaceAll('/jakarta.woff2',data('jakarta.woff2')).replaceAll('/inter.woff2',data('inter.woff2')).replaceAll('url(/launch.png)','none')
const header='<header class="wrap top"><div class="brand"><img alt="" width="39" height="39" src="'+data('pulse.svg','image/svg+xml')+'">StudentPulse <b>AI</b></div><strong>Offline demo</strong></header>'
const intro='<aside class="wrap narrow"><details><summary>Try an interactive SQL lab</summary><div id="join-demo"></div></details></aside><aside class="wrap narrow"><details><summary>About the campus pilot</summary><p>A placement team can run both rounds over four weeks, with a practical lab and mock interview in between. Faculty receive a group review when at least ten participants complete both rounds. This standalone demo never uploads your work. It stores results in this browser where possible.</p><p>To request a 15-minute walkthrough, reply to the person who gave you this file. Mention a track, class size and preferred date. The proposed fee is ₹25,000 per group of up to 100 adult participants.</p></details></aside>'
const shared=source('common.js').split('const channel=')[0].replace("new URLSearchParams(location.search)","new URLSearchParams()").replace("crypto.randomUUID().replaceAll('-','')","'offline'")
const api=`
const source='local'
async function api(path,body){
 if(path.startsWith('questions?')){
   const q=new URLSearchParams(path.split('?')[1])
   return bank[q.get('track')].map(row=>row[3+Number(q.get('phase'))].slice(0,2))
 }
 if(path==='grade'){
   const {track,phase,answers}=body
   const notes=bank[track].map(([name,tip,exercise,a,b],i)=>{
      const [,choices,correct,why]=phase?b:a
      return {name,tip,exercise,answer:choices[correct],correct:answers[i]===correct,why}
   })
   return {score:notes.filter(n=>n.correct).length,notes,track,phase}
 }
 throw Error('This feature requires the campus service.')
}
`
const lab=source('practice.html').split('<main>')[1].split('</main>')[0].replace('Student practice','Student practice · Runs on this device')
const practice=source('practice.js').replace('sp-rounds-','studentpulse-offline-v1-')
const html='<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; font-src data:; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; form-action \'none\'"><title>StudentPulse AI · Skills check</title><style>'+css+' .section{padding:48px 0}main{padding-bottom:60px}aside{margin-top:22px} @media print{aside,.top strong{display:none}}</style></head><body>'+header+'<main>'+lab+intro+'</main><script>'+source('questions.mjs')+'\n'+shared+'\n'+api+'\n'+practice+'\n'+source('joins.js')+'</script></body></html>'
write('media/kit-StudentPulse-Skills-Check.html',html)

// Portable toolkit. Inline all of its resources and forbid every network request.
const labBody=source('lab-body.inc').replace('href="/faculty"','href="#faculty"')
const facultyBody=source('faculty-body.inc').replace('href="/interview" target="_blank" rel="noopener"','href="#interview"')
 .replace('href="/pilot" class="btn">Discuss the pilot','href="#contact" class="btn">Request a discussion')
const cssExtra='html{scroll-behavior:auto}body:not(:has(#faculty:target)):not(:has(#contact:target)) #faculty{display:none}body:has(#faculty:target,#contact:target) #interview{display:none}#contact{padding:24px 0 48px}.top a:last-child{margin-left:auto}@media print{#contact,.top a:not(.brand){display:none!important}}'
const labHead=header.replace('class="wrap top"','class="wrap top" data-offline').replace('<strong>Offline demo</strong>','<a class="text-btn" href="#interview">Interview</a><a class="text-btn" href="#faculty">Faculty</a>')
const contact='<section id="contact" class="wrap"><h3>Bring a case to your college</h3><p>Reply to the person who shared this lab with your preferred skill track, approximate group size and two possible times for a 15-minute review. Please leave out student records. The file works offline and does not send a request.</p></section>'
const scripts=['cases','reviewer','reports','interview','faculty'].map(name=>source(name+'.js')).join('\n')
const licence=read('NOTICE.md','utf8').split('## @fontsource-variable/inter')[1].split('                                 Apache License')[0]
const single=html.split('<style>')[0].replace('Skills check','Interview Lab')+'<style>'+css+cssExtra+'</style></head><body>'+labHead+'<main><div id="interview">'+labBody+'</div><div id="faculty">'+facultyBody+'</div>'+contact+'</main><script>'+shared+'\n'+scripts+'</script><!-- Inter and Plus Jakarta Sans font licences\n'+licence.replaceAll('--','—')+'--></body></html>'
write('media/kit-StudentPulse-Interview-Lab.html',single)
