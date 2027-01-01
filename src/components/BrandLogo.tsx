import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  light?: boolean;
}

const LOGO_SRC = '/assets/aistudio/Doctor-JI_Medical_Healthcare_Logo_301653a2.png';

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, light = false }) => {
  if (light) {
    return (
      <span className="inline-flex items-center justify-center bg-white rounded-2xl px-4 py-2 shadow-sm shrink-0 select-none">
        <img
          src={LOGO_SRC}
          alt="DOCTOR-JI MEDICAL logo"
          referrerPolicy="no-referrer"
          className={`${compact ? 'h-14' : 'h-20'} w-auto object-contain block`}
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center shrink-0 select-none">
      <img
        src={LOGO_SRC}
        alt="DOCTOR-JI MEDICAL logo"
        referrerPolicy="no-referrer"
        className={`${compact ? 'h-12 sm:h-14' : 'h-20'} w-auto object-contain block mix-blend-multiply`}
      />
    </span>
  );
};
