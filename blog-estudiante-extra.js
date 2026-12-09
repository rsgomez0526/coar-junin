(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Entry + scroll reveals. */
  const reveals = [...document.querySelectorAll('.reveal')];
  reveals.forEach((element, index) => element.style.setProperty('--reveal-delay', `${(index % 4) * 75}ms`));
  if (reducedMotion || !('IntersectionObserver' in window)) reveals.forEach((element) => element.classList.add('is-visible'));
  else {
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold:.12 });
    reveals.forEach((element) => observer.observe(element));
  }

  /* Reusable image slots: local preview, replacement and removal. */
  document.querySelectorAll('.image-slot').forEach((slot) => {
    const input = slot.querySelector('.image-file-input');
    const image = slot.querySelector('.image-slot-image');
    const placeholder = slot.querySelector('.image-placeholder');
    const clearButton = slot.querySelector('.image-clear-button');
    if (!image) return;

    function renderImage() {
      const hasImage = Boolean(image.getAttribute('src'));
      image.hidden = !hasImage;
      if (placeholder) placeholder.hidden = hasImage;
      if (clearButton) clearButton.hidden = !hasImage;
      slot.classList.toggle('has-image', hasImage);
    }

    if (input) input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) { input.value = ''; return; }
      if (image.dataset.objectUrl) URL.revokeObjectURL(image.dataset.objectUrl);
      const objectUrl = URL.createObjectURL(file);
      image.dataset.objectUrl = objectUrl;
      image.src = objectUrl;
      image.alt = file.name;
      renderImage();
    });

    if (clearButton) clearButton.addEventListener('click', () => {
      if (image.dataset.objectUrl) URL.revokeObjectURL(image.dataset.objectUrl);
      delete image.dataset.objectUrl;
      image.removeAttribute('src');
      if (input) input.value = '';
      renderImage();
    });
    renderImage();
  });
})();
