const $=s=>document.querySelector(s), ids=groups.flat(), names=['Spitulnik','Attman','Feldman','Sontheimer'], view=$('#view')
const events=[
[1913,19,'Russia to New York','Isadore’s birthplace and Sol’s birth around 1915 suggest a possible migration between those years.'],
[1937,45,'Two Rochester weddings','Isadore and Dorothy married in June. Sol and Florence followed in August.'],
[1939,3,'A doctor paid in pennies','Jerry was born in Hornell on March 11. His father brought pennies to pay the bill.'],
[1942,30,'A move to Towanda','The family moved to Pennsylvania the year Susan was born.'],
[1950,13,'A grocer in Harrisburg','Abe reported a 65-hour working week at the grocery store.'],
[1950,15,'A possible match in Queens','The census lists a plumbing proprietor named Sid with his wife Estelle.'],
[1950,11,'The garment trade in the Bronx','Fred worked as a fur cutter for a manufacturer.'],
[1962,36,'Music at the Naval Academy','Robert appears in the yearbook as a Drum and Bugle Corps commander.'],
[1979,79,'Honored in Rochester','The Jewish Community Center inducted Julian Lee into its sports hall of fame.']]
const refs={
15:'Probable household · 1950 Queens census, district 41-645, sheet 11, lines 27–30.',
23:'Probable household · 1950 Rochester census, district 69-75, sheet 12, supplemental line 3.',
21:'Sadie Attman’s Maryland death certificate, 93-01805, parents section.',
13:'1950 Harrisburg census, district 73-113, sheet 14, lines 18–20.'}
for(const [a,b] of [[16,15],[24,23],[9,23],[10,23],[22,21],[14,21]])refs[a]=refs[b]
let last=7
function card(i,focus){
 const p=profiles[i]
 return '<a class="card '+(focus===i?'on':'')+'" href="#p'+i+'">'+p.name+'<em>'+p.dates+'</em></a>'
}
function record(i){
 const [name,url]=links[i]
 return url.endsWith('.jpg')?'<button class="record" data-doc="'+i+'"><span>Enlarge ⤢</span>'+name+'<img alt="'+name+'" src="'+url+'"></button>':'<a class="record" target="_blank" rel="noopener noreferrer" href="'+url+'"><span>↗</span>'+name+'</a>'
}
function tree(i){
 last=i
 const p=profiles[i],children=ids.filter(k=>profiles[k].parents.includes(i)),siblings=ids.filter(k=>k!==i&&profiles[k].parents.some(m=>p.parents.includes(m)))
 const row=(title,list)=>'<div class="kin"><small>'+title+'</small></div><div class="row">'+list.map(n=>card(n,i)).join('')+'</div>'
 const stem='<div class="stem"></div>'
 const initials=p.name.split(' ').filter((x,j,l)=>!j||j===l.length-1).map(x=>x[0]).join('')
 return '<div class="branches"><small>Branch</small>'+groups.map((g,j)=>'<a class="'+(j===p.branch?'on':'')+'" href="#p'+g[0]+'">'+names[j]+'</a>').join('')+'</div><div class="layout"><section><div class="heading" style="margin:0"><h2>Family tree</h2><a class="link" href="#people">All people →</a></div><p class="hint">Choose a name to read their story and see their relatives.</p>'+
 (p.parents.length?row('Parents',p.parents)+stem:'')+row(p.partner?'Selected person & spouse':'Selected person',[i,p.partner].filter(Boolean))+
 (children.length?stem+row(children.length>1?'Children':'Child',children):'')+
 (siblings.length?'<div class="relatives"><small>Siblings</small><br>'+siblings.map(k=>'<a class="pill" href="#p'+k+'">'+profiles[k].name+' →</a>').join('')+'</div>':'')+
 '</section><article><div class="title"><div class="seal">'+initials+'</div><div><h2>'+p.name+'</h2><div class="dates">'+p.dates+'</div></div></div><p>'+p.body+'</p><dl>'+p.facts.map((f,j)=>f?'<dt>'+['Born','Lived in','Died','Work'][j]+'</dt><dd>'+f+'</dd>':'').join('')+'</dl><h4>Sources &amp; records</h4>'+
 (refs[i]?'<div class="hint">'+refs[i]+' Copy in the private archive.</div>':'')+p.docs.map(record).join('')+'<a class="pill" href="#tree-top" id="return">↑ Back to family tree</a></article></div>'
}
function render(move){
 const hash=location.hash.slice(1),id=Number(hash.slice(1)),page=['people','timeline','records'].includes(hash)?hash:'tree'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+page))
 $('#hero').hidden=page!=='tree'
 if(page==='tree')view.innerHTML=tree(ids.includes(id)?id:last)
 if(page==='people'){
 view.innerHTML='<div class="heading"><h2>People in the archive</h2><input type="search" placeholder="Search names, places or jobs" aria-label="Search people"></div><div class="grid"></div>'
 const input=$('input')
 input.oninput=()=>{$('.grid').innerHTML=ids.filter(i=>[names[profiles[i].branch],profiles[i].name,profiles[i].body,...profiles[i].facts].join(' ').toLowerCase().includes(input.value.toLowerCase())).sort((a,b)=>profiles[a].name.localeCompare(profiles[b].name)).map(i=>card(i)).join('')||'No matches. Try a surname or town.'}
 input.oninput()
 }
 if(page==='timeline')view.innerHTML='<div class="heading"><h2>Through the years</h2></div><article class="events">'+events.map(([year,i,t,d])=>'<a href="#p'+i+'"><i>'+year+'</i><div><h3>'+t+'</h3>'+d+'<br><span class="link">'+profiles[i].name+' →</span></div></a>').join('')+'</article>'
 if(page==='records')view.innerHTML='<div class="heading"><h2>Records &amp; sources</h2></div><article><h3>New York State index excerpts</h3><p>Look for the matching number 41702 on Sol and Florence’s entries. It ties the two names to the same marriage.</p>'+[33,31,32,30].map(record).join('')+'<h4>Explore the original sources</h4><div class="hint">Some entries are tentative matches. Check each person’s story for context.</div>'+Object.keys(links).filter(i=>!links[i][1].endsWith('.jpg')).map(record).join('')+'</article>'
 document.title=(page==='tree'?profiles[last].name:'Family '+page)+' · Spitulnik & Feldman'
 if(move&&page==='tree'&&ids.includes(id))$(innerWidth<=820?'article':'.branches').scrollIntoView()
 else scrollTo(0,0)
}
const dialog=$('dialog')
view.onclick=e=>{
 if(e.target.closest('#return')){e.preventDefault();$('.branches').scrollIntoView();return}
 const b=e.target.closest('[data-doc]')
 if(!b)return
 const [name,url]=links[b.dataset.doc]
 $('dialog h3').textContent=name
 Object.assign($('dialog img'),{alt:name,src:url,className:''})
 $('#zoom').textContent='Zoom in'
 dialog.showModal()
}
$('#zoom').onclick=()=>{$('#zoom').textContent=$('dialog img').classList.toggle('large')?'Fit image':'Zoom in'}
$('#share').onclick=async()=>{
 const url=location.href.split('#')[0]+($('section')?'#p'+last:location.hash)
 try{await navigator.clipboard.writeText(url);$('#share').textContent='Copied ✓';setTimeout(()=>$('#share').textContent='Copy link ↗',2000)}catch{prompt('Copy this family link',url)}
}
onhashchange=()=>render(true)
render(location.hash.startsWith('#p')&&location.hash!=='#people')
document.addEventListener('click',event=>{
 const a=event.target.closest('a[href^="#p"]')
 if(a&&a.hash===location.hash&&a.hash!=='#people')render(true)
})
