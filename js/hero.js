// The wide clips include the wordmark. Portrait uses the existing SVG over
// a logo-free strip of the same footage so narrow screens never crop the name.
(() => {
  const year = document.getElementById('jl-year');
  if (year) year.textContent = new Date().getFullYear();
  const control = document.querySelector('.jl-motion');
  let paused = false;
  const hero = document.querySelector('.jl-hero');
  const video = hero.querySelector('video');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  let visible = true;
  let source = '';
  let timer;

  function still() {
    if (control) control.hidden = true;
    hero.classList.remove('is-playing', 'has-wordmark');
  }

  function update() {
    if (motion.matches || connection?.saveData) {
      paused = false;
      if (control) control.textContent = 'Pause video';
      still();
      if (source) {
        source = '';
        video.removeAttribute('src');
        video.load();
      }
      return;
    }
    if (paused || !visible || document.hidden) {
      video.pause();
      return;
    }
    const portrait = hero.clientWidth < hero.clientHeight * 0.91;
    const compact = hero.clientWidth < 980 || matchMedia('(pointer: coarse)').matches;
    const next = portrait ? 'columns' : compact ? 'compact' : 'hero';
    if (next !== source) {
      still();
      source = next;
      video.src = 'video/' + source + '.mp4';
    }
    if (video.paused) {
      video.muted = true;
      video.play().catch(error => {
        if (error.name !== 'AbortError' && source === next) still();
      });
    }
  }

  control?.addEventListener('click', () => {
    paused = !paused;
    control.textContent = paused ? 'Play video' : 'Pause video';
    update();
  });
  video.addEventListener('playing', () => {
    if (control) control.hidden = false;
    hero.classList.toggle('has-wordmark', source !== 'columns');
    hero.classList.add('is-playing');
  });
  video.addEventListener('error', still);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pageshow', update);
  motion.addEventListener('change', update);
  connection?.addEventListener('change', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(hero);
  }
  const resized = () => {
    clearTimeout(timer);
    timer = setTimeout(update, 150);
  };
  if ('ResizeObserver' in window) new ResizeObserver(resized).observe(hero);
  else window.addEventListener('resize', resized);
  update();
})();
