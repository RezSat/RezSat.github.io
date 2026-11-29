import {analyze,sample,hexDump} from "./analysis.mjs";
const select=document.querySelector("#sample"), input=document.querySelector("#file"), status=document.querySelector("#lab-status"), hist=document.querySelector("#hist");
const limit=4*1024*1024;
let revision=0;
function render(data,name){
  const result=analyze(data);
  document.querySelector("#lab-name").textContent=name;
  document.querySelector("#entropy").textContent=result.length?result.entropy.toFixed(3):"N/A";
  document.querySelector("#bytes").textContent=result.length.toLocaleString("en");
  document.querySelector("#unique").textContent=result.unique.toString();
  document.querySelector("#hex").textContent=hexDump(data);
  const fragment=document.createDocumentFragment();
  for(let i=0;i<256;i++){
    if(!result.counts[i])continue;
    const bar=document.createElementNS("http://www.w3.org/2000/svg","rect");
    const h=result.counts[i]/result.max*145;
    bar.setAttribute("x",i*2);bar.setAttribute("y",150-h);bar.setAttribute("width","1.7");bar.setAttribute("height",h);
    fragment.append(bar);
  }
  hist.replaceChildren(fragment);
  hist.setAttribute("aria-label",result.length?"Byte histogram: "+result.unique+" distinct values, maximum frequency "+result.max+".":"Empty byte histogram");
  status.classList.remove("lab-error");status.textContent=result.length?"Analysis complete. No data was transmitted.":"This file is empty; entropy is undefined.";
}
function chooseSample(){revision++;input.value="";render(sample(select.value),select.selectedOptions[0].textContent)}
select.addEventListener("change",chooseSample);
input.addEventListener("change",async()=>{
  const file=input.files[0], current=++revision;
  if(!file){chooseSample();return}
  status.classList.remove("lab-error");
  if(file.size>limit){status.textContent="File exceeds the 4 MiB limit. Previous analysis retained.";status.classList.add("lab-error");input.value="";return}
  status.textContent="Reading local file…";
  try{const buffer=await file.arrayBuffer();if(current===revision)render(new Uint8Array(buffer),file.name)}
  catch{if(current===revision){status.textContent="Could not read this file. Previous analysis retained.";status.classList.add("lab-error");input.value=""}}
});
chooseSample();
