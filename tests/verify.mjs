import assert from "node:assert/strict";
import {readFileSync,existsSync,statSync} from "node:fs";
import {analyze,sample,hexDump} from "../lab/analysis.mjs";
const root=new URL("../",import.meta.url);
for(const path of ["index.html","archive/index.html","lab/index.html","art/index.html","resume/index.html","engineering/index.html","404.html"]){
 const html=readFileSync(new URL(path,root),"utf8");assert.equal((html.match(/<h1\b/g)||[]).length,1,path);assert.match(html,/<main[^>]*id="main"/);
 for(const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)){const url=match[1],relative=url==="/"?"index.html":url.endsWith("/")?url.slice(1)+"index.html":url.slice(1);assert(existsSync(new URL(relative,root)),path+": missing "+url)}
}
for(const id of ["entry","core","systems","compiler","math"])for(const suffix of ["","-p"]){const path=new URL(`chamber-${id}${suffix}.webp`,root);assert(existsSync(path));assert(statSync(path).size<160*1024);const data=readFileSync(path);assert.equal(data.subarray(8,12).toString(),"WEBP")}
assert.equal(analyze(sample("repeated")).entropy,0);assert.equal(analyze(sample("uniform")).entropy,8);assert.equal(analyze(sample("uniform")).unique,256);assert.equal(analyze(Uint8Array.of(0,255)).entropy,1);assert.equal(hexDump(Uint8Array.of(0,255)),"0000  00 FF");
const routes=['','work/','about/','contact/','writing/',...['ceylonicus','inman','mathematishia','executable-animator','tools','saturday'].map(slug=>'work/'+slug+'/')]
for(const route of routes){
 const html=readFileSync(new URL(route+'index.html',root),'utf8')
 assert.equal((html.match(/<h1\b/g)||[]).length,1,route)
 assert.doesNotMatch(html,/href="\/(lab|archive)\//)
 if(route==='contact/'){
   assert.match(html,/<svg class="flight"/)
   assert.doesNotMatch(html,/<canvas/)
 }
 for(const [,url] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)){
   assert(existsSync(new URL(url.slice(1)+(url.endsWith('/')?'index.html':''),root)),route+' missing '+url)
 }
}
assert.equal((readFileSync(new URL('index.html',root),'utf8').match(/<article /g)||[]).length,6)
console.log('Static routes, project media and byte analysis passed')
