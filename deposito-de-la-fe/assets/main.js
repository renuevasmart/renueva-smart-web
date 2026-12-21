(function(){
  var d=document, de=d.documentElement;
  de.classList.add('js');
  // menú móvil
  var b=d.querySelector('.burger'), m=d.getElementById('menu');
  if(b&&m){
    b.addEventListener('click',function(){
      var o=m.classList.toggle('open'); b.setAttribute('aria-expanded',o);
    });
    m.addEventListener('click',function(e){ if(e.target.tagName==='A'){m.classList.remove('open');b.setAttribute('aria-expanded','false');} });
  }
  // revelado suave al hacer scroll (con escalonado corto)
  var els=[].slice.call(d.querySelectorAll('.reveal'));
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});}
  else{
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(!en.isIntersecting) return;
        var sibs=[].slice.call(en.target.parentNode.children).filter(function(c){return c.classList.contains('reveal')});
        var i=Math.max(0,sibs.indexOf(en.target));
        en.target.style.setProperty('--d',Math.min(i,6)*60+'ms');
        en.target.classList.add('in'); io.unobserve(en.target);
      });
    },{rootMargin:'0px 0px -8% 0px',threshold:.05});
    els.forEach(function(e){io.observe(e)});
  }

  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  // titulares palabra a palabra
  if(!rm){[].forEach.call(d.querySelectorAll('h1.display'),function(h){
    var t=h.textContent; h.setAttribute('aria-label',t.trim().replace(/\s+/g,' ')); h.classList.remove('reveal');
    var i=0; h.innerHTML=''; 
    t.split(/(\s+)/).forEach(function(p){ if(!p.trim()){h.appendChild(d.createTextNode(' '));return;}
      var s=d.createElement('span'); s.className='w'; s.setAttribute('aria-hidden','true'); s.style.setProperty('--i',i++); s.textContent=p; h.appendChild(s); });
  });}
  // scroll: progreso y parallax suave
  var par=[].slice.call(d.querySelectorAll('.arch,.page-hero')), tick=false;
  function onS(){ if(tick) return; tick=true; requestAnimationFrame(function(){
    var y=scrollY, h=de.scrollHeight-innerHeight;
    de.style.setProperty('--p',h>0?(y/h).toFixed(4):0);
    if(!rm) par.forEach(function(el){var r=el.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
      el.style.setProperty('--py',((r.top+r.height/2-innerHeight/2)*-.06).toFixed(1)+'px');});
    tick=false;}); }
  addEventListener('scroll',onS,{passive:true}); onS();
  // inclinación de portadas
  if(fine&&!rm){[].forEach.call(d.querySelectorAll('.book'),function(b){var c=b.querySelector('.cover');
    b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();
      c.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*10).toFixed(1)+'deg');
      c.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*10).toFixed(1)+'deg');});
    b.addEventListener('pointerleave',function(){c.style.setProperty('--ry','0deg');c.style.setProperty('--rx','0deg');});});}
  // motas de luz doradas (velas), solo en cabecera y bloque oscuro
  if(!rm){[].forEach.call(d.querySelectorAll('canvas.motes'),function(cv){
    var x=cv.getContext('2d'),W,H,ps=[],on=false,dpr=Math.min(devicePixelRatio||1,2);
    function size(){var r=cv.parentNode.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);}
    size(); addEventListener('resize',size);
    for(var i=0;i<(innerWidth<600?14:26);i++) ps.push({x:Math.random(),y:Math.random(),r:.8+Math.random()*1.8,v:.015+Math.random()*.03,a:Math.random()*6.28,s:.4+Math.random()*.8});
    function draw(t){ if(!on) return; x.clearRect(0,0,W,H);
      ps.forEach(function(p){p.y-=p.v/60; if(p.y<-.05){p.y=1.05;p.x=Math.random();}
        var al=.15+.35*(.5+.5*Math.sin(t/1000*p.s+p.a)), px=(p.x+Math.sin(t/4000+p.a)*.01)*W;
        x.beginPath(); x.fillStyle='rgba(217,178,94,'+al+')'; x.arc(px,p.y*H,p.r,0,6.28); x.fill();});
      requestAnimationFrame(draw);}
    new IntersectionObserver(function(es){var v=es[0].isIntersecting; if(v&&!on){on=true;requestAnimationFrame(draw);} else if(!v) on=false;}).observe(cv);
  });}
  // suscripción gratuita: envía a data-endpoint si existe; sin endpoint es solo demostración
  var sf=d.getElementById('sub');
  if(sf){
    sf.addEventListener('submit',function(ev){
      ev.preventDefault();
      var m=sf.querySelector('.sub-msg'), em=sf.email;
      if(!em.checkValidity()||!em.value){m.textContent='Escribe un correo válido.';em.focus();return;}
      var ep=sf.getAttribute('data-endpoint');
      if(!ep){m.textContent='Gracias, quedas suscrito.';sf.reset();return;}
      fetch(ep,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({email:em.value})})
        .then(function(r){m.textContent=r.ok?'Gracias, quedas suscrito.':'No se pudo enviar. Inténtalo de nuevo.';if(r.ok)sf.reset();})
        .catch(function(){m.textContent='No se pudo enviar. Inténtalo de nuevo.';});
    });
  }
  // formulario de contacto: abre el correo con el mensaje (demo, no se envía nada)
  var f=d.getElementById('form');
  if(f){
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      if(!f.checkValidity()){f.reportValidity();return;}
      var fd=new FormData(f);
      var body='Nombre: '+fd.get('nombre')+'\nEmail: '+fd.get('email')+'\n\n'+fd.get('mensaje');
      location.href='mailto:eldepositodelafe@gmail.com?subject='+encodeURIComponent('Mensaje desde la web')+'&body='+encodeURIComponent(body);
    });
  }
})();
