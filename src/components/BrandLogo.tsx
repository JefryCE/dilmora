import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  darkText?: boolean;
  showSub?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  darkText = true,
  showSub = false
}) => {
  const iconDim = size === 'sm' ? 30 : size === 'lg' ? 46 : 36;
  const textClass =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="group inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"
      >
        <defs>
          <linearGradient id="dlTop" x1="20" y1="14" x2="100" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="dlLeft" x1="18" y1="38" x2="60" y2="106" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B192C" />
            <stop offset="100%" stopColor="#1E3A5F" />
          </linearGradient>
          <linearGradient id="dlRight" x1="60" y1="40" x2="102" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#3730A3" />
          </linearGradient>
        </defs>
        <polygon points="60,12 104,37 60,62 16,37" fill="url(#dlTop)" />
        <polygon points="16,37 60,62 60,108 16,83" fill="url(#dlLeft)" />
        <polygon points="60,62 104,37 104,83 60,108" fill="url(#dlRight)" />
        <path
          d="M40 42 V78 C58 78 76 70 76 58 C76 46 58 42 40 42 Z"
          stroke="#FFFFFF"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="82" cy="38" r="5.5" fill="#FFFFFF" />
      </svg>
      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-display font-extrabold tracking-tight ${textClass} ${
              darkText ? 'text-[#0B192C]' : 'text-white'
            }`}
          >
            DILORA
          </span>
          <span className="font-display font-extrabold text-[10px] px-1.5 py-0.5 rounded-md bg-[#00A878]/15 text-[#047857] border border-[#00A878]/30">
            AI
          </span>
        </div>
        {showSub && (
          <span className={`text-[11px] font-medium mt-0.5 ${darkText ? 'text-slate-500' : 'text-slate-300'}`}>
            Conversational Talent AI
          </span>
        )}
      </div>
    </div>
  );
};
