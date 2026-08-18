import React, { useState } from 'react';

export function TransparentLogo({
  src = '/logo.png',
  alt = 'Bushra Machallah',
  className = '',
  width,
  height,
}) {
  const [error, setError] = useState(false);

  // If image fails or empty, show royal gold brand insignia
  if (error || !src) {
    return (
      <div
        className={`brand-fallback-logo ${className}`}
        style={{
          width: width || 44,
          height: height || 44,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(circle at 35% 35%, #2A1F13 0%, #120D08 100%)',
          borderRadius: '50%',
          border: '1.5px solid rgba(232, 184, 109, 0.4)',
          boxShadow: '0 0 15px rgba(232, 184, 109, 0.2)',
          color: '#E8B86D',
          fontWeight: 700,
          fontFamily: "'Cinzel', 'Cormorant Garamond', serif",
          fontSize: '1.1rem',
          letterSpacing: '0.05em',
          userSelect: 'none',
          flexShrink: 0,
        }}
      >
        <span>BM</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      width={width}
      height={height}
      loading="eager"
      decoding="async"
      onError={() => setError(true)}
      style={{
        objectFit: 'contain',
        filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.35))',
      }}
    />
  );
}

export default TransparentLogo;


