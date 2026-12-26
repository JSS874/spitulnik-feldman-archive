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
 return '<div class="pedigree"><div class="guide"><div><h2>Complete family tree</h2><p>All 84 people across six generations. Zoom in or scroll down for larger names.</p></div><div class="key"><span>Direct line</span> <span>Extended family</span></div></div><div class="alternate">'+diagram(data)+'</div>'+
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
 [12,[81,34,35,28,29,27,0,83,43,44]],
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
 return '<div class="charttools"><button data-scale="-1" aria-label="Zoom out">−</button><button data-scale="1" aria-label="Zoom in">+</button><button data-scale="0">Fit all</button><button data-scale="2">Center on Jayden</button></div><p class="hint">Dashed lines show skipped generations or tentative links.</p><div class="pan" tabindex="0"><div class="paper"><div class="maptree"><svg width="4960" height="1080" stroke="#728f80" stroke-width="1.7" fill="none">'+paths+'</svg>'+nodes+'</div></div></div>'
}
function scaleChart(root,step){
 const pan=root.querySelector('.pan'),paper=pan.firstChild,map=paper.firstChild
 const old=+map.dataset.scale||1,fit=pan.clientWidth/4960
 const scale=step===0?fit:step===2?1:Math.max(fit,Math.min(1.6,old*1.65**step))
 const center=step===2?18*164:(pan.scrollLeft+pan.clientWidth/2)/old
 map.dataset.scale=scale
 pan.classList.toggle('overview',scale<.58)
 pan.dataset.fit=scale===fit?'yes':'no'
 map.style.transform='scale('+scale+')'
 paper.style.width=4960*scale+'px'
 paper.style.height=1080*scale+'px'
 pan.scrollLeft=center*scale-pan.clientWidth/2
}
function installTree(el,data){
 const resize=new ResizeObserver(entries=>{
  for(const {target} of entries){
   if(target.isConnected&&target.clientWidth&&target.dataset.fit!=='no')scaleChart(target.closest('.pedigree'),0)
  }
 })
 new MutationObserver(()=>{
  const pan=el.querySelector('.pan')
  if(!pan||pan.dataset.ready)return
  pan.dataset.ready='1'
  scaleChart(el.querySelector('.pedigree'),0)
  resize.observe(pan)
 }).observe(el,{childList:true})
 el.addEventListener('click',e=>{
  const btn=e.target.closest('[data-scale]')
  if(btn)scaleChart(btn.closest('.pedigree'),Number(btn.dataset.scale))
 })
}
