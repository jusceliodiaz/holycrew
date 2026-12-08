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

  /* ---------- estante ---------- */
  $('#grid').innerHTML = BOOKS.map(b => b.soon
    ? `<div class="book soon" role="img" aria-label="${b.n}: ${b.title}, em breve">
         <div class="art" style="background:radial-gradient(circle at 70% 25%,${b.c[1]}aa,transparent 55%),linear-gradient(160deg,${b.c[0]},#120a1f)"></div>
         <div class="sh"></div>
         <span class="chip">${I.lock}</span><span class="tag">Em breve</span>
         <div class="tx"><div class="n">${b.n}</div><h3>${b.title}</h3><p>${b.sub}</p></div>
       </div>`
    : `<a class="book" href="#${b.id}" aria-label="Ler ${b.n}: ${b.title}">
         <img src="${b.coverSm}" srcset="${b.coverSm} 400w, ${b.cover} 720w" sizes="(min-width: 640px) 25vw, 50vw" width="400" height="600" alt="" loading="lazy">
         <div class="sh"></div>
         <span class="tag new">Novo</span><span class="chip">${I.stack}${b.posts.length}</span>
         <div class="tx"><div class="n">${b.n}</div><h3>${b.title}</h3><p>${b.sub}</p></div>
       </a>`
  ).join('');

  /* ---------- livro: cena interativa + grid de páginas ---------- */
  const u28HTML = m => `<div class="tile u28" data-src="${m.u}">
      <button class="u28-start" type="button" aria-label="Abrir a experiência interativa ${m.t}">
        <img src="${m.p}" alt="" decoding="async">
        <span class="u28-cta"><span class="ic">${I.play}</span><b>${m.t}</b><small>Toque para abrir a cena interativa</small></span>
      </button>
      <span class="vtag">${I.play}Interativo</span>
    </div>`;

  const pageHTML = (m, p) => `<button class="tile pg" type="button" data-full="${m.i}" data-cap="${p.when} · ${p.ref}" aria-label="Ampliar: ${m.a}">
      <img src="${m.s}" srcset="${m.s} 640w, ${m.i} 1024w" sizes="(min-width: 960px) 280px, 50vw"
        width="1024" height="1536" alt="${m.a}" loading="lazy" decoding="async">
      <span class="caption day">${p.when}</span>
    </button>`;

  function renderBook(id) {
    const b = readable.find(x => x.id === id) || readable[0];
    const media = b.posts.flatMap(p => p.media.map(m => ({ m, p })));
    const scene = media.find(x => x.m.u);
    const pages = media.filter(x => x.m.i);
    $('#book').innerHTML = `<div class="reader">
      <div class="bookhead">
        <span class="caption">${b.n}</span><h2>${b.title}</h2><p>${b.sub} · ${pages.length} páginas</p>
      </div>
      <div class="gal">
        ${scene ? u28HTML(scene.m) : ''}
        ${pages.map(x => pageHTML(x.m, x.p)).join('')}
      </div>
      <div class="end">
        <span class="caption">Fim do ${b.n}</span>
        <p>O próximo livro está chegando.</p>
        <a class="btn" href="#">Voltar aos livros</a>
      </div>
    </div>`;
    document.title = `${b.title} · HolyCrew`;
    wire($('#book'));
  }

  function wire(root) {
    // experiência 2.8D: o iframe da Unity só é criado quando a pessoa toca (o build é pesado)
    $$('.tile.u28', root).forEach(s => {
      $('.u28-start', s).addEventListener('click', () => {
        const f = document.createElement('iframe');
        f.src = s.dataset.src;
        f.title = 'Comic 2.8D, cena interativa';
        f.allow = 'fullscreen; autoplay';
        s.replaceChildren(f);
        if (document.fullscreenEnabled) {
          const fs = document.createElement('button');
          fs.type = 'button'; fs.className = 'u28-fs'; fs.setAttribute('aria-label', 'Tela cheia'); fs.innerHTML = I.full;
          fs.addEventListener('click', () => f.requestFullscreen().catch(() => {}));
          s.append(fs);
        }
        f.focus();
      });
    });

    // páginas: tocar amplia
    $$('.tile.pg', root).forEach(t => t.addEventListener('click', () => {
      const img = $('#lbImg');
      img.src = t.dataset.full;
      img.alt = $('img', t).alt;
      $('#lbCap').textContent = t.dataset.cap;
      openDlg('imagem');
    }));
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
  const dlg = { doar: $('#dlgDoar'), instalar: $('#dlgInstalar'), imagem: $('#dlgImg') };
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

  // abre sozinho no máximo uma vez a cada 3 dias: após 25 s no site ou ao terminar um livro
  const DOAR_INTERVALO = 3 * 24 * 60 * 60 * 1000;
  const autoDoar = () => {
    // não interrompe quem está na cena interativa 2.8D
    if (anyOpen() || $('.tile.u28 iframe') || Date.now() - store.get('doar_visto', 0) < DOAR_INTERVALO) return;
    store.set('doar_visto', Date.now());
    openDlg('doar');
  };
  setTimeout(autoDoar, 25000);
  new MutationObserver(() => {
    const end = $('#book .end');
    if (!end || end.dataset.watch) return;
    end.dataset.watch = 1;
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(autoDoar, 800); } }).observe(end);
  }).observe($('#book'), { childList: true });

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
