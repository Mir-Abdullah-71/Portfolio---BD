/* ==========================================================================
   Abdullah Imran — Portfolio · script.js
   Vanilla JS, no dependencies.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIG — edit these. Leave a social URL empty to keep it hidden.
  ------------------------------------------------------------------ */
  const CONFIG = {
    email: 'abdullahmran96@gmail.com',
    linkedin: '',  // e.g. 'https://www.linkedin.com/in/your-handle'
    github: ''     // e.g. 'https://github.com/your-handle'
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const body = document.body;
  const html = document.documentElement;

  /* ------------------------------------------------------------------
     1. Loader
  ------------------------------------------------------------------ */
  const loader = $('#loader');
  const loaderBar = $('#loaderBar');
  const loaderCount = $('#loaderCount');

  function finishLoading() {
    if (!body.classList.contains('is-loading')) return;
    loader.classList.add('is-done');
    body.classList.remove('is-loading');
    body.classList.add('loaded');
    window.scrollTo(0, 0);
    setTimeout(() => loader.remove(), 1400);
  }

  function runLoader() {
    if (prefersReduced) { finishLoading(); return; }
    const duration = 1500;
    const start = performance.now();
    const tick = now => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      loaderBar.style.transform = `scaleX(${eased})`;
      loaderCount.textContent = Math.round(eased * 100);
      if (t < 1) requestAnimationFrame(tick);
      else setTimeout(finishLoading, 250);
    };
    requestAnimationFrame(tick);
  }

  if (history.scrollRestoration) history.scrollRestoration = 'manual';
  runLoader();
  setTimeout(finishLoading, 4000); // safety net

  /* ------------------------------------------------------------------
     2. Header: scrolled state, hide on scroll down, progress bar
  ------------------------------------------------------------------ */
  const header = $('#header');
  const progress = $('#progress');
  const backtop = $('#backtop');
  const backtopFg = $('#backtopFg');
  let lastY = 0;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 30);
    if (!body.classList.contains('menu-open')) {
      header.classList.toggle('is-hidden', y > lastY && y > 400);
    }
    const ratio = max > 0 ? y / max : 0;
    progress.style.transform = `scaleX(${ratio})`;
    backtop.classList.toggle('is-show', y > 700);
    backtopFg.style.strokeDashoffset = String(100 - ratio * 100);
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Show header again when keyboard focus lands in it
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  /* ------------------------------------------------------------------
     3. Mobile navigation
  ------------------------------------------------------------------ */
  const burger = $('#burger');
  const nav = $('#nav');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) header.classList.remove('is-hidden');
  }
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ------------------------------------------------------------------
     4. Smooth scrolling for in-page anchors (with reduced-motion respect)
  ------------------------------------------------------------------ */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', id);
    });
  });

  /* ------------------------------------------------------------------
     5. Scroll spy
  ------------------------------------------------------------------ */
  const spyLinks = $$('[data-spy]');
  const spyMap = new Map(spyLinks.map(l => [l.dataset.spy, l]));
  const spyObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        spyLinks.forEach(l => l.classList.remove('is-active'));
        const link = spyMap.get(entry.target.id);
        if (link) link.classList.add('is-active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  spyMap.forEach((_, id) => { const s = document.getElementById(id); if (s) spyObserver.observe(s); });

  /* ------------------------------------------------------------------
     6. Reveal on scroll (staggered via --i) + counters
  ------------------------------------------------------------------ */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (prefersReduced) { el.textContent = target.toFixed(decimals); return; }
    const duration = 1600;
    const start = performance.now();
    const step = now => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    };
    requestAnimationFrame(step);
  }

  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('is-in');
      $$('[data-count]', el).forEach(animateCount);
      // Clear stagger delay once revealed so hover transitions stay snappy
      const i = parseInt(getComputedStyle(el).getPropertyValue('--i') || '0', 10) || 0;
      setTimeout(() => { el.style.transitionDelay = '0s'; }, 1000 + i * 90);
      obs.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => revealObserver.observe(el));

  /* ------------------------------------------------------------------
     7. Hero role rotator
  ------------------------------------------------------------------ */
  const words = $$('.rotator__word');
  if (words.length > 1 && !prefersReduced) {
    let idx = 0;
    const rotator = $('#rotator');
    // size container to the longest word so layout never jumps
    const longest = words.reduce((a, b) => (a.textContent.length > b.textContent.length ? a : b));
    rotator.style.minWidth = `${longest.textContent.length * 0.62}em`;
    setInterval(() => {
      const current = words[idx];
      idx = (idx + 1) % words.length;
      const next = words[idx];
      current.classList.remove('is-active');
      current.classList.add('is-leaving');
      next.classList.remove('is-leaving');
      next.classList.add('is-active');
      setTimeout(() => {
        current.classList.remove('is-leaving');
      }, 750);
    }, 2600);
  }

  /* ------------------------------------------------------------------
     8. Custom cursor (desktop / fine pointer only)
  ------------------------------------------------------------------ */
  if (canHover && !prefersReduced) {
    html.classList.add('has-cursor');
    const dot = $('#cursorDot');
    const ring = $('#cursorRing');
    const label = $('#cursorLabel');
    let mx = -100, my = -100, rx = -100, ry = -100;

    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
    }, { passive: true });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();

    const hoverSel = 'a, button, .card, .tool, .tags li, .bento__item, .check, .step, input, textarea';
    document.addEventListener('mouseover', e => {
      const t = e.target.closest(hoverSel);
      if (!t) return;
      const text = t.dataset.cursor;
      if (text) { label.textContent = text; ring.classList.add('is-label'); }
      else ring.classList.add('is-hover');
    });
    document.addEventListener('mouseout', e => {
      const t = e.target.closest(hoverSel);
      if (!t) return;
      ring.classList.remove('is-hover', 'is-label');
    });
    document.addEventListener('mousedown', () => ring.classList.add('is-down'));
    document.addEventListener('mouseup', () => ring.classList.remove('is-down'));
    document.addEventListener('mouseleave', () => { dot.style.opacity = 0; ring.style.opacity = 0; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = 1; ring.style.opacity = 1; });
  }

  /* ------------------------------------------------------------------
     9. Magnetic buttons
  ------------------------------------------------------------------ */
  if (canHover && !prefersReduced) {
    $$('[data-magnetic]').forEach(el => {
      const strength = 0.32;
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * strength;
        const y = (e.clientY - (r.top + r.height / 2)) * strength;
        el.style.setProperty('--bx', `${x}px`);
        el.style.setProperty('--by', `${y}px`);
      });
      el.addEventListener('mouseleave', () => {
        el.style.setProperty('--bx', '0px');
        el.style.setProperty('--by', '0px');
      });
    });
  }

  /* ------------------------------------------------------------------
     10. Card spotlight + hero parallax
  ------------------------------------------------------------------ */
  if (canHover) {
    $$('.card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });

    const viz = $('.portrait');
    const hero = $('.hero');
    if (viz && hero && !prefersReduced) {
      hero.addEventListener('mousemove', e => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        viz.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      hero.addEventListener('mouseleave', () => { viz.style.transform = ''; });
    }
  }

  // Keyboard users: mirror hover spotlight on focus
  $$('.card').forEach(card => {
    card.addEventListener('focus', () => {
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '30%');
    });
  });

  /* ------------------------------------------------------------------
     11. Tool icons (Simple Icons CDN, graceful monogram fallback)
  ------------------------------------------------------------------ */
  $$('.tool').forEach(tool => {
    const slot = $('.tool__ico', tool);
    const slug = tool.dataset.icon;
    const fallback = tool.dataset.fallback || '•';
    const showFallback = () => { slot.innerHTML = ''; const b = document.createElement('b'); b.textContent = fallback; slot.appendChild(b); };
    if (!slug) { showFallback(); return; }
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.loading = 'lazy';
    img.src = `https://cdn.jsdelivr.net/npm/simple-icons@11/icons/${slug}.svg`;
    img.addEventListener('load', () => { slot.innerHTML = ''; slot.appendChild(img); });
    img.addEventListener('error', showFallback);
    showFallback(); // visible immediately, swapped when the real icon loads
  });

  /* ------------------------------------------------------------------
     12. Contact: socials, copy email, form
  ------------------------------------------------------------------ */
  const setSocial = (id, url) => {
    const a = document.getElementById(id);
    if (a && url) { a.href = url; a.hidden = false; }
  };
  setSocial('linkedinLink', CONFIG.linkedin);
  setSocial('githubLink', CONFIG.github);

  const copyBtn = $('#copyEmail');
  copyBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(CONFIG.email);
      } else {
        const ta = document.createElement('textarea');
        ta.value = CONFIG.email; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      copyBtn.classList.add('is-copied');
      showToast('Email address copied to clipboard');
      copyBtn.innerHTML = '<svg class="icon"><use href="#i-check"/></svg>';
      copyBtn.setAttribute('aria-label', 'Email copied');
      setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        copyBtn.innerHTML = '<svg class="icon"><use href="#i-copy"/></svg>';
        copyBtn.setAttribute('aria-label', 'Copy email address');
      }, 1800);
    } catch (_) {
      window.location.href = `mailto:${CONFIG.email}`;
    }
  });

  const form = $('#contactForm');
  const note = $('#formNote');
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validateField(input) {
    const wrap = input.closest('.field');
    const err = $('.field__err', wrap);
    let msg = '';
    const v = input.value.trim();
    if (input.required && !v) msg = 'This field is required.';
    else if (input.type === 'email' && !emailRe.test(v)) msg = 'Please enter a valid email address.';
    else if (input.name === 'message' && v.length < 10) msg = 'Please write a little more (at least 10 characters).';
    wrap.classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) err.textContent = msg;
    return !msg;
  }

  $$('input, textarea', form).forEach(input => {
    input.addEventListener('blur', () => { if (input.required || input.value) validateField(input); });
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('has-error')) validateField(input); });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = $$('input[required], textarea[required]', form);
    const results = fields.map(validateField);
    if (results.includes(false)) {
      note.textContent = 'Please fix the highlighted fields.';
      note.className = 'form__note is-err';
      const firstBad = fields.find(f => f.getAttribute('aria-invalid') === 'true');
      if (firstBad) firstBad.focus();
      return;
    }
    const data = new FormData(form);
    const name = data.get('name').toString().trim();
    const from = data.get('email').toString().trim();
    const subject = (data.get('subject') || '').toString().trim() || `Portfolio enquiry from ${name}`;
    const message = data.get('message').toString().trim();
    const bodyText = `${message}\n\n—\n${name}\n${from}`;
    const href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    note.textContent = 'Opening your email app… if nothing happens, email me directly at ' + CONFIG.email + '.';
    note.className = 'form__note is-ok';
    window.location.href = href;
  });

  /* ------------------------------------------------------------------
     13. Footer year
  ------------------------------------------------------------------ */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     14. Toast + back-to-top
  ------------------------------------------------------------------ */
  const toastEl = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
  }
  backtop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  /* ------------------------------------------------------------------
     15. Cursor spotlight (desktop)
  ------------------------------------------------------------------ */
  if (canHover && !prefersReduced) {
    const spot = $('#spotlight');
    window.addEventListener('mousemove', e => {
      spot.style.setProperty('--sx', `${e.clientX}px`);
      spot.style.setProperty('--sy', `${e.clientY}px`);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     16. Objection handler (tabs)
  ------------------------------------------------------------------ */
  const OBJECTIONS = [
    { tab: 'Not interested', quote: "I'm not interested.", steps: [
      ['Acknowledge', 'Respect the answer with no pushing. A calm tone keeps the door open.'],
      ['Clarify', 'Ask one light question to learn whether it is timing, relevance or the offer itself.'],
      ['Offer a low-pressure next step', 'Suggest something small, like a short follow-up or useful information, and let them decide.']
    ] },
    { tab: 'Send me an email', quote: 'Just send me an email.', steps: [
      ['Agree', 'Say yes. It shows respect for how they prefer to work.'],
      ['Tailor it', 'Ask what would make the email genuinely useful so it speaks to their priorities.'],
      ['Fix the follow-up', 'Confirm the best address and agree on a time to check back.']
    ] },
    { tab: 'Too expensive', quote: 'That sounds too expensive.', steps: [
      ['Pause on price', 'Avoid discounting first. A price objection often hides a question about value.'],
      ['Explore the comparison', 'Ask what they are comparing against and which outcomes matter most.'],
      ['Reframe on value', 'Connect the cost to the result they care about, and check the fit honestly.']
    ] },
    { tab: 'Already have a provider', quote: 'We already have a provider.', steps: [
      ['Respect the current setup', 'Never criticise what they use today.'],
      ['Ask what works', 'Learn what is working well and what they would like to improve.'],
      ['Offer a comparison', 'Position it as a no-pressure option to compare, not a demand to switch.']
    ] },
    { tab: 'Need to think', quote: 'I need to think about it.', steps: [
      ['Welcome it', 'Thinking it over is a good sign. Stay relaxed and helpful.'],
      ['Find the real question', 'Ask what exactly they want to think over, then address that directly.'],
      ['Agree the next date', 'Leave with a specific follow-up time so the conversation keeps moving.']
    ] }
  ];

  const otabs = $('#otabs');
  const oquote = $('#oquote');
  const osteps = $('#osteps');
  const opanel = $('#opanel');

  function renderObjection(i) {
    const o = OBJECTIONS[i];
    oquote.textContent = o.quote;
    osteps.innerHTML = '';
    o.steps.forEach(([title, text], k) => {
      const li = document.createElement('li');
      li.style.setProperty('--k', k);
      const wrap = document.createElement('div');
      const b = document.createElement('b'); b.textContent = title;
      const s = document.createElement('span'); s.textContent = text;
      wrap.append(b, s);
      li.appendChild(wrap);
      osteps.appendChild(li);
    });
    $$('.otab', otabs).forEach((t, idx) => {
      const active = idx === i;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
    });
    opanel.setAttribute('aria-labelledby', `otab-${i}`);
  }

  OBJECTIONS.forEach((o, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'otab';
    btn.id = `otab-${i}`;
    btn.setAttribute('role', 'tab');
    btn.textContent = o.tab;
    btn.addEventListener('click', () => renderObjection(i));
    btn.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + OBJECTIONS.length) % OBJECTIONS.length;
      renderObjection(next);
      $(`#otab-${next}`).focus();
    });
    otabs.appendChild(btn);
  });
  renderObjection(0);

  /* ------------------------------------------------------------------
     17. Lead qualification simulator
  ------------------------------------------------------------------ */
  const checks = $$('.check input');
  const gauge = $('#gauge');
  const gaugeFg = $('#gaugeFg');
  const scoreNum = $('#scoreNum');
  const verdict = $('#verdict');
  const verdictText = $('#verdictText');
  let shownScore = 0;
  let scoreRaf;

  function tweenScore(to) {
    cancelAnimationFrame(scoreRaf);
    const from = shownScore;
    if (prefersReduced) { shownScore = to; scoreNum.textContent = to; return; }
    const start = performance.now();
    const dur = 700;
    const step = now => {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      shownScore = Math.round(from + (to - from) * eased);
      scoreNum.textContent = shownScore;
      if (t < 1) scoreRaf = requestAnimationFrame(step);
    };
    scoreRaf = requestAnimationFrame(step);
  }

  function updateScorer() {
    const score = checks.reduce((sum, c) => sum + (c.checked ? Number(c.dataset.pts) : 0), 0);
    let level = 'cold', label = 'Cold lead', text = 'Early stage. Keep in the pipeline and revisit later.';
    if (score === 0) { label = 'No signals yet'; text = 'Tick the signals below to see how a lead would score.'; }
    else if (score >= 65) { level = 'hot'; label = 'Hot lead'; text = 'Strong fit and timing. Book the appointment and move fast.'; }
    else if (score >= 30) { level = 'warm'; label = 'Warm lead'; text = 'Promising. Nurture with a tailored follow-up and keep qualifying.'; }
    gaugeFg.style.strokeDashoffset = String(100 - score);
    gauge.dataset.level = level;
    verdict.dataset.level = level;
    verdict.textContent = label;
    verdictText.textContent = text;
    tweenScore(score);
  }
  checks.forEach(c => c.addEventListener('change', updateScorer));
  $('#scorerReset').addEventListener('click', () => { checks.forEach(c => { c.checked = false; }); updateScorer(); });

  /* ------------------------------------------------------------------
     18. FAQ accordion
  ------------------------------------------------------------------ */
  const faqItems = $$('.faq__item');
  faqItems.forEach(item => {
    const btn = $('.faq__q', item);
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach(other => {
        other.classList.remove('is-open');
        $('.faq__q', other).setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();
