import React from 'react';
import { getResponsiveImageVariants, resolveAssetUrl } from '../utils/router';

export interface ResponsivePictureProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  priority?: boolean;
  loading?: 'eager' | 'lazy';
  decoding?: 'sync' | 'async' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  className?: string;
  pictureClassName?: string;
  style?: React.CSSProperties;
  onError?: () => void;
}

/**
 * Emits a semantic <picture> with 480w/800w WebP <source> variants for catalog
 * images alongside an explicit-dimension <img> fallback.
 */
export const ResponsivePicture: React.FC<ResponsivePictureProps> = ({
  src,
  alt,
  width,
  height,
  sizes = '420px',
  priority = false,
  loading,
  decoding,
  fetchPriority,
  className = '',
  pictureClassName = 'contents',
  style,
  onError,
}) => {
  const variants = getResponsiveImageVariants(src);
  const resolvedFallback = variants?.fallbackSrc ?? resolveAssetUrl(src);
  const effectiveLoading = loading ?? (priority ? 'eager' : 'lazy');
  const effectiveDecoding = decoding ?? (priority ? 'sync' : 'async');
  const effectiveFetchPriority = fetchPriority ?? (priority ? 'high' : 'auto');

  const imgEl = (
    <img
      src={resolvedFallback}
      alt={alt}
      width={width}
      height={height}
      loading={effectiveLoading}
      decoding={effectiveDecoding}
      fetchPriority={effectiveFetchPriority}
      referrerPolicy="no-referrer"
      onError={onError}
      style={style}
      className={className}
    />
  );

  if (!variants) {
    return imgEl;
  }

  return (
    <picture className={pictureClassName}>
      <source type="image/webp" srcSet={variants.webpSrcSet} sizes={sizes} />
      {imgEl}
    </picture>
  );
};
