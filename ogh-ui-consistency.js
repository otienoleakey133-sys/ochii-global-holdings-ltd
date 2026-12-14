/* OGH SHARED UI CONSISTENCY LAYER
 * Normalises tab presentation and accessibility without changing access rules,
 * route permissions, panel visibility logic, or data permissions.
 */
(function(){
 "use strict";
 const TAB_ATTR=/^data-([a-z0-9_-]+)-tab$/i;
 const STYLE_ID="oghSharedUiConsistencyStyles";
 if(!document.getElementById(STYLE_ID)){
  const style=document.createElement("style");
  style.id=STYLE_ID;
  style.textContent=`
   .ogh-standard-tablist{display:flex!important;flex-wrap:nowrap!important;gap:7px!important;max-width:100%;overflow-x:auto!important;overflow-y:hidden!important;padding:5px 2px 10px!important;margin:10px 0 12px!important;scrollbar-width:thin;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch}
   .ogh-standard-tab{flex:0 0 auto!important;min-height:36px!important;max-width:100%;white-space:nowrap!important;padding:8px 12px!important;border:1px solid rgba(216,180,106,.28)!important;border-radius:9px!important;background:rgba(20,36,58,.92)!important;color:#d6dfeb!important;font-size:11px!important;font-weight:700!important;line-height:1.25!important;opacity:1!important}
   .ogh-standard-tab[aria-selected="true"],.ogh-standard-tab.active{border-color:rgba(216,180,106,.72)!important;background:linear-gradient(110deg,rgba(118,90,45,.96),rgba(177,138,73,.96))!important;color:#111827!important}
   .ogh-standard-tab:focus-visible{outline:2px solid #f0d18f!important;outline-offset:2px!important}
   .ogh-standard-tabpanel{min-width:0!important;max-width:100%!important}
   .ogh-standard-tabpanel[aria-hidden="true"]{pointer-events:none}
   @media(max-width:640px){.ogh-standard-tablist{gap:5px!important;padding:4px 1px 9px!important}.ogh-standard-tab{min-height:35px!important;padding:8px 10px!important;font-size:10px!important}}
  `;
  document.head.appendChild(style);
 }
 function panelScope(button,panelAttr){
  let node=button.parentElement;
  while(node&&node!==document.documentElement){
   if(node.querySelector("["+panelAttr+"]"))return node;
   node=node.parentElement;
  }
  return null;
 }
 function syncGroup(button){
  if(!button||button.hasAttribute("data-ceo-jump")||button.hasAttribute("data-open-view")||button.hasAttribute("data-view"))return;
  const attr=[...button.attributes].find(a=>TAB_ATTR.test(a.name));
  if(!attr)return;
  const match=attr.name.match(TAB_ATTR),key=match&&match[1];
  if(!key)return;
  const panelAttr="data-"+key+"-panel";
  const scope=panelScope(button,panelAttr);
  if(!scope)return;
  const buttons=[...scope.querySelectorAll("button")].filter(b=>b.hasAttribute(attr.name)&&!b.hasAttribute("data-ceo-jump"));
  const panels=[...scope.querySelectorAll("["+panelAttr+"]")];
  if(!buttons.length||!panels.length)return;
  const activeButton=buttons.find(b=>b.classList.contains("active"))||buttons[0];
  const activeKey=activeButton.getAttribute(attr.name);
  const list=activeButton.parentElement;
  if(list){list.classList.add("ogh-standard-tablist");list.setAttribute("role","tablist");list.setAttribute("aria-orientation","horizontal");}
  const scopeId=scope.id||"group";
  buttons.forEach((b,index)=>{
   b.classList.add("ogh-standard-tab");b.setAttribute("role","tab");
   const selected=b===activeButton;b.setAttribute("aria-selected",String(selected));
   if(!b.id)b.id="ogh-tab-"+scopeId+"-"+key+"-"+index;
   const target=panels.find(p=>p.getAttribute(panelAttr)===b.getAttribute(attr.name));
   if(target){
    if(!target.id)target.id="ogh-panel-"+scopeId+"-"+key+"-"+index;
    b.setAttribute("aria-controls",target.id);
    target.classList.add("ogh-standard-tabpanel");target.setAttribute("role","tabpanel");
    target.setAttribute("aria-labelledby",b.id);
    target.setAttribute("aria-hidden",String(target.getAttribute(panelAttr)!==activeKey));
   }
  });
 }
 function scan(root){
  if(!root||(root.nodeType!==1&&root!==document))return;
  const buttons=[];
  if(root.matches?.("button"))buttons.push(root);
  root.querySelectorAll?.("button").forEach(b=>buttons.push(b));
  buttons.forEach(syncGroup);
 }
 scan(document);
 const observer=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)scan(node);})));
 observer.observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener("click",event=>{
  const button=event.target.closest?.("button");
  if(button&&[...button.attributes].some(a=>TAB_ATTR.test(a.name)))syncGroup(button);
 });
 document.addEventListener("ogh:viewchange",()=>scan(document));
})();