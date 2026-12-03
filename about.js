(() => {
  const page = document.querySelector('.company-about');
  const path = page?.querySelector('.company-evolution-path');
  if (path && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const view = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      path.classList.add('company-evolution-play');
      view.disconnect();
    }, { threshold: 0.22 });
    view.observe(path);
  }

  const demo = page?.querySelector('.company-demo');
  const controls = demo?.querySelector('.company-demo-controls');
  if (!controls) return;
  const buttons = [...controls.querySelectorAll('button[aria-controls]')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  if (!buttons.length || panels.some(panel => !panel)) return;

  function show(current, animate) {
    buttons.forEach((button, index) => {
      const selected = index === current;
      button.setAttribute('aria-pressed', String(selected));
      panels[index].hidden = !selected;
      panels[index].classList.toggle('company-demo-enter', selected && animate);
    });
  }

  show(0, false);
  controls.hidden = false;
  demo.querySelector('.company-demo-panels').setAttribute('aria-live', 'polite');
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') !== 'true') show(index, true);
  }));
})();
