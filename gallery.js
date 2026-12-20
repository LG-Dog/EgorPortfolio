(()=>{
  const player=$('#player'), movie=player.querySelector('video');
  const gallery=$('#gallery'), cards=[];
  let opened;
  function canAutoPlay(){
    return !reduced.matches&&!navigator.connection?.saveData;
  }
  function refresh(){
    for(const c of cards){
      const play=c.visible&&!document.hidden&&!player.open&&(c.manual??canAutoPlay());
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
    const card={project,article,video,visible:false,manual:null};
    cards.push(card);
    article.querySelector('h3').textContent=project.title;
    article.querySelector('p').textContent=project.description;
    article.querySelector('.category').textContent=String(index+1).padStart(2,'0')+'  /  '+project.category;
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
        show(e.target,13,.46,Math.min(.12,delay));
        delay+=.045;
      }
    }
  },{rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('.services-title,.services article,.gallery-title,.case,#about>div,.workhead,.demo,#faq>div,.endgrid>div').forEach(el=>reveal.observe(el));
})();
