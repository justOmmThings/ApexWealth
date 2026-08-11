import React from 'react';

interface ApexLogoProps {
  className?: string;
  onClick?: () => void;
}

export const ApexLogo: React.FC<ApexLogoProps> = ({ className = '', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`inline-flex flex-col items-center justify-center cursor-pointer select-none group ${className}`}
    >
      {/* Colorful Gradient "AW" Initials */}
      <span className="text-2xl font-black tracking-tighter bg-gradient-to-r from-blue-500 via-indigo-400 to-emerald-400 bg-clip-text text-transparent transform group-hover:scale-110 transition-all duration-300 font-sans">
        AW
      </span>

      {/* "Apex Wealth" Text at the bottom with hover expansion animation */}
      <span className="text-[10px] font-extrabold tracking-wider uppercase text-[var(--text-secondary)] group-hover:text-blue-500 group-hover:tracking-widest transition-all duration-300 font-sans -mt-1">
        Apex Wealth
      </span>
    </div>
  );
};
