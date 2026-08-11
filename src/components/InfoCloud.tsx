import React, { useState, useRef, useEffect } from 'react';
import { Info, X } from 'lucide-react';

interface InfoCloudProps {
  title?: string;
  text: string;
  position?: 'bottom' | 'top';
}

export const InfoCloud: React.FC<InfoCloudProps> = ({ title, text, position = 'bottom' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative inline-flex items-center" ref={containerRef}>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="ml-1 p-0.5 text-blue-400 hover:text-blue-500 rounded-full hover:bg-blue-500/10 transition-all inline-flex items-center justify-center focus:outline-none"
        title="Click to learn what this is"
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 w-64 z-[100] animate-scale-in ${
            position === 'bottom' ? 'top-full mt-2.5' : 'bottom-full mb-2.5'
          }`}
        >
          {/* Speech bubble cloud container */}
          <div className="bg-[var(--surface-card)] border border-blue-500/40 rounded-2xl p-3.5 shadow-2xl text-xs space-y-1.5 text-left relative">
            <div className="flex items-center justify-between border-b border-[var(--border-main)] pb-1.5">
              <span className="font-bold text-blue-500 text-[10px] uppercase tracking-wider">
                {title || 'What is this?'}
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5 rounded-md hover:bg-[var(--surface-subtle)]"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <p className="text-[var(--text-primary)] leading-relaxed text-[11px]">
              {text}
            </p>

            {/* Cloud arrow pointer */}
            {position === 'bottom' ? (
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full w-0 h-0 border-x-6 border-x-transparent border-b-6 border-b-[var(--surface-card)]"></div>
            ) : (
              <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-6 border-x-transparent border-t-6 border-t-[var(--surface-card)]"></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
