const $ = s=>document.querySelector(s);
const menu=$('#menu'),nav=$('#nav');
const show=(...args)=>window.appear?.(...args);
function toggle(open){
  nav.classList.toggle('show',open);
  menu.setAttribute('aria-expanded',open);
  if(open)show(nav, -6,.2);else { nav.getAnimations().forEach(a=>a.cancel());nav.style.removeProperty('transform');nav.style.removeProperty('opacity') }
}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',event=>{if(!menu.contains(event.target))toggle(false)});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav.classList.contains('show')){toggle(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)});
matchMedia('(max-width:760px)').addEventListener('change',()=>toggle(false));
function promotion(){
  const remaining=Date.parse('2027-01-01T00:00:00+02:00')-Date.now();
  for(const section of document.querySelectorAll('[data-promo]'))section.hidden=remaining<=0;
  if(remaining>0)setTimeout(promotion,Math.min(remaining,3600000));
}
promotion();
const order=$('#order');
function step(title,description,options,focus=true){

  order.replaceChildren();
  const h=document.createElement('h3');h.textContent=title;order.append(h);
  if(description){const p=document.createElement('p');p.textContent=description;order.append(p)}
  for(const [label,click,side] of options){
    const b=document.createElement('button');b.textContent=label;b.onclick=click;
    if(side){const s=document.createElement('span');s.textContent=side;b.append(s)}
    order.append(b)
  }
  if(focus){order.querySelector('button').focus({preventScroll:true});show(order,5,.19)}
}
function start(focus=true){
  resetFlow();
  const drinks=[['Латте',85],['Американо',60],['Капучино',75]];
  step('Что приготовим?','',drinks.map(([name,price])=>[name,()=>time(name+' · '+price+' грн'),price+' грн']),focus)
}
function time(drink){
  resetFlow();
  step('Когда заберёте?',drink,[...[10,20].map(t=>['Через '+t+' минут',()=>finish(drink,t)]),['Сменить напиток',()=>start()]])
}
function finish(drink,t){
  transmit();
  step('Заказ у бариста',drink+'\nС собой через '+t+' минут\nОжидает подтверждения',[['Изменить время',()=>time(drink)],['Начать заново',()=>start()]])
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(pointer:fine)');
let scrolling;
function configureScroll(){
  scrolling?.destroy();
  scrolling = window.Lenis && desktop.matches && !reduced.matches ?
    new Lenis({autoRaf:true, lerp:.155, smoothWheel:true, syncTouch:false}) : null;
}
configureScroll();
desktop.addEventListener('change',configureScroll);
reduced.addEventListener('change',configureScroll);
document.addEventListener('click',event=>{
  const a=event.target.closest('a[href^="#"]');
  if(!a||!scrolling||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const section=document.getElementById(a.hash.slice(1));
  if(!section)return;
  event.preventDefault();
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  section.tabIndex=-1;
  section.focus({preventScroll:true});
  scrolling.scrollTo(section,{duration:.82,easing:t=>1-(1-t)**4});
});

const phone=$('.photo');
function scaleDevice(){
  phone.style.setProperty('--zoom',phone.clientWidth/800);
}
scaleDevice();
new ResizeObserver(scaleDevice).observe(phone);
if (!location.hash){show($('.photo'),12,.54);show($('.copy h1'),7,.42)}

function highlightFlow(stage){
  document.querySelectorAll('.flow li').forEach((li,i)=>{
    li.classList.toggle('complete',i<stage);
    if(i===stage)li.setAttribute('aria-current','step');
    else li.removeAttribute('aria-current');
  });
}

let timers=[];
function resetFlow(){
  timers.forEach(clearTimeout);
  highlightFlow(0);
}
start(false);
function transmit(){
  timers.forEach(clearTimeout);
  if(reduced.matches)return highlightFlow(3);
  highlightFlow(1);
  timers=[2,3].map(n=>setTimeout(()=>highlightFlow(n),290*(n-1)));
}
for(const d of document.querySelectorAll('details')){
  const label=d.querySelector('summary');
  let active;
  label.onclick=e=>{
    if(reduced.matches)return;
    e.preventDefault();
    const startHeight=d.offsetHeight;
    const opening=active ? d.dataset.state==='closing' : !d.open;
    active?.cancel();
    d.open=true;
    d.dataset.state=opening?'opening':'closing';
    const endHeight=opening?d.offsetHeight:label.offsetHeight+1;
    active=d.animate({height:[startHeight+'px',endHeight+'px']},{duration:240,easing:'cubic-bezier(.23, .72, .25, 1)'});
    active.onfinish=()=>{d.open=opening;active=null;delete d.dataset.state};
    if(opening)show(d.querySelector('p'),-4,.22);
  };
}
