import Image from "next/image";
import { photoPlaceholder } from "../photo-previews";
import { photos } from "../wedding-content";

type Props = { className: string; photo: string; placeholder: string; label: string; speed?: number };

export function AnimatedPhotograph({ className, photo, placeholder, label, speed = 0 }: Props) {
  const src = photos[photo];
  return <div className={`photo-frame photo-printed motion-photo animated-photograph ${className} ${src ? "has-photo" : ""}`} data-photo={photo} data-placeholder={placeholder} data-parallax={speed} role="img" aria-label={label}>
    {src && <Image {...photoPlaceholder(src)} src={src} alt="" fill sizes="(max-width: 760px) 90vw, 50vw" quality={80} className="optimized-photo" />}
  </div>;
}
