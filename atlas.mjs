const nodes=[...document.querySelectorAll("[data-node]")];
const records=[...document.querySelectorAll(".record")];
function activate(id,move=false){
  const record=records.find(r=>r.id===id);
  if(!record)return;
  for(const r of records)r.hidden=r!==record;
  for(const n of nodes){if(n.dataset.node===id)n.setAttribute("aria-current","location");else n.removeAttribute("aria-current")}
  if(move&&matchMedia("(max-width: 680px)").matches)document.querySelector("#records").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
}
document.documentElement.classList.add("enhanced");
activate(location.hash.slice(1)||"identity");
for(const n of nodes)n.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();history.pushState(null,"","#"+n.dataset.node);activate(n.dataset.node,true)});
addEventListener("hashchange",()=>activate(location.hash.slice(1)||"identity"));
addEventListener("popstate",()=>activate(location.hash.slice(1)||"identity"));
