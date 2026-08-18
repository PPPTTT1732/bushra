import React, { useEffect } from 'react';

/**
 * SmoothScroll - Lightweight, non-blocking scroll management
 * Ensures instant responsiveness and standard 60/120fps scrolling.
 */
export default function SmoothScroll({ children }) {
  useEffect(() => {
    // Enable smooth scrolling behavior natively in modern browsers
    document.documentElement.style.scrollBehavior = 'smooth';

    return () => {
      document.documentElement.style.scrollBehavior = '';
    };
  }, []);

  return <>{children}</>;
}
