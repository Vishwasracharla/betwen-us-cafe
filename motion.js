/* Betwēn Us: menu tabs always work; everything below the reduced-motion check is the scroll show. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  let lenis = null;

  /* ---------- menu tabs (always) ---------- */
  const menu = $('.menu');
  const panels = $$('.mp');
  const tabs = $('.tabs');
  if (menu && tabs && panels.length) {
    menu.classList.add('has-tabs');
    const btns = panels.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab'; b.role = 'tab'; b.textContent = p.dataset.name;
      b.id = `tab-${i}`; b.setAttribute('aria-controls', `mp-${i}`); b.setAttribute('aria-selected', 'false'); b.tabIndex = -1;
      p.id = `mp-${i}`; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
      tabs.appendChild(b); return b;
    });
    const showTab = (n, animate) => {
      btns.forEach((b, i) => { b.setAttribute('aria-selected', String(i === n)); b.tabIndex = i === n ? 0 : -1; });
      panels.forEach((p, i) => { p.hidden = i !== n; });
      btns[n].scrollIntoView({ block: 'nearest', inline: 'center' });
      if (animate && window.gsap && !reduce) gsap.fromTo($$('li', panels[n]), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.025, ease: 'power3.out', clearProps: 'transform' });
      if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 50);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => showTab(i, true));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        showTab(n, true); btns[n].focus();
      });
    });
    showTab(0, false);
  }

  /* ---------- scroll show ---------- */
  if (reduce || !hasGsap) return;
  const root = document.documentElement;
  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);
  const small = () => innerWidth < 992;

  const mnav = $('#mnav');
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : $(id);
      if (el === null) return;
      e.preventDefault();
      if (mnav) mnav.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: id === '#top' ? 0 : -70, duration: 1.6, force: true });
    }));
    if (mnav) {
      mnav.addEventListener('toggle', () => (mnav.open ? lenis.stop() : lenis.start()));
      document.addEventListener('click', (e) => { if (mnav.open && !mnav.contains(e.target)) mnav.open = false; });
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && mnav.open) mnav.open = false; });
    }
  }

  // split headings into masked words (keeps <em> styling)
  const wrapWords = (node) => {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
          const o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true');
          const i = document.createElement('span'); i.textContent = w; o.appendChild(i); frag.appendChild(o);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) wrapWords(c);
    });
  };
  $$('.split').forEach((h) => { h.setAttribute('aria-label', h.textContent.trim().replace(/\s+/g, ' ')); wrapWords(h); });
  const mani = $('#mani');
  if (mani) mani.innerHTML = mani.textContent.trim().split(/\s+/).map((w) => `<span class="mw">${w}</span>`).join(' ');
  gsap.set('.split .w > span, .hw i, .fw i', { y: 0, yPercent: 115 });

  gsap.to('.bar', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  $$('.split').forEach((h) => {
    gsap.to($$('.w > span', h), { yPercent: 0, duration: 1.2, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* ----- preloader: a checkerboard of tiles that dissolves from the centre ----- */
  const pre = $('.pre'), grid = $('.pre__grid');
  const size = small() ? 64 : 96;
  const cols = Math.ceil(innerWidth / size), rows = Math.ceil(innerHeight / size);
  grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  grid.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const b = document.createElement('b'); if ((r + c) % 2) b.className = 'l'; grid.appendChild(b); }
  const cells = $$('b', grid);
  const n = { v: 0 }; const numEl = $('#preN');
  const heroIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hw--a i', { yPercent: 0, duration: 1.2, stagger: 0.06 }, 0)
      .to('.hw--b i', { yPercent: 0, duration: 1.2, stagger: 0.08 }, 0.25)
      .fromTo('.hero__frame', { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.5, ease: 'expo.out' }, 0.1)
      .fromTo('.hero__frame img', { scale: 1.45 }, { scale: 1.05, duration: 2, ease: 'power3.out' }, 0.1)
      .fromTo('.stamp', { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 1.2, ease: 'back.out(1.4)' }, 0.8)
      .fromTo(['.hero__sub', '.hero__hint'], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.9);
    tl.call(() => { $('.hero__frame').style.clipPath = 'none'; });
  };
  const done = () => { if (lenis) lenis.start(); pre.style.display = 'none'; ScrollTrigger.refresh(); };
  gsap.timeline({ onComplete: done })
    .to(n, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => { numEl.textContent = Math.round(n.v); } })
    .to('.pre__core', { opacity: 0, scale: 0.92, duration: 0.4, ease: 'power2.in' })
    .to(cells, { scale: 0, rotation: (i) => (i % 2 ? 90 : -90), duration: 0.7, ease: 'power3.inOut', stagger: { grid: [rows, cols], from: 'center', amount: 0.9 } }, '>-0.05')
    .call(heroIntro, null, '<0.35');

  /* ----- hero: "betwēn" and "us" part, the room opens between them ----- */
  const frame = $('.hero__frame'), fin = $('.frame__in'), stage = $('.hero__stage');
  const cover = () => Math.max(innerWidth / frame.offsetWidth, innerHeight / frame.offsetHeight) * 1.03;
  const dy = () => { const f = frame.getBoundingClientRect(), s = stage.getBoundingClientRect(); return (s.top + s.height / 2) - (f.top - gsap.getProperty(frame, 'y') + f.height / 2); };
  const hero = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: () => '+=' + Math.round(innerHeight * (small() ? 1.15 : 1.3)), pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true },
  });
  hero.to('.hw--a', { yPercent: -230, x: () => (small() ? -20 : -innerWidth * 0.12), duration: 0.6 }, 0)
    .to('.hw--b', { yPercent: 230, x: () => (small() ? 20 : innerWidth * 0.12), duration: 0.6 }, 0)
    .to(['.stamp', '.hero__sub', '.hero__hint'], { opacity: 0, duration: 0.3 }, 0)
    .to(frame, { scale: cover, y: dy, duration: 1 }, 0.05)
    .to(fin, { '--n': '0px', duration: 0.8 }, 0.2)
    .to('.hero__frame img', { scale: 1, duration: 1 }, 0)
    .to('.hero__veil', { opacity: 1, duration: 0.4 }, 0.6)
    .fromTo('.hero__line', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.4 }, 0.7)
    .to({}, { duration: 0.35 });

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cur = $('.cursor');
    const mx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' }), my = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
    addEventListener('pointermove', (e) => { mx(e.clientX); my(e.clientY); });
    $$('a, button, summary').forEach((el) => { el.addEventListener('pointerenter', () => cur.classList.add('is-big')); el.addEventListener('pointerleave', () => cur.classList.remove('is-big')); });
    $$('.nav__cta, .visit .btn--wine').forEach((b) => {
      const bx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), by = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * 0.3); by((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener('pointerleave', () => { bx(0); by(0); });
    });
    // plate cards tilt toward the pointer
    $$('.card').forEach((c) => {
      const img = $('.card__img', c);
      const rx = gsap.quickTo(img, 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(img, 'rotationY', { duration: 0.6, ease: 'power3' });
      gsap.set(img, { transformPerspective: 900 });
      c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 8); });
      c.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  /* ----- ticker: drifts, speeds up with scroll ----- */
  const track = $('.ticker__track');
  let tx = 0, boost = 0;
  ScrollTrigger.create({ onUpdate: (s) => { boost = gsap.utils.clamp(-16, 16, s.getVelocity() / 130); } });
  gsap.ticker.add(() => {
    boost *= 0.92; tx -= 0.8 + Math.abs(boost);
    const half = track.scrollWidth / 2;
    if (tx <= -half) tx += half;
    gsap.set(track, { x: tx });
  });

  /* ----- manifesto: the words light up ----- */
  gsap.fromTo('.mw', { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: '.mani__text', start: 'top 82%', end: 'bottom 52%', scrub: true } });

  /* ----- checker ribbons: two rows of tiles slide against each other ----- */
  $$('.ribbon').forEach((r) => {
    const a = $('.ribbon__row--a', r), b = $('.ribbon__row--b', r);
    const d = small() ? 420 : 900;
    gsap.fromTo(a, { backgroundPositionX: 0 }, { backgroundPositionX: d, ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo(b, { backgroundPositionX: 0 }, { backgroundPositionX: -d, ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ----- the room: horizontal reel ----- */
  const reel = $('.reel'), rtrack = $('.reel__track');
  reel.classList.add('is-pinned');
  const dist = () => Math.max(0, rtrack.scrollWidth - innerWidth + 24);
  const pEls = $$('.panel');
  const rn = $('#reelN');
  const slide = gsap.to(rtrack, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: reel, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (s) => { rn.textContent = String(Math.min(pEls.length, Math.round(s.progress * (pEls.length - 1)) + 1)).padStart(2, '0'); } },
  });
  const skew = gsap.quickTo(pEls, 'skewY', { duration: 0.5, ease: 'power3' });
  ScrollTrigger.create({ trigger: reel, start: 'top top', end: () => '+=' + dist(), onUpdate: (s) => skew(gsap.utils.clamp(-6, 6, s.getVelocity() / -260)), onLeave: () => skew(0), onLeaveBack: () => skew(0) });
  pEls.forEach((p) => {
    gsap.fromTo($('img', p), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
    gsap.fromTo(p, { rotation: 2.5, y: 30 }, { rotation: 0, y: 0, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 105%', end: 'left 60%', scrub: true } });
  });

  /* ----- say it with a drink: a text conversation that answers in drinks ----- */
  const talk = $('.talk');
  if (talk) {
    talk.classList.add('is-pinned');
    const view = $('.chat__view'), chat = $('.chat');
    const msgs = $$('.msg', chat), names = $$('.now__name span');
    gsap.set(msgs, { opacity: 0, y: 36, scale: 0.9 });
    gsap.set(names, { opacity: 0, y: 0, yPercent: 60 });
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: talk, start: 'top top', end: () => '+=' + Math.round(innerHeight * (small() ? 3.4 : 3)), pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
    });
    const pop = { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(1.5)' };
    const follow = (m) => () => -Math.max(0, m.offsetTop + m.offsetHeight - view.clientHeight + 14);
    for (let i = 0; i < 5; i++) {
      const you = msgs[i * 2], bar = msgs[i * 2 + 1], t = i * 1;
      tl.to(you, pop, t).to(chat, { y: follow(you), duration: 0.3 }, t)
        .to(bar, pop, t + 0.4).to(chat, { y: follow(bar), duration: 0.3 }, t + 0.4);
      if (names[i]) {
        if (i > 0) tl.to(names[i - 1], { opacity: 0, yPercent: -60, duration: 0.25 }, t + 0.3);
        tl.to(names[i], { opacity: 1, yPercent: 0, duration: 0.3 }, t + 0.45);
      }
    }
    tl.to('.now__img', { rotation: 9, scale: 1.08, duration: 5 }, 0).to({}, { duration: 0.4 });
  }

  /* ----- plates ----- */
  $$('.card').forEach((c, i) => {
    gsap.from(c, { y: 90, opacity: 0, rotation: i % 2 ? 3 : -3, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } });
    gsap.fromTo($('.card__img img', c), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ----- menu ----- */
  gsap.from('.menu__lead, .tabs', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.menu__lead', start: 'top 90%' } });
  gsap.from($$('.mp:not([hidden]) li').slice(0, 14), { y: 24, opacity: 0, duration: 0.8, stagger: 0.04, ease: 'power3.out', scrollTrigger: { trigger: '.panels', start: 'top 85%' } });

  /* ----- visit + footer ----- */
  gsap.from('.visit__col > *, .facts > div', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.visit__grid', start: 'top 85%' } });
  gsap.to('.fw i', { yPercent: 0, duration: 1.3, stagger: 0.07, ease: 'power4.out', scrollTrigger: { trigger: '.foot__word', start: 'top 92%' } });

  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  $$('img').forEach((i) => { if (!i.complete) i.addEventListener('load', refresh, { once: true }); });
})();
