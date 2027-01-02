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
const navGroups={paths:['Reading paths','book'],press:['Diary & press','compare'],stories:['Stories','book'],people:['People','person'],places:['Places','place'],topics:['Topics','topic'],sources:['Sources','doc'],compare:['Compare accounts','compare']};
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
  const active=({path:'paths',collection:'collections',story:'stories',source:'sources',person:'people',place:'places',topic:'topics'})[page]||page;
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
  return `<article class="card"><a href="#story/${id}"><div class="pic">${photo(s.img)}</div><div class="meta">${s.tag}<i></i>${s.year}</div><h3>${s.title}</h3><p>${s.desc}</p></a>${saveButton('story/'+id,s.title)}</article>`;
}
function home(){
  return `<section id="featured" class="hero" aria-label="Featured collections">${hero()}</section>`+
    section('Explore collections',grid(order.slice(1,5),card),link('collections','View all collections','grid'))+
    `<div class="paper">${section('Explore Horn’s life',grid(['mission','expeditions','faith'],pathCard,'three'),link('paths','All reading paths','book'))}</div>`+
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
const storyLine=k=>line('story/'+k,stories[k].title,'Story · '+stories[k].year,'book',stories[k].img);
const list=ids=>`<div class="list">${ids.map(sourceLine).join('')}</div>`;
const group=(title,rows)=>rows?`<div class="group"><h3>${title}</h3>${rows}</div>`:'';
function shortGroup(title,ids,render,limit=4){
  const shown=ids.slice(0,limit).map(render).join('');
  const rest=ids.slice(limit);
  return group(title,shown+(rest.length?`<details><summary>Show ${rest.length} more</summary>${rest.map(render).join('')}</details>`:''));
}
const diaries=['freedom','forum','dean','origins','letters','journal'];
const diaryList=()=>diaries.map(k=>`<a href="#source/${k}" class="excerpt">${tag(records[k].date)}<h3>${records[k].title}</h3><blockquote>“${records[k].quote}”</blockquote></a>`).join('');
function collection(id,tab){
  const c=collections[id],path='collection/'+id;
  const tabs={overview:'Overview',...(c.pilot?{paths:'Reading paths',stories:'Stories',diaries:'Diary excerpts',press:'Diary & press',compare:'Compare accounts'}:{}),sources:'Sources'};
  if(!Object.hasOwn(tabs,tab))tab='overview';
  const menu=`<div class="tabs">${keys(tabs).map(k=>`<a href="#${c.pilot&&['paths','press','stories'].includes(k)?k:path+'/'+k}" ${tab===k?'aria-current="page"':''}>${tabs[k]}</a>`).join('')}</div>`;
  const feature=`<div class="collectionTop"><div>${tag((c.pilot?'Pilot collection':'Collection preview')+' · '+c.dates)}<h1>${c.title}</h1><p>${c.intro}</p><div class="actions">
    ${c.pilot?bigLink('paths','Choose a reading path','book'):bigLink('source/'+c.refs[0],'Examine the image','zoom')}${saveButton(path,c.title,true)}
    </div></div><a class="pic" href="#source/${c.cover}">${photo(c.cover,true)}<span class="credit">${icon('info')}</span></a></div>`;
  let body;
  if(tab==='overview') body=`<div class="reading"><article><h2>${c.question}</h2>${c.paragraphs.map(p=>`<p>${p}</p>`).join('')}
    ${c.pilot?`<blockquote>“${records.dean.quote}”<cite>January 28, 1973</cite></blockquote>${bigLink(path+'/compare','Compare the accounts','compare')}`:`<div class="prompt">${tag('Look closer')}<p>${c.prompt}</p>${link('source/'+c.refs[1],'Read the source note','doc')}</div>`}
    </article><aside>${c.pilot?group('Explore the pilot',pathLine('mission')+pairLine('message')+storyLine('lead')):''}${group(c.pilot?'Selected sources':'Sources for this reading',(c.pilot?['dean','review','journal','voice']:c.refs).map(sourceLine).join(''))}</aside></div>`;
  if(tab==='paths')body=grid(keys(readingPaths),pathCard,'three');
  if(tab==='press')body=pairShelf();
  if(tab==='stories')body=grid(c.reads,storyCard,'three');
  if(tab==='diaries')body=`<p>Six brief selections quoted or reproduced in Lawrence Geraty’s 1999 essay. Brackets mark omissions.</p>${diaryList()}`;
  if(tab==='sources')body=c.pilot?sourceFinder(true):list(c.refs);
  if(tab==='compare')body=comparison();
  return shell(crumb('collections','All collections')+feature+menu+body)+`<div class="paper">${section('Related collections',grid(c.related,card,'three'))}</div>`;
}
const exhibition='https://horn-life-in-context-car.bigwallaby128.chatgpt.site/';
const pathLine=k=>line('path/'+k,readingPaths[k].title,'Reading path · '+readingPaths[k].steps.length+' stories','book',readingPaths[k].cover);
const compareRoute=k=>k==='dean'?'compare':'compare/'+k;
const pairLine=k=>line(compareRoute(k),pairings[k].title,pairings[k].topic+' · '+records[k].date,'compare',pairings[k].papers[0]);
const pairLinks=id=>keys(pairings).filter(k=>id===k||pairings[k].papers.includes(id)).map(pairLine).join('');
const external=(url,label)=>`<a class="link" href="${esc(url)}" target="_blank" rel="noreferrer">${icon('doc',17)}${label} ↗</a>`;
const researchLink=id=>records[id].research?external(exhibition+'#source/'+records[id].research,'View the detail in A Life in Context'):'';
const issueLink=id=>records[id].issue?external(records[id].issue,'Open issue in ADL'):'';
function pathCard(k){
  const p=readingPaths[k];
  return `<article class="card"><a href="#path/${k}"><div class="pic">${photo(p.cover)}</div>
    <div class="meta">Reading path<i></i>${p.steps.length} stories</div><h3>${p.title}</h3><p>${p.desc}</p></a>${saveButton('path/'+k,p.title)}</article>`;
}
function pathsPage(){
  return shell(crumb('collection/horn','The Diaries of Siegfried Horn')+
    lead('Reading paths','Choose a thread in Horn’s life. Each path takes you through a short sequence of illustrated stories and their sources.','Siegfried H. Horn')+
    grid(keys(readingPaths),pathCard,'three'));
}
function readingPath(k){
  const p=readingPaths[k];
  return shell(crumb('paths','All reading paths')+`<div class="collectionTop"><div>${lead(p.title,p.desc,'Reading path · '+p.steps.length+' stories')}
    <div class="actions">${bigLink('story/'+p.steps[0]+'/'+k,'Start reading','book')}${saveButton('path/'+k,p.title,true)}</div>
    </div><a class="pic" href="#source/${p.cover}">${photo(p.cover,true)}<span class="credit">${icon('info')}</span></a></div>
    <div class="pathIndex">${p.steps.map((id,i)=>line('story/'+id+'/'+k,stories[id].title,'Story '+(i+1)+' · '+stories[id].year,'book',stories[id].img)).join('')}</div>`);
}
function storyFigure(key){
  if(key==='strata,levels')return `<div class="evidence">${tag('Field VII · Shechem')}${pairLine('strata')}${sourceLine('levels')}
    ${external(exhibition+'#story/squares','Explore the six plans in A Life in Context')}</div>`;
  if(key==='compare')return `<div class="evidence">${pairLine('dean')}</div>`;
  if(key==='dates'||key==='buckets'){
    const dates=key==='dates';
    const values=dates?[['3 Chislev','Jewish calendar · Year 8 of Darius'],['12 Thoth','Egyptian calendar · Year 9 of Darius']]:
      [['About 1,000','Buckets collected in seven weeks'],['68','Of those buckets, the fill of one cistern']];
    return `<figure class="evidence"><div class="duo">${values.map(([v,l])=>`<div><strong>${v}</strong>${l}</div>`).join('')}</div>
      <figcaption>${dates?link('source/papyri','One legal act in 416 BCE, as dated by Horn · Ministry, p. 27','doc'):link('source/report','Horn’s first-season report, p. 6','doc')}</figcaption></figure>`;
  }
  if(key==='miles')return `<figure class="evidence">${tag('Miles traveled · 15 years ending in 1983')}
    ${[['Air',590000],['Road',232700],['Rail',47700],['Sea',22100]].map(([m,n])=>`<div class="mile"><span>${m}</span><span><i style="width:${n/5900}%"></i></span>${n.toLocaleString('en-US')}</div>`).join('')}
    <figcaption>${link('source/bio','Horn’s totals, reported by Geraty','doc')}</figcaption></figure>`;
  const ids=key.split(',');
  if(ids.length===2&&pairings[ids[0]]?.papers.includes(ids[1])){
    return `<div class="evidence">${tag('Diary &amp; press')}${pairLine(ids[0])}</div>`;
  }
  return `<div class="evidence">${ids.map(sourceLine).join('')}</div>`;
}
function storyParagraph(p){
  if(p.startsWith('@'))return `<h2>${p.slice(1)}</h2>`;
  if(p.startsWith('~'))return storyFigure(p.slice(1));
  if(p.startsWith('!')){
    const k=p.slice(1);
    return `<blockquote>“${records[k].quote}”<cite>${link('source/'+k,records[k].date,'book')}</cite></blockquote>`;
  }
  return `<p>${p}</p>`;
}
function article(id,path) {
  const s=stories[id],p=Object.hasOwn(readingPaths,path)&&readingPaths[path].steps.includes(id)?readingPaths[path]:null;
  const seq=p?p.steps:collections.horn.reads,i=seq.indexOf(id),next=seq[i+1];
  const pathsForStory=keys(readingPaths).filter(k=>readingPaths[k].steps.includes(id));
  const comparisons=keys(pairings).filter(k=>pairings[k].story===id);
  return shell((p?crumb('path/'+path,p.title+' · Story '+(i+1)+' of '+seq.length):crumb('stories','All stories'))+
    `<div class="reading story"><article>${lead(s.title,s.desc,s.tag+' · '+s.year)}
    <div class="actions">${saveButton('story/'+id,s.title,true)}${id==='lead'?link('compare','Compare the accounts','compare'):''}</div>
    ${s.body.map(storyParagraph).join('')}
    <div class="continue">${next?bigLink('story/'+next+(p?'/'+path:''),'Next story · '+stories[next].title,'book'):bigLink(p?'paths':'stories',p?'Explore another path':'All stories','book')}
    ${p&&i?link('story/'+seq[i-1]+'/'+path,'Previous story','left'):''}</div>
    </article><aside>${zoomPic(s.img)}${link('source/'+s.img,'Image & credit','info')}
    ${group('Reading paths',pathsForStory.map(pathLine).join(''))}
    ${shortGroup('Diary &amp; press',comparisons,pairLine,3)}
    ${shortGroup('Sources for this story',s.refs,sourceLine,5)}${shortGroup('People & institutions',s.people,k=>directoryLine('people',k))}</aside></div>`);
}

function pairShelf(topic){
  const ids=keys(pairings);
  const topics=['All',...new Set(ids.map(k=>pairings[k].topic))];
  const filter=topics.find(t=>t.toLowerCase().replaceAll(' ','-')===topic)||'All';
  const showing=ids.filter(k=>filter==='All'||pairings[k].topic===filter);
  return `<div class="filterbar">${topics.map(t=>`<a class="chip" href="#press/${t.toLowerCase().replaceAll(' ','-')}" ${filter===t?'aria-current="page"':''}>${t}</a>`).join('')}</div>
    <p class="count">${showing.length} ${showing.length===1?'comparison':'comparisons'}</p>${grid(showing,pairLine,'two directory')}`;
}
function pressPage(topic){
  return shell(crumb('collection/horn','The Diaries of Siegfried Horn')+
    lead('Diary &amp; press','What changed when a private experience became news? Compare notes on Horn’s diaries with reports in Adventist periodicals. Dates on clippings refer to publication.','Siegfried H. Horn')+pairShelf(topic));
}
function paperCard(id){
  const s=records[id];
  return `<section class="docCard">${tag('Church press · '+s.date)}<h2>${s.title}</h2>
    ${s.image?zoomPic(id):''}<p>${s.context}</p><small>${s.credit}</small>
    <div class="actions">${issueLink(id)}${link('source/'+id,'Source note','info')}</div></section>`;
}
function compareEntry(id){
  const r=pairings[id],s=records[id],related=r.related;
  return shell(crumb('press','Diary & press')+lead(r.title,r.intro,r.topic+' · '+r.kind)+
    `<div class="pairLayout"><section class="docCard diaryNote">
      ${tag('Diary · '+s.date)}<h2>${s.title}</h2>${s.quote?`<blockquote>“${s.quote}”</blockquote>`:''}
      <h3>Reading note</h3><p>${s.context}</p><small>${s.credit}</small>
      <div class="actions">${link('source/'+id,'Diary reference','book')}${researchLink(id)}</div></section>
      ${paperCard(r.papers[0])}</div>
    <div class="reading together"><article>${tag('Reading the accounts together')}<p>${r.reading}</p>
      <div class="actions">${saveButton(compareRoute(id),r.title,true)}${link('story/'+r.story,'Read the story','book')}</div>
      </article><aside>${group(r.papers.length>2?'Other accounts':'Another account',r.papers.slice(1).map(sourceLine).join(''))}
      ${group('Keep exploring',(pairings[related]?pairLine(related):sourceLine(related))+storyLine(r.story))}</aside></div>`);
}
function comparison(){
  const pairs=[
    ['dean','In private','On the night before the vote, Horn wondered about his qualifications. The possibility of advancing doctoral education caught his attention.'],
    ['review','In the church press','W. J. Hackett described a two-year appointment and Horn’s hope that a younger colleague would succeed him.'],
    ['lake','In the regional paper','Readers learned when Horn would start, how many expeditions he had joined and what the outgoing dean would be free to do.']
  ];
  return `<div class="comparison"><h2>What did each reader learn?</h2><p>In January 1973, Andrews University chose a new seminary dean. Compare the accounts and see whose voice each preserves.</p>
  <div class="grid three">${pairs.map(([k,title,text])=>`<div>${tag(records[k].date)}<h3>${title}</h3>${k==='dean'?`<blockquote>“${records.dean.quote}”</blockquote>`:zoomPic(k)}<p>${text}</p>${link('source/'+k,'Source & context','doc')}</div>`).join('')}</div>
  <div class="prompt">${tag('Follow the signature')}<h3>Who was W. J. Hackett?</h3><p>The initials beneath the February report also turn up in university records. The directory identifies Willis J. Hackett as chair of the Executive Board. That tells us who held office. How individual members voted remains a separate question.</p><div class="actions">${link('source/directory','Directory note','doc')}${link('story/lead','The reluctant dean','book')}${link('press','More comparisons','compare')}${saveButton('compare','The reluctant dean',true)}</div></div></div>`;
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
    <div class="outside">${issueLink(id)}${s.url?external(s.url,s.url.includes('Spring_1999.pdf')?'Open Spectrum issue (PDF)':s.url.includes('adventistdigitallibrary.org/adl-')?'Open issue in ADL':'Open public reference'):''}${researchLink(id)}</div></div>
    <div class="actions">${saveButton('source/'+id,s.title,true)}
      ${id==='directory'?link('compare','Compare accounts','compare'):''}
      ${s.quote?link('collection/horn/diaries','All excerpts','book'):''}</div>
    </article><aside>${group('Diary &amp; press',pairLinks(id))}${group('Collections',relatedCollections(id).map(collectionLine).join(''))}${shortGroup('Stories',referred,storyLine)}${group('Topics',shared.map(k=>directoryLine('topics',k)).join(''))}</aside></div>`);
}
function sourceIndex(tab){
  return shell(lead('Source index','Browse selected historical materials and the scholarship behind the exhibitions. Each record includes a credit and a reading note.')+sourceFinder(false,tab));
}
function sourceFinder(horn,tab){
  const filter=tab==='adl'?'ADL periodicals':'All';
  return `<div class="finder">${icon('search',22)}<input type="search" id="query" data-scope="${horn?'horn':'all'}" placeholder="Search titles, excerpts or credits" aria-label="Search sources"></div>
    <div class="filterbar">${['All','ADL periodicals',...new Set(keys(records).map(k=>records[k].type))].map(t=>`<button class="chip" data-type="${t}" aria-pressed="${t===filter}">${t}</button>`).join('')}</div>
    <div id="matches" aria-live="polite"></div>`;
}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const match=(q,s)=>normalize(q).split(' ').every(w=>normalize(s).includes(w));
function filterSources(){
  const type=$('[data-type][aria-pressed=true]').dataset.type;
  const ids=$('#query').dataset.scope==='horn'?hornRecords:keys(records);
  const result=ids.filter(k=>(type==='All'||records[k].type===type||(type==='ADL periodicals'&&records[k].issue))&&match($('#query').value,Object.values(records[k]).join(' ')));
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
 jeanne:['message','news','wives','hinsdale'],murdoch:['directory','ministers'],hammill:['directory','dean'],richards:['radio','nbc'],canon:['radio']
};
function profile(kind,k) {
  const [title,sub,info,sourceKey]=dirs[kind][k];
  const ids=sourceKey?[sourceKey,...(otherWorks[k]||[])]:info;
  const connected=order.filter(id=>collections[id].refs.some(ref=>ids.includes(ref)));
  const reads=keys(stories).filter(id=>sourceKey?stories[id].people.includes(k):stories[id].refs.some(ref=>ids.includes(ref)));
  return shell(crumb(kind,navGroups[kind][0])+`<div class="reading"><article>${lead(title,sourceKey?info:sub,sourceKey?sub:navGroups[kind][0])}
  ${group('Sources',ids.map(sourceLine).join(''))}</article>
  <aside>${group('Collections',connected.map(collectionLine).join(''))}${shortGroup('Stories',reads,storyLine,6)}</aside></div>`);
}
function timePage(k) {
  const years=[...new Set(timeline.map(t=>t[0]))];
  const year=years.includes(k)?k:'1973',i=years.indexOf(year);
  const events=timeline.filter(t=>t[0]===year);
  const step=(offset,title)=>link('timeline/'+years[(i+offset+years.length)%years.length],title,offset>0?'right':'left','chip');
  return shell(lead('Timeline','Choose a year to follow an event into the collections.')+
    `<div class="yearbar">${step(-1,'Previous')}<select id="year" aria-label="Choose year">${years.map(y=>`<option ${year===y?'selected':''}>${y}</option>`).join('')}</select>${step(1,'Next')}</div>
    <div class="years">${years.map(y=>`<a href="#timeline/${y}" ${year===y?'aria-current="date"':''}>${y}</a>`).join('')}</div>
    ${events.map(([,title,text,id,c,context,s,pic])=>{
      const image=[pic,id,stories[s]?.img,collections[c].cover].find(key=>records[key]?.image);
      return `<div class="time"><figure>${zoomPic(image)}<figcaption>${link('source/'+image,records[image].title+' · '+records[image].date,'info')}</figcaption></figure>
        <div>${tag(year+' · '+collections[c].title)}<h2>${title}</h2><p>${text}</p>${context?`<p>${context}</p>`:''}
        <div class="actions">${bigLink('source/'+id,'View source','doc')}${link(s?'story/'+s:'collection/'+c,s?'Read story':'View collection',s?'book':'grid')}</div></div></div>`;
    }).join('')}`);
}
function about(){
  return shell(`<div class="reading"><article>${lead('About the Explorer','An English-language prototype for the Adventist Digital Library.','Project notes')}
  <p>What can a church announcement tell us about a decision? What might a private diary add? The Explorer invites you to read the documents side by side and decide how far each one takes you.</p>
  <h2>Scope of this edition</h2><p>The Siegfried Horn pilot adapts research from ${external(exhibition,'Siegfried H. Horn · A Life in Context')}. Explore ${keys(stories).length} stories through ${link('paths',keys(readingPaths).length+' reading paths')}. The ${link('press','Diary &amp; press')} section pairs editorial notes with church publications. Six short diary selections were previously quoted or reproduced by Lawrence T. Geraty in <em>Spectrum</em> (Spring 1999). Bracketed ellipses indicate omissions. We have normalized some punctuation and spacing.</p>
  <p>Seven shorter previews propose future collections. Their records link to published accounts, inventories and selected documents. The ${link('sources/adl','ADL periodicals')} filter lists the issues cited here. Follow the page references in the credits to find each article. Complete diaries and audio recordings are outside this edition. The prototype does not query the live library catalog.</p>
  <h2>Reading the evidence</h2><p>Quoted words belong to the writer. Stories, questions and reading notes are editorial interpretations. Biographies and finding aids help locate evidence but cannot stand in for an eyewitness account. Consult each credit to trace a claim or a photograph.</p>
  <h2>Images and credits</h2><p>Image details and publication credits appear in the ${link('sources','source index')}. The opening photograph shows Horn at Heshbon in 1968, credited to the Horn Archaeological Museum in <em>Spectrum</em>. Its background includes a detail from ${link('source/index','Horn’s index')}. Selected periodical clippings come from <em>A Life in Context</em>. Their source records identify the publication and page. Credits document provenance; they do not establish reproduction permission for AHX. The source exhibition reports that reproduction permissions remain pending for public release. Pending and conditional cases are identified in the source credits. Display crops and tones vary by layout, and the index also serves as a rotated background texture. The portable copy embeds the local images. Rights remain with the respective owners.</p>
  <p>Text is set in Libre Franklin and Source Serif 4, under the SIL Open Font License. The Batavia photograph is available under <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>, credited to Collectie Wereldmuseum (v/h Tropenmuseum), part of the National Museum of World Cultures, TMnr 60030933, via Wikimedia Commons. It is cropped and toned for display; image adaptations remain under CC BY-SA 3.0. This license does not cover the whole site. Geraty reported permission from Horn’s widow for his 1999 article; permission for the six AHX quotations or an institutional fair-use basis remains to be documented.</p>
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
addRecords(readingPaths,'path',pathLine);
for(const [id,r] of Object.entries(pairings)){
  searchIndex.push({route:compareRoute(id),body:normalize(['compare diary press',records[id].date,records[id].title,...Object.values(r)].flat().join(' ')),render:()=>pairLine(id)});
}
for(const group of keys(dirs))addRecords(dirs[group],singular[group],k=>directoryLine(group,k));
addRecords(records,'source',sourceLine);
for(const year of new Set(timeline.map(t=>t[0]))){
  const events=timeline.filter(t=>t[0]===year);
  searchIndex.push({route:'timeline/'+year,body:normalize(events.flat().join(' ')),render:()=>line('timeline/'+year,events.map(t=>t[1]).join(' · '),'Timeline · '+year,'calendar')});
}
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
    const hits=q?searchIndex.filter(o=>q.split(' ').every(w=>o.body.includes(w))):['collection/horn','path/mission','compare/message','story/lead','collection/1919','collection/women'].map(k=>entries.get(k));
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
    case 'paths':return pathsPage();
    case 'path':if(Object.hasOwn(readingPaths,k))return readingPath(k);break;
    case 'press':return pressPage(k);
    case 'stories':return shell(lead('Stories',`Explore ${keys(stories).length} stories about Siegfried Horn, from his years as a student to his last diary entry.`)+grid(collections.horn.reads,storyCard,'three'));
    case 'story':if(Object.hasOwn(stories,k))return article(k,tab);break;
    case 'sources':return sourceIndex(k);
    case 'source':if(Object.hasOwn(records,k))return source(k);break;
    case 'topics':case 'people':case 'places':return directory(page);
    case 'topic':case 'person':case 'place':{
      const group=keys(singular).find(g=>singular[g]===page);
      if(Object.hasOwn(dirs[group],k))return profile(group,k);
      break;
    }
    case 'timeline':return timePage(k);
    case 'compare':
      if(k&&!Object.hasOwn(pairings,k))break;
      if(k&&k!=='dean')return compareEntry(k);
      return shell(crumb('collection/horn',collections.horn.title)+lead('The reluctant dean','','Compare accounts · 1973')+comparison());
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
  if($('#year')&&location.hash.startsWith('#timeline')){
    $('#year').onchange=e=>{location.hash='timeline/'+e.target.value};
    const rail=$('.years'),current=$('.years [aria-current]');
    if(current)rail.scrollLeft=current.offsetLeft-rail.clientWidth/2+current.offsetWidth/2;
  }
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
