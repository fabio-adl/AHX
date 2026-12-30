// Exercise the route templates without a browser or dependencies.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
process.chdir(path.join(__dirname, '..'));
const read = file=>fs.readFileSync(file,'utf8');
const scripts = ['records.js','collections.js','explorer.js'].map(read).join('\n');
const nodes = new Map();
const document = {
  querySelector(name) {
    if (name==="#query") return null;
    if (!nodes.has(name)) nodes.set(name,{focus(){},querySelector(){return null}});
    return nodes.get(name);
  },
  addEventListener(){}
};
const sandbox = {
  document, location:{hash:'#home'}, window:{scrollTo(){},addEventListener(){}}
};
const app = vm.runInNewContext(scripts+'\n;({route, records, order, entries, collections, diaries, highlights, timeline, stories, people, places, trails, readingPaths, pairings, hornRecords, searchIndex, pairShelf})',sandbox);
assert.equal(app.order.length,8);
assert.equal(app.diaries.length,6);
assert.equal(new Set(app.timeline.map(t=>t[0]+t[4])).size,app.timeline.length);
assert.equal(app.timeline.length,57);
assert.equal(app.entries.size,app.searchIndex.length);
assert.equal(Object.keys(app.readingPaths).length,7);
assert.equal(Object.keys(app.stories).length,21);
assert.equal(Object.keys(app.pairings).length,57);
assert.equal(new Set(Object.values(app.readingPaths).flatMap(p=>p.steps)).size,21);
assert.deepEqual(Object.keys(app.records).filter(k=>app.records[k].quote).sort(),[...app.diaries].sort());
assert.equal(Object.values(app.records).filter(s=>s.type==='Diary').length,61);
assert.equal(new Set(Object.values(app.records).map(s=>s.issue).filter(Boolean)).size,93);
assert.match(app.route('#source/register'),/Byington/);
assert.match(app.route('#source/hornRegister'),/Three published letters/);
assert.match(app.route('#compare'),/Who was W. J. Hackett/);
assert.match(app.route('#compare/message'),/Eastern Tidings/);
assert.match(app.route('#compare/signs'),/Object 1668/);
assert.match(app.route('#story/squares'),/Explore the six plans/);
assert.match(app.route('#source/lake'),/March 7/);
assert.equal(Object.keys(app.records).length,190);
assert.equal(new Set(app.hornRecords).size,app.hornRecords.length);
assert.equal(app.hornRecords.length,177);
for(const id of app.hornRecords)assert.ok(app.records[id],id);
assert.equal(app.hornRecords.filter(id=>app.records[id].type==='Diary').length,61);
for(const id of Object.keys(app.records)){
  if(app.records[id].image)assert.equal(app.records[id].image.includes('/'),false);
}
for(const topic of new Set(Object.values(app.pairings).map(r=>r.topic))){
  const filtered=app.pairShelf(topic.toLowerCase().replaceAll(' ','-'));
  const pairTitles=Object.values(app.pairings).filter(r=>r.topic===topic).map(r=>r.title);
  assert.equal((filtered.match(/class="line"/g)||[]).length,pairTitles.length,topic);
  for (const title of pairTitles)assert.ok(filtered.includes(title),title);
}
for (const [key,p] of Object.entries(app.readingPaths)){
  for(const id of p.steps){
    assert.ok(app.stories[id],id);
    assert.ok(app.route('#story/'+id+'/'+key).includes(p.title),id);
  }
}
for (const [id,r] of Object.entries(app.pairings)){
  assert.equal(app.records[id].type,'Diary');
  assert.ok(app.stories[r.story],r.story);
  const html=app.route('#compare/'+id);
  for (const paper of r.papers)assert.ok(html.includes('href="#source/'+paper+'"'),paper);
  assert.ok(html.includes('href="#source/'+id+'"'),id);
  assert.ok(html.includes('href="#story/'+r.story+'"'),r.story);
  for(const k of r.papers)assert.ok(app.records[k].issue,k);
  assert.ok(app.records[r.related],r.related);
}
for (const [y,title] of app.timeline)assert.ok(app.route('#timeline/'+y).includes(title),title);
for(const [id,s] of Object.entries(app.stories)){
  assert.ok(app.records[s.img].image,id);
  for(const ref of s.refs)assert.ok(app.records[ref],ref);
  for(const person of s.people)assert.ok(app.people[person],person);
}

const pages = new Set(['home','paths','press','collection/horn/press','collection/horn/stories','collection/horn/paths','about','collections','saved','timeline','sources','stories','compare','places','people','topics',...app.entries.keys()]);
const images = new Set();
for(const [id,s] of Object.entries(app.records)){
  assert.ok(s.credit && s.context && s.type && s.title,id);
  assert.ok(!s.url || new URL(s.url).protocol==='https:',id);
  if(s.issue)assert.match(s.issue,/^https:\/\/adventistdigitallibrary\.org\/adl-\d+\/[a-z0-9-]+$/);
  if(s.type==='Diary'&&!s.quote)assert.ok(!s.image && s.research,id);
  if(s.image){
    images.add(s.image+'.jpg');
    assert.ok(fs.existsSync('assets/images/'+s.image+'.jpg'),id);
  }
  assert.ok(app.order.some(k=>app.collections[k].refs.includes(id)),id);
}
assert.deepEqual([...images].sort(),fs.readdirSync('assets/images').filter(f=>f.endsWith('.jpg')).sort());
for(const [href,item] of app.entries){
  assert.ok(item.render().includes('href="#'+href+'"'),href);
}
function checkPage(page,markup){
  assert.doesNotMatch(markup,/Page not found|undefined|\bNaN\b|file:\/\/|smb:\/\/|\/Volumes\/|\/Users\//i,page);
  for(const [,dest] of markup.matchAll(/<a [^>]*href="#([^"]+)"/g)){
    if(dest!=='main')pages.add(dest);
  }
  for(const [,asset] of markup.matchAll(/<img [^>]*src="([^"]+)"/g)){
    assert.ok(fs.existsSync(asset),page+' missing '+asset);
  }
}
for(const [k,s] of Object.entries(app.records)){
  if(s.issue)assert.ok(app.route('#source/'+k).includes(s.issue),k);
}
for(const page of pages){
  const html=app.route('#'+page);
  assert.equal((html.match(/<h1>/g)||[]).length,1,page);
  checkPage(page,html);
}
for(let i=0;i<app.highlights.length;i++)checkPage('slide',vm.runInNewContext('slide='+i+';hero()',sandbox));
for(const s of ['#path/__proto__','#compare/constructor','#source/__proto__','#person/toString','#collection/not-a-collection']){
  assert.match(app.route(s),/Page not found/);
}
console.log(pages.size+' routes · '+app.order.length+' collections · '+Object.keys(app.records).length+' references · '+images.size+' images · '+app.timeline.length+' timeline entries · '+Object.keys(app.pairings).length+' comparisons');
