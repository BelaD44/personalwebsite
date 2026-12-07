/* Resize adjacent workspace panels without re-rendering their contents. */
window.App.initLayout = function () {
  const workspace = document.getElementById('workspace');
  const panels = [...workspace.querySelectorAll('.col')];
  const handles = [...workspace.querySelectorAll('.divider')];
  const stacked = window.matchMedia('(max-width: 1000px)');
  const defaults = [0.29, 0.34, 0.37];
  let drag = null;

  function sizes() {
    return panels.map(panel => {
      const rect = panel.getBoundingClientRect();
      return stacked.matches ? rect.height : rect.width;
    });
  }

  function limits(widths, i) {
    const pair = widths[i] + widths[i + 1];
    const minimum = Math.min(stacked.matches ? 215 : 270, pair / 2);
    return { pair, minimum, maximum: pair - minimum };
  }

  function updateHandles() {
    const widths = sizes();
    handles.forEach((handle, i) => {
      const { pair, minimum, maximum } = limits(widths, i);
      const percent = value => String(Math.round(100 * value / pair));
      handle.setAttribute('aria-orientation', stacked.matches ? 'horizontal' : 'vertical');
      handle.setAttribute('aria-valuemin', percent(minimum));
      handle.setAttribute('aria-valuemax', percent(maximum));
      handle.setAttribute('aria-valuenow', percent(widths[i]));
    });
  }

  function move(widths, i, delta) {
    const { pair, minimum, maximum } = limits(widths, i);
    const first = Math.max(minimum, Math.min(maximum, widths[i] + delta));
    const next = widths.slice();
    next[i] = first;
    next[i + 1] = pair - first;
    panels.forEach((panel, j) => panel.style.setProperty('--share', next[j]));
    updateHandles();
  }

  function resetLayout() {
    panels.forEach((panel, i) => panel.style.setProperty('--share', defaults[i]));
    updateHandles();
  }

  const coordinate = event => stacked.matches ? event.clientY : event.clientX;
  handles.forEach((handle, i) => {
    handle.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag) return;
      handle.focus({preventScroll: true});
      handle.setPointerCapture(event.pointerId);
      drag = {id: event.pointerId, start: coordinate(event), widths: sizes()};
      document.body.classList.add('resizing');
      event.preventDefault();
    });
    handle.addEventListener('pointermove', event => {
      if (drag?.id === event.pointerId) move(drag.widths, i, coordinate(event) - drag.start);
    });
    handle.addEventListener('lostpointercapture', event => {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      document.body.classList.remove('resizing');
    });
    handle.addEventListener('keydown', event => {
      const step = event.shiftKey ? 64 : 16;
      const keys = stacked.matches ? {ArrowUp: -step, ArrowDown: step} : {ArrowLeft: -step, ArrowRight: step};
      const delta = {...keys, Home: -Infinity, End: Infinity}[event.key];
      if (delta === undefined) return;
      event.preventDefault();
      move(sizes(), i, delta);
    });
  });
  resetLayout();
  stacked.addEventListener('change', resetLayout);
  new ResizeObserver(updateHandles).observe(workspace);
};
