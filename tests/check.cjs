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
const app = vm.runInNewContext(scripts+'\n;({route, records, order, entries, collections, diaries, highlights, timeline, stories, people, places, trails})',sandbox);
assert.equal(app.order.length,8);
assert.equal(app.diaries.length,6);
assert.equal(new Set(app.timeline.map(t=>t[0])).size,app.timeline.length);
const pages = new Set(['home','about','collections','saved','timeline','sources','stories','compare','places','people','topics',...app.entries.keys()]);
const images = new Set();
for(const [id,s] of Object.entries(app.records)){
  assert.ok(s.credit && s.context && s.type && s.title,id);
  assert.ok(!s.url || new URL(s.url).protocol==='https:',id);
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
for(const page of pages){
  const html=app.route('#'+page);
  assert.equal((html.match(/<h1>/g)||[]).length,1,page);
  checkPage(page,html);
}
for(let i=0;i<app.highlights.length;i++)checkPage('slide',vm.runInNewContext('slide='+i+';hero()',sandbox));
for(const s of ['#source/__proto__','#person/toString','#collection/not-a-collection']){
  assert.match(app.route(s),/Page not found/);
}
console.log(pages.size+' routes · '+app.order.length+' collections · '+Object.keys(app.records).length+' references · '+images.size+' images · '+app.timeline.length+' timeline entries');
