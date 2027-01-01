import React, { useState } from 'react';
import { HeartPulse } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1557B8]/12 via-[#F5F8FC] to-[#65B83D]/14 text-[#1557B8] p-4 text-center ${className}`}
      >
        <HeartPulse className="w-8 h-8 opacity-70" aria-hidden="true" />
        {fallbackLabel && (
          <span className="mt-2 text-xs font-display font-semibold text-[#17243A]/80">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
