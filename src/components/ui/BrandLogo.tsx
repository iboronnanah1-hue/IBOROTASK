import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  onClick,
}) => {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#102A43]';

  const content = (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={variant === 'light' ? '#0D9668' : '#102A43'}
        />
        <path
          d="M9.5 10.5H15.5V16.5H9.5V10.5Z"
          fill={variant === 'light' ? '#FFFFFF' : '#0D9668'}
        />
        <path
          d="M17.5 10.5H22.5V13.5H17.5V10.5Z"
          fill={variant === 'light' ? '#102A43' : '#FFFFFF'}
          fillOpacity={variant === 'light' ? 0.35 : 0.85}
        />
        <path
          d="M10.5 20.5L14 23.5L22.5 15"
          stroke={variant === 'light' ? '#FFFFFF' : '#0D9668'}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`font-display text-lg font-extrabold tracking-tight ${textColor}`}
      >
        IBOROTASK
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9668] cursor-pointer"
        aria-label="IBOROTASK Home"
      >
        {content}
      </button>
    );
  }

  return content;
};
