/* Editorial interactions. No dependencies; usable without JavaScript. */
(() => {
 'use strict';
 const root = document.documentElement;
 root.classList.add('js');
 const query = matchMedia('(prefers-reduced-motion: reduce)');
 const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
 const motionButton = document.querySelector('.motion-control');
 let manualPause = false;
 try { manualPause = sessionStorage.getItem('motion-paused') === 'true'; } catch (_) {}
 const isPaused = () => manualPause || query.matches;
 const stage = document.querySelector('.portrait-stage');
 const syncMotion = () => {
  root.dataset.motion = isPaused() ? 'paused' : 'playing';
  if (motionButton) {
   motionButton.hidden = false;
   motionButton.disabled = query.matches;
   motionButton.setAttribute('aria-pressed', String(isPaused()));
   motionButton.querySelector('.motion-label').textContent = query.matches ? 'Reduced motion' : manualPause ? 'Resume motion' : 'Pause motion';
   motionButton.querySelector('.motion-symbol').textContent = isPaused() ? '▷' : 'Ⅱ';
  }
  if (stage && isPaused()) { stage.style.removeProperty('--tilt-x'); stage.style.removeProperty('--tilt-y'); }
 };
 syncMotion();
 motionButton?.addEventListener('click', () => {
  manualPause = !manualPause;
  try { sessionStorage.setItem('motion-paused', String(manualPause)); } catch (_) {}
  syncMotion();
 });
 query.addEventListener('change', syncMotion);
 const menu = document.querySelector('.menu-toggle');
 const nav = document.querySelector('.navlinks');
 const closeMenu = () => { nav?.classList.remove('open'); menu?.setAttribute('aria-expanded','false'); };
 menu?.addEventListener('click', () => { menu.setAttribute('aria-expanded',String(nav.classList.toggle('open'))); });
 nav?.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
 document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav?.classList.contains('open')) { closeMenu();menu.focus(); } });
 document.querySelectorAll('section[data-section]').forEach(section => {
  section.querySelector('.eyebrow')?.setAttribute('data-number',section.dataset.section);
 });
 // Initialize observer before enabling hidden starting states.
 if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
   if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
  }), { threshold: .08, rootMargin: '0px 0px -30px 0px' });
  document.querySelectorAll('.section-head,.methods-heading,.topic,.paper,.software article,.method-collection,.cv-item,.research-note,.teaching > div,.contact > *').forEach((el,i) => {
   el.setAttribute('data-reveal','');
   el.style.setProperty('--delay', (el.matches('.topic,.software article,.method-collection') ? i%3 * .12 : 0) + 's');
   observer.observe(el);
  });
  root.classList.add('motion-ready');
 }
 // Keyboard focus must never land on visually hidden content.
 document.addEventListener('focusin',e => e.target.closest('[data-reveal]')?.classList.add('in'));
 // Small portrait response on mouse devices; no movement forced on touch screens.
 if (stage) {
  stage.addEventListener('pointermove', e => {
   if (isPaused() || !finePointer.matches) return;
   const box = stage.getBoundingClientRect();
   stage.style.setProperty('--tilt-x', ((e.clientX-box.left)/box.width-.5)*7+'deg');
   stage.style.setProperty('--tilt-y', -((e.clientY-box.top)/box.height-.5)*5+'deg');
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{stage.style.setProperty('--tilt-x','0deg');stage.style.setProperty('--tilt-y','0deg');});
 }
 const header = document.querySelector('header');
 const progress = document.createElement('span');
 progress.className='scroll-progress';progress.setAttribute('aria-hidden','true');header?.append(progress);
 let scheduled=false;
 function update(){
  scheduled=false;
  const ratio=Math.max(0,Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight)));
  progress.style.setProperty('--read',ratio);
  header?.classList.toggle('scrolled',scrollY>40);
 }
 const queue=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}};
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('load',queue);document.addEventListener('toggle',queue,true);update();
})();

// A simple, keyboard-accessible lens on the illustrative living system.
(() => {
 const system = document.querySelector('.living-system');
 if (!system) return;
 const captions = { all: 'A living rhizosphere · conceptual illustration.', roots: 'Roots release carbon and take up water and nutrients from soil.', microbes: 'Bacteria and fungi transform organic matter and cycle nutrients near roots.', soil: 'Soil provides habitat, water and nutrients; roots and microbes take up nutrients, while microbial turnover and mineralization release them.' };
 system.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
  system.dataset.layer = button.dataset.view;
  system.querySelectorAll('[data-view]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  system.querySelector('.system-caption').textContent = captions[button.dataset.view];
 }));
})();

// Illustrated navigation supports mouse, touch and keyboard input.
document.querySelectorAll('[data-inspect]').forEach(part => {
 const activate = () => document.querySelector('[data-view="'+part.dataset.inspect+'"]')?.click();
 part.addEventListener('click', activate);
 part.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); } });
});
// Copy the existing installation instructions without changing their contents.
document.querySelectorAll('.software pre, .software article > p:has(> code)').forEach(pre => {
 const button = document.createElement('button');button.type='button';button.className='copy-install';button.textContent='Copy installation code';
 const status = document.createElement('p');status.className='copy-status';status.setAttribute('role','status');
 pre.after(button,status);
 button.addEventListener('click',async () => {
  try { await navigator.clipboard.writeText(pre.textContent.trim());status.textContent='Copied to clipboard.'; }
  catch (_) { status.textContent='Select the code above to copy it manually.'; }
 });
});

/* The figure album. Each tile is a real link to the full-size image, so the
   album works with JavaScript off; this upgrades it to an in-page viewer. */
(() => {
 const tiles = [...document.querySelectorAll('.fig-open')];
 if (!tiles.length) return;

 const box = document.createElement('div');
 box.className = 'lightbox';
 box.hidden = true;
 box.setAttribute('role', 'dialog');
 box.setAttribute('aria-modal', 'true');
 box.setAttribute('aria-label', 'Figure album');
 box.innerHTML =
   '<div class="lightbox-bar">' +
     '<p class="lightbox-count" role="status"></p>' +
     '<div class="lightbox-nav">' +
       '<button type="button" class="lb-prev" aria-label="Previous figure">←</button>' +
       '<button type="button" class="lb-next" aria-label="Next figure">→</button>' +
       '<button type="button" class="lb-close" aria-label="Close album">Close ×</button>' +
     '</div></div>' +
   '<div class="lightbox-stage"><img alt=""></div>' +
   '<div class="lightbox-text"><p class="lightbox-title"></p><p class="lightbox-caption"></p>' +
   '<a class="lightbox-raw" target="_blank" rel="noopener">Open the image file ↗</a></div>';
 document.body.append(box);

 const img = box.querySelector('img');
 const count = box.querySelector('.lightbox-count');
 const title = box.querySelector('.lightbox-title');
 const caption = box.querySelector('.lightbox-caption');
 const raw = box.querySelector('.lightbox-raw');
 const closeBtn = box.querySelector('.lb-close');
 let index = 0;
 let opener = null;

 const show = i => {
  index = (i + tiles.length) % tiles.length;
  const tile = tiles[index];
  const thumb = tile.querySelector('img');
  img.src = tile.getAttribute('href');
  img.alt = thumb ? thumb.alt : '';
  raw.href = tile.getAttribute('href');
  title.textContent = 'Figure ' + tile.dataset.figure + ' · ' + tile.dataset.title;
  caption.textContent = tile.dataset.caption;
  count.textContent = tile.dataset.theme + ' · ' + (index + 1) + ' of ' + tiles.length;
 };

 const open = (i, from) => {
  opener = from;
  show(i);
  box.hidden = false;
  document.documentElement.classList.add('lightbox-open');
  closeBtn.focus();
 };

 const close = () => {
  box.hidden = true;
  document.documentElement.classList.remove('lightbox-open');
  img.removeAttribute('src');
  if (opener) opener.focus();
 };

 tiles.forEach((tile, i) => tile.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;  /* let them open it in a tab */
  event.preventDefault();
  open(i, tile);
 }));

 box.querySelector('.lb-prev').addEventListener('click', () => show(index - 1));
 box.querySelector('.lb-next').addEventListener('click', () => show(index + 1));
 closeBtn.addEventListener('click', close);
 box.addEventListener('click', event => { if (event.target === box) close(); });

 document.addEventListener('keydown', event => {
  if (box.hidden) return;
  if (event.key === 'Escape') { close(); }
  else if (event.key === 'ArrowLeft') { show(index - 1); }
  else if (event.key === 'ArrowRight') { show(index + 1); }
  else if (event.key === 'Tab') {
   /* keep focus inside the dialog while it is open */
   const focusable = [...box.querySelectorAll('button, a[href]')];
   const first = focusable[0], last = focusable[focusable.length - 1];
   if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
   else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
 });
})();
