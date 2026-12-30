/* WURA send — Mouvement (v6, 20/11/2026), même grammaire que wura-pay.com.
   Chargé APRÈS l'affichage (événement load) : GSAP, ScrollTrigger, SplitText et Lenis sont
   servis depuis /vendor (aucun CDN tiers). Jamais chargé si « réduire les animations ».
   Tout ce qui est déjà visible le reste ; seuls les blocs pas encore apparus sont animés.
   Bilingue : l'i18n remplace le texte des titres (textContent) — un titre découpé redevient
   simplement du texte visible, sans casse. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const load = (src) =>
    new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = rej;
      document.head.appendChild(s);
    });

  const start = () =>
    load('/vendor/gsap.min.js')
      .then(() => Promise.all([load('/vendor/ScrollTrigger.min.js'), load('/vendor/SplitText.min.js'), load('/vendor/lenis.min.js')]))
      .then(run)
      .catch(() => {});

  if (document.readyState === 'complete') setTimeout(start, 150);
  else window.addEventListener('load', () => setTimeout(start, 150), { once: true });

  function run() {
    const { gsap, ScrollTrigger, SplitText, Lenis } = window;
    if (!gsap || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);

    const fine = window.matchMedia('(pointer: fine)').matches;
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const shown = (el) => el.classList.contains('in');
    const CLEAR = 'transform,opacity,filter';

    /* Défilement fluide (souris / trackpad ; tactile = natif). */
    if (fine && Lenis) {
      const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -80 } });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    /* En-têtes de section : sur-titre, titre mot par mot (flou → net), chapeau. */
    $$('.section-head.reveal, .final-cta-inner.reveal').forEach((head) => {
      if (shown(head)) return;
      head.classList.remove('reveal');
      const h2 = head.querySelector('h2');
      const others = $$(':scope > :not(h2)', head);
      const tl = gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 86%', once: true } });
      if (others.length) tl.from(others, { y: 26, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12, clearProps: CLEAR }, 0);
      if (h2 && SplitText) {
        const split = SplitText.create(h2, { type: 'words', wordsClass: 'w' });
        tl.from(split.words, { yPercent: 70, opacity: 0, filter: 'blur(10px)', rotate: 3, duration: 1.05, ease: 'expo.out', stagger: 0.05, clearProps: CLEAR }, 0.05);
      }
    });

    /* Plaques de verre : remontée légère, décalée, par groupe. */
    ['.step-card', '.adv-card', '.coverage-card'].forEach((sel) => {
      const items = $$(sel);
      if (!items.length || items.some(shown)) return;
      items.forEach((i) => i.classList.remove('reveal'));
      items.forEach((el, i) =>
        gsap.from(el, { y: 46, opacity: 0, duration: 1, ease: 'expo.out', delay: (i % 4) * 0.06, scrollTrigger: { trigger: el, start: 'top 92%', once: true }, clearProps: CLEAR })
      );
    });

    /* Objets 3D : ils arrivent couchés puis se redressent face à vous. */
    $$('[data-obj]').forEach((el) => {
      const small = el.closest('.step-card, .adv-card, .coverage-card, .final-cta-inner');
      gsap.fromTo(
        el,
        { transformPerspective: 1100, rotationX: 26, rotationY: small ? 0 : -24, y: small ? 40 : 80, scale: 0.82 },
        { rotationX: 0, rotationY: 0, y: 0, scale: 1, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 102%', end: 'top 45%', scrub: 0.8 } }
      );
    });

    /* Objet du haut : il suit la souris et s'éloigne doucement au défilement. */
    const top3d = document.querySelector('.hero-obj');
    if (top3d) {
      gsap.to(top3d, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: top3d, start: 'top 20%', end: 'bottom top', scrub: 0.8 } });
      if (fine) {
        gsap.set(top3d, { transformPerspective: 1100 });
        const rx = gsap.quickTo(top3d, 'rotationX', { duration: 0.9, ease: 'power3' });
        const ry = gsap.quickTo(top3d, 'rotationY', { duration: 0.9, ease: 'power3' });
        window.addEventListener('pointermove', (e) => { ry((e.clientX / window.innerWidth - 0.5) * 20); rx((0.5 - e.clientY / window.innerHeight) * 14); }, { passive: true });
      }
    }

    /* Taux : la carte et l'encadré arrivent de part et d'autre. */
    [['.rate-card', -70], ['.rate-aside', 70], ['.card-copy', -50]].forEach(([sel, x]) => {
      $$(sel).forEach((el) => {
        if (shown(el) || !el.classList.contains('reveal')) return;
        el.classList.remove('reveal');
        gsap.from(el, { x, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true }, clearProps: CLEAR });
      });
    });

    /* Bas de page : les badges des stores sautent en place. */
    $$('.app-badges').forEach((b) => {
      gsap.from(b.children, { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: b, start: 'top 90%', once: true }, clearProps: CLEAR });
    });

    window.addEventListener('load', () => ScrollTrigger.refresh());
    setTimeout(() => ScrollTrigger.refresh(), 800);
  }
})();
