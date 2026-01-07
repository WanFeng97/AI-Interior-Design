
import React from 'react';
import { DesignStyle } from '../types';

interface StyleCarouselProps {
  onStyleSelect: (style: DesignStyle) => void;
  currentStyle: DesignStyle | null;
  disabled?: boolean;
}

const STYLES = [
  { 
    name: DesignStyle.MID_CENTURY_MODERN, 
    img: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&q=80&w=400' 
  },
  { 
    name: DesignStyle.SCANDINAVIAN, 
    img: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=400' 
  },
  { 
    name: DesignStyle.INDUSTRIAL, 
    img: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=400' 
  },
  { 
    name: DesignStyle.BOHEMIAN, 
    img: 'https://images.unsplash.com/photo-1513161455079-7dc1de15ef3e?auto=format&fit=crop&q=80&w=400' 
  },
  { 
    name: DesignStyle.MINIMALIST, 
    img: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&q=80&w=400' 
  },
  { 
    name: DesignStyle.JAPANDI, 
    img: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=400' 
  },
  { 
    name: DesignStyle.ART_DECO, 
    img: 'https://images.unsplash.com/photo-1615529328331-f8917597711f?auto=format&fit=crop&q=80&w=400' 
  },
];

const StyleCarousel: React.FC<StyleCarouselProps> = ({ onStyleSelect, currentStyle, disabled }) => {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider">Choose a Style</h3>
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        {STYLES.map((style) => (
          <button
            key={style.name}
            onClick={() => !disabled && onStyleSelect(style.name)}
            disabled={disabled}
            className={`flex-shrink-0 group relative w-32 md:w-40 aspect-[3/4] rounded-xl overflow-hidden transition-all duration-300 ${
              currentStyle === style.name ? 'ring-4 ring-neutral-900 ring-offset-2' : 'hover:scale-[1.02]'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <img 
              src={style.img} 
              alt={style.name} 
              className="absolute inset-0 w-full h-full object-cover" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
              <span className="text-white text-xs md:text-sm font-medium">{style.name}</span>
            </div>
            {currentStyle === style.name && (
              <div className="absolute top-2 right-2 bg-neutral-900 text-white p-1 rounded-full shadow-lg">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default StyleCarousel;
