// Build a portable offline copy of the exhibition. Keep it outside the source tree.
const fs = require('node:fs');
const path = require('node:path');
const dest = path.resolve(process.argv[2] || '../Adventist-History-Explorer.html');
process.chdir(__dirname);
const read = file=>fs.readFileSync(file,'utf8');
const mime={'.jpg':'image/jpeg','.ttf':'font/ttf','.png':'image/png','.ico':'image/x-icon','.svg':'image/svg+xml'};
const uri = file=>'data:'+mime[path.extname(file)]+';base64,'+fs.readFileSync(file).toString('base64');
const css=read('explorer.css').replace(/url\((assets\/[^)]+)\)/g,(_,file)=>'url('+uri(file)+')');
const album=Object.fromEntries(fs.readdirSync('assets/images').filter(f=>f.endsWith('.jpg')).map(f=>[f.slice(0,-4),uri('assets/images/'+f)]));
const code=['records.js','collections.js','explorer.js'].map(read).join('\n').replace(/^const imageURL=.*$/m,()=> 'const album='+JSON.stringify(album)+';\nconst imageURL=name=>album[name];');
if(!code.includes('const album=')||/<\/script/i.test(code))throw Error('Check script bundling');
const licenses=['libre','serif'].map(n=>read('assets/fonts/'+n+'.txt')).join('\n').replaceAll('--','- -');
const html=read('index.html')
  .replace(/(src|href)="(assets\/brand\/[^"]+)"/g,(_,attr,file)=>attr+'="'+uri(file)+'"')
  .replace(/<script defer.*?<\/script>/g,'')
  .replace('<link rel="stylesheet" href="explorer.css">',()=>'<style>'+css+'</style>')
  .replace('</body>',()=>'\n<!--\n'+licenses+'\n-->\n<script>'+code+'</script>\n</body>');
if(/src="assets\/|url\(assets\/|file:\/\/|smb:\/\/|\/Users\/|\/Volumes\//i.test(html))throw Error('Unexpected path in bundle');
new Function(code);
fs.writeFileSync(dest,html);
console.log(dest);
