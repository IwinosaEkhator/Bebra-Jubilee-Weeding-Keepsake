// Small, reusable DOM primitives for the photographic experience.
// They deliberately use the same CSS classes as the hand-composed hero and story.
export function loadPhoto(element, src) {
  if (!element || !src) return;
  const image = new Image();
  image.onload = () => {
    element.style.backgroundImage = `url("${src}")`;
    element.classList.add("has-photo");
  };
  image.src = src;
}

export function createPhotoFrame({
  src,
  alt,
  placeholder,
  variant = "portrait",
  className = "",
  tag = "div",
}) {
  const frame = document.createElement(tag);
  frame.className = `photo-frame photo-${variant} ${className}`.trim();
  frame.dataset.placeholder = placeholder;
  frame.setAttribute("aria-label", src ? alt : `Placeholder: ${placeholder}`);
  loadPhoto(frame, src);
  return frame;
}

export function createGalleryCard(item, index, onOpen) {
  const number = String(index + 1).padStart(2, "0");
  const card = createPhotoFrame({
    src: item.src,
    alt: item.alt,
    placeholder: `Memory / ${number}`,
    variant: "portrait",
    className: "gallery-card",
    tag: "button",
  });
  card.type = "button";
  card.setAttribute("aria-label", `Open photograph ${index + 1}: ${item.alt}`);
  const counter = document.createElement("span");
  counter.className = "gallery-number";
  counter.textContent = number;
  const caption = document.createElement("span");
  caption.className = "gallery-label";
  caption.textContent = item.label;
  card.append(counter, caption);
  card.addEventListener("click", () => onOpen(index));
  return card;
}
