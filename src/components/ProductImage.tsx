import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { ResponsivePicture } from './ResponsivePicture';

export interface ProductImageProps {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
  zoomed?: boolean;
  zoomOrigin?: string;
  className?: string;
  containerClassName?: string;
}

/**
 * CLS-safe 4:3 product image container with explicit dimensions,
 * WebP responsive srcset, eager/high-priority LCP mode for review heroes,
 * and styled fallback.
 */
export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  priority = false,
  sizes,
  zoomed = false,
  zoomOrigin = '50% 50%',
  className = '',
  containerClassName = '',
}) => {
  const [hasError, setHasError] = useState(false);
  const resolvedSizes =
    sizes ??
    (priority
      ? '(max-width: 1024px) 92vw, 520px'
      : '(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 440px');

  return (
    <div
      className={`relative w-full aspect-[4/3] overflow-hidden bg-[#F8F9FA] dark:bg-[#F3F4F6] flex items-center justify-center ${containerClassName}`}
    >
      {hasError ? (
        <div className="flex flex-col items-center justify-center gap-2 p-6 text-center text-[#4B5563] dark:text-[#9CA3AF] bg-[#F9FAFB] dark:bg-[#18222D] w-full h-full">
          <Package className="w-8 h-8 text-[#9CA3AF] dark:text-[#6B7280]" aria-hidden="true" />
          <span className="text-xs font-medium max-w-[200px] leading-snug">{alt}</span>
        </div>
      ) : (
        <ResponsivePicture
          src={src}
          alt={alt}
          width={800}
          height={600}
          sizes={resolvedSizes}
          priority={priority}
          onError={() => setHasError(true)}
          style={
            zoomed
              ? {
                  transform: 'scale(1.85)',
                  transformOrigin: zoomOrigin,
                }
              : undefined
          }
          className={`w-full h-full object-contain p-3 mix-blend-multiply transition-transform duration-300 ease-out ${className}`}
        />
      )}
    </div>
  );
};
