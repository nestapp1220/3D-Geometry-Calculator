
import React from 'react';
import { ShapeType } from '../types';

interface ShapeVisualizerProps {
  radius: number;
  height?: number;
  shape: ShapeType;
  label: string;
}

export const ShapeVisualizer: React.FC<ShapeVisualizerProps> = ({ radius, height = radius * 2, shape, label }) => {
  // Normalize visual size
  const minVisualSize = 120;
  const maxVisualSize = 300;
  
  // Logarithmic scale for better visual handling
  const scaleFactor = Math.log(radius + 1) * 35; 
  const baseSize = Math.max(minVisualSize, Math.min(maxVisualSize, 80 + scaleFactor));

  // Height Scaling for cylinder/cone relative to radius
  // We clamp aspect ratio to avoid extremely tall/flat shapes breaking UI
  const rVal = radius || 1;
  const hVal = height || rVal * 2;
  const aspectRatio = Math.min(3, Math.max(0.5, hVal / (rVal * 2)));
  const shapeHeight = baseSize * aspectRatio;

  const isSphere = shape === 'sphere';
  const isHemisphere = shape === 'hemisphere';
  const isCylinder = shape === 'cylinder';
  const isCone = shape === 'cone';

  // Determine container height
  let containerHeight = shapeHeight;
  if (isSphere) containerHeight = baseSize;
  if (isHemisphere) containerHeight = baseSize * 0.7; // Slightly taller than half for perspective

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white/60 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl backdrop-blur-sm h-full min-h-[400px] transition-colors duration-300">
      
      {/* Container */}
      <div 
        className="relative flex items-center justify-center group transition-all duration-500"
        style={{ width: baseSize, height: containerHeight }}
      >
        
        {/* ---- SPHERE ---- */}
        {isSphere && (
          <div
            className="bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 dark:from-cyan-300 dark:via-blue-500 dark:to-indigo-900 shadow-[0_0_60px_-15px_rgba(14,165,233,0.4)] dark:shadow-[0_0_60px_-15px_rgba(56,189,248,0.5)] transition-all duration-700 relative z-10"
            style={{
              width: `${baseSize}px`,
              height: `${baseSize}px`,
              borderRadius: '50%',
              transform: 'rotate(-15deg)',
            }}
          >
             <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-white rounded-full opacity-30 blur-xl"></div>
             {/* Radius Line */}
             <div className="absolute w-1/2 h-0.5 bg-white/90 flex items-center justify-center top-1/2 left-1/2 shadow-sm">
                <span className="text-xs font-bold text-slate-900 dark:text-white -mt-6 bg-white/80 dark:bg-black/50 px-1.5 py-0.5 rounded shadow-sm backdrop-blur-sm">r={radius}</span>
             </div>
          </div>
        )}

        {/* ---- HEMISPHERE (SVG Image) ---- */}
        {isHemisphere && (
          <div className="relative z-10 w-full h-full flex items-end justify-center pb-4">
             <svg 
               width="100%" 
               height="100%" 
               viewBox="0 0 100 70" 
               className="drop-shadow-xl"
               preserveAspectRatio="xMidYMax meet"
             >
                <defs>
                  <linearGradient id="hemisphereGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" /> {/* cyan-400 */}
                    <stop offset="50%" stopColor="#3b82f6" /> {/* blue-500 */}
                    <stop offset="100%" stopColor="#4f46e5" /> {/* indigo-600 */}
                  </linearGradient>
                  <linearGradient id="hemisphereGradDark" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#67e8f9" /> {/* cyan-300 */}
                    <stop offset="50%" stopColor="#3b82f6" /> {/* blue-500 */}
                    <stop offset="100%" stopColor="#312e81" /> {/* indigo-900 */}
                  </linearGradient>
                  <filter id="shine" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                  </filter>
                </defs>

                {/* 
                  Path logic:
                  1. Start at left base (5, 60)
                  2. Arc up to right base (95, 60) -> Radius 45 (approx width 90)
                  3. Elliptical Arc back to left base for the 3D bottom look
                */}
                <path 
                  d="M 5,55 A 45,45 0 0,1 95,55 A 45,12 0 0,1 5,55" 
                  className="fill-[url(#hemisphereGrad)] dark:fill-[url(#hemisphereGradDark)]"
                />
                
                {/* Shine Highlight */}
                <ellipse cx="30" cy="30" rx="15" ry="10" fill="white" opacity="0.3" filter="url(#shine)" transform="rotate(-15 30 30)" />

                {/* Radius Line */}
                {/* Center of base is approx (50, 55). Right edge is (95, 55). */}
                <line x1="50" y1="55" x2="95" y2="55" stroke="white" strokeWidth="0.8" strokeDasharray="3,1" />
             </svg>

             {/* Radius Label HTML Overlay for better text rendering */}
             <div className="absolute bottom-[20%] right-[15%] transform translate-x-1/2">
                <span className="text-xs font-bold text-slate-900 dark:text-white bg-white/80 dark:bg-black/50 px-1.5 py-0.5 rounded shadow-sm backdrop-blur-sm">
                  r={radius}
                </span>
             </div>
          </div>
        )}

        {/* ---- CYLINDER ---- */}
        {isCylinder && (
           <div className="relative z-10 w-full h-full flex flex-col justify-between group">
              {/* Top Face */}
              <div 
                className="absolute top-0 left-0 w-full bg-cyan-300 dark:bg-cyan-500 opacity-90 rounded-[50%]" 
                style={{ height: `${baseSize * 0.3}px`, transform: 'translateY(-50%)' }} 
              />
              
              {/* Body */}
              <div 
                className="w-full h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-600 dark:from-cyan-700 dark:via-blue-700 dark:to-cyan-800 opacity-90 shadow-lg"
              />

              {/* Bottom Face */}
              <div 
                className="absolute bottom-0 left-0 w-full bg-blue-600 dark:bg-blue-800 rounded-[50%]" 
                style={{ height: `${baseSize * 0.3}px`, transform: 'translateY(50%)' }} 
              />
              
              {/* Highlight */}
              <div className="absolute top-0 left-[20%] w-[10%] h-full bg-white opacity-20 blur-md pointer-events-none"></div>

              {/* Labels */}
              <div className="absolute top-1/2 -left-8 -translate-y-1/2 h-full border-r-2 border-slate-400/50 flex items-center pr-2">
                 <span className="text-xs font-bold rotate-90 sm:rotate-0 whitespace-nowrap text-slate-700 dark:text-slate-300">h={height}</span>
              </div>
              <div className="absolute -bottom-4 left-1/2 w-1/2 h-0.5 bg-slate-800 dark:bg-white flex items-center justify-center">
                 <span className="text-xs font-bold mt-5 text-slate-800 dark:text-white">r={radius}</span>
              </div>
           </div>
        )}

        {/* ---- CONE ---- */}
        {isCone && (
          <div className="relative z-10 w-full h-full flex flex-col items-center justify-end">
            {/* Cone Body (Triangle via clip-path) */}
            <div 
              className="w-full h-full bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 dark:from-cyan-600 dark:via-blue-700 dark:to-indigo-900 shadow-xl"
              style={{
                clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'
              }}
            >
               <div className="absolute top-[20%] left-[30%] w-[10%] h-[60%] bg-white opacity-20 blur-md -skew-x-12"></div>
            </div>
            
            {/* Bottom Face (Ellipse) */}
             <div 
                className="absolute bottom-0 w-full bg-indigo-700 dark:bg-indigo-900 rounded-[50%]" 
                style={{ height: `${baseSize * 0.3}px`, transform: 'translateY(50%)' }} 
              />

            {/* Height Label */}
            <div className="absolute top-0 -left-6 h-full flex items-center border-r border-dashed border-slate-400 dark:border-slate-500 pr-2">
                 <span className="text-xs font-bold whitespace-nowrap text-slate-700 dark:text-slate-300">h={height}</span>
            </div>
            
            {/* Radius Label */}
            <div className="absolute bottom-0 w-1/2 left-1/2 h-0.5 bg-white/90 shadow-sm flex items-center justify-center">
                 <span className="absolute top-2 text-xs font-bold text-slate-900 dark:text-white bg-white/80 dark:bg-black/50 px-1.5 py-0.5 rounded shadow-sm backdrop-blur-sm">r={radius}</span>
            </div>
          </div>
        )}

        {/* Wireframe Reference Box (Hover) */}
        <div 
           className="absolute border border-slate-400/30 dark:border-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
           style={{
            width: `${baseSize + 40}px`,
            height: `${containerHeight + 40}px`,
           }}
        ></div>
      </div>
      
      <p className="mt-12 text-slate-500 dark:text-slate-400 text-sm font-mono tracking-widest uppercase transition-colors duration-300">
        {label}
      </p>
    </div>
  );
};
