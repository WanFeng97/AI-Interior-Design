
import React, { useState, useRef } from 'react';

interface ComparisonSliderProps {
  original: string;
  generated: string;
}

const ComparisonSlider: React.FC<ComparisonSliderProps> = ({ original, generated }) => {
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      setPosition((x / rect.width) * 100);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    handleMove(e.clientX);
    // Capture the pointer so move events continue even if the pointer leaves the container bounds
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (isDragging) {
      handleMove(e.clientX);
    }
  };

  const onPointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-video overflow-hidden rounded-2xl shadow-2xl cursor-col-resize select-none border border-neutral-200 touch-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ touchAction: 'none' }}
    >
      {/* Background Image (Original Room) */}
      <img 
        src={original} 
        alt="Original Room" 
        draggable="false"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none" 
      />
      
      {/* Foreground Image (Reimagined - Clipped) */}
      <img 
        src={generated} 
        alt="Reimagined Design" 
        draggable="false"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        style={{ 
          clipPath: `inset(0 ${100 - position}% 0 0)` 
        }}
      />

      {/* Slider Divider Line */}
      <div 
        className="absolute inset-y-0 w-1 bg-white shadow-[0_0_15px_rgba(0,0,0,0.3)] z-10 pointer-events-none"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center border border-neutral-200">
          <svg className={`w-5 h-5 text-neutral-800 transition-transform ${isDragging ? 'scale-110' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7l-4 4m0 0l4 4m-4-4h18m-4-4l4 4m0 0l-4 4" />
          </svg>
        </div>
      </div>

      {/* Labels */}
      <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider pointer-events-none z-20 transition-opacity duration-300 opacity-90 group-hover:opacity-100">
        Reimagined
      </div>
      <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider pointer-events-none z-20 transition-opacity duration-300 opacity-90 group-hover:opacity-100">
        Original
      </div>
    </div>
  );
};

export default ComparisonSlider;
