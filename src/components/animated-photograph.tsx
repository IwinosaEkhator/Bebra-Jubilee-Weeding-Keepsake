type Props = { className: string; photo: string; placeholder: string; label: string; speed?: number };

export function AnimatedPhotograph({ className, photo, placeholder, label, speed = 0 }: Props) {
  return <div className={`photo-frame photo-printed motion-photo animated-photograph ${className}`} data-photo={photo} data-placeholder={placeholder} data-parallax={speed} role="img" aria-label={label} />;
}
