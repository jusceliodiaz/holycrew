/* HolyCrew — app de leitura (roteamento por hash, feed, curtir/salvar). */
(() => {
  'use strict';

  const BOOKS = window.HC_BOOKS || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const I = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.6-9.3-9.2C1.4 7.4 3.6 4 7 4c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.4 0 5.6 3.4 4.3 6.8C19.5 15.4 12 20 12 20z"/></svg>',
    com: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-4.6A8.5 8.5 0 1 1 20.5 11.5z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    muted: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
    stack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="7" y="3" width="14" height="14" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h12"/></svg>',
    full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };

  /* ---------- estado salvo no navegador ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('hc_' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('hc_' + k, JSON.stringify(v)); } catch { /* modo privado */ } }
  };

  const readable = BOOKS.filter(b => !b.soon);

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let toastT;
  const toast = t => {
    toastEl.textContent = t;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 1800);
  };

  /* ---------- início: perfil no estilo do Instagram ---------- */
  const cards = readable.reduce((n, b) => n + b.posts.length, 0);
  $('#stats').innerHTML = [[BOOKS.length, 'livros'], [readable.length, 'disponível'], [cards, 'cards']]
    .map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('');

  // bio: livros que ainda vão sair
  const soon = BOOKS.filter(b => b.soon).map(b => b.title);
  if (soon.length) {
    const list = soon.length > 1 ? soon.slice(0, -1).join(', ') + ' e ' + soon.at(-1) : soon[0];
    $('#bioSoon span').textContent = `${list} em breve`;
    $('#bioSoon').hidden = false;
  }

  // destaques: um círculo por livro disponível, como os stories
  $('#highlights').innerHTML = readable.map(b => `<li><a href="#${b.id}" aria-label="Abrir ${b.title}">
      <span class="ring">${b.reel ? `<video class="hlv" muted playsinline loop preload="none" poster="${b.reel[0].p}" data-src="${b.reel[0].v}"></video>` : `<img src="${b.coverSm}" width="64" height="64" alt="" loading="lazy">`}</span>
      <small>${b.title}</small></a></li>`).join('');

  // grade de livros (3 colunas, como o grid de um perfil)
  $('#grid').innerHTML = BOOKS.map(b => b.soon
    ? `<div class="cell soon" role="img" aria-label="${b.n}: ${b.title}, em breve">
         <div class="art" style="background:radial-gradient(circle at 70% 25%,${b.c[1]}aa,transparent 55%),linear-gradient(160deg,${b.c[0]},#120a1f)"></div>
         <span class="ico">${I.lock}</span>
         <div class="tx"><h3>${b.title}</h3><p>Em breve</p></div>
       </div>`
    : `<a class="cell" href="#${b.id}" aria-label="Abrir ${b.n}: ${b.title}">
         ${b.reel ? '' : `<img src="${b.coverSm}" srcset="${b.coverSm} 400w, ${b.cover} 720w" sizes="(min-width: 640px) 210px, 33vw" width="400" height="600" alt="" loading="lazy">`}
         ${b.reel ? `<div class="reel">${b.reel.map((r, i) => `<video muted playsinline preload="none" poster="${r.p}" data-src="${r.v}"${i ? '' : ' class="on"'}></video>`).join('')}</div>
         ${b.reel.length > 1 ? `<div class="rdots">${b.reel.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}` : ''}
         <span class="ico">${I.stack}</span>
         <div class="tx"><h3>${b.title}</h3><p>${b.n}</p></div>
       </a>`
  ).join('');

  // capa em carrossel: cada vídeo toca uma vez e passa para o próximo; só roda com o card visível
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('.cell .reel').forEach(reel => {
    const vids = $$('video', reel), dots = $$('.rdots i', reel.parentNode);
    let cur = 0, visible = false;
    const load = v => { if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; } };
    const go = i => {
      vids[cur].classList.remove('on'); dots[cur]?.classList.remove('on');
      cur = i % vids.length;
      const v = vids[cur];
      load(v); load(vids[(cur + 1) % vids.length]); // já busca o próximo
      v.currentTime = 0;
      v.classList.add('on'); dots[cur]?.classList.add('on');
      if (visible) v.play().catch(() => {});
    };
    if (vids.length === 1) vids[0].loop = true; // um vídeo só: repete sem parar
    else vids.forEach(v => v.addEventListener('ended', () => go(cur + 1)));
    if (calm) { load(vids[0]); return; } // movimento reduzido: fica no primeiro quadro
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && $('#home').classList.contains('on');
      if (visible) { load(vids[cur]); load(vids[(cur + 1) % vids.length]); vids[cur].play().catch(() => {}); }
      else vids[cur].pause();
    }, { threshold: .4 }).observe(reel);
  });

  // destaque com vídeo: toca em loop só enquanto aparece na tela
  $$('video.hlv').forEach(v => {
    if (calm) { v.src = v.dataset.src; return; }
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && $('#home').classList.contains('on')) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
      else v.pause();
    }).observe(v);
  });

  /* ---------- livro: um post no estilo do Instagram com a cena interativa ---------- */
  function renderBook(id) {
    const b = readable.find(x => x.id === id) || readable[0];
    const posts = b.posts;
    const scene = posts.flatMap(p => p.media).find(m => m.u);
    const first = posts[0] || {};
    const days = posts.map(p => p.when).join(' · ');
    const liked = store.get('like_' + b.id, false);
    $('#book').innerHTML = `<article class="post" aria-label="${b.title}, cena interativa">
      <header class="post-head">
        <span class="ring"><img src="assets/img/avatar-192.webp" width="36" height="36" alt=""></span>
        <div class="who"><b>holycrew</b><small>${b.n} · ${b.title}</small></div>
        <span class="post-tag">${I.play}2.8D</span>
      </header>
      <div class="stage" data-src="${scene ? scene.u : ''}">
        ${scene ? `<button class="stage-start" type="button">
          <img src="${scene.p}" alt="" decoding="async">
          <span class="stage-cta"><span class="ic">${I.play}</span><b>Tocar para abrir</b><small>Arraste para o lado para passar os cards</small></span>
        </button>` : '<p class="stage-empty">Cena interativa em breve.</p>'}
      </div>
      <div class="post-acts">
        <button class="like${liked ? ' on' : ''}" type="button" aria-pressed="${liked}" aria-label="Curtir">${I.heart}</button>
        <button class="share" type="button" aria-label="Compartilhar">${I.share}</button>
        <button class="fs" type="button" aria-label="Tela cheia">${I.full}</button>
      </div>
      <div class="post-cap">
        <p><b>holycrew</b> ${first.cap || b.sub}<span class="full">${first.full || ''}</span>${first.full ? ' <button class="more" type="button">mais</button>' : ''}</p>
        <p class="meta">${b.sub} · ${days}</p>
        <a class="meta link" href="#livros">Ver todos os livros</a>
      </div>
    </article>`;
    document.title = `${b.title} · HolyCrew`;
    wire($('#book'), b);
  }

  function wire(root, b) {
    const stage = $('.stage', root);
    const start = $('.stage-start', root);
    let frame = null;
    // a cena Unity é pesada: o iframe só é criado quando a pessoa toca
    const open = () => {
      if (frame || !stage.dataset.src) return frame;
      frame = document.createElement('iframe');
      frame.src = stage.dataset.src;
      frame.title = `${b.title}: cena interativa`;
      frame.allow = 'fullscreen; autoplay; accelerometer; gyroscope';
      stage.replaceChildren(frame);
      stage.classList.add('live');
      frame.focus();
      return frame;
    };
    if (start) start.addEventListener('click', open);

    const fs = $('.fs', root);
    if (!document.fullscreenEnabled) fs.hidden = true;
    fs.addEventListener('click', () => { const f = open(); if (f) stage.requestFullscreen().catch(() => {}); });

    const like = $('.like', root);
    like.addEventListener('click', () => {
      const on = !like.classList.contains('on');
      like.classList.toggle('on', on);
      like.setAttribute('aria-pressed', on);
      store.set('like_' + b.id, on);
    });

    $('.share', root).addEventListener('click', async () => {
      const url = location.href;
      if (navigator.share) { try { await navigator.share({ title: `${b.title} · HolyCrew`, url }); } catch { /* cancelado */ } return; }
      try { await navigator.clipboard.writeText(url); toast('Link copiado'); } catch { toast('Copie o link na barra de endereço'); }
    });

    const more = $('.more', root);
    if (more) more.addEventListener('click', () => more.closest('.post-cap').classList.add('open'));
  }

  /* ---------- roteamento ---------- */
  function show(view) {
    $$('video').forEach(v => v.pause());
    $$('.view').forEach(x => x.classList.toggle('on', x.id === view));
    document.body.classList.toggle('inner', view !== 'home');
    $$('[data-nav]').forEach(a => {
      const on = a.dataset.nav === view;
      a.classList.toggle('on', on);
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
  }

  let lastRoute = null;
  function route(force) {
    const h = decodeURIComponent(location.hash.slice(1));
    // âncoras internas (pular conteúdo) não trocam de tela
    if (h === 'conteudo' && lastRoute !== null) { $('#conteudo').focus(); return; }
    // hashchange e popstate disparam juntos: roteia uma vez só
    if (!force && h === lastRoute) return;
    lastRoute = h;
    if (readable.some(b => b.id === h)) {
      renderBook(h); show('book'); scrollTo(0, 0);
    } else {
      document.title = 'HolyCrew · A Bíblia em quadrinhos e animação';
      $('#book').innerHTML = '';
      show('home');
      if (h === 'livros') $('#livros').scrollIntoView();
      else scrollTo(0, 0);
    }
  }

  // links "#" voltam para o início sem deixar "#" sobrando na URL
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#"]');
    if (!a) return;
    e.preventDefault();
    if (location.hash) history.pushState(null, '', location.pathname + location.search);
    route(true);
  });
  addEventListener('hashchange', () => route());
  addEventListener('popstate', () => route());

  /* ---------- popups (doação e instalação) ---------- */
  const dlg = { doar: $('#dlgDoar'), instalar: $('#dlgInstalar') };
  const anyOpen = () => Object.values(dlg).some(d => d.open);
  const openDlg = name => {
    const d = dlg[name];
    if (!d || d.open) return;
    Object.values(dlg).forEach(o => { if (o !== d && o.open) o.close(); }); // um popup por vez
    $$('video').forEach(v => v.pause());
    d.showModal();
  };

  $$('[data-open]').forEach(b => b.addEventListener('click', () => openDlg(b.dataset.open)));
  Object.values(dlg).forEach(d => {
    $$('[data-close]', d).forEach(b => b.addEventListener('click', () => d.close()));
    d.addEventListener('click', e => { if (e.target === d) d.close(); }); // clique fora fecha
  });

  // doação
  const DOACAO = window.HC_DOACAO || {};
  $('#pixKey').textContent = DOACAO.pix || '';
  if (DOACAO.link) { const a = $('#doarLink'); a.href = DOACAO.link; a.hidden = false; }
  $('#copyPix').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(DOACAO.pix); toast('Chave PIX copiada'); }
    catch { toast('Selecione a chave e copie manualmente'); }
  });

  // doação: só abre quando a pessoa toca em "Fazer uma doação" (popup automático desativado)

  // instalar como app (Android: prompt do navegador; iPhone: instruções)
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /android/i.test(ua);
  const bar = $('#installBar');
  let deferred = null;
  const INST_INTERVALO = 7 * 24 * 60 * 60 * 1000;
  const showBar = () => {
    if (standalone || Date.now() - store.get('inst_fechado', 0) < INST_INTERVALO) return;
    setTimeout(() => { bar.hidden = false; }, 4000);
  };

  if (!standalone) {
    addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferred = e;
      $('#footInstall').hidden = false;
      showBar();
    });
    if (isIOS) {
      $('#footInstall').hidden = false;
      $('#installBtn').textContent = 'Como instalar';
      showBar();
    } else if (isAndroid) {
      $('#footInstall').hidden = false;
      $('#stepsIos').hidden = true;
      $('#stepsAndroid').hidden = false;
    } else {
      // computador: os passos do iPhone não servem aqui
      $('#stepsIos').hidden = true;
      $('#stepsDesktop').hidden = false;
    }
  }
  const install = async () => {
    if (deferred) {
      deferred.prompt();
      const { outcome } = await deferred.userChoice;
      deferred = null;
      bar.hidden = true;
      if (outcome === 'accepted') { $('#footInstall').hidden = true; toast('App instalado'); }
    } else {
      bar.hidden = true;
      openDlg('instalar');
    }
  };
  $('#installBtn').addEventListener('click', install);
  $('#footInstall').addEventListener('click', install);
  $('#installClose').addEventListener('click', () => { bar.hidden = true; store.set('inst_fechado', Date.now()); });
  addEventListener('appinstalled', () => { bar.hidden = true; $('#footInstall').hidden = true; });

  // service worker: só funciona em https ou localhost (não abrindo o arquivo direto)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  route(true);
})();
