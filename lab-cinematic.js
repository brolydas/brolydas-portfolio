(() => {
  const stage = document.querySelector('[data-proof-stage]');
  if (!stage) return;
  const sheet = stage.querySelector('.proof-sheet');
  const weight = stage.querySelector('input');
  const output = stage.querySelector('output');
  const pause = stage.querySelector('.proof-pause');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = preference.matches;
  let animation;
  function pose(degrees) {
    animation?.stop();
    if (paused || !window.Motion) {
      sheet.style.transform = 'rotate(-7deg)';
      return;
    }
    animation = Motion.animate(sheet, { rotate: degrees }, { duration: .32, ease: [.22,1,.36,1] });
  }
  function setPause(value) {
    paused = value;
    pause.setAttribute('aria-pressed', String(value));
    pause.textContent = value ? 'Resume motion' : 'Pause motion';
    pose(-7);
  }
  weight.addEventListener('input', () => {
    sheet.style.setProperty('--weight', weight.value);
    output.value = weight.value;
  });
  stage.addEventListener('pointermove', e => {
    if (paused || e.pointerType !== 'mouse') return;
    const bounds = stage.getBoundingClientRect();
    pose(-7 + ((e.clientX - bounds.left) / bounds.width - .5) * 9);
  });
  stage.addEventListener('pointerleave', () => pose(-7));
  pause.addEventListener('click', () => setPause(!paused));
  preference.addEventListener('change', e => setPause(e.matches));
  setPause(paused);
})();
