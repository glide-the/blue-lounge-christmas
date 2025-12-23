
import React, { useState, useEffect, useRef } from 'react';

interface WindowCardProps {
  children: React.ReactNode;
  isLoading: boolean;
  isMistDisabled?: boolean;
}

const WindowCard: React.FC<WindowCardProps> = ({ children, isLoading, isMistDisabled }) => {
  const [mousePos, setMousePos] = useState({ x: -500, y: -500 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative w-full max-w-5xl h-[70vh] md:h-[600px] mx-auto z-10 group"
    >
      {/* Background Cinematic Layer */}
      <div className="absolute inset-0 bg-[#0B1026]/40 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl transition-all duration-700 group-hover:shadow-[0_0_50px_rgba(74,144,226,0.2)] overflow-hidden">
        
        {/* Content Area - Added scrolling support */}
        <div className="relative z-10 w-full h-full p-8 overflow-y-auto custom-scrollbar">
          <div className="min-h-full flex flex-col items-center justify-center">
            {children}
          </div>
        </div>

        {/* Mist Layer - Conditionally rendered based on interactionCount threshold */}
        {!isMistDisabled && (
          <div 
            className="absolute inset-0 bg-white/5 backdrop-blur-[20px] z-20 pointer-events-none transition-opacity duration-1000 mist-mask"
            style={{ 
              '--x': `${mousePos.x}px`, 
              '--y': `${mousePos.y}px` 
            } as React.CSSProperties}
          />
        )}
        
        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-30 bg-[#0B1026]/90 backdrop-blur-xl flex flex-col items-center justify-center transition-all duration-500">
            <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4" />
            <p className="text-blue-200 font-serif italic text-lg animate-pulse">Summoning the winter dream...</p>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(74, 144, 226, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(74, 144, 226, 0.5);
        }
      `}} />

      {/* Decorative Corner Particles */}
      <div className="absolute -top-4 -left-4 w-12 h-12 bg-blue-400/20 rounded-full blur-2xl animate-pulse" />
      <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-blue-300/10 rounded-full blur-3xl animate-pulse" />
    </div>
  );
};

export default WindowCard;
