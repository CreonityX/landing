document.querySelectorAll('.rail-controls').forEach((controls) => {
  const [previous, next] = controls.querySelectorAll('button');
  const rail = document.getElementById(previous.getAttribute('aria-controls'));

  function updateControls() {
    const limit = rail.scrollWidth - rail.clientWidth;
    controls.hidden = limit <= 1;
    rail.tabIndex = controls.hidden ? -1 : 0;
    previous.disabled = rail.scrollLeft <= 1;
    next.disabled = rail.scrollLeft >= limit - 1;
  }

  function moveRail(direction) {
    const { scrollLeft } = rail;
    const limit = rail.scrollWidth - rail.clientWidth;
    if (limit <= 1) return;

    const origin = rail.getBoundingClientRect().left - scrollLeft;
    const snapPoints = [...rail.children]
      .filter((item) => getComputedStyle(item).scrollSnapAlign !== 'none')
      .map((item) => Math.min(limit, item.getBoundingClientRect().left - origin));

    if (direction < 0) snapPoints.reverse();
    const target = snapPoints.find((position) => direction * (position - scrollLeft) > 1);
    if (target !== undefined) rail.scrollTo({ left: target });
  }

  controls.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    moveRail(Number(button.dataset.direction));
  });

  rail.addEventListener('keydown', (event) => {
    if (event.target !== rail || controls.hidden) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    event.preventDefault();
    moveRail(event.key === 'ArrowLeft' ? -1 : 1);
  });

  rail.addEventListener('scroll', updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(rail);
  updateControls();
});
