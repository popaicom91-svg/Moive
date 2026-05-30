import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Play, Calendar, Film, Compass, Heart, Award, Sparkles, BrainCircuit } from 'lucide-react';

const Sidebar = () => {
  const { playSound, setShowAssistant } = useApp();
  const location = useLocation();

  // Hide on pages that have their own sidebar layout
  const hiddenRoutes = ['/home', '/', '/login', '/signup'];
  const isMoviePage = location.pathname.startsWith('/movie/');
  if (hiddenRoutes.includes(location.pathname) || isMoviePage) return null;

  return (
    <div className="fixed left-6 top-28 bottom-6 z-30 hidden lg:flex flex-col justify-between w-20 glass-panel border border-white/10 rounded-2xl py-8 px-2 items-center">
      {/* Top Section: Quick launch or visual separator */}
      <div className="flex flex-col gap-1 items-center">
        <div className="w-1.5 h-1.5 rounded-full bg-cosmic-violet animate-ping" />
        <span className="font-orbitron text-[9px] text-cosmic-violet/60 font-bold uppercase tracking-widest mt-1 rotate-90 origin-left translate-x-1 whitespace-nowrap">COMMAND</span>
      </div>

      {/* Center Section: Navigation Icons */}
      <div className="flex flex-col gap-6 items-center">
        <NavLink 
          to="/home" 
          onClick={() => playSound('click')}
          onMouseEnter={() => playSound('hover')}
          className={({ isActive }) => `p-3 rounded-xl border transition-all duration-300 relative group cursor-pointer ${
            isActive 
              ? 'bg-cosmic-violet/20 border-cosmic-violet/50 text-lavender-glow shadow-[0_0_12px_rgba(109,74,255,0.3)]' 
              : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-white/5'
          }`}
          title="System Deck (Home)"
        >
          <Film size={20} />
          {/* Tooltip */}
          <span className="absolute left-24 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 border border-white/10 text-white text-[10px] tracking-wider font-orbitron px-2.5 py-1 rounded-md pointer-events-none whitespace-nowrap">
            SYSTEM DECK
          </span>
        </NavLink>

        <NavLink 
          to="/timeline" 
          onClick={() => playSound('click')}
          onMouseEnter={() => playSound('hover')}
          className={({ isActive }) => `p-3 rounded-xl border transition-all duration-300 relative group cursor-pointer ${
            isActive 
              ? 'bg-cosmic-violet/20 border-cosmic-violet/50 text-lavender-glow shadow-[0_0_12px_rgba(109,74,255,0.3)]' 
              : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-white/5'
          }`}
          title="Time Weaver (Chronological Timelines)"
        >
          <Calendar size={20} />
          <span className="absolute left-24 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 border border-white/10 text-white text-[10px] tracking-wider font-orbitron px-2.5 py-1 rounded-md pointer-events-none whitespace-nowrap">
            TIME WEAVER
          </span>
        </NavLink>

        <NavLink 
          to="/profile" 
          onClick={() => playSound('click')}
          onMouseEnter={() => playSound('hover')}
          className={({ isActive }) => `p-3 rounded-xl border transition-all duration-300 relative group cursor-pointer ${
            isActive 
              ? 'bg-cosmic-violet/20 border-cosmic-violet/50 text-lavender-glow shadow-[0_0_12px_rgba(109,74,255,0.3)]' 
              : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-white/5'
          }`}
          title="Holo Dashboard (Watchlists)"
        >
          <Award size={20} />
          <span className="absolute left-24 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 border border-white/10 text-white text-[10px] tracking-wider font-orbitron px-2.5 py-1 rounded-md pointer-events-none whitespace-nowrap">
            HOLO DASHBOARD
          </span>
        </NavLink>

        <button 
          onClick={() => {
            playSound('whoosh');
            setShowAssistant(true);
          }}
          onMouseEnter={() => playSound('hover')}
          className="p-3 rounded-xl border border-transparent text-gray-500 hover:text-lavender-glow hover:bg-cosmic-violet/10 transition-all duration-300 relative group cursor-pointer"
          title="Query Gemini Assistant"
        >
          <Sparkles size={20} />
          <span className="absolute left-24 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 border border-white/10 text-white text-[10px] tracking-wider font-orbitron px-2.5 py-1 rounded-md pointer-events-none whitespace-nowrap">
            GEMINI CORE
          </span>
        </button>
      </div>

      {/* Bottom Section: Ambient Sci-Fi Telemetry */}
      <div className="flex flex-col gap-5 items-center">
        {/* Latency */}
        <div className="flex flex-col items-center">
          <span className="text-[7px] text-neon-amber font-orbitron tracking-tighter leading-none">LAT</span>
          <span className="text-[9px] text-white font-orbitron font-medium leading-none mt-0.5">4ms</span>
        </div>
        
        {/* Gravity */}
        <div className="flex flex-col items-center">
          <span className="text-[7px] text-gray-500 font-orbitron tracking-tighter leading-none">GRAV</span>
          <span className="text-[9px] text-lavender-glow font-orbitron font-medium leading-none mt-0.5">0.0g</span>
        </div>

        {/* Status Indicator */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)] animate-pulse" />
          <span className="text-[7px] text-gray-600 font-orbitron tracking-wider font-semibold">OS v2.6</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
