(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = window.MG_LISTS || [];
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  /* film grain */
  var g=document.getElementById('grain');
  if(false){
    var gc=g.getContext('2d'),W=180,H=180;g.width=W;g.height=H;
    var frames=[];for(var f=0;f<6;f++){var im=gc.createImageData(W,H);for(var i=0;i<im.data.length;i+=4){var v=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}frames.push(im)}
    g.style.width='100%';g.style.height='100%';g.style.imageRendering='pixelated';
    var k=0;setInterval(function(){gc.putImageData(frames[k++%frames.length],0,0)},90);
  }

  /* dust in the projector beam */
  var d=document.getElementById('dust');
  if(d && !reduce){
    var dc=d.getContext('2d'),P=[],dpr=Math.min(window.devicePixelRatio||1,2);
    function size(){d.width=d.offsetWidth*dpr;d.height=d.offsetHeight*dpr}
    size();addEventListener('resize',size);
    for(var p=0;p<70;p++)P.push({x:Math.random(),y:Math.random(),r:Math.random()*1.6+.3,s:Math.random()*.00025+.00005,a:Math.random()*.6+.2,w:Math.random()*Math.PI*2});
    (function tick(t){
      dc.clearRect(0,0,d.width,d.height);
      P.forEach(function(q){q.y-=q.s*16;q.w+=.01;if(q.y<-.02){q.y=1.02;q.x=Math.random()}
        var cx=d.width*(.5+(q.x-.5)*(.25+q.y*.75))+Math.sin(q.w)*8*dpr;
        dc.beginPath();dc.arc(cx,q.y*d.height,q.r*dpr,0,7);dc.fillStyle='rgba(255,225,170,'+(q.a*(1-q.y*.6))+')';dc.fill()});
      requestAnimationFrame(tick)})();
  }


  /* best movies spotlight */
  var B=window.MG_BEST||[], spot=document.getElementById('spot'), rail=document.getElementById('rail');
  function poster(m,big){
    return '<div class="poster" data-mood="'+esc(m.mood)+'"><div class="gen"><small>MovieGuide pick</small><b>'+esc(m.t)+'</b><span>'+esc(m.lang)+' · '+esc(m.g)+'</span></div>'+
      '<img alt="'+esc(m.t)+' poster" loading="'+(big?'eager':'lazy')+'" src="assets/posters/'+esc(m.img)+'.jpg" onload="this.parentNode.classList.add(\'has-img\')" onerror="this.remove()"></div>';
  }
  if(spot&&rail&&B.length){
    var cur=0,timer=null,sec=document.getElementById('best'),bg=document.getElementById('bestBg'),bar;
    rail.innerHTML=B.map(function(m,i){return '<button type="button" class="rcard" role="listitem" data-i="'+i+'">'+poster(m)+'<span class="cap">'+esc(m.t)+'</span><span class="sub">'+esc(m.lang)+' · '+esc(m.p)+'</span></button>'}).join('');
    function show(i,user){
      cur=(i+B.length)%B.length;var m=B[cur];
      sec.setAttribute('data-mood',m.mood);
      spot.innerHTML='<div class="swap">'+poster(m,true)+'</div><div class="info swap"><div class="slate"><span class="pf-badge" data-p="'+esc(m.p)+'">'+esc(m.p)+'</span><span>'+esc(m.lang)+'</span><span>'+esc(m.g)+'</span></div>'+
        '<h3>'+esc(m.t)+'</h3><p class="story">'+esc(m.story)+'</p><div class="acts"><a class="btn btn-amber" target="_blank" rel="noopener"'+' data-goatcounter-click="watch: '+esc(m.t)+' ('+esc(m.p)+')" data-goatcounter-title="'+esc(document.body.getAttribute('data-list')||'home')+'"'+' href="'+esc(m.u)+'">▶ Watch now</a><span style="color:var(--faint);font-family:var(--mono);font-size:12px;letter-spacing:.1em">'+(cur+1)+' / '+B.length+'</span></div>'+
        '<div class="progress"><i></i></div></div>';
      var im=new Image();im.onload=function(){bg.classList.remove('fallback');bg.style.backgroundImage='url(assets/posters/'+m.img+'.jpg)'};im.onerror=function(){bg.style.backgroundImage='';bg.classList.add('fallback')};im.src='assets/posters/'+m.img+'.jpg';
      rail.querySelectorAll('.rcard').forEach(function(c,k){c.setAttribute('aria-current',k===cur?'true':'false')});
      var active=rail.children[cur];if(user&&active)rail.scrollTo({left:active.offsetLeft-rail.offsetLeft,behavior:reduce?'auto':'smooth'});
      bar=spot.querySelector('.progress i');
      clearTimeout(timer);
      if(!reduce&&!paused){requestAnimationFrame(function(){bar.classList.add('run')});timer=setTimeout(function(){show(cur+1)},7000)}
    }
    var paused=false;
    sec.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){paused=true;clearTimeout(timer);if(bar)bar.classList.remove('run')}});
    sec.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){paused=false;show(cur)}});
    rail.addEventListener('click',function(e){var c=e.target.closest('.rcard');if(c)show(+c.getAttribute('data-i'),true)});
    document.getElementById('prev').addEventListener('click',function(){show(cur-1,true)});
    document.getElementById('next').addEventListener('click',function(){show(cur+1,true)});
    document.addEventListener('keydown',function(e){if(e.target.closest&&e.target.closest('input,textarea'))return;if(e.key==='ArrowRight')show(cur+1,true);if(e.key==='ArrowLeft')show(cur-1,true)});
    show(0);
  }

  /* home: list cards */
  var grid=document.getElementById('listCards');
  if(grid){
    grid.innerHTML=L.map(function(l){
      var parts=l.title.split(' ');var last=parts.pop();
      var spro=new Array(24).join('<i></i>');
      return '<a class="lcard rv" data-mood="'+esc(l.mood)+'" href="'+esc(l.id)+'.html">'+
        '<div class="art"></div><div class="glow"></div><div class="big">'+l.movies.length+'</div>'+
        '<div class="sprockets top">'+spro+'</div><div class="sprockets bot">'+spro+'</div>'+
        '<div class="in"><div class="slate"><span class="hot">'+esc(l.year)+'</span><span>'+l.movies.length+' movies</span><span>Comment “'+esc(l.keyword)+'”</span></div>'+
        '<h3>'+esc(parts.join(' '))+'<em>'+esc(last)+'</em></h3><p>'+esc(l.blurb)+'</p>'+
        '<div class="go"><span>Open the list</span><span class="arrow">→</span></div></div></a>';
    }).join('');
    var cnt=document.getElementById('movieCount');if(cnt)cnt.textContent=L.reduce(function(a,l){return a+l.movies.length},0);
    var lc=document.getElementById('listCount');if(lc)lc.textContent=L.length;
  }

  /* list page */
  var id=document.body.getAttribute('data-list');
  if(id){
    var l=L.filter(function(x){return x.id===id})[0];
    if(l){
      document.body.setAttribute('data-mood',l.mood);
      var parts=l.title.split(' '),last=parts.pop();
      document.getElementById('lt').innerHTML=l.h1?l.h1:(esc(parts.join(' '))+' <em>'+esc(last)+'</em><br>of <span class="yr">'+esc(l.year)+'</span>');
      document.getElementById('ltag').textContent=l.tagline+' '+l.blurb;
      var plats=[];l.movies.forEach(function(m){if(plats.indexOf(m.p)<0)plats.push(m.p)});
      var tools=document.getElementById('chips');
      tools.innerHTML='<button class="chip" aria-pressed="true" data-f="">All '+l.movies.length+'</button>'+plats.map(function(p){return '<button class="chip" aria-pressed="false" data-f="'+esc(p)+'">'+esc(p)+'</button>'}).join('');
      var ol=document.getElementById('rank');
      ol.innerHTML=l.movies.map(function(m,i){
        return '<li class="row rv" data-p="'+esc(m.p)+'"><span class="n">'+(i+1)+'</span><div class="t"><h3>'+esc(m.t)+'</h3><div class="meta"><span>'+esc(m.lang)+'</span><span>'+esc(m.g)+'</span><span class="pf">'+esc(m.p)+'</span></div>'+(m.note?'<span class="note">'+esc(m.note)+'</span>':'')+'</div>'+
        '<a class="watch" target="_blank" rel="noopener"'+' data-goatcounter-click="watch: '+esc(m.t)+' ('+esc(m.p)+')" data-goatcounter-title="'+esc(document.body.getAttribute('data-list')||'home')+'"'+' href="'+esc(m.u)+'">Watch ▶</a></li>';
      }).join('');
      tools.addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;
        tools.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed',c===b?'true':'false')});
        var f=b.getAttribute('data-f');ol.querySelectorAll('.row').forEach(function(r){r.hidden=!!f&&r.getAttribute('data-p')!==f})});
      document.title=l.title+' of '+l.year+' · MovieGuide';
    }
  }

  /* share */
  var toast=document.querySelector('.toast');
  function say(t){if(!toast)return;toast.textContent=t;toast.classList.add('on');setTimeout(function(){toast.classList.remove('on')},1800)}
  document.querySelectorAll('[data-share]').forEach(function(b){b.addEventListener('click',function(){
    var data={title:document.title,url:location.href};
    if(navigator.share){navigator.share(data).catch(function(){})}
    else if(navigator.clipboard){navigator.clipboard.writeText(location.href).then(function(){say('Link copied')},function(){say(location.href)})}
    else say(location.href);
  })});

  /* card spotlight + tilt */
  document.addEventListener('pointermove',function(e){
    var c=e.target.closest&&e.target.closest('.lcard');if(!c)return;
    var r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    c.style.setProperty('--mx',x+'px');c.style.setProperty('--my',y+'px');
    if(!reduce&&e.pointerType==='mouse')c.style.transform='perspective(900px) rotateX('+((y/r.height-.5)*-5)+'deg) rotateY('+((x/r.width-.5)*6)+'deg)';
  });
  document.addEventListener('pointerout',function(e){var c=e.target.closest&&e.target.closest('.lcard');if(c&&!c.contains(e.relatedTarget))c.style.transform=''});

  /* reveal for items below the fold only */
  if(!reduce && 'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove('pre');io.unobserve(en.target)}})},{rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.rv').forEach(function(el,i){
      if(el.getBoundingClientRect().top>innerHeight){el.classList.add('pre');el.style.transitionDelay=(i%4)*70+'ms';io.observe(el)}
    });
  }
})();
