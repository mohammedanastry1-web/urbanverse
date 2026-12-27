import {readFileSync as read, mkdirSync, writeFileSync} from 'node:fs';
const assets={};
for(const name of ['index.html','main.mjs','model.mjs','scene.mjs','landmarks.mjs','urban.css','cities.mjs','streets.mjs']){
  assets['/'+name]=read('web/'+name,'utf8');
}
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+
  assets['/model.mjs'].replaceAll('export ','')+'\n'+read('api.js','utf8')+'\n'+read('worker.js','utf8'));
