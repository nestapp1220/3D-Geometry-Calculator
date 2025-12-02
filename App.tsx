
import React, { useState, useEffect } from 'react';
import { calculateShape } from './utils/mathUtils';
import { explainMath } from './services/geminiService';
import { ShapeVisualizer } from './components/SphereVisualizer';
import { ResultCard } from './components/ResultCard';
import { CalculationResult, ShapeType, Language } from './types';
import { getTranslation } from './utils/localization';

// Modal Component for API Key Input
const ApiKeyModal = ({ 
  isOpen, 
  onClose, 
  onSave,
  lang 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSave: (key: string) => void;
  lang: Language;
}) => {
  const [inputKey, setInputKey] = useState('');
  const t = getTranslation(lang);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-600 dark:text-cyan-400"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>
          {t.geminiSettings}
        </h3>
        
        <p className="text-slate-600 dark:text-slate-300 text-sm mb-6 leading-relaxed">
          {t.apiKeyDesc}
        </p>

        <a 
          href="https://aistudio.google.com/app/apikey" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center justify-between w-full p-3 mb-4 bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 transition-colors group"
        >
          <span className="text-sm font-medium text-cyan-600 dark:text-cyan-400 group-hover:text-cyan-700 dark:group-hover:text-cyan-300">{t.getKey}</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
        </a>

        <div className="mb-6">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase">API Key</label>
          <input 
            type="password" 
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder={t.apiKeyPlaceholder}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
          />
        </div>

        <div className="flex gap-3 justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white font-medium text-sm transition-colors"
          >
            {t.cancel}
          </button>
          <button 
            onClick={() => onSave(inputKey)}
            disabled={!inputKey}
            className="px-6 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-sm font-bold rounded-lg shadow-lg shadow-cyan-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {t.save}
          </button>
        </div>
      </div>
    </div>
  );
};

function App() {
  const [radius, setRadius] = useState<number | string>(3);
  const [height, setHeight] = useState<number | string>(5);
  const [shape, setShape] = useState<ShapeType>('sphere');
  const [result, setResult] = useState<CalculationResult | null>(null);
  
  // Settings State
  const [lang, setLang] = useState<Language>('ja');
  const [theme, setTheme] = useState<'light'|'dark'>('dark');

  // AI & API Key State
  const [explanation, setExplanation] = useState<string>('');
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string>('');
  const [showKeyModal, setShowKeyModal] = useState(false);

  // Initialize Settings
  useEffect(() => {
    // API Key
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) setApiKey(storedKey);

    // Language
    const storedLang = localStorage.getItem('app_lang') as Language;
    if (storedLang) setLang(storedLang);

    // Theme
    const storedTheme = localStorage.getItem('app_theme');
    if (storedTheme === 'light' || storedTheme === 'dark') {
      setTheme(storedTheme);
    } else {
      setTheme('dark');
    }
  }, []);

  // Update Theme Class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('app_theme', theme);
  }, [theme]);

  // Save Lang
  useEffect(() => {
    localStorage.setItem('app_lang', lang);
  }, [lang]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const toggleLang = () => {
    setLang(prev => prev === 'ja' ? 'en' : 'ja');
  };

  const handleSaveKey = (key: string) => {
    if (key.trim()) {
      localStorage.setItem('gemini_api_key', key.trim());
      setApiKey(key.trim());
      setShowKeyModal(false);
    }
  };

  const handleRemoveKey = () => {
    if (window.confirm(t.deleteKeyConfirm)) {
      localStorage.removeItem('gemini_api_key');
      setApiKey('');
      setExplanation('');
    }
  };

  // Handle calculation
  useEffect(() => {
    const r = parseFloat(radius.toString());
    const h = parseFloat(height.toString());
    
    // Height is only required for cylinder/cone
    const heightRequired = shape === 'cylinder' || shape === 'cone';
    const heightValid = !heightRequired || (!isNaN(h) && h > 0);
    const radiusValid = !isNaN(r) && r >= 0;

    if (radiusValid && heightValid) {
      setResult(calculateShape(r, heightRequired ? h : 0, shape));
      setError(null);
      setExplanation(''); 
    } else if (radius !== '' && (!heightRequired || height !== '')) {
      setResult(null);
    }
  }, [radius, height, shape]);

  const handleExplain = async () => {
    const r = parseFloat(radius.toString());
    const h = parseFloat(height.toString());
    if (isNaN(r) || r < 0) return;
    
    if (!apiKey) {
      setShowKeyModal(true);
      return;
    }

    setLoadingExplanation(true);
    try {
      const text = await explainMath(r, h, shape, apiKey, lang);
      setExplanation(text);
    } catch (e: any) {
      if (e.message === 'INVALID_KEY') {
        alert(t.aiErrorInvalidKey);
        setApiKey('');
        localStorage.removeItem('gemini_api_key');
      } else {
        setExplanation(t.aiErrorGeneric);
      }
    }
    setLoadingExplanation(false);
  };

  const t = getTranslation(lang);
  const needsHeight = shape === 'cylinder' || shape === 'cone';

  const getLabel = () => {
    switch(shape) {
      case 'sphere': return t.visualizerSphere;
      case 'hemisphere': return t.visualizerHemisphere;
      case 'cylinder': return t.visualizerCylinder;
      case 'cone': return t.visualizerCone;
      default: return '';
    }
  }

  const getVolumeFormula = () => {
     switch(shape) {
      case 'sphere': return "V = 4/3 π r³";
      case 'hemisphere': return "V = 2/3 π r³";
      case 'cylinder': return "V = π r² h";
      case 'cone': return "V = 1/3 π r² h";
      default: return "";
     }
  }

  const getAreaFormula = () => {
     switch(shape) {
      case 'sphere': return "S = 4 π r²";
      case 'hemisphere': return "S = 3 π r²";
      case 'cylinder': return "S = 2 π r (r+h)";
      case 'cone': return "S = π r (r+l)";
      default: return "";
     }
  }

  return (
    <div className="min-h-screen pb-20 selection:bg-cyan-500/30">
      
      <ApiKeyModal 
        isOpen={showKeyModal} 
        onClose={() => setShowKeyModal(false)} 
        onSave={handleSaveKey} 
        lang={lang}
      />

      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <span className="text-xl font-bold text-white">π</span>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500 dark:from-white dark:to-slate-400">
                {t.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-500">{t.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            
            {/* Language Toggle */}
            <button 
              onClick={toggleLang}
              className="px-2 py-1 text-xs font-bold rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {lang === 'ja' ? 'EN' : 'JA'}
            </button>

            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              )}
            </button>

             {apiKey && (
               <button 
                 onClick={handleRemoveKey}
                 className="text-xs text-slate-500 hover:text-red-500 transition-colors flex items-center gap-1"
                 title={t.keyReset}
               >
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                 {t.keyReset}
               </button>
             )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Input & Shape Toggle Section */}
        <section className="mb-12">
          <div className="max-w-xl mx-auto flex flex-col items-center">
            
            {/* Shape Toggle Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 bg-white dark:bg-slate-800 rounded-xl mb-8 border border-slate-200 dark:border-slate-700/50 shadow-sm w-full">
              {(['sphere', 'hemisphere', 'cylinder', 'cone'] as ShapeType[]).map((s) => (
                <button 
                  key={s}
                  onClick={() => setShape(s)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${shape === s ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/25' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
                >
                  {t[s]}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-6 w-full">
              {/* Radius Input */}
              <div className="flex-1">
                <label htmlFor="radius" className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-3 uppercase tracking-wider transition-colors text-center">
                  {t.enterRadius}
                </label>
                <div className="relative flex items-center justify-center group w-full">
                  <input
                    id="radius"
                    type="number"
                    min="0"
                    step="any"
                    value={radius}
                    onChange={(e) => setRadius(e.target.value)}
                    placeholder="5"
                    className="w-full text-center bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl py-4 text-3xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600 shadow-xl"
                  />
                </div>
              </div>
              
              {/* Height Input (Conditional) */}
              {needsHeight && (
                <div className="flex-1 animate-in fade-in slide-in-from-left-4 duration-300">
                  <label htmlFor="height" className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-3 uppercase tracking-wider transition-colors text-center">
                    {t.enterHeight}
                  </label>
                  <div className="relative flex items-center justify-center group w-full">
                    <input
                      id="height"
                      type="number"
                      min="0"
                      step="any"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      placeholder="10"
                      className="w-full text-center bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl py-4 text-3xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600 shadow-xl"
                    />
                  </div>
                </div>
              )}
            </div>
            
            {error && <p className="mt-4 text-red-500 dark:text-red-400 text-sm">{error}</p>}
          </div>
        </section>

        {result ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Left: Visualization */}
            <div className="lg:col-span-5 order-2 lg:order-1 h-full">
               <ShapeVisualizer 
                 radius={parseFloat(radius.toString())} 
                 height={needsHeight ? parseFloat(height.toString()) : undefined}
                 shape={shape}
                 label={getLabel()}
               />
            </div>

            {/* Right: Results */}
            <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
              <ResultCard 
                title={t.volume}
                formula={getVolumeFormula()}
                fractionResult={result.volume.fraction}
                decimalResult={result.volume.decimal}
                color="blue"
                lang={lang}
              />
              
              <ResultCard 
                title={t.surfaceArea}
                formula={getAreaFormula()}
                fractionResult={result.surfaceArea.fraction}
                decimalResult={result.surfaceArea.decimal}
                color="purple"
                lang={lang}
              />

              {/* AI Explanation Section */}
              <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800 dark:text-white transition-colors">
                    <span className="text-emerald-500 dark:text-emerald-400">✦</span> {t.aiTutor}
                  </h2>
                  
                  {/* API Key Settings / Status */}
                  {apiKey && (
                    <button 
                      onClick={() => setShowKeyModal(true)}
                      className="text-slate-400 hover:text-emerald-500 transition-colors"
                      title={t.geminiSettings}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                    </button>
                  )}
                </div>

                {!apiKey ? (
                  // Locked State
                  <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 flex flex-col items-center justify-center text-center transition-colors">
                    <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4 text-amber-500 dark:text-amber-400 shadow-lg shadow-black/5 dark:shadow-black/20">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                    </div>
                    <h3 className="text-slate-800 dark:text-white font-semibold mb-2">{t.lockTitle}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 max-w-sm">
                      {t.lockDesc}
                    </p>
                    <button
                      onClick={() => setShowKeyModal(true)}
                      className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-all flex items-center gap-2 border border-slate-700 dark:border-slate-600 shadow-lg"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>
                      {t.setupKey}
                    </button>
                  </div>
                ) : (
                  // Unlocked State (Button or Content)
                  <div>
                    {!explanation && !loadingExplanation && (
                      <button
                        onClick={handleExplain}
                        className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-bold rounded-lg shadow-lg shadow-emerald-900/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                        <span>{t.generateExplanation}</span>
                      </button>
                    )}

                    {loadingExplanation && (
                      <div className="p-6 bg-slate-100 dark:bg-slate-800/30 rounded-xl border border-slate-200 dark:border-slate-700/50 animate-pulse transition-colors">
                         <div className="flex items-center gap-2 mb-4">
                            <div className="w-4 h-4 rounded-full bg-emerald-500/50 animate-bounce"></div>
                            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">{t.thinking}</span>
                         </div>
                         <div className="h-4 bg-slate-300 dark:bg-slate-700/50 rounded w-3/4 mb-3"></div>
                         <div className="h-4 bg-slate-300 dark:bg-slate-700/50 rounded w-1/2 mb-3"></div>
                         <div className="h-4 bg-slate-300 dark:bg-slate-700/50 rounded w-5/6"></div>
                      </div>
                    )}

                    {explanation && (
                      <div className="p-6 bg-white dark:bg-slate-800/50 rounded-xl border border-emerald-500/20 shadow-inner mt-2 animate-in fade-in slide-in-from-bottom-2 duration-500 transition-colors">
                        <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:text-emerald-600 dark:prose-headings:text-emerald-300">
                           <div className="whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-300">
                             {explanation}
                           </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>
          </div>
        ) : (
          <div className="text-center py-20 opacity-50">
             <p className="text-slate-400 dark:text-slate-500">{t.enterRadius}...</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
