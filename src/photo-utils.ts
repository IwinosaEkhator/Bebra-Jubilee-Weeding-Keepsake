import type { GalleryItem } from './wedding-content';

export function loadPhoto(element: HTMLElement, src: string | null) {
  if (!src) return;
  const image = new Image();
  image.onload = () => {
    element.style.backgroundImage = `url("${src}")`;
    element.classList.add('has-photo');
  };
  image.src = src;
}

export function createGalleryCard(item: GalleryItem, index: number, onOpen: (index: number) => void) {
  const number = String(index + 1).padStart(2, '0');
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'photo-frame photo-portrait gallery-card';
  card.dataset.placeholder = `Memory / ${number}`;
  card.setAttribute('aria-label', `Open photograph ${index + 1}: ${item.alt}`);
  const counter = document.createElement('span');
  counter.className = 'gallery-number';
  counter.textContent = number;
  const caption = document.createElement('span');
  caption.className = 'gallery-label';
  caption.textContent = item.label;
  card.append(counter, caption);
  card.addEventListener('click', () => onOpen(index));
  loadPhoto(card, item.src);
  return card;
}

