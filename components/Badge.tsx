
import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'confidential' | 'ongoing' | 'documented' | 'stable' | 'approved' | 'error' | 'urgent';
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'confidential' }) => {
  const styles = {
    confidential: 'bg-slate-900 text-white border-transparent',
    ongoing: 'bg-amber-100 text-amber-700 border-amber-200',
    documented: 'bg-blue-100 text-blue-700 border-blue-200',
    stable: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    approved: 'bg-pink-100 text-pink-700 border-pink-200 animate-pulse',
    error: 'bg-red-50 text-red-700 border-red-100',
    urgent: 'bg-rose-500 text-white border-transparent shadow-[0_0_10px_rgba(244,63,94,0.4)]',
  };

  return (
    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest border ${styles[variant]} shadow-sm transition-all duration-300`}>
      {children}
    </span>
  );
};
