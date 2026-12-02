(() => {
  const model = document.querySelector('#heroDiver');
  const fallback = document.querySelector('.diver-css-fallback');
  const controlGroup = document.querySelector('.diver-controls');
  const buttons = [...document.querySelectorAll('[data-diver-animation]')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReady = false;

  function showFallback() {
    model.classList.remove('is-ready');
    fallback.classList.remove('is-hidden');
    controlGroup.hidden = true;
    buttons.forEach(button => { button.disabled = true; });
  }

  function selectAnimation(name) {
    buttons.forEach(button => {
      const selected = button.dataset.diverAnimation === name;
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  model.addEventListener('load', () => {
    const animations = model.availableAnimations || [];
    if (!animations.length) {
      showFallback();
      return;
    }

    isReady = true;
    const firstAnimation = animations.includes('Diver_Idle_Loop')
      ? 'Diver_Idle_Loop'
      : animations[0];
    model.animationName = firstAnimation;
    model.classList.add('is-ready');
    fallback.classList.add('is-hidden');
    controlGroup.hidden = false;

    buttons.forEach(button => {
      button.disabled = !animations.includes(button.dataset.diverAnimation);
      button.addEventListener('click', () => {
        if (!isReady || button.disabled) return;
        const animation = button.dataset.diverAnimation;
        model.animationName = animation;
        model.currentTime = 0;
        selectAnimation(animation);
        if (animation === 'Diver_Collect' || reduceMotion.matches) {
          model.play({repetitions: 1});
        } else {
          model.play();
        }
      });
    });
    selectAnimation(firstAnimation);

    if (reduceMotion.matches) {
      model.removeAttribute('autoplay');
      model.pause();
    } else {
      model.play();
    }
  });

  model.addEventListener('error', showFallback);
  setTimeout(() => {
    if (!customElements.get('model-viewer') || !isReady) showFallback();
  }, 10000);
})();
