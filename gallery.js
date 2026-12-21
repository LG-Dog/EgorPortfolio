(()=>{
  const player=$('#player'), movie=player.querySelector('video');
  const gallery=$('#gallery'), cards=[];
  let opened,selected=0;
  function select(index){
    selected=(index+cards.length)%cards.length;
    for(const [i,c] of cards.entries()){
      c.button.setAttribute('aria-pressed',i===selected);
      c.article.hidden=i!==selected;
      if(c.article.hidden)c.visible=false;
    }
    refresh();
    show(cards[selected].article,7,.37);
  }
  let origin;
  gallery.addEventListener('touchstart',e=>{
    origin=e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  gallery.addEventListener('touchend',e=>{
    if(!origin)return;
    const dx=e.changedTouches[0].clientX-origin.clientX;
    const dy=e.changedTouches[0].clientY-origin.clientY;
    if(Math.abs(dx)>54&&Math.abs(dx)>Math.abs(dy)*1.35)select(selected+(dx<0?1:-1));
    origin=null;
  },{passive:true});
  function canAutoPlay(){
    return !reduced.matches&&!navigator.connection?.saveData;
  }
  function refresh(){
    for(const c of cards){
      const play=!c.article.hidden&&c.visible&&!document.hidden&&!player.open&&(c.manual??canAutoPlay());
      if(play&&c.video.paused)c.video.play().catch(()=>{});
      if(!play)c.video.pause();
    }
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const card=cards.find(c=>c.video===entry.target);
      card.visible=entry.intersectionRatio>=.38;
    }
    refresh();
  },{threshold:[0,.38]});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);

  function openMovie(card){
    const {project,video}=card;
    opened=card;
    const start=video.currentTime;
    $('#movie-title').textContent=project.title;
    movie.poster=project.poster;
    movie.src=project.video;
    movie.currentTime=start;
    player.showModal();
    scrolling?.stop();
    refresh();
    movie.play().catch(()=>{});
    show(player,9,.24);
  }
  player.querySelector('.close').onclick=()=>player.close();
  player.onclick=e=>{
    if(e.target!==player)return;
    const r=player.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)player.close();
  };
  player.addEventListener('close',()=>{
    movie.pause();
    if(opened&&movie.readyState>0)opened.video.currentTime=movie.ended?0:movie.currentTime;
    movie.removeAttribute('src');
    movie.load();
    scrolling?.start();
    refresh();
  });
  projects.forEach((project,index)=>{
    const article=$('#piece').content.firstElementChild.cloneNode(true);
    const video=article.querySelector('video');
    const toggle=article.querySelector('.toggle');
    const enlarge=article.querySelector('.enlarge');
    const link=article.querySelector('.visit');
    const button=document.createElement('button');
    const thumb=document.createElement('img');
    const title=document.createElement('span');
    const category=document.createElement('small');
    thumb.src=project.poster;
    thumb.loading='lazy';
    thumb.alt='';
    title.textContent=project.title;
    category.textContent=project.category;
    category.className='category';
    article.querySelector('h3').before(category.cloneNode(true));
    title.append(category);
    button.type='button';
    button.append(thumb,title);
    button.setAttribute('aria-pressed',index===0);
    button.setAttribute('aria-controls','gallery');
    button.onclick=()=>{if(selected!==index)select(index)};
    button.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      select(index+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1));
      cards[selected].button.focus({preventScroll:true});
    };
    $('#choices').append(button);
    article.hidden=index!==0;
    const card={project,article,video,button,visible:false,manual:null};
    cards.push(card);
    article.querySelector('h3').textContent=project.title;
    article.querySelector('p').textContent=project.description;

    link.href=project.url;
    link.setAttribute('aria-label','Попробовать '+project.title+' в новой вкладке');
    enlarge.setAttribute('aria-label','Открыть видео '+project.title);
    enlarge.onclick=()=>openMovie(card);
    video.muted=true;
    video.poster=project.poster;
    video.src=project.video;
    function update(){
      toggle.classList.toggle('playing',!video.paused);
      toggle.setAttribute('aria-label',(video.paused?'Воспроизвести':'Приостановить')+' превью '+project.title);
    }
    update();
    video.onplay=video.onpause=update;
    toggle.onclick=()=>{
      card.manual=video.paused;
      if(card.manual)video.play().catch(()=>openMovie(card));
      else video.pause();
    };
    gallery.append(article);
    observer.observe(video);
  });
  const reveal=new IntersectionObserver(entries=>{
    let delay=0;
    for(const e of entries){
      if(!e.isIntersecting)continue;
      reveal.unobserve(e.target);
      if(e.boundingClientRect.top>0){
        show(e.target,14,.62,Math.min(.12,delay));
        delay+=.045;
      }
    }
  },{rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('.services-title,.services article,.gallery-title,.projection,.deal,#about>div,#faq>div:first-child,details,.endgrid>div').forEach(el=>reveal.observe(el));
})();
