import React from 'react';
import { getTranslation } from '../utils/localization';
import { Language } from '../types';

interface ResultCardProps {
  title: string;
  formula: string;
  fractionResult: string;
  decimalResult: number;
  color: 'blue' | 'purple';
  lang: Language;
}

export const ResultCard: React.FC<ResultCardProps> = ({ title, formula, fractionResult, decimalResult, color, lang }) => {
  const isBlue = color === 'blue';
  const t = getTranslation(lang);
  
  const bgClass = isBlue 
    ? 'bg-cyan-50 border-cyan-200 dark:bg-cyan-950/20 dark:border-cyan-500/30 hover:shadow-cyan-500/10' 
    : 'bg-purple-50 border-purple-200 dark:bg-purple-950/20 dark:border-purple-500/30 hover:shadow-purple-500/10';

  const textClass = isBlue
    ? 'text-cyan-700 dark:text-cyan-400'
    : 'text-purple-700 dark:text-purple-400';

  const iconClass = isBlue
    ? 'text-cyan-200 dark:text-cyan-400'
    : 'text-purple-200 dark:text-purple-400';

  return (
    <div className={`relative overflow-hidden p-6 rounded-2xl border ${bgClass} backdrop-blur-md shadow-lg transition-all duration-300`}>
      <div className={`absolute top-0 right-0 p-4 opacity-20 dark:opacity-10 ${iconClass}`}>
        <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {isBlue ? (
             <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
          ) : (
             <circle cx="12" cy="12" r="10"></circle>
          )}
        </svg>
      </div>

      <h3 className={`text-sm font-bold tracking-wider uppercase mb-2 ${textClass}`}>
        {title}
      </h3>
      
      <div className="mb-4 text-slate-500 dark:text-slate-400 text-xs font-mono bg-white/50 dark:bg-slate-900/50 inline-block px-2 py-1 rounded transition-colors duration-300">
        {formula}
      </div>

      <div className="space-y-4">
        <div>
          <p className="text-slate-500 dark:text-slate-400 text-xs mb-1 uppercase tracking-wide transition-colors">{t.exactValue}</p>
          <div className="text-4xl md:text-5xl font-bold text-slate-800 dark:text-white tracking-tight flex items-baseline gap-2 transition-colors duration-300">
            {fractionResult}
            <span className="text-lg text-slate-500 font-normal"></span>
          </div>
        </div>

        <div>
           <p className="text-slate-500 dark:text-slate-400 text-xs mb-1 uppercase tracking-wide transition-colors">{t.approximate}</p>
           <div className="text-xl font-mono text-slate-600 dark:text-slate-300 transition-colors duration-300">
             ≈ {decimalResult.toFixed(4)}
           </div>
        </div>
      </div>
    </div>
  );
};