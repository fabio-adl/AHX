'use strict';
const $ = s => document.querySelector(s);
const main = $('main'), modal = $('dialog');
const keys = Object.keys;
const paths = {
  search:'<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16.3 16.3 5 5"/>',
  save:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.7L5 21V4a1 1 0 0 1 1-1Z"/>',
  book:'<path d="M12 6Q8 3 2 4v15q5-1 10 2 5-3 10-2V4q-6-1-10 2v15"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx=".7"/><rect x="14" y="3" width="7" height="7" rx=".7"/><rect x="3" y="14" width="7" height="7" rx=".7"/><rect x="14" y="14" width="7" height="7" rx=".7"/>',
  right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',
  menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',x:'<path d="m5 5 14 14M5 19 19 5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M7 3v5m10-5v5M7 14h1m4 0h1m4 0h.1M7 17h1m4 0h1"/>',
  doc:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h6"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2Z"/>',
  place:'<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  zoom:'<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16.3 16.3 5 5M10.6 7v7m-3.5-3.5h7"/>',
  topic:'<path d="M3 3h10l9 9-10 10-9-9Z"/><circle cx="8" cy="8" r="1.6"/>',
  compare:'<rect x="2" y="4" width="8" height="16" rx="1"/><rect x="14" y="4" width="8" height="16" rx="1"/>',
  photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 4-5 5 6"/>'
};
const icon=(k,size=20)=>`<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[k]}</svg>`;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const imageURL=name=>'assets/images/'+name+'.jpg';
const photo=(k,priority=false)=>`<img class="asset-${records[k].image}" src="${imageURL(records[k].image)}" alt="${esc(records[k].title)}" ${priority?'fetchpriority="high"':'loading="lazy"'}>`;
const link=(path,label,ic='',cls='link')=>`<a href="#${path}" class="${cls}">${ic?icon(ic,18):''}${label}</a>`;
const tag=(text)=>`<div class="tag">${text}</div>`;
const bigLink=(path,label,ic)=>link(path,label,ic,'btn');
const lead=(name,description='',category='Adventist History Explorer')=>`<div class="lead">${tag(category)}<h1>${name}</h1>${description?`<p>${description}</p>`:''}</div>`;
const grid=(items,fn,cols='')=>`<div class="grid ${cols}">${items.map(k=>fn(k)).join('')}</div>`;
const section=(title,content,action='')=>`<section class="section wrap"><div class="row"><h2>${title}</h2>${action}</div>${content}</section>`;
const shell=s=>`<div class="wrap body">${s}</div>`;
const crumb=(route,label)=>link(route,label,'left','crumb');
const relatedCollections = id=>order.filter(k=>collections[k].refs.includes(id));
const storyCovers={lead:'review',debate:'portrait',dig:'pottery',record:'index',books:'java'};
const navGroups={stories:['Stories','book'],people:['People','person'],places:['Places','place'],topics:['Topics','topic'],sources:['Sources','doc'],compare:['Compare accounts','compare']};
const dirs={people,places,topics:trails};
let slide=0, remembered=false;
const saved=new Set();
const storageKey='ahx.reading-list.v1';
try {
  const stored=JSON.parse(localStorage.getItem(storageKey)||'[]');
  if(Array.isArray(stored))stored.forEach(path=>saved.add(path));
  remembered=true;
} catch {}
function saveButton(route,label,showText=false) {
  const on=saved.has(route);
  return `<button class="save ${showText?'named':''}" data-save="${route}" data-name="${esc(label)}" aria-pressed="${on}" aria-label="${on?'Remove from saved':'Save'} ${esc(label)}" title="${on?'Remove from saved':'Save for later'}">${icon('save',19)}${showText?`<span>${on?'Saved':'Save'}</span>`:''}</button>`;
}
function header(page) {
  const active=({collection:'collections',story:'stories',source:'sources',person:'people',place:'places',topic:'topics'})[page]||page;
  const tab=(path,text)=>`<a href="#${path}" ${active===path?'aria-current="page"':''}>${text}</a>`;
  $('#nav').innerHTML=tab('home','Home')+tab('collections','Collections')+`<div class="explore">
  <button data-menu="options" aria-controls="options" aria-expanded="false" class="${navGroups[active]?'current':''}">Explore ${icon('down',15)}</button>
  <div id="options" hidden>${keys(navGroups).map(k=>link(k,...navGroups[k])).join('')}</div></div>`+tab('timeline','Timeline')+tab('about','About');
  $('.tools').innerHTML=`<button data-search aria-label="Search">${icon('search',22)}<span>Search</span></button>
  <a href="#saved" aria-label="Saved items" ${active==='saved'?'aria-current="page"':''}>${icon('save',21)}<span>Saved</span><b id="tally"></b></a>
  <button class="hamb" aria-label="Menu" data-menu="nav" aria-controls="nav" aria-expanded="false">${icon('menu',25)}</button>`;
  tally();
}
function tally() { $('#tally').textContent=saved.size||'' }
function hero(){
  const id=highlights[slide], c=collections[id],path='collection/'+id;
  const num=n=>String(n).padStart(2,'0');
  return `<div class="back">${photo(c.cover,true)}</div><div class="scriptTexture"></div>
  <div class="wrap stage">
    <div class="splash" aria-live="polite" aria-atomic="true">
    ${tag(c.pilot?'Pilot collection':'Collection preview')}
    <h1>${c.headline.join(' <br>')}</h1><p>${c.intro}</p>
    <div class="actions">${bigLink(path,c.pilot?'Explore collection':'View preview','book')}${saveButton(path,c.title,true)}</div>
    </div>
    <div class="controls">
      <span class="progress">${num(slide+1)}<span><i style="width:${100*(slide+1)/highlights.length}%"></i></span>${num(highlights.length)}</span>
      <button data-step="-1" aria-label="Previous feature">${icon('left')}</button><button data-step="1" aria-label="Next feature">${icon('right')}</button>
    </div>
    <a class="credit" href="#source/${c.cover}" aria-label="Photograph details and credit">${icon('info',21)}</a>
  </div>`
}
function card(id) {
  const c=collections[id], path='collection/'+id;
  return `<article class="card"><a href="#${path}"><div class="pic">${photo(c.cover)}</div>
    <div class="meta">${c.kind} <i></i> ${c.dates}</div><h3>${c.title}</h3><p>${c.intro}</p>
    <span class="sub">${c.pilot?'Pilot collection':'Collection preview'}</span></a>${saveButton(path,c.title)}</article>`;
}
function storyCard(id){
  const s=stories[id];
  return `<article class="card"><a href="#story/${id}"><div class="pic">${photo(storyCovers[id])}</div><div class="meta">${s.tag}<i></i>${s.year}</div><h3>${s.title}</h3><p>${s.desc}</p></a>${saveButton('story/'+id,s.title)}</article>`;
}
function home(){
  return `<section id="featured" class="hero" aria-label="Featured collections">${hero()}</section>`+
    section('Explore collections',grid(order.slice(1,5),card),link('collections','View all collections','grid'))+
    `<div class="paper">${section('Stories from the diaries',grid(['lead','books','dig'],storyCard,'three'),link('stories','All stories','book'))}</div>`+
    section('Explore by',`<div class="gateways">${['people','places','topics','timeline'].map(k=>link(k,...(navGroups[k]||['Timeline','calendar']),'gateway')).join('')}</div>`);
}
function collectionIndex(){
  return shell(lead('Collections','Begin with Siegfried Horn’s diaries or sample seven proposed collections. Each preview pairs a short reading with historical sources.')+
    `<div class="filterbar">${['All','Pilot','Previews'].map((x,i)=>`<button class="chip" data-filter="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div>
    <div id="catalog">${grid(order,card)}</div>`);
}
function line(path,title,desc,ic='doc',pic=''){
  return `<a class="line" href="#${path}">${pic&&records[pic].image?photo(pic):`<span class="symbol">${icon(ic,23)}</span>`}<span><small>${desc}</small><strong>${title}</strong></span>${icon('right',16)}</a>`;
}
const sourceLine=k=>line('source/'+k,records[k].title,records[k].type+' · '+records[k].date,records[k].quote?'book':'doc',k);
const collectionLine=k=>line('collection/'+k,collections[k].title,'Collection · '+collections[k].dates,'grid',collections[k].cover);
const storyLine=k=>line('story/'+k,stories[k].title,'Story · '+stories[k].year,'book',storyCovers[k]);
const list=ids=>`<div class="list">${ids.map(sourceLine).join('')}</div>`;
const group=(title,rows)=>rows?`<div class="group"><h3>${title}</h3>${rows}</div>`:'';
const diaries=['freedom','forum','dean','origins','letters','journal'];
const diaryList=()=>diaries.map(k=>`<a href="#source/${k}" class="excerpt">${tag(records[k].date)}<h3>${records[k].title}</h3><blockquote>“${records[k].quote}”</blockquote></a>`).join('');
function collection(id,tab){
  const c=collections[id],path='collection/'+id;
  const tabs={overview:'Overview',...(c.pilot?{stories:'Stories',diaries:'Diary excerpts',compare:'Compare accounts'}:{}),sources:'Sources'};
  if(!Object.hasOwn(tabs,tab))tab='overview';
  const menu=`<div class="tabs">${keys(tabs).map(k=>`<a href="#${path}/${k}" ${tab===k?'aria-current="page"':''}>${tabs[k]}</a>`).join('')}</div>`;
  const feature=`<div class="collectionTop"><div>${tag((c.pilot?'Pilot collection':'Collection preview')+' · '+c.dates)}<h1>${c.title}</h1><p>${c.intro}</p><div class="actions">
    ${c.pilot?bigLink('story/lead','Read the first story','book'):bigLink('source/'+c.refs[0],'Examine the image','zoom')}${saveButton(path,c.title,true)}
    </div></div><a class="pic" href="#source/${c.cover}">${photo(c.cover,true)}<span class="credit">${icon('info')}</span></a></div>`;
  let body;
  if(tab==='overview') body=`<div class="reading"><article><h2>${c.question}</h2>${c.paragraphs.map(p=>`<p>${p}</p>`).join('')}
    ${c.pilot?`<blockquote>“${records.dean.quote}”<cite>January 28, 1973</cite></blockquote>${bigLink(path+'/compare','Compare the accounts','compare')}`:`<div class="prompt">${tag('Look closer')}<p>${c.prompt}</p>${link('source/'+c.refs[1],'Read the source note','doc')}</div>`}
    </article><aside>${group(c.pilot?'Selected sources':'Sources for this reading',(c.pilot?['dean','review','journal','voice']:c.refs).map(sourceLine).join(''))}</aside></div>`;
  if(tab==='stories')body=grid(c.reads,storyCard,'three');
  if(tab==='diaries')body=`<p>Six brief selections quoted or reproduced in Lawrence Geraty’s 1999 essay. Brackets mark omissions.</p>${diaryList()}`;
  if(tab==='sources')body=list(c.refs);
  if(tab==='compare')body=comparison();
  return shell(crumb('collections','All collections')+feature+menu+body)+`<div class="paper">${section('Related collections',grid(c.related,card,'three'))}</div>`;
}
function article(id) {
  const s=stories[id],seq=collections.horn.reads,next=seq[seq.indexOf(id)+1];
  return shell(crumb('collection/horn/stories',collections.horn.title)+
  `<div class="reading story"><article>${lead(s.title,s.desc,s.tag+' · '+s.year)}
  <div class="actions">${saveButton('story/'+id,s.title,true)}${id==='lead'?link('compare','Compare the accounts','compare'):''}</div>
  ${s.body.map(p=>p.startsWith('@')?`<h2>${p.slice(1)}</h2>`:p.startsWith('!')?`<blockquote>“${records[p.slice(1)].quote}”<cite>${link('source/'+p.slice(1),records[p.slice(1)].date,'book')}</cite></blockquote>`:`<p>${p}</p>`).join('')}
  ${bigLink(next?'story/'+next:'stories',next?'Next story · '+stories[next].title:'All stories','book')}
  </article><aside>${group('Sources for this story',s.refs.map(sourceLine).join(''))}${group('People & institutions',s.people.map(k=>directoryLine('people',k)).join(''))}</aside></div>`);
}
function comparison(){
  const pairs=[
    ['dean','In private','On the night before the vote, Horn wondered about his qualifications. The possibility of advancing doctoral education caught his attention.'],
    ['review','In the church press','W. J. Hackett described a two-year appointment and Horn’s hope that a younger colleague would succeed him.'],
    ['lake','In the regional paper','Readers learned when Horn would start, how many expeditions he had joined and what the outgoing dean would be free to do.']
  ];
  return `<div class="comparison"><h2>What did each reader learn?</h2><p>In January 1973, Andrews University chose a new seminary dean. Compare the accounts and see whose voice each preserves.</p>
  <div class="grid three">${pairs.map(([k,title,text])=>`<div>${tag(records[k].date)}<h3>${title}</h3>${k==='dean'?`<blockquote>“${records.dean.quote}”</blockquote>`:k==='review'?zoomPic(k):`<div class="newspaper"><small>Lake Union Herald</small>Horn Appointed Dean of Seminary</div>`}<p>${text}</p>${link('source/'+k,'Source & context','doc')}</div>`).join('')}</div>
  <div class="prompt">${tag('Follow the signature')}<h3>Who was W. J. Hackett?</h3><p>The initials beneath the February report also turn up in university records. The directory identifies Willis J. Hackett as chair of the Executive Board. That tells us who held office. How individual members voted remains a separate question.</p><div class="actions">${link('source/directory','Directory note','doc')}${link('story/lead','The reluctant dean','book')}</div></div></div>`;
}

const zoomPic=k=>`<button class="zoom" data-zoom="${k}" aria-label="Enlarge ${esc(records[k].title)}">${photo(k,true)}<span>${icon('zoom',18)} Enlarge</span></button>`;
function source(id){
  const s=records[id];
  const referred=keys(stories).filter(k=>stories[k].refs.includes(id));
  const shared=keys(trails).filter(k=>trails[k][2].includes(id));
  return shell(crumb('sources','Source index')+`<div class="reading detail"><article>
    ${lead(s.title,'',s.type+' · '+s.date)}
    ${s.image?zoomPic(id):''}${s.quote?`<blockquote>“${s.quote}”<cite>Siegfried H. Horn · ${s.date}</cite></blockquote>`:''}
    <h2>Reading note</h2><p>${s.context}</p><div class="note">${tag('Source credit')}<p>${s.credit}${id==='java'?' <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">View license</a>':''}</p>
    ${s.url?`<a class="link" href="${esc(s.url)}" target="_blank" rel="noreferrer">${icon('doc',17)}${s.url.endsWith('Spring_1999.pdf')?'Open Spectrum issue (PDF)':'Open public reference'}</a>`:''}</div>
    <div class="actions">${saveButton('source/'+id,s.title,true)}
      ${['directory','dean','review','lake'].includes(id)?link('compare','Compare accounts','compare'):''}
      ${s.quote?link('collection/horn/diaries','All excerpts','book'):''}</div>
    </article><aside>${group('Collections',relatedCollections(id).map(collectionLine).join(''))}${group('Stories',referred.map(storyLine).join(''))}${group('Topics',shared.map(k=>directoryLine('topics',k)).join(''))}</aside></div>`);
}
function sourceIndex(){
  return shell(lead('Source index','Browse selected historical materials and the scholarship behind the exhibitions. Each record includes a credit and a reading note.')+
    `<div class="finder">${icon('search',22)}<input type="search" id="query" placeholder="Search titles, excerpts or credits" aria-label="Search sources"></div>
    <div class="filterbar">${['All',...new Set(keys(records).map(k=>records[k].type))].map(t=>`<button class="chip" data-type="${t}" aria-pressed="${t==='All'}">${t}</button>`).join('')}</div>
    <div id="matches" aria-live="polite"></div>`);
}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const match=(q,s)=>normalize(q).split(' ').every(w=>normalize(s).includes(w));
function filterSources(){
  const type=$('[data-type][aria-pressed=true]').dataset.type;
  const result=keys(records).filter(k=>(type==='All'||records[k].type===type)&&match($('#query').value,Object.values(records[k]).join(' ')));
  $('#matches').innerHTML=`<p>${result.length} ${result.length===1?'source':'sources'}${result.length?'':' · Try another term or filter.'}</p>`+list(result);
}
const singular={people:'person',places:'place',topics:'topic'};
const portraits={horn:'portrait',john:'byPortrait',nanibala:'nanibala',georgia:'burrus'};
function directoryLine(kind,k){
  const [name,description]=dirs[kind][k];
  return line(singular[kind]+'/'+k,name,description,navGroups[kind][1],kind==='people'?portraits[k]:'');
}
function directory(kind){
  const desc={
    people:'Meet the people and institutions who appear in the stories and records.',
    places:'Follow the movement of people, books and ideas across the collections.',
    topics:'Start with a question and compare records from different collections.'
  };
  return shell(lead(kind==='people'?'People & institutions':navGroups[kind][0],desc[kind])+
    grid(keys(dirs[kind]),k=>directoryLine(kind,k),'two directory'));
}
const otherWorks={
 john:['register'],catharine:['byBio'],nanibala:['nanibala','mission'],georgia:['burrus','nurse'],
 white:['record1919','forum','study'],hackett:['directory','dean'],horn:['writing','dean','freedom','journal'],
 hammill:['directory','dean'],richards:['radio','nbc'],canon:['radio']
};
function profile(kind,k) {
  const [title,sub,info,sourceKey]=dirs[kind][k];
  const ids=sourceKey?[sourceKey,...(otherWorks[k]||[])]:info;
  const connected=order.filter(id=>collections[id].refs.some(ref=>ids.includes(ref)));
  const reads=keys(stories).filter(id=>sourceKey?stories[id].people.includes(k):stories[id].refs.some(ref=>ids.includes(ref)));
  return shell(crumb(kind,navGroups[kind][0])+`<div class="reading"><article>${lead(title,sourceKey?info:sub,sourceKey?sub:navGroups[kind][0])}
  ${group('Sources',ids.map(sourceLine).join(''))}</article>
  <aside>${group('Collections',connected.map(collectionLine).join(''))}${group('Stories',reads.map(storyLine).join(''))}</aside></div>`);
}
function timePage(k) {
  const index=timeline.findIndex(e=>e[0]===k);
  const i=index<0?timeline.findIndex(e=>e[0]==='1973'):index;
  const [year,title,text,id,c,context,s]=timeline[i];
  const image=records[id].image?id:collections[c].cover;
  const step=(off,label)=>link('timeline/'+timeline[(i+off+timeline.length)%timeline.length][0],label,'','chip');
  return shell(lead('Timeline','Choose a year to follow an event into the collections.')+
    `<div class="years">${timeline.map(([y])=>`<a href="#timeline/${y}" ${year===y?'aria-current="date"':''}>${y}</a>`).join('')}</div>
    <div class="time"><figure>${zoomPic(image)}<figcaption>${link('source/'+image,records[image].title+' · '+records[image].date,'info')}</figcaption></figure>
    <div>${tag(year+' · '+collections[c].title)}<h2>${title}</h2><p>${text}</p>${context?`<p>${context}</p>`:''}<div class="actions">
    ${bigLink('source/'+id,'View source','doc')}${link(s?'story/'+s:'collection/'+c,s?'Read story':'View collection',s?'book':'grid')}</div>
    <div class="actions">${step(-1,'Previous event')}${step(1,'Next event')}</div></div></div>`);
}
function about(){
  return shell(`<div class="reading"><article>${lead('About the Explorer','An English-language prototype for the Adventist Digital Library.','Project notes')}
  <p>What can a church announcement tell us about a decision? What might a private diary add? The Explorer invites you to read the documents side by side and decide how far each one takes you.</p>
  <h2>Scope of this edition</h2><p>The Siegfried Horn pilot features five stories and six short diary selections previously quoted or reproduced by Lawrence T. Geraty in <em>Spectrum</em> (Spring 1999). Bracketed ellipses indicate omissions. We have normalized some punctuation and spacing.</p>
  <p>Seven shorter previews propose future collections. Their records link to published accounts, inventories and selected documents. Complete diaries and audio recordings are outside this edition. The prototype does not query the live library catalog.</p>
  <h2>Reading the evidence</h2><p>Quoted words belong to the writer. Stories, questions and reading notes are editorial interpretations. Biographies and finding aids help locate evidence but cannot stand in for an eyewitness account. Consult each credit to trace a claim or a photograph.</p>
  <h2>Images and credits</h2><p>Image details and publication credits appear in the ${link('sources','source index')}. The opening photograph shows Horn at Heshbon in 1968, courtesy of the Horn Archaeological Museum, as printed in <em>Spectrum</em>. Its background includes a detail from ${link('source/index','Horn’s index')}. Display crops and tones vary by layout. Rights remain with the respective owners.</p>
  <p>Text is set in Libre Franklin and Source Serif 4, under the SIL Open Font License. The Batavia photograph is available under <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>.</p>
  <h2>Your reading list</h2><p>Saved items are stored in this browser when local storage is available. External references require an internet connection.</p></article>
  <aside>${group('Start here',collectionLine('horn')+storyLine('lead')+sourceLine('voice')+sourceLine('index'))}</aside></div>`);
}

// One search index drives discovery and the browser-local reading list.
const searchIndex=[];
function addRecords(data,kind,render){
  for(const [key,entry] of Object.entries(data)){
    searchIndex.push({route:kind+'/'+key,body:normalize([key,...Object.values(entry)].flat().join(' ')),render:()=>render(key)});
  }
}
addRecords(collections,'collection',collectionLine);
addRecords(stories,'story',storyLine);
for(const group of keys(dirs))addRecords(dirs[group],singular[group],k=>directoryLine(group,k));
addRecords(records,'source',sourceLine);
for(const [year,title,text] of timeline)searchIndex.push({route:'timeline/'+year,body:normalize(year+' '+title+' '+text),render:()=>line('timeline/'+year,title,'Timeline · '+year,'calendar')});
searchIndex.push({route:'compare',body:'compare accounts diary dean 1973 newspapers',render:()=>line('compare','What did each reader learn?','Compare accounts · 1973','compare')});
const entries=new Map(searchIndex.map(x=>[x.route,x]));
for(const path of saved)if(!entries.has(path))saved.delete(path);
function savedItems(){
  const note=remembered?'Your reading list is saved in this browser.':'This reading list is available for the current session.';
  return shell(lead('Saved items',note)+(!saved.size?`<div class="prompt"><h3>Your reading list is empty</h3><p>Use the bookmark icon on a collection, story or source to keep it here.</p>${bigLink('collections','Browse collections','grid')}</div>`:
    [...saved].reverse().map(path=>`<div class="savedRow">${entries.get(path).render()}${saveButton(path,'item',true)}</div>`).join('')));
}
function toggleSaved(path){
  if(!entries.has(path))return;
  if(saved.has(path))saved.delete(path);else saved.add(path);
  try{localStorage.setItem(storageKey,JSON.stringify([...saved]))}catch{remembered=false}
  if(location.hash==='#saved'){main.innerHTML=savedItems();main.focus({preventScroll:true})}
  document.querySelectorAll('[data-save]').forEach(b=>{
    if(b.dataset.save!==path)return;
    const on=saved.has(path);
    b.setAttribute('aria-pressed',on);
    b.title=on?'Remove from saved':'Save for later';
    b.setAttribute('aria-label',(on?'Remove from saved ':'Save ')+b.dataset.name);
    if(b.querySelector('span'))b.querySelector('span').textContent=on?'Saved':'Save';
  });
  tally();
}
function openDialog(title,content,viewer=false) {
  modal.className=viewer?'viewer':'';
  modal.innerHTML=`<div class="row"><h2 id="dialog-title">${title}</h2><button aria-label="Close" data-close>${icon('x',25)}</button></div>${content}`;
  modal.showModal();
}
function search(){
  openDialog('Search the Explorer',`<div class="finder">${icon('search',23)}<input type="search" placeholder="Try Horn, Calcutta or 1919" aria-label="Search the Explorer"></div><div id="results" aria-live="polite"></div>`);
  const input=$('dialog input');
  input.focus();
  input.oninput=()=>{
    const q=normalize(input.value);
    const hits=q?searchIndex.filter(o=>q.split(' ').every(w=>o.body.includes(w))):['collection/horn','story/lead','collection/1919','collection/women'].map(k=>entries.get(k));
    $('#results').innerHTML=`<p>${q?(hits.length?hits.length+(hits.length===1?' result':' results'):'No matches. Try a surname or year.'):'Suggested reading'}</p>`+hits.map(item=>item.render()).join('');
    $('#results').scrollTop=0;
  };
  input.oninput();
}
function enlarge(id) {
  const s=records[id];
  openDialog(s.title,`<div class="viewport">${photo(id,true)}</div><div class="row caption"><span>${s.credit}</span><button class="chip" data-magnify>Zoom in</button></div>`,true);
}
function route(hash){
  const [page,k,tab]=hash.replace(/^#/,'').split('/');
  switch(page){
    case 'collections':return collectionIndex();
    case 'collection':if(order.includes(k))return collection(k,tab);break;
    case 'stories':return shell(lead('Stories','Five readings from the Siegfried Horn pilot. Follow the sources to explore each question in depth.')+grid(collections.horn.reads,storyCard,'three'));
    case 'story':if(Object.hasOwn(stories,k))return article(k);break;
    case 'sources':return sourceIndex();
    case 'source':if(Object.hasOwn(records,k))return source(k);break;
    case 'topics':case 'people':case 'places':return directory(page);
    case 'topic':case 'person':case 'place':{
      const group=keys(singular).find(g=>singular[g]===page);
      if(Object.hasOwn(dirs[group],k))return profile(group,k);
      break;
    }
    case 'timeline':return timePage(k);
    case 'compare':return shell(crumb('collection/horn',collections.horn.title)+lead('The reluctant dean','','Compare accounts · 1973')+comparison());
    case 'about':return about();
    case 'saved':return savedItems();
    case 'home':case '':return home();
  }
  return shell(lead('Page not found')+bigLink('home','Return home','book'));
}
function render(){
  if(modal.open)modal.close();
  const page=location.hash.slice(1).split('/')[0]||'home';
  header(page);
  main.innerHTML=route(location.hash);
  document.title=(page==='home'?'Home':main.querySelector('h1')?.textContent||'Home')+' | Adventist History Explorer';
  if($('#query')){$('#query').oninput=filterSources;filterSources()}
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}
function closeMenus(){
  $('#options').hidden=true;
  $('#nav').classList.remove('open');
  document.querySelectorAll('[data-menu]').forEach(b=>b.setAttribute('aria-expanded','false'));
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');
  if(e.target===modal){modal.close();return}
  if(!b?.dataset.menu && !e.target.closest('nav'))closeMenus();
  if(!b)return;
  if(b.classList.contains('skip')){e.preventDefault();main.focus();return}
  if(b.tagName==='A'){
    closeMenus();
    if(modal.open)modal.close();
    if(b.hash===location.hash&&b.hash)window.scrollTo(0,0);
    return;
  }
  const d=b.dataset;
  if(d.menu){
    const on=b.getAttribute('aria-expanded')==='false';
    if(d.menu==='nav'){closeMenus();$('#nav').classList.toggle('open',on)}
    else $('#options').hidden=!on;
    b.setAttribute('aria-expanded',on);
  }
  if('search' in d)search();
  if('close' in d)modal.close();
  if(d.zoom)enlarge(d.zoom);
  if('magnify' in d){
    const bigger=$('.viewport').classList.toggle('bigger');
    b.textContent=bigger?'Fit image':'Zoom in';
  }
  if(d.save)toggleSaved(d.save);
  if(d.step){
    slide=(slide+Number(d.step)+highlights.length)%highlights.length;
    $('#featured').innerHTML=hero();
    $('#featured').querySelector('[data-step="'+d.step+'"]').focus({preventScroll:true});
  }
  if(d.filter){
    document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));
    $('#catalog').innerHTML=grid(d.filter==='0'?order:d.filter==='1'?['horn']:order.slice(1),card);
  }
  if(d.type){
    document.querySelectorAll('[data-type]').forEach(x=>x.setAttribute('aria-pressed',x===b));
    filterSources();
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!modal.open){
    const btn=document.querySelector('[data-menu][aria-expanded="true"]');
    closeMenus();btn?.focus();
  }
});
window.addEventListener('hashchange',render);
render();
