import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {gzipSync} from "node:zlib";
import {analyze,sample,hexDump} from "../lab/analysis.mjs";
const root=new URL("../",import.meta.url);
const read=path=>readFileSync(new URL(path,root),"utf8");
const pages=["index.html","archive/index.html","lab/index.html","art/index.html","resume/index.html","404.html"];
for(const path of pages){
  const html=read(path);
  assert.match(html,/<html lang="en">/);
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.match(html,/<main[^>]*id="main"/);
  for(const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)){
    const url=match[1],relative=url==="/"?"index.html":url.endsWith("/")?url.slice(1)+"index.html":url.slice(1);
    assert(existsSync(new URL(relative,root)),path+": missing "+url);
  }
}
assert.equal(analyze(sample("repeated")).entropy,0);
assert.equal(analyze(sample("uniform")).entropy,8);
assert.equal(analyze(sample("uniform")).unique,256);
assert.equal(analyze(new Uint8Array()).length,0);
assert.equal(analyze(Uint8Array.of(0,255)).entropy,1);
assert.equal(analyze(sample("structured")).counts.reduce((a,b)=>a+b,0),4096);
assert.equal(hexDump(Uint8Array.of(0,255)),"0000  00 FF");
assert.equal(hexDump(new Uint8Array()),"(empty file)");
assert.equal(hexDump(new Uint8Array(256)).split("\n").length,8);
const home=read("index.html");
assert.equal((home.match(/<script[^>]+src=/g)||[]).length,1);
assert.equal((home.match(/data-node=/g)||[]).length,8);
for(const match of home.matchAll(/data-node="([^"]+)"/g))assert(home.includes('id="'+match[1]+'"'));
assert(!/<(?:img|link)[^>]+(?:src|href)="https?:/.test(home.replace(/<link rel="canonical"[^>]*>/g,"")));
const total=["index.html","atlas.css","atlas.mjs","mark.svg"].reduce((sum,path)=>sum+gzipSync(read(path)).length,0);
assert(total<=50*1024,"Homepage compressed payload exceeds 50 KiB: "+total);
console.log("Static page links, document structure, byte analysis and homepage budget passed. Gzip bytes: "+total);
