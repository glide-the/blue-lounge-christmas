
import React, { useState } from 'react';
import { NAV_ITEMS } from '../constants';

interface OrnamentProps {
  item: typeof NAV_ITEMS[0];
  onSelect: (id: string) => void;
}

const Ornament: React.FC<OrnamentProps> = ({ item, onSelect }) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.2;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <button
      onClick={() => onSelect(item.id)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      className="group relative w-16 h-16 rounded-full flex items-center justify-center transition-transform duration-300 ease-out animate-float"
    >
      {/* Glow */}
      <div className={`absolute inset-0 bg-gradient-to-br ${item.color} rounded-full opacity-40 group-hover:opacity-100 blur-lg transition-opacity duration-500`} />
      
      {/* Sphere Body */}
      <div className={`relative z-10 w-full h-full bg-gradient-to-br ${item.color} rounded-full border border-white/30 shadow-inner flex items-center justify-center text-2xl`}>
        {item.icon}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tl from-transparent to-white/20 rounded-full" />
      </div>

      {/* Label */}
      <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap text-blue-200 font-bold">
        {item.label}
      </span>

      {/* Hanging String */}
      <div className="absolute bottom-full left-1/2 w-[1px] h-20 bg-gradient-to-t from-white/40 to-transparent pointer-events-none" />
    </button>
  );
};

const OrnamentNav: React.FC<{ onSelect: (id: string) => void }> = ({ onSelect }) => {
  return (
    <div className="flex flex-col gap-12 fixed right-12 top-1/2 -translate-y-1/2 z-40">
      {NAV_ITEMS.map((item) => (
        <Ornament key={item.id} item={item} onSelect={onSelect} />
      ))}
    </div>
  );
};

export default OrnamentNav;
