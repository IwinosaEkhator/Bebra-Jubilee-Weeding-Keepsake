type PhotoPrintProps = {
  className: string;
  photo: string;
  placeholder: string;
};

export function PhotoPrint({ className, photo, placeholder }: PhotoPrintProps) {
  return <div className={className} data-photo={photo} data-placeholder={placeholder} />;
}
