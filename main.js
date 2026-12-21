const $ = s=>document.querySelector(s);
const menu=$('#menu'),nav=$('#nav');
const show=(...args)=>window.appear?.(...args);
function toggle(open){
  if (open === nav.classList.contains("show")) return;
  nav.classList.toggle('show',open);
  menu.setAttribute('aria-expanded',open);
  if(open){show(nav, -6,.2);nav.querySelector('a').focus({preventScroll:true})}else { nav.getAnimations().forEach(a=>a.cancel());nav.style.removeProperty('transform');nav.style.removeProperty('opacity') }
}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',event=>{if(nav.classList.contains('show')&&!menu.contains(event.target))toggle(false)});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav.classList.contains('show')){toggle(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)});
matchMedia('(max-width:860px)').addEventListener('change',()=>toggle(false));
function promotion(){
  const remaining=Date.parse('2027-01-01T00:00:00+02:00')-Date.now();
  for(const section of document.querySelectorAll('[data-promo]'))section.hidden=remaining<=0;
  if(remaining>0)setTimeout(promotion,Math.min(remaining,3600000));
}
promotion();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(pointer:fine)');
let scrolling;
function configureScroll(){
  scrolling?.destroy();
  scrolling = window.Lenis && desktop.matches && !reduced.matches ?
    new Lenis({autoRaf:true, lerp:.088, wheelMultiplier:.94, smoothWheel:true, syncTouch:false}) : null;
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
    active=d.animate({height:[startHeight+'px',endHeight+'px']},{duration:330,easing:'cubic-bezier(.23, .72, .25, 1)'});
    active.onfinish=()=>{d.open=opening;active=null;delete d.dataset.state};
    if(opening)show(d.querySelector('p'),-5,.32);
  };
}

const offer=$('#conditions'), conditions=$('.terms');
function expandOffer(open){
  offer.hidden=!open;
  conditions.setAttribute('aria-expanded',open);
  if(open)show(offer,10,.38);
}
conditions.onclick=()=>{
  expandOffer(offer.hidden);
  if(!offer.hidden&&offer.getBoundingClientRect().bottom>innerHeight){
    if(scrolling)scrolling.scrollTo(offer,{offset:-110});
    else offer.scrollIntoView({block:'nearest'});
  }
};
if(location.hash==='#offer'){
  expandOffer(true);
}
window.addEventListener('hashchange',()=>{if(location.hash==='#offer')expandOffer(true)});

const vista=$('.vista');
if(!location.hash){
  document.querySelectorAll('.copy > *').forEach((el,i)=>show(el,12,.7,i*.065));
}
let queued=false;
function drift(){
  queued=false;
  if(reduced.matches){vista.style.transform='';return}
  const y=Math.max(0,window.scrollY);
  if(y<=vista.clientHeight+50)vista.style.transform='translate3d(0,'+(y*.19).toFixed(2)+'px,0)';
}
function scheduleDrift(){if(!queued){requestAnimationFrame(drift);queued=true}}
window.addEventListener('scroll',scheduleDrift,{passive:true});
reduced.addEventListener('change',scheduleDrift);
scheduleDrift();
