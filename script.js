'use strict';
const $=id=>document.getElementById(id);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
let favourites=read('ent-favourites',[]),recent=read('ent-recent',[]);
if(!Array.isArray(favourites))favourites=[];
if(!Array.isArray(recent))recent=[];
let active=null,answers=[],current=null;
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
function openTool(id){if(!definitions[id])return;if(active!==id)location.hash=id;}
function groups(){return [...new Set(Object.values(definitions).map(d=>d.group))]}
function navButton(id){const b=el('button','',definitions[id].name);b.type='button';b.setAttribute('aria-current',String(active===id));b.onclick=()=>openTool(id);return b}
function renderNav(){
  $('nav').replaceChildren();const home=el('button','','All questionnaires');home.onclick=()=>location.hash='';$('nav').append(home);
  const lists=[['Favourites',favourites],...groups().map(g=>[g,Object.keys(definitions).filter(id=>definitions[id].group===g)])];
  for(const [name,ids] of lists){const valid=ids.filter(id=>definitions[id]);if(!valid.length)continue;$('nav').append(el('h2','',name),...valid.map(navButton))}
}
function renderCatalogue(){
  $('catalogue').replaceChildren();
  const lists=[['Favourites',favourites],['Recently used',recent],...groups().map(g=>[g,Object.keys(definitions).filter(id=>definitions[id].group===g)])];
  for(const [label,ids] of lists){const valid=ids.filter(id=>definitions[id]);if(!valid.length)continue;const grid=el('div','catalogue-grid');for(const id of valid){const d=definitions[id],b=el('button','tool-card');b.append(el('strong','',d.name),el('span','',d.full+' · '+d.questions.length+' items'));b.onclick=()=>openTool(id);grid.append(b)}$('catalogue').append(el('h2','',label),grid)}
}
function updateFavourite(){const yes=favourites.includes(active);$('favourite').textContent=yes?'★':'☆';$('favourite').setAttribute('aria-pressed',String(yes));$('favourite').setAttribute('aria-label',yes?'Remove from favourites':'Add to favourites')}
function render(){
  const id=location.hash.slice(1);active=Object.hasOwn(definitions,id)?id:null;current=null;answers=[];
  $('assessment').hidden=!active;$('home').hidden=!!active;$('result').hidden=!active;
  if(!active){renderNav();renderCatalogue();$('scrollArea').scrollTop=0;return}
  const d=definitions[active];answers=Array(d.questions.length).fill(null);
  recent=[active,...recent.filter(k=>k!==active)].slice(0,4);write('ent-recent',recent);
  $('name').textContent=d.name;$('subtitle').textContent=d.full;$('category').textContent=d.group;$('prompt').textContent=d.prompt;$('source').href=d.source;$('source').textContent=(d.sourceLabel||'Scoring reference / official form')+' ↗';
  $('anchors').replaceChildren();if(d.anchors?.length){const legend=el('div');legend.id='anchor-list';for(const a of d.anchors)legend.append(el('span','',a));$('anchors').append(legend)}
  $('questions').replaceChildren();
  d.questions.forEach((q,i)=>{
    const field=el('fieldset','question');field.id='q'+i;
    const legend=el('legend');legend.append(el('span','question-title',q));const row=el('div','choices');row.style.setProperty('--columns',d.options.length);
    d.options.forEach(o=>{const label=el('label','choice');const input=el('input');input.type='radio';input.name='q'+i;input.value=String(o.value);input.setAttribute('aria-label',d.anchors?.find(a=>a.startsWith(o.value+' '))||o.label);input.onchange=()=>{answers[i]=o.value;update()};label.append(input,el('span','',o.label));row.append(label)});
    field.append(legend,row);$('questions').append(field);
  });
  updateFavourite();renderNav();update();$('scrollArea').scrollTop=0;
}
function update(){
  const d=definitions[active];const n=answers.filter(v=>v!==null).length,complete=n===answers.length;
  $('progressLabel').textContent=n+' of '+answers.length+' answered';$('progress').max=answers.length;$('progress').value=n;
  $('next').disabled=complete;$('feedback').textContent='';
  current=complete?calculate(active,answers):null;
  const valid=!!current&&current.score!=='Not calculable';
  $('score').textContent=current?current.score:'Awaiting answers';
  $('score').classList.toggle('small',!valid||active==='edtq7');
  $('interpretation').textContent=current?current.interpretation:'Complete each item to calculate the result.';
  $('detail').textContent=current?.detail||'';
  $('status').textContent=valid?'Complete':complete?'Insufficient data':'Incomplete';
  $('status').dataset.tone=current?.tone||'neutral';$('copy').disabled=!valid;
}
function getCopy(format){
  if(!current||current.score==='Not calculable')return '';
  const d=definitions[active],score=d.name+' score: '+current.score;
  const summary=score+'\n'+current.interpretation+(current.detail?'\n'+current.detail:'');
  if(format==='score')return score+(current.detail?' ('+current.detail+')':'');
  if(format==='summary')return summary;
  return d.full+'\n'+answers.map((v,i)=>d.questions[i]+': '+d.options.find(o=>o.value===v).label).join('\n')+'\n\n'+summary;
}
$('next').onclick=()=>{const i=answers.indexOf(null);if(i!==-1){const target=$('q'+i);target.scrollIntoView({block:'start',behavior:'smooth'});target.querySelector('input').focus({preventScroll:true})}};
$('reset').onclick=()=>{if(answers.some(v=>v!==null)&&!confirm('Clear all answers and start a new assessment?'))return;render()};
$('back').onclick=()=>location.hash='';
$('favourite').onclick=()=>{favourites=favourites.includes(active)?favourites.filter(x=>x!==active):[...favourites,active];write('ent-favourites',favourites);updateFavourite();renderNav()};
const savedFormat=read('ent-format','summary');if(['score','summary','detailed'].includes(savedFormat))$('format').value=savedFormat;
$('format').onchange=()=>write('ent-format',$('format').value);
$('copy').onclick=async()=>{const value=getCopy($('format').value);if(!value)return;try{await navigator.clipboard.writeText(value);$('feedback').textContent='Copied to clipboard.'}catch{$('feedback').textContent='Copy failed. Select and copy the result manually.'}};
window.addEventListener('hashchange',render);
render();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
