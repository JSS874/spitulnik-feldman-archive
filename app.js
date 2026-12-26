// Keep shared URLs stable even when opened from older versioned links.
const baseURL=location.href.split(/[?#]/)[0]
if(location.search||location.hash==='#tree')history.replaceState(null,'',baseURL+(location.hash==='#tree'?'':location.hash))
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
events.push([2004,0,'Jayden is born in Maryland','The four branches of this tree come together in Jayden’s generation.'])
let last=0
function card(i,focus){
 const p=profiles[i]
 return '<a class="card '+(focus===i?'on':'')+'" href="#p'+i+'">'+p.name+'<em>'+p.dates+'</em></a>'
}
function record(i){
 const [name,note,url,file,status,full]=links[i]
 const image=file?.endsWith('.jpg')
 const original=url?'<a class="link" target="_blank" rel="noopener noreferrer" href="'+url+'">Original source ↗</a>':''
 const local=file?'<a class="pill" target="_blank" href="'+(full||file)+'">'+(image?'Open scan':'Read PDF')+' ↗</a>':''
 return '<div class="source"><b>'+name+'</b>'+(status?' · <em>'+status+'</em>':'')+
 (image?'<button class="record" data-doc="'+i+'">Enlarge scan ⤢'+(full?'<img loading="lazy" alt="'+name+'" src="'+file+'">':'')+'</button>':'')+
 '<div class="hint">'+note+'</div>'+original+' '+local+'</div>'
}
function home(){
 return '<div class="kin"><small>Grandparents</small></div><div class="pairs">'+[[3,4],[5,6]].map((pair,j)=>
 '<div><div class="couple">'+pair.map(k=>card(k)).join('')+'</div><div class="stem"></div>'+card(j+1)+'</div>').join('')+
 '</div><div class="bridge"></div><div class="stem"></div><div class="row">'+card(0,0)+'</div>'
}
function extra(p){
 const buckets={}
 for(const [label,k] of p.more)(buckets[label]??=[]).push(k)
 return Object.entries(buckets).map(([title,list])=>'<div class="relatives"><small>'+title+'</small><br>'+list.map(k=>'<a class="pill" href="#p'+k+'">'+profiles[k].name+' →</a>').join('')+'</div>').join('')
}
function tree(i){
 last=i
 const p=profiles[i],children=ids.filter(k=>profiles[k].parents.includes(i)),siblings=ids.filter(k=>k!==i&&profiles[k].parents.some(m=>p.parents.includes(m)))
 const row=(title,list)=>'<div class="kin"><small>'+title+'</small></div><div class="row">'+list.map(n=>card(n,i)).join('')+'</div>'
 const stem='<div class="stem"></div>'
 const initials=p.name.split(' ').filter((x,j,l)=>!j||j===l.length-1).map(x=>x[0]).join('')
 return '<div class="branches"><a href="#p0" class="'+(i===0?'on':'')+'">Jayden</a>'+groups.map((g,j)=>'<a class="'+(i!==0&&j===p.branch?'on':'')+'" href="#p'+g[0]+'">'+names[j]+'</a>').join('')+'</div><div class="layout"><section><div class="heading" style="margin:0"><h2>Family tree</h2><a class="link" href="#people">All people →</a></div><p class="hint">Choose a name to read their story and see their relatives.</p>'+
 (i===0?home():(p.parents.length?row('Parents',p.parents)+stem:'')+row(p.partner?'Selected person & spouse':'Selected person',[i,p.partner].filter(Boolean)))+
 (children.length?stem+row(children.length>1?'Children':'Child',children):'')+
 (siblings.length?'<div class="relatives"><small>Siblings</small><br>'+siblings.map(k=>'<a class="pill" href="#p'+k+'">'+profiles[k].name+' →</a>').join('')+'</div>':'')+
 extra(p)+'</section><article><div class="title"><div class="seal">'+initials+'</div><div><small>'+(i===0?'Tree starting point':p.role+' · Jayden’s tree')+'</small><h2>'+p.name+'</h2><div class="dates">'+p.dates+'</div></div></div><p>'+p.body+'</p><dl>'+p.facts.map((f,j)=>f?'<dt>'+['Born','Lived in','Died','Work'][j]+'</dt><dd>'+f+'</dd>':'').join('')+'</dl><details '+(innerWidth>820?'open':'')+'><summary>Sources &amp; records ('+p.docs.length+')</summary>'+
 p.docs.map(record).join('')+'</details><a class="pill" href="#tree-top" id="return">↑ Back to family tree</a></article></div>'
}
function render(move){
 const hash=location.hash.slice(1),id=/^p[0-9]+$/.test(hash)?Number(hash.slice(1)):0,page=['people','timeline','records'].includes(hash)?hash:'tree'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+page))
 $('#hero').hidden=page!=='tree'
 if(page==='tree'){
  if(hash==='tree')history.replaceState(null,'',baseURL)
  const existing=!!$('.pedigree')
  if(!existing){view.innerHTML=generations(profiles);scaleChart($('.pedigree'),3)}
  if(hash==='p'+id&&ids.includes(id)){

   $('#detail').innerHTML=tree(id)
   if(!story.open)story.showModal()
   story.scrollTop=0
   document.title=profiles[id].name+' · Spitulnik & Feldman'
   return
  }
  if(story.open)story.close()
  document.title='Family tree · Spitulnik & Feldman'
  if(!existing)scrollTo(0,0)
  return
 }
 if(story.open)story.close()
 if(page==='people'){
 view.innerHTML='<div class="heading"><h2>84 people in the archive</h2><input type="search" placeholder="Search names, places or jobs" aria-label="Search people"></div><div class="grid"></div>'
 const input=$('input')
 input.oninput=()=>{$('.grid').innerHTML=ids.filter(i=>[names[profiles[i].branch],profiles[i].role,profiles[i].name,profiles[i].body,...profiles[i].facts].join(' ').toLowerCase().includes(input.value.toLowerCase())).sort((a,b)=>profiles[a].name.localeCompare(profiles[b].name)).map(i=>card(i)).join('')||'No matches. Try a surname or town.'}
 input.oninput()
 }
 if(page==='timeline')view.innerHTML='<div class="heading"><h2>Through the years</h2></div><article class="events">'+events.map(([year,i,t,d])=>'<a href="#p'+i+'"><i>'+year+'</i><div><h3>'+t+'</h3>'+d+'<br><span class="link">'+profiles[i].name+' →</span></div></a>').join('')+'</article>'
 if(page==='records')view.innerHTML='<div class="heading"><h2>Records &amp; sources</h2></div><article><h3>New York State index excerpts</h3><p>Look for the matching number 41702 on Sol and Florence’s entries. It ties the two names to the same marriage.</p>'+[33,31,32,30].map(record).join('')+'<h4>Explore the original sources</h4><div class="hint">Some entries are tentative matches. Check each person’s story for context.</div>'+Object.keys(links).filter(i=>![30,31,32,33].includes(Number(i))).map(record).join('')+'</article>'
 document.title=(page==='tree'?profiles[last].name:'Family '+page)+' · Spitulnik & Feldman'
 scrollTo(0,0)
}
const story=$('#story')
function dismiss(){
 history.replaceState(null,'',baseURL)
 render(false)
}
$('#closeStory').onclick=dismiss
story.oncancel=e=>{e.preventDefault();dismiss()}
view.addEventListener('click',followParent)
const dialog=$('dialog')
document.addEventListener('click',e=>{
 if(e.target.closest('#return')){e.preventDefault();dismiss();return}
 const b=e.target.closest('[data-doc]')
 if(!b)return
 const [name,,,url]=links[b.dataset.doc]
 $('dialog h3').textContent=name
 Object.assign($('dialog img'),{alt:name,src:url,className:''})
 $('#zoom').textContent='Zoom in'
 dialog.showModal()
})
$('#zoom').onclick=()=>{$('#zoom').textContent=$('dialog img').classList.toggle('large')?'Fit image':'Zoom in'}
$('#copyPerson').onclick=$('#share').onclick=async e=>{
 const target=e.currentTarget
 const url=baseURL+(story.open?'#p'+last:location.hash==='#tree'?'':location.hash)
 try{await navigator.clipboard.writeText(url);target.textContent='Copied ✓';setTimeout(()=>target.textContent='Copy link ↗',2000)}catch{prompt('Copy this family link',url)}
}
installTree(view,profiles)
onhashchange=()=>render(true)
render(location.hash.startsWith('#p')&&location.hash!=='#people')
document.addEventListener('click',event=>{
 const a=event.target.closest('a[href^="#p"]')
 if(!event.defaultPrevented&&a&&a.hash===location.hash&&a.hash!=='#people')render(true)
})
