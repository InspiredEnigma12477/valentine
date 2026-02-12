
import React from 'react';
import { Badge } from './Badge';

interface MedicalCardProps {
  title: string;
  badgeText: string;
  badgeVariant?: any;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const MedicalCard: React.FC<MedicalCardProps> = ({ title, badgeText, badgeVariant, children, footer }) => {
  return (
    <div className="w-full max-w-xl bg-white border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-2xl sm:rounded-3xl overflow-hidden transition-all duration-500 hover:shadow-[0_40px_80px_rgba(0,0,0,0.15)] flex flex-col group/card">
      <div className="bg-slate-50/80 backdrop-blur-sm border-b border-slate-100 px-5 sm:px-10 py-4 sm:py-6 flex justify-between items-center shrink-0">
        <h2 className="text-[9px] sm:text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] mono group-hover/card:text-pink-500 transition-colors duration-500">{title}</h2>
        <Badge variant={badgeVariant}>{badgeText}</Badge>
      </div>
      <div className="p-5 sm:p-10 overflow-y-auto max-h-[60vh] sm:max-h-[75vh] no-scrollbar">
        {children}
      </div>
      {footer && (
        <div className="bg-slate-50/50 backdrop-blur-sm border-t border-slate-100 px-5 sm:px-10 py-4 sm:py-6 flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 shrink-0">
          {footer}
        </div>
      )}
    </div>
  );
};
