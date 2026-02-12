
import React, { useState, useEffect } from 'react';
import { Heart, ChevronRight, Lock } from 'lucide-react';

interface LandingExperienceProps {
  onEnter: () => void;
  doctorName: string;
}

export const LandingExperience: React.FC<LandingExperienceProps> = ({ onEnter, doctorName }) => {
  const [showContent, setShowContent] = useState(false);
  const [displayText, setDisplayText] = useState('');
  const fullText = "Wait, before you go...";

  useEffect(() => {
    // Initial delay before content fades in
    const timer = setTimeout(() => setShowContent(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (showContent) {
      let i = 0;
      const interval = setInterval(() => {
        setDisplayText(fullText.slice(0, i));
        i++;
        if (i > fullText.length) clearInterval(interval);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [showContent]);

  return (
    <div className={`flex flex-col items-center justify-center min-h-[70vh] sm:min-h-[80vh] text-center px-4 transition-all duration-1000 ease-in-out ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <div className="relative mb-8 sm:mb-12 group">
        <div className="absolute inset-0 bg-pink-400 blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-1000 animate-pulse" />
        <div className="relative p-4 sm:p-6 bg-white/40 backdrop-blur-xl border border-white/60 rounded-full shadow-2xl">
          <Heart size={40} className="text-pink-500 fill-pink-500 animate-pulse sm:size-12" />
        </div>
      </div>

      <div className="space-y-4 sm:space-y-6 max-w-2xl relative z-10">
        <h1 className="text-4xl sm:text-7xl font-black text-slate-900 tracking-tighter h-16 sm:h-20">
          {displayText}
          <span className="animate-pulse border-r-4 border-pink-500 ml-1" />
        </h1>
        
        <div className={`space-y-4 transition-all duration-1000 delay-1000 ${displayText.length >= fullText.length ? 'opacity-100' : 'opacity-0'}`}>
          <h2 className="text-lg sm:text-2xl font-medium text-slate-600 leading-relaxed px-4">
            There’s a special case that only you can solve, <br className="hidden sm:block" />
            <span className="text-pink-600 font-bold underline decoration-pink-200 underline-offset-4 sm:underline-offset-8">
              {doctorName !== 'Myself' ? `Dr. ${doctorName}` : 'specialist'}
            </span>.
          </h2>
          
          <p className="text-[10px] sm:text-base text-slate-400 uppercase tracking-[0.2em] sm:tracking-[0.4em] font-black mono flex items-center justify-center gap-2 sm:gap-3">
            <Lock size={12} className="text-pink-300 sm:size-14" />
            Top Secret. Sweet. Important.
          </p>

          <div className="pt-8 sm:pt-12">
            <button
              onClick={onEnter}
              className="group relative inline-flex items-center justify-center px-8 py-4 sm:px-12 sm:py-6 bg-slate-900 text-white font-black text-lg sm:text-xl tracking-widest rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden transition-all duration-500 hover:bg-slate-800 hover:scale-[1.03] active:scale-[0.97] border border-white/10"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-pink-500/20 to-rose-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <span className="relative z-10 flex items-center gap-3 sm:gap-4">
                OPEN MY HEART
                <ChevronRight className="transition-transform group-hover:translate-x-2" size={20} />
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-0">
        <div className="w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] bg-pink-200/10 rounded-full blur-[80px] sm:blur-[120px] animate-[ping_4s_ease-in-out_infinite]" />
      </div>
    </div>
  );
};
