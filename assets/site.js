(function(){
  var S = window.SITE || {};
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Berlin time helpers ---------- */
  function berlinNow(){
    var parts = new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
    var map = {}; parts.forEach(function(p){map[p.type]=p.value;});
    var days = {'Mo':0,'Di':1,'Mi':2,'Do':3,'Fr':4,'Sa':5,'So':6};
    var wd = days[(map.weekday||'').replace('.','')];
    return {day: wd, min: parseInt(map.hour,10)%24*60 + parseInt(map.minute,10)};
  }
  function toMin(t){var a=t.split(':');return +a[0]*60 + +a[1];}
  var now = berlinNow();
  if (/[?&]preview\b/.test(location.search)) { var hh=document.getElementById('hero'); if(hh) hh.style.height='820px'; }

  /* schedule highlight */
  document.querySelectorAll('.sched-row[data-day]').forEach(function(r){
    if (+r.getAttribute('data-day') === now.day) r.classList.add('today');
  });

  /* live status */
  var live = document.getElementById('liveStatus');
  if (live && S.hours){
    var today = S.hours[now.day] || [];
    var openRange = null, nextOpen = null;
    today.forEach(function(r){
      var a = toMin(r[0]), b = toMin(r[1]);
      if (now.min >= a && now.min < b) openRange = r;
      if (now.min < a && !nextOpen) nextOpen = r;
    });
    var txt = live.querySelector('span');
    if (openRange){ txt.textContent = 'Jetzt geöffnet · bis ' + openRange[1] + ' Uhr'; }
    else {
      live.classList.add('closed');
      txt.textContent = nextOpen ? ('Geschlossen · öffnet heute ' + nextOpen[0] + ' Uhr') : 'Jetzt geschlossen';
    }
  } else if (live){ live.classList.add('closed'); }

  /* copy buttons */
  var toast = document.getElementById('copied');
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      var v = b.getAttribute('data-copy');
      (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function(){
        toast.classList.add('show'); setTimeout(function(){toast.classList.remove('show');}, 1600);
      }).catch(function(){});
    });
  });

  /* header state */
  var nav = document.getElementById('nav');
  function onScroll(){ nav.classList.toggle('scrolled', window.scrollY > 40); }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* ---------- split text ---------- */
  function split(el){
    el.classList.add('split');
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function(n){
      var parts = n.nodeValue.split(/(\s+)/);
      var frag = document.createDocumentFragment();
      parts.forEach(function(p){
        if (!p) return;
        if (/^\s+$/.test(p)){ frag.appendChild(document.createTextNode(' ')); return; }
        var w = document.createElement('span'); w.className = 'w';
        var i = document.createElement('span'); i.textContent = p;
        w.appendChild(i); frag.appendChild(w);
      });
      n.parentNode.replaceChild(frag, n);
    });
    return el.querySelectorAll('.w>span');
  }

  function staticFinish(){
    root.classList.remove('motion');
    document.querySelectorAll('[data-count]').forEach(function(e){ e.textContent = e.textContent; });
    document.querySelectorAll('.rate-stars').forEach(function(s){ s.style.setProperty('--pct', s.getAttribute('data-pct')); });
  }

  if (reduce){ staticFinish(); return; }

  /* fallback if CDN scripts do not arrive */
  var started = false;
  var fallback = setTimeout(function(){ if(!started) staticFinish(); }, 4500);

  function start(){
    if (started) return;
    if (!window.gsap || !window.ScrollTrigger){ staticFinish(); return; }
    started = true; clearTimeout(fallback);
    var gsap = window.gsap; gsap.registerPlugin(window.ScrollTrigger);

    /* smooth scroll */
    var lenis = null;
    if (window.Lenis && matchMedia('(pointer:fine)').matches){
      lenis = new window.Lenis({duration:1.15, smoothWheel:true});
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function(t){ lenis.raf(t*1000); });
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(function(a){
        a.addEventListener('click', function(e){
          var id = a.getAttribute('href'); if (id.length < 2) return;
          var t = document.querySelector(id); if (!t) return;
          e.preventDefault(); lenis.scrollTo(t, {offset:-80});
        });
      });
    }

    /* preloader + hero intro */
    var heroWords = split(document.getElementById('heroTitle'));
    var letters = document.querySelectorAll('.loader-name span');
    var count = document.querySelector('.loader-count');
    var bar = document.querySelector('.loader-bar i');
    var counter = {v:0};
    var tl = gsap.timeline({defaults:{ease:'expo.out'}});
    tl.to(letters, {y:0, duration:.9, stagger:.035})
      .to(bar, {scaleX:1, duration:1.1, ease:'power2.inOut'}, .1)
      .to(counter, {v:100, duration:1.1, ease:'power2.inOut', onUpdate:function(){ count.textContent = String(Math.round(counter.v)).padStart(3,'0'); }}, .1)
      .to(letters, {y:'-110%', duration:.6, stagger:.02, ease:'expo.in'}, '+=.15')
      .to('.loader', {clipPath:'inset(0 0 100% 0)', duration:1, ease:'expo.inOut'}, '-=.2')
      .set('.loader', {display:'none'})
      .from('#heroMedia', {scale:1.25, duration:2.4, ease:'expo.out'}, '-=.8')
      .to('.letterbox', {height: innerWidth < 640 ? '2.2vh' : '4.5vh', duration:1.6, ease:'expo.inOut'}, '<')
      .from(heroWords, {yPercent:115, rotate:4, duration:1.3, stagger:.06}, '<.25')
      .from('[data-hero-fade]', {y:30, opacity:0, duration:1.1, stagger:.12}, '<.45');
    gsap.set('.loader', {clipPath:'inset(0 0 0% 0)'});

    /* hero parallax on scroll */
    gsap.to('#heroMedia', {yPercent:14, ease:'none', scrollTrigger:{trigger:'#hero', start:'top top', end:'bottom top', scrub:true}});
    gsap.to('.hero-inner', {yPercent:-18, opacity:.2, ease:'none', scrollTrigger:{trigger:'#hero', start:'top top', end:'bottom top', scrub:true}});

    /* split headings */
    document.querySelectorAll('[data-split]').forEach(function(h){
      var w = split(h);
      gsap.from(w, {yPercent:115, duration:1.1, ease:'expo.out', stagger:.05, scrollTrigger:{trigger:h, start:'top 85%'}});
    });

    /* generic reveals */
    gsap.utils.toArray('[data-reveal]').forEach(function(el){
      var clip = el.getAttribute('data-reveal') === 'clip';
      gsap.to(el, clip ? {clipPath:'inset(0% 0 0 0)', duration:1.4, ease:'expo.out', scrollTrigger:{trigger:el, start:'top 88%'}}
                       : {opacity:1, y:0, duration:1.1, ease:'expo.out', scrollTrigger:{trigger:el, start:'top 90%'}});
    });
    gsap.from('.info-card', {y:40, opacity:0, duration:1, stagger:.1, ease:'expo.out', scrollTrigger:{trigger:'.info', start:'top 88%'}});
    gsap.from('.svc-row', {y:50, opacity:0, duration:1, stagger:.08, ease:'expo.out', scrollTrigger:{trigger:'.svc', start:'top 85%'}});
    gsap.from('.reel', {y:80, opacity:0, duration:1.2, stagger:.08, ease:'expo.out', scrollTrigger:{trigger:'.reels', start:'top 88%'}});

    /* image parallax */
    gsap.utils.toArray('.why-img img').forEach(function(img){
      gsap.fromTo(img, {yPercent:-8}, {yPercent:8, ease:'none', scrollTrigger:{trigger:img.parentNode, start:'top bottom', end:'bottom top', scrub:true}});
    });
    gsap.utils.toArray('.why-img').forEach(function(box){
      gsap.fromTo(box, {clipPath:'inset(18% 10% 18% 10%)'}, {clipPath:'inset(0% 0% 0% 0%)', ease:'expo.out', duration:1.6, scrollTrigger:{trigger:box, start:'top 85%'}});
    });
    gsap.utils.toArray('.why-txt .big').forEach(function(n){
      gsap.from(n, {xPercent:-20, opacity:0, duration:1.4, ease:'expo.out', scrollTrigger:{trigger:n, start:'top 88%'}});
    });

    /* counters */
    document.querySelectorAll('[data-count]').forEach(function(el){
      var end = parseFloat(el.getAttribute('data-count')), dec = +el.getAttribute('data-dec') || 0, o = {v:0};
      el.textContent = (0).toFixed(dec).replace('.',',');
      ScrollTrigger.create({trigger:el, start:'top 90%', once:true, onEnter:function(){
        gsap.to(o, {v:end, duration:2, ease:'power3.out', onUpdate:function(){ el.textContent = o.v.toFixed(dec).replace('.',','); }});
      }});
    });
    document.querySelectorAll('.rate-stars').forEach(function(s){
      ScrollTrigger.create({trigger:s, start:'top 90%', once:true, onEnter:function(){ s.style.setProperty('--pct', s.getAttribute('data-pct')); }});
    });

    /* marquee speed reacts to scroll velocity */
    var track = document.querySelector('.marquee-track');
    if (track && lenis){
      lenis.on('scroll', function(e){ var v = Math.min(Math.abs(e.velocity||0), 40); track.style.animationDuration = (38 - v*.6) + 's'; });
    }

    /* custom cursor + magnetic */
    if (matchMedia('(hover:hover) and (pointer:fine)').matches){
      var c = document.querySelector('.cursor'), d = document.querySelector('.cursor-dot');
      var xc = gsap.quickTo(c,'x',{duration:.45,ease:'power3'}), yc = gsap.quickTo(c,'y',{duration:.45,ease:'power3'});
      var xd = gsap.quickTo(d,'x',{duration:.08}), yd = gsap.quickTo(d,'y',{duration:.08});
      addEventListener('mousemove', function(e){ xc(e.clientX); yc(e.clientY); xd(e.clientX); yd(e.clientY); });
      document.querySelectorAll('a,button,.reel,.svc-row').forEach(function(el){
        el.addEventListener('mouseenter', function(){ c.classList.add('is-hover'); });
        el.addEventListener('mouseleave', function(){ c.classList.remove('is-hover'); });
      });
      document.querySelectorAll('[data-magnetic]').forEach(function(el){
        el.addEventListener('mousemove', function(e){
          var r = el.getBoundingClientRect();
          gsap.to(el, {x:(e.clientX - r.left - r.width/2)*.25, y:(e.clientY - r.top - r.height/2)*.35, duration:.4, ease:'power3'});
        });
        el.addEventListener('mouseleave', function(){ gsap.to(el, {x:0, y:0, duration:.7, ease:'elastic.out(1,.4)'}); });
      });
    }
    addEventListener('load', function(){ ScrollTrigger.refresh(); });
  }

  if (document.readyState === 'complete') start(); else addEventListener('load', start);
  /* also try as soon as deferred scripts are parsed */
  document.addEventListener('DOMContentLoaded', function(){ if (window.gsap && window.ScrollTrigger) start(); });
})();
