
import React from 'react';
import { ICONS } from '../constants';

interface CandleWidgetProps {
  status: 'idle' | 'active' | 'alert';
  onClick?: () => void;
}

const CandleWidget: React.FC<CandleWidgetProps> = ({ status, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="flex items-center gap-4 bg-white/5 backdrop-blur-lg px-6 py-3 rounded-full border border-white/10 shadow-lg hover:bg-white/10 transition-all active:scale-95 group text-left"
    >
      <div className="relative">
        <ICONS.Candle />
        {status === 'active' && (
          <div className="absolute inset-0 bg-amber-400/30 blur-xl animate-ping rounded-full" />
        )}
        {status === 'alert' && (
          <div className="absolute inset-0 bg-red-400/40 blur-xl animate-pulse rounded-full" />
        )}
      </div>
      <div className="flex flex-col">
        <span className="text-xs uppercase tracking-[0.2em] text-blue-300/80 font-bold group-hover:text-blue-200 transition-colors">Lounge Status</span>
        <span className="text-sm text-white/90 font-serif">
          {status === 'active' ? 'Whispering to spirits...' : status === 'alert' ? 'Storm approaching' : 'Quiet Solitude'}
        </span>
      </div>
    </button>
  );
};

export default CandleWidget;
