/* =========================================================
   Винный вечер во Второве — логика и хореография
   ========================================================= */
{
  'use strict';
  const D = window.WINE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap && !reduce ? window.gsap : null;
  const buzz = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };
  const allWines = D.sets.flatMap((s) => s.wines.map((w) => ({ ...w, set: s })));
  const wineById = (id) => allWines.find((w) => w.id === id);

  /* ---------- Хранилище (только у гостя) ---------- */
  const KEY = 'tcsk-wine-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } };
  const state = Object.assign({ age: false, results: {} }, load());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} };

  /* ---------- Тост ---------- */
  let toastT;
  const toast = (t) => { const el = $('#toast'); el.textContent = t; el.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('is-on'), 2200); };

  /* =========================================================
     ТЕКСТУРЫ: карта улиц, линии, штриховка — как арки ТЦСК
     ========================================================= */
  const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const texMap = (seed = 7, op = .9, w = 200, h = 300) => {
    const r = rng(seed); let p = '';
    for (let i = 0; i < 16; i++) {
      let x = r() * w, y = r() * h, d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
      let a = r() * Math.PI * 2;
      for (let k = 0; k < 4; k++) { a += (r() - .5) * 1.4; const L = 30 + r() * 80; x += Math.cos(a) * L; y += Math.sin(a) * L; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
      p += `<path d="${d}" stroke-width="${(1.2 + r() * 3).toFixed(1)}"/>`;
    }
    for (let i = 0; i < 46; i++) {
      const x = r() * w, y = r() * h, a = r() * Math.PI * 2, L = 8 + r() * 26;
      p += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(a) * L).toFixed(1)} ${(Math.sin(a) * L).toFixed(1)}" stroke-width="${(.8 + r() * 1.6).toFixed(1)}"/>`;
    }
    return `<svg class="tex" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" opacity="${op}">${p}</g></svg>`;
  };
  const texLines = (seed = 3, op = .9) => {
    const r = rng(seed); let p = '';
    for (let y = 6; y < 300; y += 7) {
      let d = `M0 ${y}`;
      for (let x = 0; x <= 200; x += 20) d += ` Q${x + 10} ${(y + (r() - .5) * 4).toFixed(1)} ${x + 20} ${(y + (r() - .5) * 2).toFixed(1)}`;
      p += `<path d="${d}" stroke-width="${(1 + r() * 1.4).toFixed(1)}"/>`;
    }
    return `<svg class="tex" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" opacity="${op}">${p}</g></svg>`;
  };
  const texHatch = (op = .9) => {
    let p = '';
    for (let i = -300; i < 300; i += 9) p += `<path d="M${i} 300 L${i + 300} 0"/>`;
    return `<svg class="tex" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.2" opacity="${op}">${p}</g></svg>`;
  };
  const tex = (kind, seed, op) => (kind === 'map' ? texMap(seed, op) : kind === 'lines' ? texLines(seed, op) : texHatch(op));

  /* Фон приложения — тихая карта */
  $('#bg').innerHTML = texMap(42, .07, 400, 800);
  $('#gate-arches').innerHTML = ['map', 'lines', 'hatch'].map((k, i) => `<div class="arch">${tex(k, 11 + i, .95)}</div>`).join('');

  /* =========================================================
     БУТЫЛКИ — рисуем сами, в стиле бара
     ========================================================= */
  const SHAPES = {
    bordeaux: { body: 'M38 0h24v104c0 22 30 26 30 52v152a12 12 0 0 1-12 12H20a12 12 0 0 1-12-12V156c0-26 30-30 30-52z', cap: 64, label: [16, 186, 68, 86] },
    burgundy: { body: 'M39 0h22v92c0 42 33 56 33 96v120a12 12 0 0 1-12 12H18a12 12 0 0 1-12-12V188c0-40 33-54 33-96z', cap: 60, label: [14, 198, 72, 82] },
    flute:    { body: 'M41 0h18v90c0 50 24 70 24 112v108a10 10 0 0 1-10 10H27a10 10 0 0 1-10-10V202c0-42 24-62 24-112z', cap: 58, label: [21, 206, 58, 76] },
    champagne:{ body: 'M36 0h28v78c0 42 36 60 36 102v128a14 14 0 0 1-14 12H14a14 14 0 0 1-14-12V180c0-42 36-60 36-102z', cap: 112, label: [10, 196, 80, 70] }
  };
  const GLASS = {
    red: ['#22312a', '#0a110d'], white: ['#e7e6b4', '#a9b26a'], rose: ['#f8c2bd', '#e2878d'], sparkling: ['#3a5a36', '#15241a']
  };
  let uid = 0;
  const bottleSvg = (w) => {
    const s = SHAPES[w.shape] || SHAPES.bordeaux, g = GLASS[w.style] || GLASS.red, id = `b${w.id}${uid++}`;
    const [lx, ly, lw, lh] = s.label;
    const capPath = w.shape === 'champagne'
      ? `M36 0h28v78c0 18 7 28 14 36H22c7-8 14-18 14-36z`
      : `M${w.shape === 'flute' ? 41 : 38} 0h${w.shape === 'flute' ? 18 : 24}v${s.cap}h-${w.shape === 'flute' ? 18 : 24}z`;
    const fs = w.short.length > 8 ? 9 : w.short.length > 6 ? 10.5 : 12;
    return `<svg viewBox="0 0 100 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Бутылка: ${esc(w.name)}">
<defs>
<linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="${g[1]}"/><stop offset=".45" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient>
<clipPath id="${id}c"><path d="${s.body}"/></clipPath>
</defs>
<path d="${s.body}" fill="url(#${id}g)"/>
<g clip-path="url(#${id}c)">
<path d="${capPath}" fill="${w.capsule}"/>
<rect x="0" y="${s.cap - 6}" width="100" height="3" fill="rgba(255,255,255,.35)"/>
<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="3" fill="#FBF8F8"/>
<path d="M${lx + lw / 2 - 9} ${ly + 30}v-10a9 9 0 0 1 18 0v10z" fill="none" stroke="#6E1A27" stroke-width="1.4"/>
<text x="${lx + lw / 2}" y="${ly + 46}" text-anchor="middle" font-family="Prata,Georgia,serif" font-size="${fs}" fill="#1A1012">${esc(w.short)}</text>
<text x="${lx + lw / 2}" y="${ly + 60}" text-anchor="middle" font-family="Geologica,sans-serif" font-size="7" letter-spacing="1" fill="#6E1A27">${w.year}</text>
<rect x="${lx + 8}" y="${ly + 4}" width="${lw - 16}" height="2" fill="#D2192B"/>
<rect x="20" y="0" width="7" height="320" fill="rgba(255,255,255,.22)"/>
<rect x="30" y="0" width="2" height="320" fill="rgba(255,255,255,.12)"/>
</g>
</svg>`;
  };

  /* =========================================================
     ЭКРАНЫ + переход «арка»
     ========================================================= */
  const wipe = document.createElement('div');
  wipe.className = 'wipe';
  wipe.innerHTML = texMap(77, .35);
  Object.assign(wipe.style, { position: 'fixed', inset: '0', zIndex: 15, background: '#6E1A27', borderRadius: '999px 999px 0 0', transform: 'translateY(101%)', pointerEvents: 'none', overflow: 'hidden' });
  document.body.appendChild(wipe);
  $('svg', wipe).style.cssText = 'position:absolute;inset:0;width:100%;height:100%';

  let curView = $('#v-gate');
  const show = (id, onSwitch) => {
    const next = $(id);
    if (next === curView) return;
    const swap = () => { curView.classList.remove('is-active'); next.classList.add('is-active'); next.scrollTop = 0; curView = next; onSwitch && onSwitch(); };
    if (!G) { swap(); return; }
    G.timeline()
      .set(wipe, { y: '101%', borderRadius: '999px 999px 0 0' })
      .to(wipe, { y: '0%', duration: .55, ease: 'power3.in' })
      .to(wipe, { borderRadius: '0px', duration: .2 }, '-=.2')
      .add(swap)
      .to(wipe, { y: '-101%', borderRadius: '0 0 999px 999px', duration: .7, ease: 'power3.out' });
  };

  const hashSet = D.sets.find((s) => '#' + s.id === location.hash);

  /* =========================================================
     1. ВХОД 18+
     ========================================================= */
  const introGate = () => {
    if (!G) return;
    G.from('#gate-arches .arch', { y: 60, scaleY: .2, transformOrigin: 'bottom', opacity: 0, duration: 1.3, stagger: .12, ease: 'expo.out' });
    G.from(['.view--gate .kicker', '.gate__t span', '.gate__lead', '.gate__q'], { y: 30, opacity: 0, duration: 1.1, stagger: .09, ease: 'expo.out', delay: .3, clearProps: 'opacity,transform' });
  };
  $('#age-yes').addEventListener('click', () => { state.age = true; save(); buzz(); if (hashSet) openDeck(hashSet); else openSets(); });
  $('#age-no').addEventListener('click', () => { $('#age-no-msg').hidden = false; });

  /* =========================================================
     2. СЕТЫ
     ========================================================= */
  const setDone = (s) => s.wines.every((w) => state.results[w.id]);
  const renderSets = () => {
    $('#sets-track').innerHTML = D.sets.map((s, i) => `
      <button class="setc" type="button" data-set="${s.id}" aria-label="Сет «${esc(s.name)}», ${esc(s.kind)}">
        <span class="setc__win">${tex(s.texture, 20 + i, .55)}<span class="setc__bottles">${s.wines.map(bottleSvg).join('')}</span></span>
        ${setDone(s) ? '<span class="setc__done">Пройден</span>' : ''}
        <span class="setc__body">
          <span class="setc__kind">${esc(s.kind)} · ${s.wines.length} вина</span>
          <span class="setc__name">${esc(s.name)}</span>
          <span class="setc__story">${esc(s.story)}</span>
          <span class="setc__go">${setDone(s) ? 'Открыть результат' : 'Начать дегустацию'} <i aria-hidden="true">→</i></span>
        </span>
      </button>`).join('');
    $('#sets-dots').innerHTML = D.sets.map((_, i) => `<i${i === 0 ? ' class="is-on"' : ''}></i>`).join('');
  };
  const track = $('#sets-track');
  track.addEventListener('scroll', () => {
    const i = Math.round(track.scrollLeft / (track.firstElementChild.offsetWidth + 14));
    $$('#sets-dots i').forEach((d, k) => d.classList.toggle('is-on', k === i));
  }, { passive: true });
  track.addEventListener('click', (e) => {
    const b = e.target.closest('.setc'); if (!b) return;
    buzz();
    const s = D.sets.find((x) => x.id === b.dataset.set);
    if (setDone(s)) openFinal(s); else openDeck(s);
  });
  const openSets = () => {
    renderSets();
    show('#v-sets', () => {
      if (G) G.from('.setc', { y: 80, rotate: (i) => [-3, 0, 3][i], opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out' });
    });
  };

  /* =========================================================
     3. КОЛОДА: свайпы, переворот
     ========================================================= */
  let set = null, cur = 0;
  const deck = $('#deck');

  const cardHtml = (w, i) => {
    const r = state.results[w.id];
    return `
    <article class="card${r ? ' is-rated' : ''}" data-i="${i}" aria-label="${esc(w.name)}">
      <div class="card__in">
        <div class="card__face card__front">
          <div class="card__win">${tex(set.texture, 100 + i * 7, .5)}<div class="card__glow"></div><div class="card__bottle">${bottleSvg(w)}</div></div>
          <div class="card__info">
            <p class="card__grape">${esc(w.grape)}</p>
            <h3 class="card__name">${esc(w.name)}</h3>
            <p class="card__meta">${esc(w.region)} · ${w.year}</p>
            <div class="card__chips"><span class="chip">${['', 'Лёгкое', 'Лёгкое', 'Среднее', 'Насыщенное', 'Мощное'][w.body]}</span><span class="chip">${['', 'Сухое', 'Сухое', 'Полусухое', 'Полусладкое', 'Сладкое'][w.sweet]}</span><span class="chip">Бокал ${w.price} ₽</span></div>
          </div>
          <span class="card__flip" aria-hidden="true">↻</span>
          <span class="card__stamp">${r ? `Оценено · ${r.rating}/5` : ''}</span>
        </div>
        <div class="card__face card__back">
          <p class="k">История</p>
          <h4>${esc(w.name)}</h4>
          <p>${esc(w.story)}</p>
          <p class="k">С чем пить</p>
          <p>${esc(w.pairing)}</p>
          <p class="k">Что слышит сомелье</p>
          ${r ? `<div class="card__chips">${w.aromas.map((a) => `<span class="chip">${esc(D.aromas[a].name)}</span>`).join('')}</div>`
              : '<p class="secret">Секрет откроется после вашей дегустации — сначала попробуйте угадать сами.</p>'}
          <div class="card__price"><span>Бокал</span><b>${w.price} ₽</b></div>
        </div>
      </div>
    </article>`;
  };

  const renderDeck = () => {
    deck.innerHTML = set.wines.map(cardHtml).join('') + `
      <div class="deck__end" id="deck-end" hidden>
        <p class="kicker">Сет «${esc(set.name)}»</p>
        <h3>${setDone(set) ? 'Все вина оценены!' : 'Остались неоценённые вина'}</h3>
        <p>${setDone(set) ? 'Пора узнать ваше винное звание.' : 'Вернитесь свайпом вправо и продегустируйте их.'}</p>
        ${setDone(set) ? '<button class="btn btn--carpet" id="to-final" type="button">Узнать звание</button>' : ''}
      </div>`;
    const end = $('#deck-end');
    const btn = $('#to-final'); if (btn) btn.addEventListener('click', () => openFinal(set));
    end.hidden = true;
    layout(false);
  };

  const cards = () => $$('.card', deck);
  const layout = (animate = true) => {
    const W = deck.offsetWidth || 340;
    cards().forEach((c, i) => {
      const d = i - cur;
      let x = 0, y = 0, s = 1, r = 0, o = 1, z = 10 - Math.abs(d);
      if (d < 0) { x = -W * 1.4; r = -18; o = 0; }
      else if (d > 0) { y = Math.min(d, 2) * -16; s = 1 - Math.min(d, 2) * .06; o = d > 2 ? 0 : 1; }
      c.style.zIndex = z;
      c.style.pointerEvents = d === 0 ? 'auto' : 'none';
      if (G && animate) G.to(c, { x, y, scale: s, rotate: r, opacity: o, duration: .8, ease: 'expo.out', overwrite: true });
      else if (G) G.set(c, { x, y, scale: s, rotate: r, opacity: o });
      else { c.style.transform = `translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`; c.style.opacity = o; }
    });
    const n = set.wines.length, atEnd = cur >= n;
    $('#deck-end').hidden = !atEnd;
    if (atEnd && G) G.from('#deck-end > *', { y: 30, opacity: 0, stagger: .08, duration: .9, ease: 'expo.out' });
    $('#deck-count').textContent = `${Math.min(cur + 1, n)}/${n}`;
    $('#progress').innerHTML = set.wines.map((w, i) => `<i class="${state.results[w.id] ? 'is-done' : ''}${i === cur ? ' is-cur' : ''}"></i>`).join('');
    const w = set.wines[cur];
    const tb = $('#taste-btn');
    if (atEnd) { tb.textContent = setDone(set) ? 'Узнать звание' : 'К первому вину'; }
    else tb.textContent = state.results[w.id] ? 'Мой результат' : 'Дегустировать';
    $('#prev').disabled = cur === 0;
    $('#next').disabled = atEnd;
  };

  const go = (dir) => {
    const n = set.wines.length;
    const nc = Math.max(0, Math.min(n, cur + dir));
    if (nc === cur) { bounce(); return; }
    cur = nc; buzz(6); layout();
  };
  const bounce = () => { const c = cards()[cur]; if (G && c) G.fromTo(c, { x: 0 }, { x: 0, keyframes: { x: [0, -14, 10, -5, 0] }, duration: .5, ease: 'power2.out' }); };

  /* Жесты */
  let drag = null;
  deck.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.card'); if (!c || +c.dataset.i !== cur) return;
    drag = { c, x0: e.clientX, y0: e.clientY, dx: 0, t0: performance.now(), moved: false };
    c.setPointerCapture(e.pointerId);
  });
  deck.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
    drag.moved = true; drag.dx = dx;
    const s = cur === 0 && dx > 0 ? .35 : 1; // у первой карточки вправо — сопротивление
    if (G) G.set(drag.c, { x: dx * s, rotate: dx * s * .06, y: 0 });
    const nx = cards()[cur + 1];
    if (nx && G) { const p = Math.min(1, Math.abs(dx) / 160); G.set(nx, { scale: .94 + .06 * p, y: -16 + 16 * p }); }
  });
  const endDrag = () => {
    if (!drag) return;
    const { c, dx, t0, moved } = drag; drag = null;
    if (!moved) { c.classList.toggle('is-flipped'); buzz(5); return; }
    const v = Math.abs(dx) / (performance.now() - t0);
    if ((dx < -90 || (dx < -30 && v > .6)) && cur < set.wines.length) {
      if (G) G.to(c, { x: -deck.offsetWidth * 1.4, rotate: -22, opacity: 0, duration: .55, ease: 'power3.out', onComplete: () => { cur++; buzz(6); layout(); } });
      else go(1);
    } else if ((dx > 90 || (dx > 30 && v > .6)) && cur > 0) {
      if (G) G.to(c, { x: 0, rotate: 0, duration: .5, ease: 'expo.out' });
      go(-1);
    } else layout();
  };
  deck.addEventListener('pointerup', endDrag);
  deck.addEventListener('pointercancel', endDrag);
  $('#prev').addEventListener('click', () => go(-1));
  $('#next').addEventListener('click', () => go(1));
  addEventListener('keydown', (e) => {
    if (curView.id !== 'v-deck' || !$('#sheet').hidden) return;
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === ' ' || e.key === 'Enter') { const c = cards()[cur]; if (c && document.activeElement === document.body) { c.classList.toggle('is-flipped'); e.preventDefault(); } }
  });
  $('#deck-back').addEventListener('click', openSets);
  $('#taste-btn').addEventListener('click', () => {
    if (cur >= set.wines.length) { if (setDone(set)) openFinal(set); else { cur = set.wines.findIndex((w) => !state.results[w.id]); layout(); } return; }
    openSheet(set.wines[cur]);
  });

  const openDeck = (s) => {
    set = s;
    cur = Math.max(0, s.wines.findIndex((w) => !state.results[w.id]));
    if (setDone(s)) cur = 0;
    $('#deck-t').textContent = s.name;
    show('#v-deck', () => {
      renderDeck();
      if (G) {
        const cs = cards();
        G.from(cs.slice(cur, cur + 3), { y: 260, rotate: (i) => [-6, 4, -2][i], opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out' });
      }
      if (!state.hinted) {
        setTimeout(() => { const c = cards()[cur]; if (c && G) G.to(c, { keyframes: { x: [0, -40, 0], rotate: [0, -3, 0] }, duration: 1.1, ease: 'power2.inOut' }); }, 1400);
        state.hinted = true; save();
      }
    });
  };

  /* =========================================================
     ДЕГУСТАЦИЯ: аромат → тело → налив
     ========================================================= */
  const sheet = $('#sheet'), panel = $('#sheet-panel');
  let wine = null, pick = new Set(), bodyV = 3, rating = 0;

  const stepTo = (n) => {
    $$('.step', sheet).forEach((s) => s.classList.toggle('is-on', +s.dataset.step === n));
    $$('.steps i', sheet).forEach((s, i) => s.classList.toggle('is-on', i <= Math.min(n, 2)));
    const on = $(`.step[data-step="${n}"]`, sheet);
    if (G) G.from(on.children, { y: 24, opacity: 0, duration: .7, stagger: .05, ease: 'expo.out', clearProps: 'opacity,transform' });
    panel.scrollTop = 0;
    if (n === 2) drawPour();
  };

  const openSheet = (w) => {
    wine = w;
    const r = state.results[w.id];
    pick = new Set(r ? r.aromas : []); bodyV = r ? r.body : 3; rating = r ? r.rating : 0;
    renderAromas(); $('#body-range').value = bodyV; drawBody();
    $('#to-body').disabled = pick.size === 0;
    sheet.hidden = false;
    if (G) { G.fromTo(panel, { y: '100%' }, { y: '0%', duration: .7, ease: 'expo.out' }); G.fromTo('.sheet__scrim', { opacity: 0 }, { opacity: 1, duration: .4 }); }
    if (r) showResult(); else stepTo(0);
  };
  const closeSheet = (cb) => {
    if (G) G.to(panel, { y: '100%', duration: .45, ease: 'power3.in', onComplete: () => { sheet.hidden = true; cb && cb(); } });
    else { sheet.hidden = true; cb && cb(); }
  };
  $$('[data-close]', sheet).forEach((el) => el.addEventListener('click', () => closeSheet()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });
  /* свайп шторки вниз */
  let sy = null;
  $('.sheet__grab').parentElement.addEventListener('touchstart', (e) => { if (panel.scrollTop <= 0 && !e.target.closest('.pour__glass,.range')) sy = e.touches[0].clientY; }, { passive: true });
  panel.addEventListener('touchmove', (e) => { if (sy === null) return; const d = e.touches[0].clientY - sy; if (d > 0 && G) G.set(panel, { y: d }); }, { passive: true });
  panel.addEventListener('touchend', (e) => { if (sy === null) return; const d = e.changedTouches[0].clientY - sy; sy = null; if (d > 120) closeSheet(); else if (G) G.to(panel, { y: 0, duration: .4, ease: 'expo.out' }); });

  /* Шаг 1 — ароматы */
  const renderAromas = () => {
    $('#aromas').innerHTML = Object.entries(D.aromas).map(([k, a]) =>
      `<button class="aroma" type="button" data-k="${k}" aria-pressed="${pick.has(k)}" style="--c:${a.color}"><span class="aroma__dot" aria-hidden="true"></span><span>${esc(a.name)}</span></button>`).join('');
  };
  $('#aromas').addEventListener('click', (e) => {
    const b = e.target.closest('.aroma'); if (!b) return;
    const k = b.dataset.k;
    if (pick.has(k)) pick.delete(k);
    else if (pick.size >= 3) { toast('Не больше трёх ароматов'); if (G) G.fromTo(b, { x: -6 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' }); return; }
    else pick.add(k);
    b.setAttribute('aria-pressed', pick.has(k)); buzz(6);
    if (G && pick.has(k)) G.fromTo($('.aroma__dot', b), { scale: .5 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.4)' });
    $('#to-body').disabled = pick.size === 0;
  });
  $('#to-body').addEventListener('click', () => stepTo(1));

  /* Шаг 2 — тело: бокал с «ножками» */
  const BODY_W = ['', 'Как вода', 'Лёгкое', 'Среднее', 'Плотное', 'Бархатное'];
  const drawBody = () => {
    const v = bodyV, col = wine ? (wine.style === 'red' ? '#6E1A27' : wine.style === 'rose' ? '#E7868C' : '#D9C766') : '#6E1A27';
    const legs = Array.from({ length: v * 2 }, (_, i) => { const x = 52 + i * (96 / (v * 2)) + 4; const len = 18 + ((i * 37) % 22) + v * 6; return `<path d="M${x} 34 q2 ${len / 2} 0 ${len}" stroke="${col}" stroke-opacity=".55" stroke-width="${1.5 + v * .4}" fill="none" stroke-linecap="round"/>`; }).join('');
    $('#body-glass').innerHTML = `
      <path d="M40 20 h120 c0 60 -20 92 -60 96 c-40 -4 -60 -36 -60 -96z" fill="#F4F1F2" stroke="#1A1012" stroke-width="2"/>
      <path d="M46 70 h108 c-6 26 -24 42 -54 44 c-30 -2 -48 -18 -54 -44z" fill="${col}" opacity="${.45 + v * .11}"/>
      ${legs}
      <path d="M100 116 v32 M76 150 h48" stroke="#1A1012" stroke-width="2" stroke-linecap="round"/>`;
    $('#body-label').textContent = BODY_W[v];
    $('#body-range').setAttribute('aria-valuetext', BODY_W[v]);
  };
  $('#body-range').addEventListener('input', (e) => { bodyV = +e.target.value; drawBody(); buzz(4); });
  $('#to-rate').addEventListener('click', () => stepTo(2));

  /* Шаг 3 — налив оценки */
  const RATE_W = ['Потяните вверх', 'Не моё', 'Так себе', 'Неплохо', 'Очень нравится', 'Любовь с первого глотка'];
  const pour = $('#pour');
  let level = 0, shownLevel = 0, waveT = 0, raf = null;
  const drawPour = () => {
    const col = wine.style === 'red' ? '#7B1E2B' : wine.style === 'rose' ? '#E7868C' : wine.style === 'sparkling' ? '#E9D776' : '#E2D06A';
    pour.innerHTML = `<svg viewBox="0 0 150 250" aria-hidden="true">
      <defs><clipPath id="bowl"><path d="M22 14 h106 c4 70 -8 118 -53 124 c-45 -6 -57 -54 -53 -124z"/></clipPath></defs>
      <path d="M22 14 h106 c4 70 -8 118 -53 124 c-45 -6 -57 -54 -53 -124z" fill="#F4F1F2"/>
      <g clip-path="url(#bowl)"><path id="wine-fill" fill="${col}"/>${wine.style === 'sparkling' ? '<g id="bubbles" fill="#fff" opacity=".7"></g>' : ''}</g>
      <path d="M22 14 h106 c4 70 -8 118 -53 124 c-45 -6 -57 -54 -53 -124z" fill="none" stroke="#1A1012" stroke-width="2.5"/>
      <path d="M75 138 v86 M44 230 h62" stroke="#1A1012" stroke-width="2.5" stroke-linecap="round"/>
      ${[1, 2, 3, 4, 5].map((n) => `<path d="M132 ${138 - n * 24.8} h10" stroke="#1A1012" stroke-opacity=".35" stroke-width="2"/>`).join('')}
    </svg>`;
    level = rating / 5; shownLevel = level; updRate();
    cancelAnimationFrame(raf); tick();
  };
  const tick = () => {
    waveT += .06; shownLevel += (level - shownLevel) * .14;
    const f = $('#wine-fill');
    if (f) {
      const top = 138 - shownLevel * 124, amp = Math.abs(level - shownLevel) * 30 + 2;
      let d = `M0 ${top}`;
      for (let x = 0; x <= 150; x += 10) d += ` L${x} ${(top + Math.sin(x / 18 + waveT) * amp).toFixed(1)}`;
      f.setAttribute('d', d + ' L150 250 L0 250z');
      const bb = $('#bubbles');
      if (bb && shownLevel > .05) {
        if (!bb.children.length) bb.innerHTML = Array.from({ length: 14 }, (_, i) => `<circle r="${1 + (i % 3) * .7}"/>`).join('');
        [...bb.children].forEach((c, i) => { const y = 138 - ((waveT * 30 + i * 37) % (shownLevel * 124)); c.setAttribute('cx', 40 + (i * 23) % 70); c.setAttribute('cy', y); });
      }
    }
    if (!sheet.hidden) raf = requestAnimationFrame(tick);
  };
  const setFromY = (clientY) => {
    const r = pour.getBoundingClientRect();
    const top = r.top + r.height * (14 / 250), bot = r.top + r.height * (138 / 250);
    level = Math.max(0, Math.min(1, (bot - clientY) / (bot - top)));
    const nr = level < .04 ? 0 : Math.min(5, Math.max(1, Math.ceil(level * 5)));
    if (nr !== rating) { rating = nr; buzz(10); }
    updRate();
  };
  const updRate = () => {
    $('#pour-n').textContent = rating ? `${rating}/5` : '—';
    $('#pour-w').textContent = RATE_W[rating];
    pour.setAttribute('aria-valuenow', rating);
    pour.setAttribute('aria-valuetext', RATE_W[rating]);
    $('#finish-wine').disabled = !rating;
  };
  let pouring = false;
  pour.addEventListener('pointerdown', (e) => { pouring = true; pour.setPointerCapture(e.pointerId); setFromY(e.clientY); });
  pour.addEventListener('pointermove', (e) => { if (pouring) setFromY(e.clientY); });
  pour.addEventListener('pointerup', () => { pouring = false; if (rating) level = rating / 5; });
  pour.addEventListener('pointercancel', () => { pouring = false; });
  pour.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { rating = Math.min(5, rating + 1); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { rating = Math.max(1, rating - 1); }
    else return;
    e.preventDefault(); level = rating / 5; updRate();
  });

  $('#finish-wine').addEventListener('click', () => {
    const matches = [...pick].filter((a) => wine.aromas.includes(a)).length;
    state.results[wine.id] = { aromas: [...pick], body: bodyV, rating, matches, bodyHit: Math.abs(bodyV - wine.body) <= 1, set: set.id, t: Date.now() };
    save(); buzz([10, 40, 10]);
    const c = cards()[cur];
    renderDeckCard(cur);
    showResult(true);
  });

  const renderDeckCard = (i) => {
    const old = cards()[i]; if (!old) return;
    const tmp = document.createElement('div'); tmp.innerHTML = cardHtml(set.wines[i], i).trim();
    const nw = tmp.firstElementChild;
    nw.style.cssText = old.style.cssText;
    if (G) G.set(nw, { x: G.getProperty(old, 'x'), y: G.getProperty(old, 'y'), scale: G.getProperty(old, 'scale'), rotate: G.getProperty(old, 'rotate'), opacity: G.getProperty(old, 'opacity') });
    old.replaceWith(nw);
    layout(false);
  };

  const showResult = (fresh) => {
    const r = state.results[wine.id];
    const titles = ['Сомелье слышит иначе', 'Есть попадание!', 'Отличный нюх!', 'Нюх сомелье!'];
    $('#res-t').textContent = titles[r.matches];
    const BW = ['', 'как вода', 'лёгкое', 'среднее', 'плотное', 'бархатное'];
    $('#res').innerHTML = `
      <div class="res__score"><b>${r.matches}/3</b><span>аромата совпали с сомелье</span></div>
      <div class="res__row">${wine.aromas.map((a) => `<span class="chip ${r.aromas.includes(a) ? 'is-hit' : 'is-miss'}">${esc(D.aromas[a].name)}</span>`).join('')}</div>
      <p class="sheet__p">${r.bodyHit ? 'Насыщенность тоже угадали' : 'По насыщенности мимо'}: сомелье называет вино «${BW[wine.body]}», вы — «${BW[r.body]}».</p>
      <p class="sheet__p">Ваша оценка: <b>${r.rating}/5 · ${RATE_W[r.rating]}</b></p>`;
    $('#next-wine').textContent = setDone(set) ? 'Узнать звание' : 'Следующее вино';
    $('#order-btn').textContent = `Заказать бокал · ${wine.price} ₽`;
    $$('.step', sheet).forEach((s) => s.classList.toggle('is-on', s.dataset.step === '3'));
    $$('.steps i', sheet).forEach((s) => s.classList.add('is-on'));
    if (G && fresh) {
      G.from('#res > *', { y: 24, opacity: 0, duration: .8, stagger: .08, ease: 'expo.out' });
      G.from('#res .chip.is-hit', { scale: .4, duration: .9, stagger: .1, ease: 'elastic.out(1,.4)', delay: .2 });
    }
  };
  $('#next-wine').addEventListener('click', () => {
    closeSheet(() => {
      if (setDone(set)) { openFinal(set); return; }
      const nxt = set.wines.findIndex((w, i) => i > cur && !state.results[w.id]);
      const target = nxt >= 0 ? nxt : set.wines.findIndex((w) => !state.results[w.id]);
      const c = cards()[cur];
      const to = target >= 0 ? target : set.wines.length;
      if (to > cur && G && c) G.to(c, { x: -deck.offsetWidth * 1.4, rotate: -22, opacity: 0, duration: .6, ease: 'power3.in', onComplete: () => { cur = to; layout(); } });
      else { cur = to; layout(); }
    });
  });

  /* =========================================================
     ЗАКАЗ БОКАЛА — экран для бармена
     ========================================================= */
  const openOrder = (w) => {
    $('#order-bottle').innerHTML = bottleSvg(w);
    $('#order-t').textContent = w.name;
    $('#order-m').textContent = `${w.grape} · ${w.region} · ${w.year}`;
    $('#order-p').textContent = `Бокал · ${w.price} ₽`;
    $('#order').hidden = false; buzz(12);
    if (G) { G.fromTo('#order', { clipPath: 'inset(100% 0 0 0 round 999px 999px 0 0)' }, { clipPath: 'inset(0% 0 0 0 round 0px 0px 0 0)', duration: .8, ease: 'expo.out' }); G.from('.order__card > *', { y: 30, opacity: 0, stagger: .06, duration: .8, ease: 'expo.out', delay: .2 }); }
  };
  $('#order-btn').addEventListener('click', () => openOrder(wine));
  $('#order-close').addEventListener('click', () => { $('#order').hidden = true; });

  /* =========================================================
     4. ФИНАЛ: звание
     ========================================================= */
  const computeTitle = (s) => {
    const rs = s.wines.map((w) => state.results[w.id]).filter(Boolean);
    const acc = rs.reduce((a, r) => a + r.matches + (r.bodyHit ? 1 : 0), 0) / (rs.length * 4);
    const avg = rs.reduce((a, r) => a + r.rating, 0) / rs.length;
    const bodyPref = rs.reduce((a, r) => a + r.body, 0) / rs.length;
    let key = 'engineer';
    if (acc >= .6) key = 'sommelier';
    else if (avg >= 4.4) key = 'merchant';
    else if (avg <= 2.4) key = 'critic';
    else if (s.id === 'illusion') key = 'cinephile';
    else if (s.id === 'garden') key = 'garden';
    else if (s.id === 'europe' && bodyPref >= 3.3) key = 'europe';
    const fav = s.wines.map((w) => ({ w, r: state.results[w.id] })).sort((a, b) => b.r.rating - a.r.rating || b.r.matches - a.r.matches)[0].w;
    return { key, t: D.titles[key], acc, avg, fav };
  };

  let lastRes = null;
  const openFinal = (s) => {
    set = s;
    const res = lastRes = computeTitle(s);
    $('#final-t').textContent = res.t.name;
    $('#final-line').textContent = res.t.line;
    $('#final-text').textContent = res.t.text;
    $('#medal-arch').innerHTML = tex(s.texture, 300, .35);
    $('#stats').innerHTML = `
      <div><dt>${Math.round(res.acc * 100)}%</dt><dd>точность нюха</dd></div>
      <div><dt>${res.avg.toFixed(1)}</dt><dd>средняя оценка</dd></div>
      <div><dt>${s.wines.length}</dt><dd>вина в сете</dd></div>`;
    $('#fav').innerHTML = `
      <div class="fav__b">${bottleSvg(res.fav)}</div>
      <div class="fav__i"><p class="fav__k">Ваше вино вечера</p><p class="fav__n">${esc(res.fav.name)}</p><p class="card__meta">${esc(res.fav.region)}</p>
      <button class="btn btn--carpet" type="button" id="fav-order">Заказать бокал · ${res.fav.price} ₽</button></div>`;
    $('#fav-order').addEventListener('click', () => openOrder(res.fav));
    const url = location.href.split('#')[0];
    const text = `Моё винное звание на дегустации в Томском центре современной культуры — «${res.t.name}». Точность нюха ${Math.round(res.acc * 100)}%. А вы кто?`;
    $('#share-vk').href = `https://vk.com/share.php?url=${encodeURIComponent(url)}&title=${encodeURIComponent(text)}`;
    $('#share-max').href = `https://max.ru/:share?text=${encodeURIComponent(text + ' ' + url)}`;
    $('#share-note').textContent = '';
    show('#v-final', () => {
      if (!G) return;
      G.from('.medal', { scale: .8, y: 60, opacity: 0, duration: 1.2, ease: 'expo.out' });
      G.from(['.medal__k', '.medal__t', '.medal__line'], { y: 30, opacity: 0, duration: 1.1, stagger: .12, ease: 'expo.out', delay: .4 });
      G.from(['.final__text', '.stats > div', '.fav', '.share', '.final__more'], { y: 40, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', delay: .7, clearProps: 'opacity,transform' });
      paperRain();
    });
  };
  /* Бумажные полоски, как люстра в атриуме */
  const paperRain = () => {
    const m = $('#medal');
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('i');
      Object.assign(p.style, { position: 'absolute', left: `${Math.random() * 100}%`, top: '-20%', width: `${6 + Math.random() * 8}px`, height: `${24 + Math.random() * 40}px`, background: i % 5 ? '#fff' : '#D2192B', opacity: .9, borderRadius: '2px', pointerEvents: 'none' });
      m.appendChild(p);
      G.to(p, { y: m.offsetHeight * 1.4, rotate: (Math.random() - .5) * 360, rotateX: Math.random() * 180, x: (Math.random() - .5) * 80, duration: 2.4 + Math.random() * 1.8, delay: .3 + Math.random() * .8, ease: 'power1.in', onComplete: () => p.remove() });
    }
  };
  $('#other-set').addEventListener('click', openSets);

  /* Картинка для сторис 1080×1920 */
  const makeStory = async () => {
    const res = lastRes; if (!res) return null;
    try { await Promise.all([document.fonts.load('80px Prata'), document.fonts.load('600 40px Geologica')]); } catch (_) {}
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
    const x = c.getContext('2d');
    x.fillStyle = '#120A0C'; x.fillRect(0, 0, 1080, 1920);
    const r = rng(9); x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineCap = 'round';
    for (let i = 0; i < 70; i++) { x.lineWidth = 2 + r() * 6; x.beginPath(); let px = r() * 1080, py = r() * 1920; x.moveTo(px, py); for (let k = 0; k < 3; k++) { px += (r() - .5) * 500; py += (r() - .5) * 500; x.lineTo(px, py); } x.stroke(); }
    // арка
    const ax = 120, ay = 260, aw = 840, ah = 1220;
    x.save(); x.beginPath(); x.moveTo(ax, ay + aw / 2); x.arc(ax + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0); x.lineTo(ax + aw, ay + ah); x.lineTo(ax, ay + ah); x.closePath();
    x.fillStyle = '#6E1A27'; x.fill(); x.clip();
    x.strokeStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 40; i++) { x.lineWidth = 2 + r() * 7; x.beginPath(); let px = ax + r() * aw, py = ay + r() * ah; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - .5) * 400; py += (r() - .5) * 400; x.lineTo(px, py); } x.stroke(); }
    x.restore();
    x.textAlign = 'center'; x.fillStyle = '#fff';
    x.font = '600 34px Geologica, sans-serif'; x.fillText('МОЁ ВИННОЕ ЗВАНИЕ', 540, 880);
    x.font = '96px Prata, Georgia, serif';
    const words = res.t.name.split(' '); const lines = []; let ln = '';
    words.forEach((w) => { const t = ln ? ln + ' ' + w : w; if (x.measureText(t).width > 720) { lines.push(ln); ln = w; } else ln = t; }); lines.push(ln);
    lines.forEach((l, i) => x.fillText(l, 540, 1010 + i * 110));
    const by = 1010 + lines.length * 110 + 10;
    x.font = '600 38px Geologica, sans-serif';
    const lw = x.measureText(res.t.line).width + 60;
    x.fillStyle = '#fff'; x.beginPath(); if (x.roundRect) x.roundRect(540 - lw / 2, by - 50, lw, 74, 37); else x.rect(540 - lw / 2, by - 50, lw, 74); x.fill();
    x.fillStyle = '#1A1012'; x.fillText(res.t.line, 540, by);
    x.fillStyle = '#fff'; x.font = '600 40px Geologica, sans-serif';
    x.fillText(`Точность нюха ${Math.round(res.acc * 100)}%  ·  Оценка ${res.avg.toFixed(1)}`, 540, 1600);
    x.font = '36px Prata, Georgia, serif'; x.fillText(`Вино вечера: ${res.fav.name}`, 540, 1670);
    x.fillStyle = '#D2192B'; x.fillRect(440, 1740, 200, 4);
    x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '600 30px Geologica, sans-serif';
    x.fillText('ТОМСКИЙ ЦЕНТР СОВРЕМЕННОЙ КУЛЬТУРЫ · ВТОРОВ', 540, 1810);
    return new Promise((ok) => c.toBlob(ok, 'image/png'));
  };
  $('#share-img').addEventListener('click', async () => {
    const note = $('#share-note');
    note.textContent = 'Готовим картинку…';
    const blob = await makeStory();
    if (!blob) return;
    const file = new File([blob], 'vinnoe-zvanie.png', { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Моё винное звание', text: `Я — «${lastRes.t.name}»` });
        note.textContent = 'Выберите ВК, MAX или сторис в меню телефона.';
        return;
      }
    } catch (_) { /* пользователь закрыл меню */ }
    const url = URL.createObjectURL(blob);
    note.innerHTML = `Нажмите на картинку и удерживайте, чтобы сохранить:<br><img src="${url}" alt="Карточка со званием" style="width:60%;margin-top:10px;border-radius:12px">`;
  });

  /* =========================================================
     СТАРТ (поддержка QR с адресом сета: ...#garden / #europe / #illusion)
     ========================================================= */
  if (state.age) {
    $('#v-gate').classList.remove('is-active');
    if (hashSet) { set = hashSet; curView = $('#v-deck'); openDeckDirect(hashSet); }
    else { renderSets(); $('#v-sets').classList.add('is-active'); curView = $('#v-sets'); if (G) G.from('.setc', { y: 80, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out' }); }
  } else introGate();

  function openDeckDirect(s) {
    set = s; cur = Math.max(0, s.wines.findIndex((w) => !state.results[w.id])); if (setDone(s)) cur = 0;
    $('#deck-t').textContent = s.name;
    $('#v-deck').classList.add('is-active');
    renderDeck();
  }
  addEventListener('resize', () => { if (set && curView.id === 'v-deck') layout(false); });
}
