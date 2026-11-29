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
const home=readFileSync(new URL("index.html",root),"utf8");for(const id of ["entry","descent","identity","experience","work","project-1","project-2","project-3","project-4","project-5","research","art","education","connect"])assert(home.includes('id="'+id+'"'));assert.match(home,/IGNITE THE MACHINE/);assert.match(home,/openprocessing\.org\/@rezsat/);console.log("Routes, asset budgets, journey anchors and byte-lab fixtures passed.");
