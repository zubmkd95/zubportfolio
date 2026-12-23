// Only animate the artwork while the projection is visible.
(() => {
  const stage = document.querySelector('.campus-stage');
  if (!stage || !('IntersectionObserver' in window)) return;
  let visible = false;
  const update = () => stage.classList.toggle('cm-on', visible && !document.hidden);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(stage);
  document.addEventListener('visibilitychange', update);
})();
