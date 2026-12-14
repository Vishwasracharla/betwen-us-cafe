/* Betwen Us motion: Lenis smooth scroll + GSAP ScrollTrigger scenes.
   Everything is visible without this file; it only adds motion. */
(() => {
  const root = document.documentElement;

  // today's hours, always
  const day = new Date().getDay();
  document.querySelectorAll('#hours > div[data-d]').forEach((r) => {
    if (r.dataset.d.split(',').includes(String(day))) r.querySelector('dd').classList.add('today');
  });

  // menu index follows the page, always
  const links = [...document.querySelectorAll('.book__index a')];
  const secs = [...document.querySelectorAll('[data-sec]')];
  const setOn = (id) => links.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + id));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setOn(e.target.id); }), { rootMargin: '-30% 0px -60% 0px' });
    secs.forEach((s) => io.observe(s));
  }

  // mobile menu sheet closes on link or Escape
  const sheet = document.getElementById('menu-sheet');
  if (sheet) {
    sheet.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { sheet.open = false; }));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet.open) { sheet.open = false; sheet.querySelector('summary').focus(); } });
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  // smooth scroll
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -76, duration: 1.4 });
    }));
  }

  // nav hides on the way down, returns on the way up
  const nav = document.getElementById('nav');
  let last = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('is-solid', y > 40);
      nav.classList.toggle('is-hidden', y > 400 && y > last);
      last = y;
    },
  });

  // hero: headline rises word by word, the arch opens, plates float at their own speed
  const h1 = document.querySelector('.hero h1');
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .from('.hero h1 .w > span', { yPercent: 115, duration: 1.2, stagger: 0.09 })
    .from('.arch', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 32px 32px)', duration: 1.5, ease: 'expo.out' }, 0.1)
    .from('.disc', { scale: 0.3, opacity: 0, duration: 1.4 }, 0.2)
    .from('.orb', { scale: 0, rotate: -45, duration: 1.1, stagger: 0.15, ease: 'back.out(1.6)' }, 0.8)
    .from(['.hero__sub', '.hero .actions', '.cue'], { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.45);

  const heroScrub = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.arch img', { yPercent: 10, scale: 1.12, ease: 'none', scrollTrigger: heroScrub });
  gsap.to('.orb--1', { y: -140, ease: 'none', scrollTrigger: heroScrub });
  gsap.to('.orb--2', { y: 90, ease: 'none', scrollTrigger: heroScrub });
  gsap.to('.disc', { y: 120, rotate: 40, ease: 'none', scrollTrigger: heroScrub });
  gsap.to('.hero .container > div:first-child', { yPercent: -14, opacity: 0.2, ease: 'none', scrollTrigger: heroScrub });

  // the pinned stage: each panel is a curtain pulled over the last
  const panels = gsap.utils.toArray('.panel');
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.pause', start: 'top top', end: () => '+=' + (panels.length - 1) * 110 + '%', pin: '.pause__stage', scrub: 0.8, anticipatePin: 1 },
  });
  const settle = (p) => {
    tl.from(p.querySelectorAll('.frame img'), { scale: 1.3, duration: 1 }, '<')
      .from(p.querySelectorAll('h2, p, li'), { y: 60, opacity: 0, stagger: 0.04, duration: 0.8, ease: 'power3.out' }, '<0.25');
  };
  panels.slice(1).forEach((p, i) => {
    tl.to(p, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, i === 0 ? 0.25 : '>0.25');
    settle(p);
  });
  tl.to({}, { duration: 0.25 });

  // statement: words light up as you read
  const say = document.getElementById('say');
  say.innerHTML = say.textContent.trim().split(/\s+/).map((w) => `<span class="word">${w}</span>`).join(' ');
  gsap.to('#say .word', { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 70%', end: 'bottom 50%', scrub: true } });

  // coolers: each card sinks and shrinks as the next arrives
  const cards = gsap.utils.toArray('.cool');
  cards.forEach((c, i) => {
    if (i === cards.length - 1) return;
    gsap.to(c, { scale: 0.92, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 90%', end: 'top 25%', scrub: true } });
  });
  gsap.from('.coolers__head > *', { y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.coolers__head', start: 'top 85%' } });

  // snaps drift at different speeds
  gsap.utils.toArray('.snap').forEach((s, i) => {
    gsap.fromTo(s, { y: 80 + i * 30 }, { y: -80 - i * 20, ease: 'none', scrollTrigger: { trigger: '.snaps', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // menu sections settle in
  gsap.utils.toArray('.book__sec').forEach((s) => {
    gsap.from(s.querySelectorAll('h3, h4, li'), { y: 28, opacity: 0, stagger: 0.015, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 80%' } });
  });

  // room: the window opens, the photo drifts
  gsap.fromTo('.room > .frame', { clipPath: 'inset(16% 10% 16% 10% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.room', start: 'top 85%', end: 'top 5%', scrub: true } });
  gsap.fromTo('.room img', { yPercent: -10, scale: 1.2 }, { yPercent: 6, scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.room', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.room h2, .room li', { y: 50, opacity: 0, stagger: 0.05, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.room h2', start: 'top 90%' } });

  // voices slide sideways with the scroll
  const row = document.querySelector('.voices__row');
  const shift = () => Math.max(0, row.scrollWidth - document.documentElement.clientWidth);
  gsap.fromTo(row, { x: 0 }, { x: () => -shift(), ease: 'none', scrollTrigger: { trigger: '.voices', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });

  // visit and footer
  gsap.from('.visit .container > *', { y: 60, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.visit', start: 'top 75%' } });
  gsap.from('.footer__big span', { yPercent: 100, opacity: 0, stagger: 0.07, ease: 'power4.out', duration: 1.2, scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
