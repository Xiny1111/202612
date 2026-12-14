(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = document.querySelector('.metric-scene'), metricTrack = document.querySelector('.metric-track');
  const metricCards = [...document.querySelectorAll('.metric-card')], dots = [...document.querySelectorAll('[data-metric]')];
  const toneSections = [...document.querySelectorAll('[data-tone]')];
  const readingBlocks = [...document.querySelectorAll('.reading-reveal')];
  readingBlocks.forEach(block => {
    const text = block.textContent;
    block.setAttribute('aria-label', text);
    block.textContent = '';
    for (const character of text) {
      const span = document.createElement('span');
      span.textContent = character;
      span.setAttribute('aria-hidden', 'true');
      block.append(span);
    }
  });
  const marquee = document.querySelector('.work-marquee');
  const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
  const mix = (a, b, p) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(',')})`;
  let dirty = true;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.08 });
  document.querySelectorAll('.chapter-head, .three-grid, .wide-stats, .project-grid, .findings, .screen-shot').forEach(el => { el.classList.add('reveal'); observer.observe(el); });
  function updateScroll() {
    const vh = innerHeight;
    if (!reduceMotion.matches) {
      const p = clamp(-scene.getBoundingClientRect().top / Math.max(1, scene.offsetHeight - vh));
      metricTrack.style.transform = `translate3d(${-p * 75}%,0,0)`;
      const current = Math.round(p * 3);
      dots.forEach((d, i) => d.setAttribute('aria-pressed', String(i === current)));
      document.querySelector('.metric-page').textContent = `0${current + 1} — 04`;
      metricCards.forEach((card, i) => { card.querySelector('strong').style.transform = `translateY(${clamp((p * 3 - i) * -24, -24, 24)}px)`; });
      toneSections.forEach(section => {
        const p = clamp((vh * .85 - section.getBoundingClientRect().top) / (vh * .85));
        section.style.setProperty('--paper', mix([255,255,255], [17,17,17], p));
        section.style.setProperty('--ink', p < .52 ? '#111111' : '#ffffff');
        section.style.setProperty('--muted', p < .52 ? '#454640' : '#b4b5af');
        section.style.setProperty('--line', mix([201,203,197], [57,57,60], p));
      });
      readingBlocks.forEach(block => {
        const rect = block.getBoundingClientRect();
        const p = clamp((vh * .85 - rect.top) / (vh * .55));
        const characters = block.children;
        for (let i = 0; i < characters.length; i++) characters[i].classList.toggle('read', i / characters.length < p);
      });
      const mp = clamp((vh - marquee.getBoundingClientRect().top) / (vh + marquee.offsetHeight));
      marquee.children[0].style.transform = `translateX(${(mp-.5)*-2}vw)`;
      marquee.children[1].style.transform = `translateX(${(mp-.5)*2}vw)`;
    }
  }
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { dirty = true; });
  dots.forEach(dot => dot.addEventListener('click', () => {
    const top = scene.getBoundingClientRect().top + scrollY + (scene.offsetHeight - innerHeight) * Number(dot.dataset.metric) / 3;
    scrollTo({ top, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
  }));
  function frame() {
    if (dirty) { updateScroll(); dirty = false; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  reduceMotion.addEventListener('change', () => { dirty = true; if (reduceMotion.matches) toneSections.forEach(s => ['--paper','--ink','--muted','--line'].forEach(k => s.style.removeProperty(k))); });
  const track = document.querySelector('#assetTrack');
  document.querySelectorAll('[data-slide]').forEach(b => b.addEventListener('click', () => track.scrollBy({ left: Number(b.dataset.slide)*track.clientWidth*.75, behavior: reduceMotion.matches ? 'instant' : 'smooth' })));
  const modal = document.querySelector('#imageModal');let lastFocus;
  document.querySelectorAll('.gallery img,.delivery-cases img,.screen-shot img,.motion-card > img').forEach(image => {
    image.tabIndex=0;image.setAttribute('role','button');image.setAttribute('aria-label','放大：'+image.alt);
    const open = () => { lastFocus=image;const current=window.XinyiGallery?.current(image.closest('.asset'));modal.querySelector('img').src=current?.src||image.dataset.fullSrc||image.src;modal.querySelector('img').alt=current?.alt||image.alt;modal.showModal();document.body.style.overflow='hidden'; };
    image.addEventListener('click',open);image.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
  });
  modal.querySelector('button').addEventListener('click',()=>modal.close());
  // Some mobile browsers hit the shared 3D deck instead of its visible image.
  // Recover the card under that point without opening empty canvas space.
  document.querySelectorAll('.motion-stage').forEach(stage=>stage.addEventListener('click',event=>{
    if(event.target.closest('img,button')||document.body.classList.contains('image-editing')||modal.open)return;
    const candidates=[...stage.querySelectorAll('.motion-card>img')].map(image=>({image,rect:image.getBoundingClientRect()})).filter(({rect:r})=>event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom);
    candidates.sort((a,b)=>Math.hypot(event.clientX-a.rect.left-a.rect.width/2,event.clientY-a.rect.top-a.rect.height/2)-Math.hypot(event.clientX-b.rect.left-b.rect.width/2,event.clientY-b.rect.top-b.rect.height/2));
    if(candidates[0])candidates[0].image.click();
  }));
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
  modal.addEventListener('close',()=>{document.body.style.overflow='';modal.querySelector('img').removeAttribute('src');lastFocus?.focus({preventScroll:true});});
})();
