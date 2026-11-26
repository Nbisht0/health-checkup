import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function SafeImage({
  src,
  alt,
  fallbackTitle = 'Image preview',
  className = '',
  wrapperClassName = '',
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle}
        className={`flex flex-col items-center justify-center bg-[#F1EFE9] text-[#475569] p-6 text-center ${wrapperClassName}`}
      >
        <ImageOff className="w-8 h-8 text-[#0F766E] mb-2" aria-hidden="true" />
        <span className="text-sm font-medium text-[#18222D]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
