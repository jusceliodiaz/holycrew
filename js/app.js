/* HolyCrew — app de leitura (roteamento por hash, feed, curtir/salvar). */
(() => {
  'use strict';

  const BOOKS = window.HC_BOOKS || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };

  /* ---------- estado salvo no navegador ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('hc_' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('hc_' + k, JSON.stringify(v)); } catch { /* modo privado */ } }
  };
  const liked = new Set(store.get('liked', []));
  let soundOn = false;

  const readable = BOOKS.filter(b => !b.soon);
  const allPosts = readable.flatMap(b => b.posts.map(p => ({ ...p, book: b })));
  const postById = id => allPosts.find(p => p.id === id);
  const fmt = n => n.toLocaleString('pt-BR');

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let toastT;
  const toast = t => {
    toastEl.textContent = t;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 1800);
  };

  const updateStats = () => {
    $('#stBooks').textContent = BOOKS.length;
    $('#stPosts').textContent = allPosts.length;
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

  /* ---------- post ---------- */
  const slideHTML = (m, i) => m.v
    ? `<div class="slide">
         <video class="${m.tall ? 'tall' : ''}" src="${m.v}" poster="${m.p}" muted loop playsinline
           preload="${i === 0 ? 'metadata' : 'none'}" ${m.audio ? 'data-audio="1"' : ''} aria-label="Animação"></video>
         <span class="vtag">${I.play}Animação</span>
         ${m.audio ? `<button class="snd" type="button" aria-label="Ativar som" aria-pressed="${soundOn}">${soundOn ? I.sound : I.muted}</button>` : ''}
       </div>`
    : `<div class="slide">
         <img src="${m.s}" srcset="${m.s} 640w, ${m.i} 1024w" sizes="(min-width: 960px) 560px, 100vw"
           width="1024" height="1536" alt="${m.a}" loading="lazy" decoding="async">
       </div>`;

  const postHTML = p => {
    const many = p.media.length > 1;
    const on = liked.has(p.id);
    return `<article class="post" id="post-${p.id}" data-id="${p.id}">
      <header class="ph">
        <div class="ring"><span>H</span></div>
        <div><b>holycrew</b><small>${p.book.title} · ${p.ref}</small></div>
        <span class="caption day">${p.when}</span>
      </header>
      <div class="car" role="region" aria-roledescription="carrossel" aria-label="${p.when}">
        <div class="slides" tabindex="0">${p.media.map(slideHTML).join('')}</div>
        ${many ? `<span class="badge" aria-hidden="true">1/${p.media.length}</span>
          <button class="nav p" type="button" hidden aria-label="Anterior">${I.prev}</button>
          <button class="nav n" type="button" aria-label="Próximo">${I.next}</button>` : ''}
        <div class="pop">${I.heart.replace('fill="none"', 'fill="currentColor"')}</div>
      </div>
      <div class="acts">
        <button class="like ${on ? 'on' : ''}" type="button" aria-label="Curtir" aria-pressed="${on}">${I.heart}</button>
        <button class="cmt" type="button" aria-label="Comentar">${I.com}</button>
        <button class="shr" type="button" aria-label="Compartilhar">${I.share}</button>
        ${many ? `<div class="dots" aria-hidden="true">${p.media.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}
      </div>
      <div class="likes"><span class="lc">${fmt(p.likes + (on ? 1 : 0))}</span> curtidas</div>
      <p class="cap"><b>holycrew</b>${p.cap}<span class="full">${p.full}</span> <button class="more" type="button">mais</button></p>
    </article>`;
  };

  /* ---------- vídeos: tocam quando aparecem na tela ---------- */
  const vio = new IntersectionObserver(entries => entries.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && e.intersectionRatio > .6 && !reduceMotion) {
      if (v.dataset.audio) v.muted = !soundOn;
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }), { threshold: [0, .6] });

  /* ---------- telas ---------- */
  function renderBook(id) {
    const b = readable.find(x => x.id === id) || readable[0];
    $('#book').innerHTML = `<div class="reader">
      <aside class="side">
        <div class="bookhead">
          <img src="${b.coverSm}" srcset="${b.coverSm} 400w, ${b.cover} 720w" sizes="(min-width: 960px) 280px, 64px" width="400" height="600" alt="">
          <div><span class="caption">${b.n}</span><h2>${b.title}</h2><p>${b.sub} · ${b.posts.length} posts</p></div>
        </div>
        <nav class="toc" aria-label="Dias da criação">
          ${b.posts.map(p => `<a href="#post-${p.id}" data-jump="post-${p.id}">${p.when} <small>${p.ref.replace('Gênesis ', 'Gn ')}</small></a>`).join('')}
        </nav>
      </aside>
      <div class="feed">
        ${b.posts.map(p => postHTML({ ...p, book: b })).join('')}
        <div class="end">
          <span class="caption">Fim do ${b.n}</span>
          <p>O próximo livro está chegando.</p>
          <a class="btn" href="#">Voltar aos livros</a>
        </div>
      </div>
    </div>`;
    document.title = `${b.title} · HolyCrew`;
    wire($('#book'));
  }

  /* ---------- interações de cada post ---------- */
  function setSound(on) {
    soundOn = on;
    $$('video[data-audio]').forEach(v => { v.muted = !soundOn; });
    $$('.snd').forEach(x => {
      x.innerHTML = soundOn ? I.sound : I.muted;
      x.setAttribute('aria-pressed', soundOn);
      x.setAttribute('aria-label', soundOn ? 'Desativar som' : 'Ativar som');
    });
  }

  function wire(root) {
    $$('.post', root).forEach(post => {
      const id = post.dataset.id;
      const p = postById(id);
      const sl = $('.slides', post);
      const n = sl.children.length;
      const badge = $('.badge', post);
      const dots = $$('.dots i', post);
      const pb = $('.nav.p', post), nb = $('.nav.n', post);
      const cur = () => Math.round(sl.scrollLeft / sl.clientWidth);
      const go = i => sl.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * sl.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });

      sl.addEventListener('scroll', () => {
        const i = cur();
        if (badge) badge.textContent = `${i + 1}/${n}`;
        dots.forEach((d, j) => d.classList.toggle('on', j === i));
        if (pb) { pb.hidden = i === 0; nb.hidden = i === n - 1; }
      }, { passive: true });
      pb?.addEventListener('click', () => go(cur() - 1));
      nb?.addEventListener('click', () => go(cur() + 1));
      sl.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(cur() + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur() - 1); }
      });

      $$('video', post).forEach(v => vio.observe(v));
      $$('.snd', post).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); setSound(!soundOn); }));

      const likeBtn = $('.like', post), lc = $('.lc', post);
      const setLike = on => {
        on ? liked.add(id) : liked.delete(id);
        store.set('liked', [...liked]);
        $$(`.post[data-id="${id}"]`).forEach(el => {
          const btn = $('.like', el);
          btn.classList.toggle('on', on);
          btn.setAttribute('aria-pressed', on);
          $('.lc', el).textContent = fmt(p.likes + (on ? 1 : 0));
        });
      };
      likeBtn.addEventListener('click', () => setLike(!liked.has(id)));

      // toque duplo curte; toque simples num vídeo pausa/continua
      let last = 0;
      sl.addEventListener('click', e => {
        if (e.target.closest('button')) return;
        const t = Date.now();
        if (t - last < 300) {
          setLike(true);
          const pop = $('.pop', post);
          pop.classList.remove('go'); void pop.offsetWidth; pop.classList.add('go');
          last = 0;
        } else {
          last = t;
          const v = e.target.closest('.slide')?.querySelector('video');
          if (v) setTimeout(() => { if (last === t) v.paused ? v.play().catch(() => {}) : v.pause(); }, 300);
        }
      });

      $('.more', post).addEventListener('click', e => e.target.closest('.cap').classList.add('open'));
      $('.cmt', post).addEventListener('click', () => toast('Comentários em breve'));
      $('.shr', post).addEventListener('click', async () => {
        const title = `HolyCrew · ${p.book.title} · ${p.when} (${p.ref})`;
        const url = location.href.split('#')[0] + '#' + p.book.id;
        try {
          if (navigator.share) { await navigator.share({ title, url }); return; }
          await navigator.clipboard.writeText(`${title} ${url}`);
          toast('Link copiado');
        } catch (err) {
          if (err?.name !== 'AbortError') toast('Não foi possível copiar o link');
        }
      });
    });

    $$('[data-jump]', root).forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      document.getElementById(a.dataset.jump)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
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
    vio.disconnect();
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
  const openDlg = name => { const d = dlg[name]; if (d && !d.open) { $$('video').forEach(v => v.pause()); d.showModal(); } };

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
    if (anyOpen() || Date.now() - store.get('doar_visto', 0) < DOAR_INTERVALO) return;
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

  updateStats();
  route(true);
})();
