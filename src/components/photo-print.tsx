import Image from "next/image";
import { photoPlaceholder } from "../photo-previews";
import { photos } from "../wedding-content";

type PhotoPrintProps = {
  className: string;
  photo: string;
  placeholder: string;
};

export function PhotoPrint({ className, photo, placeholder }: PhotoPrintProps) {
  const src = photos[photo];
  return <div className={`${className} ${src ? "has-photo" : ""}`} data-photo={photo} data-placeholder={placeholder}>
    {src && <Image {...photoPlaceholder(src)} src={src} alt="" fill sizes="(max-width: 760px) 55vw, 30vw" quality={80} preload={className.includes("loader-card") && photo === "heroTwo"} className="optimized-photo" />}
  </div>;
}

