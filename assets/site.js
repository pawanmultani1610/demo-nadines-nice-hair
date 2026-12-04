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

  /* =================== v3 features: i18n, booking, prices, WhatsApp, forms =================== */
  var CFG = window.SITE_CONFIG || {};
  var DICT = window.I18N || {};
  var LANGS = ['de','en','it','tr'];
  var LOCALE = {de:'de-DE', en:'en-GB', it:'it-IT', tr:'tr-TR'};
  var UI = {
    de:{nohours:'Öffnungszeiten auf Anfrage', open:'Jetzt geöffnet · bis {t} Uhr', opens:'Geschlossen · öffnet heute {t} Uhr', closed:'Jetzt geschlossen', today:'Heute', copied:'Kopiert', onreq:'Preis auf Anfrage',
        steps:['Leistung','Tag','Uhrzeit','Senden'], q1:'Welche Leistung wünschen Sie?', q2:'An welchem Tag?', q3:'Um welche Uhrzeit?', q4:'Anfrage prüfen & senden',
        back:'Zurück', restart:'Neu starten', name:'Ihr Name (optional)', sendWa:'Per WhatsApp anfragen', call:'Anrufen & Termin nennen', copy:'Text kopieren', noslots:'An diesem Tag sind keine Zeiten mehr frei.',
        uhr:' Uhr', waPh:'Platzhalter: WhatsApp-Nummer ist noch nicht hinterlegt – bitte anrufen. Der Anfragetext wurde kopiert.', need:'Bitte Name und Telefon angeben.', waOpen:'WhatsApp wird geöffnet …', mailOpen:'E-Mail-Programm wird geöffnet …', mailPh:' (Empfänger ist noch ein Platzhalter – bitte Adresse eintragen.)', demo:'Demo – es wird nichts gebucht.'},
    en:{nohours:'Opening hours on request', open:'Open now · until {t}', opens:'Closed · opens today at {t}', closed:'Closed now', today:'Today', copied:'Copied', onreq:'Price on request',
        steps:['Service','Day','Time','Send'], q1:'Which service would you like?', q2:'Which day?', q3:'What time?', q4:'Check & send your request',
        back:'Back', restart:'Start over', name:'Your name (optional)', sendWa:'Request via WhatsApp', call:'Call & mention the slot', copy:'Copy text', noslots:'No more free times on this day.',
        uhr:'', waPh:'Placeholder: no WhatsApp number yet – please call. The request text has been copied.', need:'Please enter your name and phone number.', waOpen:'Opening WhatsApp …', mailOpen:'Opening your email app …', mailPh:' (Recipient is still a placeholder – please add an address.)', demo:'Demo – nothing is booked.'},
    it:{nohours:'Orari su richiesta', open:'Aperto ora · fino alle {t}', opens:'Chiuso · apre oggi alle {t}', closed:'Ora chiuso', today:'Oggi', copied:'Copiato', onreq:'Prezzo su richiesta',
        steps:['Servizio','Giorno','Orario','Invia'], q1:'Quale servizio desidera?', q2:'Quale giorno?', q3:'A che ora?', q4:'Controlla e invia la richiesta',
        back:'Indietro', restart:'Ricomincia', name:'Il suo nome (facoltativo)', sendWa:'Richiedi via WhatsApp', call:'Chiama e indica l’orario', copy:'Copia testo', noslots:'Nessun orario libero in questo giorno.',
        uhr:'', waPh:'Segnaposto: numero WhatsApp non ancora inserito – si prega di chiamare. Il testo della richiesta è stato copiato.', need:'Inserisca nome e telefono.', waOpen:'Apertura di WhatsApp …', mailOpen:'Apertura dell’app e-mail …', mailPh:' (Il destinatario è ancora un segnaposto – inserire l’indirizzo.)', demo:'Demo – non viene prenotato nulla.'},
    tr:{nohours:'Çalışma saatleri talep üzerine', open:'Şu an açık · kapanış {t}', opens:'Kapalı · bugün açılış {t}', closed:'Şu an kapalı', today:'Bugün', copied:'Kopyalandı', onreq:'Fiyat için sorunuz',
        steps:['Hizmet','Gün','Saat','Gönder'], q1:'Hangi hizmeti istersiniz?', q2:'Hangi gün?', q3:'Saat kaçta?', q4:'Talebinizi kontrol edin ve gönderin',
        back:'Geri', restart:'Baştan başla', name:'Adınız (isteğe bağlı)', sendWa:'WhatsApp ile talep et', call:'Arayın ve saati söyleyin', copy:'Metni kopyala', noslots:'Bu gün için boş saat kalmadı.',
        uhr:'', waPh:'Yer tutucu: WhatsApp numarası henüz eklenmedi – lütfen arayın. Talep metni kopyalandı.', need:'Lütfen ad ve telefon girin.', waOpen:'WhatsApp açılıyor …', mailOpen:'E-posta uygulaması açılıyor …', mailPh:' (Alıcı adresi henüz yer tutucu – lütfen adres ekleyin.)', demo:'Demo – rezervasyon yapılmaz.'}
  };
  var lang = 'de';
  try { var qp = (location.search.match(/[?&]lang=(de|en|it|tr)\b/)||[])[1]; lang = qp || localStorage.getItem('demo-lang') || 'de'; } catch(e){}
  if (LANGS.indexOf(lang) < 0) lang = 'de';
  function L(){ return UI[lang] || UI.de; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function norm(s){ return s.replace(/\s+/g,' ').trim(); }
  function tr(str, lg){
    if (lg === 'de' || !str) return str;
    var k = norm(str); if (!k) return str;
    var t = (DICT[lg]||{})[k]; if (t == null) return str;
    return str.match(/^\s*/)[0] + t + str.match(/\s*$/)[0];
  }
  var toastEl = document.getElementById('copied');
  function showToast(msg, ms){ if(!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(showToast._t); showToast._t = setTimeout(function(){ toastEl.classList.remove('show'); }, ms||1800); }
  function copyText(t){ try { navigator.clipboard && navigator.clipboard.writeText(t); } catch(e){} }

  /* capture originals (German) */
  var SKIP = 'script,style,noscript,[data-noi18n],.loader,[data-split],#heroTitle,#liveStatus';
  var splitEls = Array.prototype.slice.call(document.querySelectorAll('[data-split],#heroTitle'));
  splitEls.forEach(function(el){ el.__de = el.innerHTML; });
  var textNodes = [];
  (function walk(node){
    for (var c = node.firstChild; c; c = c.nextSibling){
      if (c.nodeType === 3){ if (/[A-Za-zÄÖÜäöüß]/.test(c.nodeValue)) textNodes.push({n:c, de:c.nodeValue}); }
      else if (c.nodeType === 1 && !c.matches(SKIP)) walk(c);
    }
  })(document.body);
  var attrNodes = [];
  document.querySelectorAll('[placeholder],[aria-label]').forEach(function(el){
    ['placeholder','aria-label'].forEach(function(a){ if (el.hasAttribute(a)) attrNodes.push({el:el, a:a, de:el.getAttribute(a)}); });
  });
  var deTitle = document.title, metaD = document.querySelector('meta[name="description"]'), deDesc = metaD ? metaD.content : '';

  function applyLang(lg){
    lang = lg;
    textNodes.forEach(function(o){ o.n.nodeValue = tr(o.de, lg); });
    attrNodes.forEach(function(o){ o.el.setAttribute(o.a, tr(o.de, lg)); });
    splitEls.forEach(function(el){
      if (lg === 'de'){ el.innerHTML = el.__de; return; }
      var t = document.createElement('div'); t.innerHTML = el.__de;
      var w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT, null), ns = [];
      while (w.nextNode()) ns.push(w.currentNode);
      ns.forEach(function(n){ n.nodeValue = tr(n.nodeValue, lg); });
      el.innerHTML = t.innerHTML;
    });
    document.title = tr(deTitle, lg); if (metaD) metaD.content = tr(deDesc, lg);
    root.lang = lg;
    root.style.setProperty('--today-label', '"' + L().today + '"');
    document.querySelectorAll('#langSw button').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lg ? 'true' : 'false'); });
    try { localStorage.setItem('demo-lang', lg); } catch(e){}
    renderPrices(); renderLive(); renderBooker();
  }
  document.querySelectorAll('#langSw button').forEach(function(b){
    b.addEventListener('click', function(){ applyLang(b.getAttribute('data-lang')); });
  });

  /* live status (re-rendered on language change) */
  function renderLive(){
    var live = document.getElementById('liveStatus'); if (!live) return;
    if (!S.hours){ live.classList.add('closed'); live.querySelector('span').textContent = L().nohours; return; }
    var n = berlinNow(), today = S.hours[n.day] || [], openR = null, next = null;
    today.forEach(function(r){ var a = toMin(r[0]), b = toMin(r[1]); if (n.min >= a && n.min < b) openR = r; if (n.min < a && !next) next = r; });
    var txt = live.querySelector('span');
    live.classList.toggle('closed', !openR);
    txt.textContent = openR ? L().open.replace('{t}', openR[1]) : (next ? L().opens.replace('{t}', next[0]) : L().closed);
  }

  /* prices from SITE_CONFIG */
  function renderPrices(){
    var box = document.getElementById('priceList'); if (!box || !CFG.prices) return;
    box.innerHTML = CFG.prices.map(function(p){
      var nm = (p.name && (p.name[lang] || p.name.de)) || '';
      return '<div class="prow"><span class="pn">' + esc(nm) + '</span><i></i><span class="pp">' + esc(p.price || L().onreq) + '</span></div>';
    }).join('');
  }

  /* WhatsApp helpers – messages to the business are always German */
  var WAMSG = {
    hello:'Hallo, ich habe eine Frage an ' + (S.name||'Sie') + ':',
    voucher:'Hallo, ich interessiere mich für einen Gutschein bei ' + (S.name||'Ihnen') + '. Welche Beträge sind möglich?',
    emergency:'Hallo, ich habe ein Elektro-Problem und schicke Ihnen gleich ein Foto. Adresse: '
  };
  function openWa(text){
    if (CFG.whatsapp){ window.open('https://wa.me/' + String(CFG.whatsapp).replace(/\D/g,'') + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); return true; }
    copyText(text); showToast(L().waPh, 4200); return false;
  }
  document.querySelectorAll('[data-wa]').forEach(function(el){
    el.addEventListener('click', function(e){ e.preventDefault(); openWa(WAMSG[el.getAttribute('data-wa')] || WAMSG.hello); });
  });

  /* review deep link via place id */
  if (CFG.placeId){ var wr = document.getElementById('writeReview'); if (wr) wr.href = 'https://search.google.com/local/writereview?placeid=' + encodeURIComponent(CFG.placeId); }

  /* booking embed slot */
  if (CFG.bookingEmbed){ var bs = document.getElementById('bookingEmbed'); if (bs) bs.innerHTML = '<iframe src="' + esc(CFG.bookingEmbed) + '" title="Online-Buchung" loading="lazy"></iframe>'; }

  /* instagram official embeds (optional) */
  if (CFG.instagramPosts && CFG.instagramPosts.length){
    var ig = document.getElementById('igEmbeds');
    if (ig){
      ig.innerHTML = CFG.instagramPosts.map(function(u){ return '<blockquote class="instagram-media" data-instgrm-permalink="' + esc(u) + '" data-instgrm-version="14" style="max-width:540px;width:100%"></blockquote>'; }).join('');
      var sc = document.createElement('script'); sc.async = true; sc.src = 'https://www.instagram.com/embed.js'; document.body.appendChild(sc);
    }
  }
  /* real photos (optional) */
  if (CFG.photos && CFG.photos.length){
    var slots = document.querySelectorAll('#photoSlots .slot');
    CFG.photos.slice(0, slots.length).forEach(function(src, i){ slots[i].innerHTML = '<img src="' + esc(src) + '" alt="" loading="lazy">'; });
  }

  /* ---------- booking demo ---------- */
  var BK = {step:0, svc:null, day:null, time:null, name:''};
  function bookDays(){
    var out = [], base = new Date(), n = berlinNow();
    for (var i = 0; i < 21 && out.length < 12; i++){
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      var wd = (d.getDay() + 6) % 7, r = (S.hours||[])[wd] || [];
      if (!r.length) continue;
      if (i === 0 && slotsFor(d).length === 0) continue;
      out.push(d);
    }
    return out;
  }
  function slotsFor(d){
    var wd = (d.getDay() + 6) % 7, r = (S.hours||[])[wd] || [], out = [], n = berlinNow();
    var isToday = new Date().toDateString() === d.toDateString();
    r.forEach(function(rr){
      for (var m = toMin(rr[0]); m <= toMin(rr[1]) - 30; m += 30){
        if (isToday && m < n.min + 60) continue;
        out.push(String(Math.floor(m/60)).padStart(2,'0') + ':' + String(m%60).padStart(2,'0'));
      }
    });
    return out;
  }
  function fmtDay(d, lg){ return d.toLocaleDateString(LOCALE[lg||lang], {weekday:'short', day:'numeric', month:'short'}); }
  function bookText(){
    var p = CFG.prices[BK.svc];
    return 'Hallo ' + (S.name||'') + ', ich möchte gern einen Termin anfragen:\n' +
      '• Leistung: ' + p.name.de + '\n• Tag: ' + BK.day.toLocaleDateString('de-DE', {weekday:'long', day:'numeric', month:'long', year:'numeric'}) +
      '\n• Uhrzeit: ' + BK.time + ' Uhr' + (BK.name ? '\n• Name: ' + BK.name : '') + '\nIst der Termin frei? Danke!';
  }
  function renderBooker(){
    var box = document.getElementById('booker'); if (!box || !S.hours || !CFG.prices) return;
    var u = L(), h = '<div class="bk-steps">' + u.steps.map(function(s, i){ return '<span class="' + (i === BK.step ? 'on' : (i < BK.step ? 'done' : '')) + '">' + (i+1) + ' · ' + esc(s) + '</span>'; }).join('') + '</div><div class="bk-body">';
    if (BK.step === 0){
      h += '<div class="bk-q">' + esc(u.q1) + '</div><div class="chips">' + CFG.prices.map(function(p, i){
        return '<button type="button" class="chip" data-svc="' + i + '" aria-pressed="' + (BK.svc === i) + '">' + esc(p.name[lang] || p.name.de) + '<small>' + esc(p.price || u.onreq) + '</small></button>'; }).join('') + '</div>';
    } else if (BK.step === 1){
      h += '<div class="bk-q">' + esc(u.q2) + '</div><div class="chips">' + bookDays().map(function(d){
        var sel = BK.day && BK.day.toDateString() === d.toDateString();
        return '<button type="button" class="chip" data-day="' + d.getTime() + '" aria-pressed="' + !!sel + '">' + esc(fmtDay(d)) + '</button>'; }).join('') + '</div>';
    } else if (BK.step === 2){
      var sl = slotsFor(BK.day);
      h += '<div class="bk-q">' + esc(u.q3) + ' <span style="color:var(--muted);font-size:.7em">' + esc(fmtDay(BK.day)) + '</span></div>';
      h += sl.length ? '<div class="chips">' + sl.map(function(t){ return '<button type="button" class="chip" data-time="' + t + '" aria-pressed="' + (BK.time === t) + '">' + t + esc(u.uhr) + '</button>'; }).join('') + '</div>' : '<p>' + esc(u.noslots) + '</p>';
    } else {
      var p = CFG.prices[BK.svc];
      h += '<div class="bk-q">' + esc(u.q4) + '</div><div class="bk-sum">' +
        '<div><span>' + esc(u.steps[0]) + '</span><b>' + esc(p.name[lang] || p.name.de) + '</b></div>' +
        '<div><span>' + esc(u.steps[1]) + '</span><b>' + esc(BK.day.toLocaleDateString(LOCALE[lang], {weekday:'long', day:'numeric', month:'long'})) + '</b></div>' +
        '<div><span>' + esc(u.steps[2]) + '</span><b>' + esc(BK.time + u.uhr) + '</b></div></div>' +
        '<div class="field" style="max-width:360px"><label for="bkName">' + esc(u.name) + '</label><input id="bkName" value="' + esc(BK.name) + '" autocomplete="name"></div>' +
        '<div class="bk-nav"><button type="button" class="btn" data-bk="wa">' + esc(u.sendWa) + '</button><a class="btn ghost" href="tel:' + esc(S.tel) + '" data-bk="call">' + esc(u.call) + '</a><button type="button" class="bk-link" data-bk="copy">' + esc(u.copy) + '</button></div>' +
        '<p class="note">' + esc(u.demo) + '</p>';
    }
    if (BK.step > 0) h += '<div class="bk-nav"><button type="button" class="bk-link" data-bk="back">← ' + esc(u.back) + '</button>' + (BK.step === 3 ? '<button type="button" class="bk-link" data-bk="restart">' + esc(u.restart) + '</button>' : '') + '</div>';
    box.innerHTML = h + '</div>';
  }
  var bookerEl = document.getElementById('booker');
  if (bookerEl){
    bookerEl.addEventListener('input', function(e){ if (e.target.id === 'bkName') BK.name = e.target.value; });
    bookerEl.addEventListener('click', function(e){
      var b = e.target.closest('button,a'); if (!b) return;
      if (b.hasAttribute('data-svc')){ BK.svc = +b.getAttribute('data-svc'); BK.step = 1; }
      else if (b.hasAttribute('data-day')){ BK.day = new Date(+b.getAttribute('data-day')); BK.time = null; BK.step = 2; }
      else if (b.hasAttribute('data-time')){ BK.time = b.getAttribute('data-time'); BK.step = 3; }
      else if (b.getAttribute('data-bk') === 'back'){ BK.step = Math.max(0, BK.step - 1); }
      else if (b.getAttribute('data-bk') === 'restart'){ BK = {step:0, svc:null, day:null, time:null, name:''}; }
      else if (b.getAttribute('data-bk') === 'wa'){ openWa(bookText()); return; }
      else if (b.getAttribute('data-bk') === 'copy'){ copyText(bookText()); showToast(L().copied); return; }
      else if (b.getAttribute('data-bk') === 'call'){ copyText(bookText()); return; }
      else return;
      renderBooker();
    });
  }

  /* ---------- quote form (WhatsApp / mailto) ---------- */
  var qf = document.getElementById('quoteForm');
  if (qf){
    var deLabel = {};
    qf.querySelectorAll('label[for]').forEach(function(l){ deLabel[l.getAttribute('for')] = l.textContent.replace('*','').trim(); });
    var via = 'wa';
    qf.querySelectorAll('button[data-via]').forEach(function(b){ b.addEventListener('click', function(){ via = b.getAttribute('data-via'); }); });
    qf.addEventListener('submit', function(e){
      e.preventDefault();
      var st = document.getElementById('qStatus');
      var name = qf.elements.name.value.trim(), tel = qf.elements.tel.value.trim();
      if (!name || !tel){ st.textContent = L().need; (name ? qf.elements.tel : qf.elements.name).focus(); return; }
      var lines = ['Anfrage über die Website – ' + (S.name||''), ''];
      qf.querySelectorAll('input,select,textarea').forEach(function(f){ if (f.value.trim()) lines.push(deLabel[f.id] + ': ' + f.value.trim()); });
      var text = lines.join('\n');
      if (via === 'wa'){ if (openWa(text)) st.textContent = L().waOpen; else st.textContent = L().waPh; }
      else {
        var to = CFG.email || '';
        location.href = 'mailto:' + encodeURIComponent(to).replace('%40','@') + '?subject=' + encodeURIComponent('Anfrage: ' + (qf.elements.topic ? qf.elements.topic.value : '')) + '&body=' + encodeURIComponent(text);
        st.textContent = L().mailOpen + (to ? '' : L().mailPh);
      }
    });
  }

  /* copy toast text follows language */
  document.querySelectorAll('[data-copy]').forEach(function(b){ b.addEventListener('click', function(){ setTimeout(function(){ if (toastEl) toastEl.textContent = L().copied; }, 0); }); });

  renderPrices(); renderBooker(); renderLive();
  if (lang !== 'de') applyLang(lang); else root.style.setProperty('--today-label','"Heute"');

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

    addEventListener('load', function(){ ScrollTrigger.refresh(); });
  }

  if (document.readyState === 'complete') start(); else addEventListener('load', start);
  /* also try as soon as deferred scripts are parsed */
  document.addEventListener('DOMContentLoaded', function(){ if (window.gsap && window.ScrollTrigger) start(); });
})();
