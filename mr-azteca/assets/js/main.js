/* ============================================================
   MR AZTECA — interaction engine
   Lenis smooth scroll + GSAP ScrollTrigger
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Media map — final Seedance 2.0 footage (Higgsfield CDN) ----------
     To self-host: download these 5 files into assets/media/ and update the paths
     (see README.md). */
  const MEDIA = {
    hero:    'https://d8j0ntlcm91z4.cloudfront.net/user_3EyXMrtk5KB0eAp2roqslQ0YC7A/hf_20260710_163822_79d53409-18b4-40de-9682-b3d6857705d7.mp4',
    tacos:   'https://d8j0ntlcm91z4.cloudfront.net/user_3EyXMrtk5KB0eAp2roqslQ0YC7A/hf_20260710_163850_b9623e0c-0a3f-4afb-b3d7-81c034227f83.mp4',
    mole:    'https://d8j0ntlcm91z4.cloudfront.net/user_3EyXMrtk5KB0eAp2roqslQ0YC7A/hf_20260710_163917_0cae2fa7-dc61-4350-87f9-69945b45eabb.mp4',
    marg:    'https://d8j0ntlcm91z4.cloudfront.net/user_3EyXMrtk5KB0eAp2roqslQ0YC7A/hf_20260710_163944_05a75b62-2695-4439-ab0e-b52151b925bd.mp4',
    churros: 'https://d8j0ntlcm91z4.cloudfront.net/user_3EyXMrtk5KB0eAp2roqslQ0YC7A/hf_20260710_164010_9fc9fd8a-ef92-4005-9d9d-6343dd2c9354.mp4'
  };
  // dev hook: append ?testmedia to the URL to use local placeholder clips
  if (new URLSearchParams(location.search).has('testmedia')) {
    Object.keys(MEDIA).forEach(k => { MEDIA[k] = `assets/media/test-${k}.webm`; });
  }

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOUCH   = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const DESKTOP = () => window.matchMedia('(min-width: 901px)').matches;

  const $  = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  /* ---------- Assign video sources ---------- */
  $$('video[data-media]').forEach(v => {
    const key = v.dataset.media;
    if (MEDIA[key]) { v.src = MEDIA[key]; v.load(); }
  });

  /* ---------- Reduced motion: static, everything visible ---------- */
  if (REDUCED) {
    document.documentElement.classList.add('reduced');
    const loader = $('.loader'); if (loader) loader.remove();
    $$('video[data-media]').forEach(v => {
      v.muted = true; v.loop = true; v.setAttribute('playsinline', '');
      v.play().catch(() => {});
    });
    buildGarland();
    paintGarland(0);
    window.addEventListener('scroll', () => {
      const d = document.documentElement;
      paintGarland(d.scrollTop / (d.scrollHeight - d.clientHeight || 1));
    }, { passive: true });
    initNav(null);
    initForm();
    return; // no gsap timelines
  }

  /* ---------- GSAP + Lenis ---------- */
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  /* ---------- Papel picado garland (signature + scroll progress) ---------- */
  const FLAG_COLORS = ['#E4267C', '#FFB43A', '#0F8B8D', '#F2622E'];
  let flags = [];
  function buildGarland() {
    const holder = $('.garland'); if (!holder) return;
    const w = window.innerWidth;
    const fw = 46, gap = 10, n = Math.ceil(w / (fw + gap)) + 1;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} 54`);
    svg.setAttribute('preserveAspectRatio', 'none');
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', 0); line.setAttribute('x2', w);
    line.setAttribute('y1', 3); line.setAttribute('y2', 3);
    line.setAttribute('stroke', '#23101F'); line.setAttribute('stroke-width', 3);
    svg.appendChild(line);
    flags = [];
    for (let i = 0; i < n; i++) {
      const x = i * (fw + gap);
      const p = document.createElementNS(ns, 'path');
      // little banner with a papel-picado notch cut in the bottom
      p.setAttribute('d', `M${x} 3 h${fw} v30 l-${fw / 2 - 6} 6 -5 9 -6 -9 -${fw / 2 - 5} -6 Z`);
      p.setAttribute('class', 'flag');
      p.setAttribute('fill', 'rgba(255,243,220,0.16)');
      p.setAttribute('stroke', '#23101F');
      p.setAttribute('stroke-width', '2');
      p.dataset.color = FLAG_COLORS[i % FLAG_COLORS.length];
      svg.appendChild(p);
      flags.push(p);
    }
    holder.innerHTML = '';
    holder.appendChild(svg);
  }
  function paintGarland(progress) {
    if (!flags.length) return;
    const lit = Math.round(progress * flags.length);
    flags.forEach((f, i) => {
      f.setAttribute('fill', i < lit ? f.dataset.color : 'rgba(255,243,220,0.16)');
    });
  }
  buildGarland();
  let rebuildT;
  window.addEventListener('resize', () => {
    clearTimeout(rebuildT);
    rebuildT = setTimeout(() => { buildGarland(); ScrollTrigger.refresh(); }, 250);
  });

  ScrollTrigger.create({
    start: 0, end: () => ScrollTrigger.maxScroll(window),
    onUpdate: self => {
      paintGarland(self.progress);
      // sway with velocity
      const v = gsap.utils.clamp(-1, 1, self.getVelocity() / 3000);
      gsap.to('.garland svg', { skewX: v * 6, duration: 0.4, overwrite: 'auto' });
    }
  });

  /* ---------- Loader ---------- */
  const loader = $('.loader');
  const introTl = gsap.timeline({
    onComplete: () => { loader.remove(); ScrollTrigger.refresh(); }
  });
  introTl
    .to('.loader__word span', { y: 0, rotate: 0, opacity: 1, duration: 0.55, stagger: 0.05, ease: 'back.out(1.8)' })
    .to('.loader__sub', { opacity: 1, duration: 0.3 }, '-=0.2')
    .to(loader, { yPercent: -100, duration: 0.7, ease: 'power3.inOut', delay: 0.45 })
    .from('.nav', { y: -30, opacity: 0, duration: 0.5 }, '-=0.25')
    .from('.hero .eyebrow, .hero__title .w, .hero__tag, .hero__cta, .hero__cue', {
      y: 60, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out'
    }, '-=0.35');

  /* ---------- HERO — scroll-scrubbed cinema ---------- */
  const heroVideo = $('#heroVideo');
  const heroSection = $('.hero');

  function setupHeroScrub() {
    // video sync no-ops until metadata exists — choreography never waits on media
    let heroDur = 0;
    const syncVideo = p => {
      if (!heroDur) return;
      const t = p * heroDur;
      if (Math.abs((heroVideo.currentTime || 0) - t) > 0.03) heroVideo.currentTime = t;
    };
    const arm = () => {
      heroDur = heroVideo.duration || 8;
      heroVideo.currentTime = 0.001; // paint first frame
    };
    if (heroVideo.readyState >= 1) arm();
    else heroVideo.addEventListener('loadedmetadata', arm, { once: true });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: '+=100%',
        scrub: 0.7,
        pin: true,
        anticipatePin: 1,
        onUpdate: self => syncVideo(self.progress)
      }
    });
    tl.fromTo('.hero__media video', { scale: 1 }, { scale: 1.14, ease: 'none', duration: 1 }, 0)
      // title splits apart in 3D, then hands straight off to the next section
      .to('.hero__title .w1', { xPercent: -68, rotateY: 18, ease: 'none', duration: 0.55 }, 0)
      .to('.hero__title .w2', { xPercent: 68, rotateY: -18, ease: 'none', duration: 0.55 }, 0)
      .to('.hero .eyebrow, .hero__tag, .hero__cta, .hero__cue', { opacity: 0, y: -40, duration: 0.2 }, 0.02)
      .to('.hero__title', { opacity: 0, duration: 0.2 }, 0.45);
  }

  if (!TOUCH) {
    heroVideo.preload = 'auto';
    setupHeroScrub();
  } else {
    // touch devices: ambient loop + gentle parallax instead of scrub
    heroVideo.muted = true; heroVideo.loop = true; heroVideo.autoplay = true;
    heroVideo.setAttribute('playsinline', '');
    heroVideo.play().catch(() => {});
    // belt & braces: iOS Low Power Mode blocks autoplay until a gesture
    const kick = () => { if (heroVideo.paused) heroVideo.play().catch(() => {}); };
    ['touchstart', 'pointerdown', 'scroll'].forEach(ev =>
      window.addEventListener(ev, kick, { once: true, passive: true }));
    gsap.to('.hero__inner', {
      yPercent: -18, opacity: 0.25, ease: 'none',
      scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  /* ---------- Marquees — infinite + velocity skew ---------- */
  $$('.marquee').forEach(mq => {
    const track = $('.marquee__track', mq);
    const chunk = track.innerHTML;
    track.innerHTML = chunk + chunk + chunk; // 3 copies for seamless loop
    const flip = mq.classList.contains('marquee--flip');
    const loop = flip
      ? gsap.fromTo(track, { xPercent: -33.334 }, { xPercent: 0, ease: 'none', duration: 26, repeat: -1 })
      : gsap.fromTo(track, { xPercent: 0 }, { xPercent: -33.334, ease: 'none', duration: 26, repeat: -1 });
    ScrollTrigger.create({
      trigger: mq, start: 'top bottom', end: 'bottom top',
      onUpdate: self => {
        const v = self.getVelocity() / 900;
        loop.timeScale(gsap.utils.clamp(0.6, 4, 1 + Math.abs(v) * 0.4));
        gsap.to(track, { skewX: gsap.utils.clamp(-8, 8, v), duration: 0.3, overwrite: 'auto' });
      }
    });
  });

  /* ---------- Generic reveals ---------- */
  $$('[data-reveal]').forEach(el => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1, ease: 'power3.out',
      delay: parseFloat(el.dataset.delay || 0),
      scrollTrigger: { trigger: el, start: 'top 86%' }
    });
  });

  /* ---------- Manifesto: line masks + sticker parallax ---------- */
  $$('.cuisine .h2 .line > span').forEach((sp, i) => {
    gsap.from(sp, {
      yPercent: 110, duration: 1, ease: 'power4.out', delay: i * 0.09,
      scrollTrigger: { trigger: '.cuisine .h2', start: 'top 82%' }
    });
  });
  const stickerDepth = { '.st-chili': -80, '.st-lime': 60, '.st-sun': -50, '.st-cactus': 90 };
  Object.entries(stickerDepth).forEach(([sel, dist]) => {
    gsap.fromTo(sel, { y: -dist }, {
      y: dist, ease: 'none',
      scrollTrigger: { trigger: '.cuisine', start: 'top bottom', end: 'bottom top', scrub: 1 }
    });
    gsap.from(sel, {
      scale: 0, rotation: '+=20', duration: 0.9, ease: 'back.out(2)',
      scrollTrigger: { trigger: '.cuisine__stickers', start: 'top 80%' }
    });
  });

  /* ---------- Le Goût — pinned horizontal journey (desktop) ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const track = $('.gout__track');
    const panels = $$('.panel');
    const dots = $$('.gout__progress i');
    const dist = () => track.scrollWidth - window.innerWidth;

    const horiz = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.gout__viewport',
        start: 'top top',
        end: () => '+=' + dist() * 1.15,
        pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: self => {
          const idx = Math.min(panels.length - 1, Math.floor(self.progress * panels.length));
          dots.forEach((d, i) => d.classList.toggle('on', i <= idx));
        }
      }
    });

    panels.forEach(p => {
      // inner media parallax against the horizontal drag
      gsap.fromTo($('.panel__media video', p), { xPercent: -6 }, {
        xPercent: 6, ease: 'none',
        scrollTrigger: { trigger: p, containerAnimation: horiz, start: 'left right', end: 'right left', scrub: true }
      });
      // dish title swings in from 3D
      gsap.from($('.panel__title', p), {
        rotateY: 45, xPercent: 22, opacity: 0, transformOrigin: 'left center',
        ease: 'power3.out', duration: 1,
        scrollTrigger: { trigger: p, containerAnimation: horiz, start: 'left 62%' }
      });
      gsap.from($$('.panel__num, .panel__desc, .chip', p), {
        y: 40, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out',
        scrollTrigger: { trigger: p, containerAnimation: horiz, start: 'left 55%' }
      });
    });
    return () => {};
  });

  mm.add('(max-width: 900px)', () => {
    $$('.panel').forEach(p => {
      gsap.from(p, {
        clipPath: 'inset(12% 6% 12% 6% round 26px)', duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: p, start: 'top 75%' }
      });
      gsap.fromTo($('.panel__media video', p), { yPercent: -8 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gsap.from($$('.panel__title, .panel__desc, .chip', p), {
        y: 36, opacity: 0, stagger: 0.06, duration: 0.7,
        scrollTrigger: { trigger: p, start: 'top 62%' }
      });
    });
    return () => {};
  });

  /* ---------- Menu cards stagger ---------- */
  gsap.from('.mcat', {
    y: 70, opacity: 0, rotate: () => gsap.utils.random(-2.5, 2.5),
    duration: 0.9, stagger: 0.12, ease: 'power3.out',
    scrollTrigger: { trigger: '.menu__grid', start: 'top 80%' }
  });

  /* ---------- Ambient loop videos: play only in view ---------- */
  const loops = $$('video.loop-video');
  loops.forEach(v => { v.muted = true; v.loop = true; v.setAttribute('playsinline', ''); });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
  }, { threshold: 0.15 });
  loops.forEach(v => io.observe(v));

  /* ---------- Footer big word drift ---------- */
  gsap.fromTo('.footer__big', { xPercent: 4 }, {
    xPercent: -4, ease: 'none',
    scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 1 }
  });

  /* ---------- Cursor ---------- */
  if (!TOUCH) {
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    const qx = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' });
    const qy = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' });
    window.addEventListener('pointermove', e => {
      gsap.set(dot, { x: e.clientX, y: e.clientY });
      qx(e.clientX); qy(e.clientY);
    });
    $$('a, button, input, select, .mcat').forEach(el => {
      el.addEventListener('pointerenter', () => ring.classList.add('is-hover'));
      el.addEventListener('pointerleave', () => ring.classList.remove('is-hover'));
    });
  }

  initNav(lenis);
  initForm();

  /* ============================================================ */
  function initNav(lenisInstance) {
    const nav = $('.nav');
    const setSolid = () => nav.classList.toggle('is-solid', window.scrollY > 40);
    window.addEventListener('scroll', setSolid, { passive: true });
    setSolid();

    const burger = $('.burger'), mnav = $('.mnav');
    const closeMenu = () => {
      burger.classList.remove('is-open');
      mnav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      if (lenisInstance) lenisInstance.start();
    };
    burger.addEventListener('click', () => {
      const open = !mnav.classList.contains('is-open');
      burger.classList.toggle('is-open', open);
      mnav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      if (lenisInstance) open ? lenisInstance.stop() : lenisInstance.start();
    });

    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const target = $(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        closeMenu();
        if (lenisInstance) lenisInstance.scrollTo(target, { offset: -20, duration: 1.4 });
        else target.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function initForm() {
    const form = $('#resaForm'); if (!form) return;
    const date = $('#f-date');
    const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    date.min = today.toISOString().split('T')[0];

    const count = $('#f-count');
    $$('.stepper button').forEach(b => b.addEventListener('click', () => {
      const v = parseInt(count.value || '2', 10) + (b.dataset.dir === 'up' ? 1 : -1);
      count.value = Math.min(8, Math.max(1, v));
    }));

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const name = $('#f-name').value.trim().split(' ')[0] || 'amigo';
      const d = new Date(date.value + 'T12:00:00');
      const dateStr = d.toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' });
      $('#doneMsg').textContent =
        `Votre demande pour ${count.value} ${count.value > 1 ? 'personnes' : 'personne'} le ${dateStr} à ${$('#f-time').value} est envoyée. On vous confirme par courriel très vite, ${name}.`;
      const done = $('.ticket__done');
      done.classList.add('is-on');
      done.focus();
    });
  }
})();
