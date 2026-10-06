import {decorateResources} from './resource-icons.js';
// Keep translation separate from actions and from the simulation save.
export function textLanguage(getLocale) {
 const phrases=new Map(), overrides=new Map();
 let matcher=null,dirty=true,hovered=null,lastInput='pointer';
 const key=p=>JSON.stringify(p);
 function register(la,en){if(!la||!en||la===en)return;const p=[String(la),String(en)];for(const text of p)if(!phrases.has(text)){phrases.set(text,p);dirty=true;}}
 function apply(el){const p=[el.dataset.la,el.dataset.en];el.dataset.textLanguage=overrides.get(key(p))||el.dataset.baseLanguage||getLocale();el.textContent=p[el.dataset.textLanguage==='la'?0:1];if(el.tagName!=='OPTION')decorateResources(el);}
 function annotate(root=document.body){
  // Explicit bilingual leaves (including native-language dialogue).
  for(const el of root.querySelectorAll('[data-la][data-en]')){register(el.dataset.la,el.dataset.en);apply(el);}
  if(dirty){matcher=new RegExp([...phrases.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')||'(?!)','gu');dirty=false;}
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode()){const n=walker.currentNode;if(!n.parentElement.closest('script,style,canvas,textarea,input,[data-translation-fixed],[data-la],#instant-translation,#locale'))nodes.push(n);}
  for(const n of nodes){const value=n.nodeValue,trim=value.trim(),exact=phrases.get(trim),parent=n.parentElement;if(!trim)continue;
   if(parent.tagName==='OPTION'){if(exact){parent.dataset.la=exact[0];parent.dataset.en=exact[1];apply(parent);}continue;}
   const matches=exact?[{index:value.indexOf(trim),0:trim}]:[...value.matchAll(matcher)].filter(m=>!/[\p{L}\p{N}]/u.test(value[m.index-1]||'')&&!/[\p{L}\p{N}]/u.test(value[m.index+m[0].length]||''));
   if(!matches.length)continue;const fragment=document.createDocumentFragment();let offset=0;
   for(const m of matches){fragment.append(value.slice(offset,m.index));const p=phrases.get(m[0]),span=document.createElement('span');span.dataset.la=p[0];span.dataset.en=p[1];apply(span);fragment.append(span);offset=m.index+m[0].length;}
   fragment.append(value.slice(offset));n.replaceWith(fragment);
  }
  decorateResources(root);
 }
 function target(node){if(!(node instanceof Element)||node.closest('canvas,input,textarea,[data-translation-fixed],[contenteditable=true]'))return null;if(node.tagName==='SELECT')return node.selectedOptions[0]?.dataset.la?node.selectedOptions[0]:null;return node.closest('[data-la][data-en]')||node.querySelector('[data-la][data-en]');}
 function flip(el){if(!el)return false;const lang=el.dataset.textLanguage==='en'?'la':'en';overrides.set(key([el.dataset.la,el.dataset.en]),lang);for(const other of document.querySelectorAll('[data-la][data-en]'))if(other.dataset.la===el.dataset.la&&other.dataset.en===el.dataset.en)apply(other);tooltip(null);document.dispatchEvent(new CustomEvent('rv-text-language-change',{detail:{element:el,language:lang}}));return true;}
 function tooltip(el,x,y){const tip=document.getElementById('instant-translation');tip.hidden=!el||el.dataset.textLanguage==='en';if(!tip.hidden){tip.textContent=el.dataset.en;const r=el.getBoundingClientRect();tip.style.left=Math.max(0,Math.min(x??r.left,innerWidth-330))+'px';tip.style.top=Math.max(0,Math.min(y??r.bottom+5,innerHeight-100))+'px';}}
 // Capture before button/summary/select actions. Pointerdown also handles disabled buttons.
 let consumed=false;
 document.addEventListener('pointerdown',e=>{consumed=false;if(e.shiftKey&&e.button===0){const el=target(e.target);if(el){e.preventDefault();e.stopImmediatePropagation();consumed=flip(el);}}},true);
 document.addEventListener('click',e=>{if(consumed||e.shiftKey&&target(e.target)){e.preventDefault();e.stopImmediatePropagation();if(!consumed)flip(target(e.target));consumed=false;}},true);
 document.addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='t'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.closest('input,textarea,[contenteditable=true]'))return;const pointerTarget=hovered?.isConnected?target(hovered):null;const el=lastInput==='pointer'?pointerTarget||target(document.activeElement):target(document.activeElement)||pointerTarget;if(el){e.preventDefault();e.stopImmediatePropagation();flip(el);}},true);
 document.addEventListener('pointerover',e=>{hovered=e.target;lastInput='pointer';tooltip(target(e.target),e.clientX+12,e.clientY+18);});
 document.addEventListener('pointermove',e=>{hovered=e.target;lastInput='pointer';});
 document.addEventListener('focusin',e=>{lastInput='keyboard';tooltip(target(e.target));});
 document.addEventListener('focusout',()=>tooltip(null));
 return {register,annotate,clear(){overrides.clear();tooltip(null);}};
}
