const introScreen = document.querySelector('#intro-screen');
if (typeof introScreen.showModal === 'function') {
  const introLogo = introScreen.querySelector('img');
  introLogo.src = document.querySelector('.hero-photo img').src;
  introScreen.showModal();

  const closeIntro = () => introScreen.close();
  let introTimer = window.setTimeout(closeIntro, 5000);
  introScreen.addEventListener('close', () => window.clearTimeout(introTimer), { once: true });
  introScreen.querySelector('button').addEventListener('click', closeIntro);
  introLogo.decode().then(() => {
    if (introScreen.open) {
      window.clearTimeout(introTimer);
      introTimer = window.setTimeout(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || typeof introScreen.animate !== 'function') {
          closeIntro();
          return;
        }
        introScreen.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 650,
          easing: 'ease-out',
          fill: 'forwards'
        }).finished.then(closeIntro, closeIntro);
      }, 2250);
    }
  }, closeIntro);
}

const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');
const menuLinks = Array.from(menu.querySelectorAll('a'));
const compactNavigation = matchMedia('(max-width: 850px)');

function closeMenu() {
  menu.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
}

function setCurrentSection() {
  const activeSection = location.hash || '#start';
  for (const link of menuLinks) {
    if (link.hash === activeSection) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

menu.classList.add('is-enhanced');
menuToggle.hidden = false;
menuToggle.addEventListener('click', () => {
  const isOpen = menu.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});
menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
menu.parentElement.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
  }
});
compactNavigation.addEventListener('change', closeMenu);
window.addEventListener('hashchange', setCurrentSection);
setCurrentSection();

const photos = Array.from(document.querySelectorAll('.gallery-photo'));
const dialog = document.querySelector('#gallery-dialog');
const largeImage = document.querySelector('#gallery-large');
const count = document.querySelector('#gallery-count');
let currentPhoto = 0;
let galleryOpener;

function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const photo = photos[currentPhoto];
  largeImage.src = photo.href;
  largeImage.alt = photo.querySelector('img').alt;
  count.textContent = `${currentPhoto + 1} z ${photos.length}`;
}

function openGallery(index, opener) {
  galleryOpener = opener;
  showPhoto(index);
  dialog.showModal();
}

if (typeof dialog.showModal === 'function') {
  document.querySelector('.gallery-action').hidden = false;
  document.querySelector('#gallery-open').addEventListener('click', (event) => {
    openGallery(0, event.currentTarget);
  });
  photos.forEach((photo, index) => {
    photo.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openGallery(index, photo);
    });
  });
  document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  document.querySelector('#gallery-next').addEventListener('click', () => showPhoto(currentPhoto + 1));
  document.querySelector('#gallery-prev').addEventListener('click', () => showPhoto(currentPhoto - 1));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
    if (event.key === 'ArrowRight') showPhoto(currentPhoto + 1);
  });
  dialog.addEventListener('close', () => galleryOpener?.focus());
}
