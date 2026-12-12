interface InstitutionLogoProps {
  src: string;
  darkSrc?: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg';
}

export function InstitutionLogo({
  src,
  darkSrc,
  alt,
  size = 'md',
}: InstitutionLogoProps) {
  const sizeClass =
    size === 'sm'
      ? 'h-9 w-9 p-0.5'
      : size === 'lg'
      ? 'h-12 w-12 p-0.5'
      : 'h-10 w-10 p-0.5';

  return (
    <div
      className={`${sizeClass} bg-transparent flex items-center justify-center shrink-0 overflow-hidden`}
    >
      {darkSrc ? (
        <>
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain block dark:hidden"
          />
          <img
            src={darkSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain hidden dark:block"
          />
        </>
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
      )}
    </div>
  );
}
