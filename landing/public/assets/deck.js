'use strict';
(() => {
  function mountDeck() {
  const root = document.querySelector('.landing-page');
  const slides = root ? [...root.querySelectorAll('.presentation-slide')] : [];
  if (!root || root.classList.contains('is-deck') || slides.length < 2) return;

  const icon = name => `<svg class="svg-icon" aria-hidden="true"><use href="/assets/icons.svg#${name}"></use></svg>`;
  const controls = document.createElement('nav');
  controls.className = 'deck-controls';
  controls.setAttribute('aria-label', '슬라이드 탐색');
  controls.innerHTML = `
    <button type="button" class="deck-control deck-overview-toggle" aria-label="슬라이드 목록" aria-expanded="false">${icon('network')}</button>
    <span class="deck-counter" aria-live="polite"><strong>01</strong><i></i><span>${String(slides.length).padStart(2, '0')}</span></span>
    <button type="button" class="deck-control deck-previous" aria-label="이전 슬라이드">${icon('arrow-left')}</button>
    <button type="button" class="deck-control deck-next" aria-label="다음 슬라이드">${icon('arrow-right')}</button>
    <button type="button" class="deck-control deck-fullscreen" aria-label="전체 화면" aria-pressed="false">${icon('maximize')}</button>`;

  const overview = document.createElement('div');
  overview.className = 'deck-overview';
  overview.hidden = true;
  overview.innerHTML = `
    <button class="deck-overview-backdrop" type="button" aria-label="슬라이드 목록 닫기"></button>
    <section class="deck-overview-panel" role="dialog" aria-modal="true" aria-labelledby="deck-overview-title">
      <header><div><p>VIBE MEMORY · DECK</p><h2 id="deck-overview-title">슬라이드 목록</h2></div><button type="button" class="deck-overview-close" aria-label="슬라이드 목록 닫기">${icon('close')}</button></header>
      <div class="deck-overview-list"></div>
      <footer><a href="/guide">문서</a><a href="/privacy">개인정보처리방침</a><a href="/terms">이용약관</a><a href="https://github.com/vibememory/vibememory" target="_blank" rel="noopener">GitHub ${icon('external-link')}</a></footer>
    </section>`;

  const overviewList = overview.querySelector('.deck-overview-list');
  for (const [index, slide] of slides.entries()) {
    const number = slide.dataset.slide || String(index + 1).padStart(2, '0');
    const label = slide.dataset.slideLabel || `Slide ${index + 1}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'deck-overview-item';
    button.dataset.deckIndex = String(index);
    button.innerHTML = `<span>${number}</span><strong>${label}</strong>${icon('arrow-right')}`;
    overviewList.append(button);
  }

  root.append(controls, overview);
  root.classList.add('is-deck');
  document.documentElement.classList.add('vm-deck-mode');

  const previousButton = controls.querySelector('.deck-previous');
  const nextButton = controls.querySelector('.deck-next');
  const overviewButton = controls.querySelector('.deck-overview-toggle');
  const fullscreenButton = controls.querySelector('.deck-fullscreen');
  const counter = controls.querySelector('.deck-counter strong');
  const overviewItems = [...overview.querySelectorAll('.deck-overview-item')];
  let currentIndex = 0;
  let wheelDelta = 0;
  let wheelResetTimer;
  let wheelLockedUntil = 0;
  let touchStart = null;

  function slideFromHash() {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (!hash) return 0;
    const explicit = hash.match(/^slide-(\d{1,2})$/);
    if (explicit) return Math.max(0, Math.min(slides.length - 1, Number(explicit[1]) - 1));
    const target = document.getElementById(hash);
    const slide = target?.classList.contains('presentation-slide') ? target : target?.closest('.presentation-slide');
    const index = slides.indexOf(slide);
    return index >= 0 ? index : 0;
  }

  function updateHistory(index) {
    const number = slides[index].dataset.slide || String(index + 1).padStart(2, '0');
    const url = `${location.pathname}${location.search}#slide-${number}`;
    if (location.hash !== `#slide-${number}`) history.replaceState({deckIndex:index}, '', url);
  }

  function setSlide(index, {historyUpdate = true, direction = 0} = {}) {
    const nextIndex = Math.max(0, Math.min(slides.length - 1, index));
    const previousIndex = currentIndex;
    currentIndex = nextIndex;
    root.dataset.deckDirection = direction < 0 ? 'previous' : 'next';

    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === currentIndex;
      slide.classList.toggle('is-active', active);
      slide.toggleAttribute('inert', !active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-posinset', String(slideIndex + 1));
      slide.setAttribute('aria-setsize', String(slides.length));
      if (active) {
        slide.setAttribute('tabindex', '-1');
        if (slideIndex !== previousIndex) slide.scrollTop = 0;
      } else {
        slide.removeAttribute('tabindex');
      }
    });

    overviewItems.forEach((item, itemIndex) => {
      const active = itemIndex === currentIndex;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-current', active ? 'true' : 'false');
    });
    counter.textContent = String(currentIndex + 1).padStart(2, '0');
    previousButton.disabled = currentIndex === 0;
    nextButton.disabled = currentIndex === slides.length - 1;
    controls.style.setProperty('--deck-progress', `${((currentIndex + 1) / slides.length) * 100}%`);
    if (historyUpdate) updateHistory(currentIndex);
  }

  function next() { setSlide(currentIndex + 1, {direction:1}); }
  function previous() { setSlide(currentIndex - 1, {direction:-1}); }

  function setOverview(open) {
    overview.hidden = !open;
    root.classList.toggle('is-overview-open', open);
    overviewButton.setAttribute('aria-expanded', String(open));
    if (open) overviewItems[currentIndex]?.focus();
    else overviewButton.focus({preventScroll:true});
  }

  previousButton.addEventListener('click', previous);
  nextButton.addEventListener('click', next);
  overviewButton.addEventListener('click', () => setOverview(overview.hidden));
  overview.querySelector('.deck-overview-close').addEventListener('click', () => setOverview(false));
  overview.querySelector('.deck-overview-backdrop').addEventListener('click', () => setOverview(false));
  overviewList.addEventListener('click', event => {
    const button = event.target.closest('[data-deck-index]');
    if (!button) return;
    const index = Number(button.dataset.deckIndex);
    setOverview(false);
    setSlide(index, {direction:index < currentIndex ? -1 : 1});
  });

  if (!document.documentElement.requestFullscreen) fullscreenButton.hidden = true;
  fullscreenButton.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen({navigationUI:'hide'});
    } catch { /* Fullscreen remains an optional enhancement. */ }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreenButton.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
    fullscreenButton.setAttribute('aria-label', document.fullscreenElement ? '전체 화면 종료' : '전체 화면');
  });

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape' && !overview.hidden) { event.preventDefault(); setOverview(false); return; }
    const interactive = event.target.closest?.('input,textarea,select,button,summary,[contenteditable="true"]');
    if (interactive) return;
    if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); previous(); }
    else if (event.key === 'Home') { event.preventDefault(); setSlide(0, {direction:-1}); }
    else if (event.key === 'End') { event.preventDefault(); setSlide(slides.length - 1, {direction:1}); }
  });

  root.addEventListener('wheel', event => {
    if (!overview.hidden || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
    const slide = slides[currentIndex];
    const atTop = slide.scrollTop <= 1;
    const atBottom = slide.scrollTop + slide.clientHeight >= slide.scrollHeight - 1;
    if ((event.deltaY < 0 && !atTop) || (event.deltaY > 0 && !atBottom)) return;
    event.preventDefault();
    if (performance.now() < wheelLockedUntil) return;
    wheelDelta += event.deltaY;
    clearTimeout(wheelResetTimer);
    wheelResetTimer = setTimeout(() => { wheelDelta = 0; }, 180);
    if (Math.abs(wheelDelta) < 42) return;
    wheelLockedUntil = performance.now() + 620;
    if (wheelDelta > 0) next(); else previous();
    wheelDelta = 0;
  }, {passive:false});

  root.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || event.target.closest('button,a,input,summary')) return;
    touchStart = {x:event.clientX, y:event.clientY};
  }, {passive:true});
  root.addEventListener('pointerup', event => {
    if (!touchStart) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 54) return;
    if (Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else previous(); return; }
    const slide = slides[currentIndex];
    if (dy < 0 && slide.scrollTop + slide.clientHeight >= slide.scrollHeight - 1) next();
    if (dy > 0 && slide.scrollTop <= 1) previous();
  }, {passive:true});

  root.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.querySelector(link.getAttribute('href'));
    const slide = target?.classList.contains('presentation-slide') ? target : target?.closest('.presentation-slide');
    const index = slides.indexOf(slide);
    if (index < 0) return;
    event.preventDefault();
    setSlide(index, {direction:index < currentIndex ? -1 : 1});
  });

  window.addEventListener('hashchange', () => setSlide(slideFromHash(), {historyUpdate:false}));
  currentIndex = slideFromHash();
  setSlide(currentIndex, {historyUpdate:true});
  window.vmLandingDeck = {
    next,
    previous,
    goTo:index => setSlide(index, {direction:index < currentIndex ? -1 : 1}),
    get currentIndex() { return currentIndex; },
    get length() { return slides.length; },
  };
  }
  if (window.vmReactHydrated) mountDeck();
  else window.addEventListener('vm-react-hydrated', mountDeck, {once:true});
})();
