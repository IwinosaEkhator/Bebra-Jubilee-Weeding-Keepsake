import { photos, gallery } from './content.js';
import { createGalleryCard, loadPhoto } from './components.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader = document.querySelector('#loader');
const bar = document.querySelector('#loader-bar');
const count = document.querySelector('#loader-count');

function setProgress(value) {
  bar.style.width = `${value}%`;
  count.textContent = String(value).padStart(2, '0');
}
function revealPage() {
  setProgress(100);
  document.body.classList.remove('is-loading');
  loader.classList.add('is-finished');
  document.body.classList.add('is-ready');
  setTimeout(() => loader.remove(), reducedMotion ? 0 : 800);
}
document.body.classList.add('is-loading');
if (reducedMotion) revealPage();
else {
  // A lightweight 3.5s choreography: enter, stack, expand, then reveal the hero.
  requestAnimationFrame(() => loader.classList.add('is-entering'));
  setTimeout(() => { loader.classList.add('is-stacked'); setProgress(40); }, 1200);
  setTimeout(() => { loader.classList.add('is-handoff'); document.body.classList.add('is-art-ready'); setProgress(75); }, 1900);
  setTimeout(() => { document.body.classList.add('is-ready'); setProgress(100); }, 2700);
  setTimeout(revealPage, 3200);
}

document.querySelectorAll('[data-photo]').forEach(el => loadPhoto(el, photos[el.dataset.photo]));

const track = document.querySelector('#gallery-track');
gallery.forEach((item, index) => track.append(createGalleryCard(item, index, openLightbox)));

document.querySelector('#prev-photo').addEventListener('click', () => track.scrollBy({ left: -track.clientWidth * .75, behavior: reducedMotion ? 'instant' : 'smooth' }));
document.querySelector('#next-photo').addEventListener('click', () => track.scrollBy({ left: track.clientWidth * .75, behavior: reducedMotion ? 'instant' : 'smooth' }));

const lightbox = document.querySelector('#lightbox');
const lightboxImage = document.querySelector('#lightbox-image');
let activeIndex = 0;
let previousFocus;
function showPhoto(index) {
  activeIndex = (index + gallery.length) % gallery.length;
  lightboxImage.style.backgroundImage = '';
  lightboxImage.classList.remove('has-photo');
  lightboxImage.dataset.placeholder = `Memory / ${String(activeIndex + 1).padStart(2, '0')}`;
  lightboxImage.setAttribute('role', 'img');
  lightboxImage.setAttribute('aria-label', gallery[activeIndex].alt);
  loadPhoto(lightboxImage, gallery[activeIndex].src);
  document.querySelector('#lightbox-caption').textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(gallery.length).padStart(2, '0')} — ${gallery[activeIndex].label}`;
}
function openLightbox(index) {
  previousFocus = document.activeElement;
  showPhoto(index);
  lightbox.hidden = false;
  document.body.classList.add('modal-open');
  document.querySelector('.photo-cursor')?.classList.remove('is-active');
  document.querySelector('#close-lightbox').focus();
}
function closeLightbox() {
  lightbox.hidden = true;
  document.body.classList.remove('modal-open');
  previousFocus?.focus();
}
document.querySelector('#close-lightbox').addEventListener('click', closeLightbox);
document.querySelector('#lightbox-prev').addEventListener('click', () => showPhoto(activeIndex - 1));
document.querySelector('#lightbox-next').addEventListener('click', () => showPhoto(activeIndex + 1));
lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', event => {
  if (lightbox.hidden) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'ArrowLeft') showPhoto(activeIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(activeIndex + 1);
  if (event.key === 'Tab') {
    const controls = [...lightbox.querySelectorAll('button')];
    const next = (controls.indexOf(document.activeElement) + (event.shiftKey ? controls.length - 1 : 1)) % controls.length;
    event.preventDefault(); controls[next].focus();
  }
});

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('visible', 'is-visible');
    observer.unobserve(entry.target);
  }
}), { threshold: .08, rootMargin: '0px 0px -5% 0px' });
document.querySelectorAll('.reveal, .motion-reveal, .motion-photo, .chapter').forEach(el => observer.observe(el));

// Printed photographs can be brought forward with a click, tap, or keyboard.
document.querySelectorAll('.intro .photo-stack .photo-printed, .chapter-joy .photo-stack .photo-printed').forEach((frame, index) => {
  frame.tabIndex = 0;
  frame.setAttribute('role', 'button');
  frame.setAttribute('aria-label', `Bring photograph ${index + 1} forward`);
  frame.setAttribute('aria-pressed', 'false');
  const select = () => {
    const wasSelected = frame.classList.contains('is-selected');
    frame.closest('.photo-stack').querySelectorAll('.photo-printed').forEach(item => {
      item.classList.remove('is-selected');
      item.setAttribute('aria-pressed', 'false');
    });
    if (!wasSelected) {
      frame.classList.add('is-selected');
      frame.setAttribute('aria-pressed', 'true');
    }
  };
  frame.addEventListener('click', select);
  frame.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); }
  });
});

// A restrained cursor cue appears only where a precise pointer exists.
if (!reducedMotion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const cursor = document.createElement('div');
  cursor.className = 'photo-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.append(cursor);
  let x = 0, y = 0, pending = false;
  document.addEventListener('pointermove', event => {
    x = event.clientX; y = event.clientY;
    if (!pending) {
      pending = true;
      requestAnimationFrame(() => {
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        pending = false;
      });
    }
    const target = event.target.closest('.gallery-card, .photo-stack .photo-printed');
    cursor.textContent = target?.classList.contains('gallery-card') ? 'VIEW' : 'EXPLORE';
    cursor.classList.toggle('is-active', !!target && !document.body.classList.contains('modal-open'));
  }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-active'));
}
