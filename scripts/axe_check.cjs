// Runs axe-core (WCAG 2.0/2.1 A and AA) on every tab and lab of the web build (site/app), light and dark. Usage: ./scripts/build_web.sh && npm i axe-core playwright && node scripts/axe_check.cjs
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const root=''+''+__dirname+'/../site/app';const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.wasm':'application/wasm','.css':'text/css'};
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const srv=http.createServer((q,r)=>{let p=path.join(root,q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(d);}});}).listen(8769,async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 for (const scheme of ['light','dark']) {
 const pg=await (await b.newContext({viewport:{width:1000,height:900},serviceWorkers:'block',colorScheme:scheme})).newPage();
 await pg.goto('http://localhost:8769/');await pg.waitForTimeout(1200);await pg.selectOption('#mode','lab');await pg.evaluate(axe);
 const seen={};
 const run=async(name)=>{const r=await pg.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa']}));for(const v of r.violations){const k=v.id;(seen[k]=seen[k]||{impact:v.impact,help:v.help,where:new Set(),n:0}).where.add(name);seen[k].n+=v.nodes.length;seen[k].ex=seen[k].ex||v.nodes[0].html.slice(0,120);}};
 for (const t of ['lab','learn','inherit','labs','evo','cancer','med','data','family']) {await pg.click(`button[data-tab=${t}]`);await pg.waitForTimeout(400);await run(t);
  if(t==='labs'){const ids=await pg.$$eval('#lab-pick option',o=>o.map(x=>x.value));for(const id of ids){await pg.selectOption('#lab-pick',id);await pg.waitForTimeout(250);await run('lab:'+id);}}}
 console.log('==',scheme);for(const [k,v] of Object.entries(seen))console.log(k,v.impact,v.n,[...v.where].slice(0,5).join(','),'|',v.help,'|',v.ex);
 }
 await b.close();srv.close();});
