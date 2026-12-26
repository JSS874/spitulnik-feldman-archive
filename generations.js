// Each row runs from Jayden's direct line to the related households.
// Nested arrays keep partners together without assuming shared parentage.
const tiers=[
 ['Jayden’s generation',[[0,27],[28,29],[83],[[34,81],35],[43,44]]],
 ['Parents’ generation',[[[1,2]],[[25,26]],[82],[[32,80],33],[40,41,42],[66,67,68,69],[73,74]]],
 ['Grandparents’ generation',[[[3,4]],[[5,6]],[[30,31]],[17,18],[[36,37],38,39],[[64,65],62,63],[[70,72],71],[59,60,61],[57,58],[55,56]]],
 ['Great-grandparents’ generation',[[[7,8]],[[13,14]],[[15,16]],[[11,12]],[[45,46]],[[47,48]],[[49,50]],[[51,52]],[[53,54]],[75,76,77,78,79]]],
 ['Great-great-grandparents',[[[19,20]],[[9,10]],[[21,22]]]],
 ['Third-great-grandparents',[[23,24]]]
]
const grandLinks={34:[30,31],35:[30,31],43:[36],44:[36]}
const direct=new Set([0])
function generations(data){
 for(const i of direct)for(const k of data[i].parents)direct.add(k)
 const node=i=>{
  const p=data[i],parents=grandLinks[i]||p.parents
  const label=grandLinks[i]?'Grandchild of':parents.length?'Child of':''
  const connection=parents.length?'<div class="lineage"><span>'+label+'</span> '+parents.map(k=>'<button data-jump="'+k+'">'+data[k].name+'</button>').join(' &amp; ')+' ↓</div>':''
  return '<div id="member'+i+'" class="member '+(direct.has(i)?'ancestor':'')+'"><a href="#p'+i+'" data-person="'+i+'"><strong>'+p.name+'</strong><span>'+p.dates+'</span></a>'+connection+'</div>'
 }
 const unit=u=>Array.isArray(u)?'<div class="married">'+u.map(node).join('')+'</div>':node(u)
 const family=f=>'<div class="household '+(f.flat().some(i=>direct.has(i))?'mainline':'')+'">'+f.map(unit).join('')+'</div>'
 return '<div class="pedigree"><div class="guide"><div><h2>Complete family tree</h2><p>Select a name for their story or scroll down to browse by generation.</p></div><div class="key"><span>Direct line</span> <span>Extended family</span></div></div><div class="alternate">'+diagram(data)+'</div>'+
 tiers.map(([title,families],j)=>'<div class="tier"><div class="tierTitle"><span>0'+(j+1)+'</span><h3>'+title+'</h3><em>'+families.flat(2).length+' people</em></div><div class="households">'+families.map(family).join('')+'</div></div>').join('')+
 '<div class="endnote">The oldest two relatives are unnamed in the likely census match. Grandparent links skip an unconfirmed generation.</div><button data-jump="0">↑ Return to Jayden</button></div>'
}
function followParent(e){
 const btn=e.target.closest('[data-jump]')
 if(!btn)return
 const n=document.getElementById('member'+btn.dataset.jump)
 n.scrollIntoView({block:'center'})
 n.querySelector('a').focus({preventScroll:true})
}

const chartRows=[
 [13,[81,34,35,28,29,0,27,83,43,44]],
 [7,[73,74,66,67,68,69,80,32,33,26,25,1,2,82,40,41,42]],
 [2,[55,56,57,58,59,60,61,70,72,71,62,63,64,65,31,30,3,4,17,18,5,6,38,39,36,37]],
 [7,[54,53,52,51,50,49,48,47,46,45,7,8,75,76,77,78,79,13,14,15,16,11,12]],
 [15,[19,20,9,10,21,22]],
 [16.5,[23,24]]
]
function diagram(data){
 const coords=[],step=164
 let paths='',nodes=''
 chartRows.forEach(([start,list],r)=>list.forEach((i,k)=>{
  const x=(start+k)*step,y=r*190+12
  coords[i]={x,y,r}
  nodes+='<a data-person="'+i+'" href="#p'+i+'" title="'+data[i].name+'" class="twig '+(direct.has(i)?'trunk':'')+'" style="left:'+(x-74)+'px;top:'+y+'px">'+data[i].name+'<span>'+data[i].dates+'</span></a>'
 }))
 coords.forEach(({x,y,r},i)=>{
  const mate=data[i].partner
  if(mate!=null&&mate>i)paths+='<path stroke="#b46839" stroke-width="3" d="M'+x+' '+(y+49)+' H'+coords[mate].x+'"/>'
  const parents=grandLinks[i]||data[i].parents
  if(!parents.length)return
  const mid=parents.reduce((sum,k)=>sum+coords[k].x,0)/parents.length
  const join=y+113+(parents[0]*13%55)
  const start=grandLinks[i]?(i>40?21.5:14.5)*step:mid
  const target=coords[parents[0]].y
  const bus=grandLinks[i]?(' H'+start+' V'+(target-24)+' H'+mid):' H'+mid
  paths+='<path '+(grandLinks[i]||i===9?'stroke-dasharray="5 4" ':'')+'stroke="'+(direct.has(i)?'#286a59':'#948b72')+'" d="M'+x+' '+(y+98)+' V'+join+bus+' V'+(target-12)+'"/>'
  for(const k of parents)paths+='<path d="M'+mid+' '+(target-12)+' H'+coords[k].x+' V'+target+'"/>'
 })
 const options=data.map((p,i)=>[p.name,i]).sort((a,b)=>a[0].localeCompare(b[0])).map(([n,i])=>'<option value="'+i+'">'+n+(data.filter(x=>x.name===n).length>1?' · '+data[i].dates:'')+'</option>').join('')
 const mini='<button class="minitree" aria-label="Jump to a part of the tree"><svg viewBox="0 0 4960 1080" aria-hidden="true" stroke="#66887d" stroke-width="9" fill="none">'+paths+coords.map(({x,y},i)=>'<rect x="'+(x-69)+'" y="'+y+'" rx="14" width="138" height="98" fill="'+(i===0?'#ac502c':direct.has(i)?'#16493e':'#fefcf4')+'"/>').join('')+'</svg><span></span></button>'
 return '<div class="navigator"><select aria-label="Find a relative in the tree"><option value="">Find a relative…</option>'+options+'</select><button data-scale="2">Jayden</button></div>'+mini+'<div class="charttools"><button data-scale="-1" aria-label="Zoom out">−</button><button data-scale="1" aria-label="Zoom in">+</button><button data-scale="0">Fit all</button><span>Swipe or tap map</span></div><p class="hint">Dashed lines show skipped generations or tentative links.</p><div class="pan" tabindex="0" role="region" aria-label="Family tree, youngest to oldest"><div class="paper"><div class="maptree"><svg width="4960" height="1080" stroke="#728f80" stroke-width="1.7" fill="none">'+paths+'</svg>'+nodes+'</div></div></div>'
}
function updateMini(root){
 const pan=root.querySelector('.pan'),box=root.querySelector('.minitree span')
 box.style.width=100*pan.clientWidth/pan.scrollWidth+'%'
 box.style.height=100*pan.clientHeight/pan.scrollHeight+'%'
 box.style.left=100*pan.scrollLeft/pan.scrollWidth+'%'
 box.style.top=100*pan.scrollTop/pan.scrollHeight+'%'
}
function scaleChart(root,step,spot){
 const pan=root.querySelector('.pan'),paper=pan.firstChild,map=paper.firstChild
 const old=+map.dataset.scale||1,fit=pan.clientWidth/4960
 const home=step===2||step===3&&innerWidth<=820
 const normal=Math.max(.87,Math.min(1.1,pan.clientWidth/328))
 const scale=home?normal:step===0||step===3?fit:Math.max(fit,Math.min(1.65,old*1.4**step))
 const x=spot?.x??(home?18.5*164:(pan.scrollLeft+pan.clientWidth/2)/old)
 const y=spot?.y??(home?0:(pan.scrollTop+pan.clientHeight/2)/old)
 map.dataset.scale=scale
 pan.classList.toggle('overview',scale<.58)
 pan.dataset.fit=scale===fit?'yes':'no'
 map.style.transform='scale('+scale+')'
 paper.style.width=4960*scale+'px'
 paper.style.height=1080*scale+'px'
 pan.scrollLeft=x*scale-pan.clientWidth/2
 pan.scrollTop=y*scale-pan.clientHeight/2
 updateMini(root)
}
function installTree(el,data){
 let observed
 const resize=new ResizeObserver(entries=>{
  for(const {target} of entries){
   if(!target.isConnected||!target.clientWidth)continue
   const root=target.closest('.pedigree')
   if(target.dataset.fit==='yes')scaleChart(root,0)
   else updateMini(root)
  }
 })
 new MutationObserver(()=>{
  const pan=el.querySelector('.pan')
  if(!pan||pan===observed)return
  if(observed)resize.unobserve(observed)
  observed=pan
  const root=pan.closest('.pedigree')
  pan.addEventListener('scroll',()=>updateMini(root),{passive:true})
  resize.observe(pan)
 }).observe(el,{childList:true})
 el.addEventListener('change',e=>{
  if(!e.target.matches('.navigator select')||!e.target.value)return
  const root=e.target.closest('.pedigree')
  const person=root.querySelector('.twig[data-person="'+e.target.value+'"]')
  scaleChart(root,2,{x:person.offsetLeft+74,y:person.offsetTop+49})
  person.focus({preventScroll:true})
 })
 el.addEventListener('click',e=>{
  const root=e.target.closest('.pedigree')
  if(!root)return
  const btn=e.target.closest('[data-scale]'),mini=e.target.closest('.minitree')
  if(btn||mini)root.querySelector('.navigator select').value=''
  if(btn)scaleChart(root,Number(btn.dataset.scale))
  if(mini){
   const rect=mini.getBoundingClientRect()
   if(!e.detail)return scaleChart(root,2)
   const x=4960*(e.clientX-rect.left)/rect.width,y=1080*(e.clientY-rect.top)/rect.height
   const distance=a=>Math.hypot(a.offsetLeft+74-x,a.offsetTop+49-y)
   const nearest=[...root.querySelectorAll('.twig')].reduce((a,b)=>distance(a)<distance(b)?a:b)
   scaleChart(root,2,{x:nearest.offsetLeft+74,y:nearest.offsetTop+49})
   root.querySelector('.navigator select').value=nearest.dataset.person
   nearest.focus({preventScroll:true})
  }
 })
}
