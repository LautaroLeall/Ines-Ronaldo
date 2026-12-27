import { useState } from 'react';

export function ResilientImage({
  src,
  alt = '',
  className = '',
  style,
  loading = 'lazy',
  draggable = false,
  fallback = null,
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return fallback;
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={draggable}
      style={style}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
