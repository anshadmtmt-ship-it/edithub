import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface BrandLogoRendererProps {
  title: string;
  url: string;
  className?: string;
}

export const BrandLogoRenderer: React.FC<BrandLogoRendererProps> = ({
  title,
  url,
  className = 'w-6 h-6',
}) => {
  const [currentSourceIndex, setCurrentSourceIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Normalize and extract domain
  const getDomain = (urlStr: string) => {
    try {
      let clean = urlStr.trim();
      if (!/^https?:\/\//i.test(clean)) {
        clean = 'https://' + clean;
      }
      const parsed = new URL(clean);
      return parsed.hostname.replace('www.', '');
    } catch {
      return urlStr.replace('https://', '').replace('http://', '').split('/')[0].replace('www.', '').trim();
    }
  };

  const domain = getDomain(url);
  const firstLetter = title.trim().charAt(0).toUpperCase() || '?';

  // Favicon priority sources
  const sources = [
    `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
    `https://icon.horse/icon/${domain}`,
    `https://${domain}/favicon.ico`,
  ];

  // Reset state when URL changes (essential for editing links immediately)
  useEffect(() => {
    setCurrentSourceIndex(0);
    setLoading(true);
    setHasError(false);
  }, [url]);

  const handleLoad = () => {
    setLoading(false);
  };

  const handleError = () => {
    if (currentSourceIndex < sources.length - 1) {
      setCurrentSourceIndex((prev) => prev + 1);
    } else {
      setHasError(true);
      setLoading(false);
    }
  };

  // Fallback: Generate custom letter gradient placeholder
  if (!domain || hasError) {
    const gradients = [
      'from-amber-500 to-orange-600 shadow-amber-500/10',
      'from-emerald-500 to-teal-600 shadow-emerald-500/10',
      'from-blue-500 to-indigo-600 shadow-blue-500/10',
      'from-purple-500 to-fuchsia-600 shadow-purple-500/10',
      'from-pink-500 to-rose-600 shadow-pink-500/10',
      'from-cyan-500 to-blue-600 shadow-cyan-500/10',
    ];
    const charCode = firstLetter.charCodeAt(0) || 0;
    const gradient = gradients[charCode % gradients.length];

    return (
      <div 
        className={`${className} flex items-center justify-center bg-gradient-to-br ${gradient} rounded-lg text-white font-extrabold font-heading text-xs shadow select-none`}
      >
        {firstLetter}
      </div>
    );
  }

  return (
    <div className={`${className} relative flex items-center justify-center overflow-hidden rounded-lg bg-bg-secondary flex-shrink-0`}>
      {/* Loading shimmer skeleton */}
      {loading && (
        <div className="absolute inset-0 rounded-lg shimmer bg-bg-secondary" />
      )}

      {/* Favicon image */}
      <motion.img
        src={sources[currentSourceIndex]}
        alt={title}
        onLoad={handleLoad}
        onError={handleError}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={loading ? {} : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-full h-full object-contain rounded-lg max-w-full max-h-full"
        style={{ display: loading ? 'none' : 'block' }}
      />
    </div>
  );
};
