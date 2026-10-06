// Shared, deliberately small interface pictograms. Labels remain real text.
export const ICONS={
 grain:{fill:'#c69a45',path:'M12 22V3 M12 17C5 18 4 13 4 11C9 11 12 13 12 17 M12 12C5 13 4 8 4 6C9 6 12 8 12 12 M12 15C19 16 20 11 20 9C15 9 12 11 12 15 M12 9C18 10 20 5 19 3C14 3 12 5 12 9'},
 timber:{fill:'#9b6948',path:'M3 10L15 3L21 6V11L9 18H3Z M3 10H9V18 M9 10L21 6 M4 20L17 13L22 16L10 23H4Z M4 20H10V23'},
 clay:{fill:'#b87552',path:'M2 18L5 10L11 7L17 9L22 17L19 21H6Z M5 15L10 12L15 14 M12 18L17 16'},
 pottery:{fill:'#b88764',path:'M7 3H15V6L18 10L19 17Q18 22 11 22Q4 22 3 17L4 10L7 6Z M17 8Q25 6 22 14L19 16 M5 13H18 M7 3H15'},
 stone:{fill:'#9a9e98',path:'M2 9L11 3L22 8V19L12 23L2 18Z M2 9L12 13L22 8 M12 13V23 M6 8L10 6'},
 oil:{fill:'#b6a457',path:'M8 3H13V7L16 11V20Q11 24 5 20V11L8 7Z M6 14H15 M18 6Q22 2 22 8Q19 12 18 6Z M18 10L21 16'},
 wine:{fill:'#997181',path:'M7 2H13V6L16 10V16L10 23L4 16V10L7 6Z M4 8Q0 6 1 13L4 16 M16 8Q20 6 19 13L16 16 M7 12H13 M7 16H13'},
 arms:{fill:'#889799',path:'M4 7L12 4L20 7V14Q18 20 12 23Q6 20 4 14Z M12 5V20 M2 3L5 1L22 20L20 22Z'},
 water:{fill:'#7ea6b2',path:'M12 2Q8 8 5 13C-1 24 25 25 19 13Z M7 16Q7 20 11 20'},
 purse:{fill:'#b29669',path:'M7 3L10 5L14 3L17 4L15 9Q25 21 16 22H7Q-1 21 9 9Z M8 9H16 M9 15L15 19 M15 15L9 19'},
 unhappy:{fill:'#c7a26b',path:'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2 M7 9H9 M15 9H17 M7 17Q12 12 17 17'},
 recovery:{fill:'#93ab86',path:'M4 12A8 8 0 1 0 8 5 M4 3V10H11 M8 14L11 17L17 11'},
 housing:{fill:'#bc956f',path:'M2 11L12 2L22 11H19V22H5V11Z M10 22V15H14V22 M10 9H14'},
 road:{fill:'#b3a58c',path:'M3 22L8 2H16L21 22Z M12 3V7 M12 10V14 M12 17V21 M3 4L21 20 M21 4L3 20'},
 repair:{fill:'#a89477',path:'M3 4L7 2L15 9L18 8L22 12L18 16L15 13L7 23L3 20L13 11Z'}
};
export function iconSVG(id){const i=ICONS[id];return i?`<svg class="resource-icon" data-resource="${id}" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="${i.path}" fill="${i.fill}" stroke="#44382b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`:'';}
const paths=new Map();
export function drawIcon(ctx,id,x,y,size=18){const i=ICONS[id];if(!i)return;if(!paths.has(id))paths.set(id,new Path2D(i.path));ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);ctx.fillStyle=i.fill;ctx.strokeStyle='#44382b';ctx.lineWidth=1.5;ctx.lineJoin='round';ctx.lineCap='round';ctx.fill(paths.get(id));ctx.stroke(paths.get(id));ctx.restore();}
const names={water:['water','aqua','aquae','aquam'],grain:['grain','food','cibus','cibum','frumentum','frumenti','frumento'],timber:['timber','lignum','ligni','ligno'],clay:['clay','argilla','argillae','argillam'],pottery:['pottery','vasa','vasis','vasorum'],stone:['stone','lapis','lapides','lapidum','lapidibus'],oil:['oil','oleum','olei','oleo'],wine:['wine','vinum','vini','vino'],arms:['arms','arma','armis','armorum']};
const words=new Map(Object.entries(names).flatMap(([id,words])=>words.map(w=>[w,id])));
const pattern=new RegExp(`(?<![\\p{L}\\p{N}])(${[...words.keys()].join('|')})(?![\\p{L}\\p{N}])`,'giu');
export function resourceMatches(text){return [...text.matchAll(pattern)].map(m=>({index:m.index,text:m[0],id:words.get(m[0].toLowerCase())}));}
export function decorateResources(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode()){const n=walker.currentNode;if(!n.parentElement.closest('script,style,svg,canvas,textarea,input,select,.resource-word,.housing-key,[data-translation-fixed]'))nodes.push(n);}
 for(const n of nodes){const matches=resourceMatches(n.nodeValue);if(!matches.length)continue;const f=document.createDocumentFragment();let offset=0;
  for(const m of matches){f.append(n.nodeValue.slice(offset,m.index));const span=document.createElement('span');span.className='resource-word';span.innerHTML=iconSVG(m.id);span.append(m.text);f.append(span);offset=m.index+m.text.length;}f.append(n.nodeValue.slice(offset));n.replaceWith(f);
 }
 // Native options cannot contain SVG. Keep their native keyboard behavior and
 // put the same pictogram on the closed selector, updating on every selection.
 for(const select of root.querySelectorAll('select')){const id=words.get(select.selectedOptions[0]?.textContent.trim().toLowerCase());if(id){select.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(iconSVG(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))}")`;select.classList.add('resource-select');}else{select.style.backgroundImage='';select.classList.remove('resource-select');}}
}
