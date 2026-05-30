import React from 'react';
import TimelineExplorer from '../components/TimelineExplorer';
import { Calendar, Compass } from 'lucide-react';

const TimelinePage = () => {
  return (
    <div className="pt-20 pb-12 px-3 sm:px-6 lg:pl-32 lg:pr-12 max-w-7xl mx-auto space-y-8 sm:space-y-12">
      
      {/* Dynamic Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="font-orbitron text-[9px] font-black text-neon-amber border border-neon-amber/20 px-3 py-1 rounded-full uppercase tracking-widest bg-neon-amber/10 inline-flex items-center gap-1.5">
          <Compass className="animate-spin" style={{ animationDuration: '8s' }} size={10} />
          QUANTUM TIME STREAM
        </span>
        <h2 className="font-orbitron font-black text-2xl sm:text-4xl text-white tracking-wider leading-tight">
          CINEMATIC CONTINUUM
        </h2>
        <p className="text-xs sm:text-sm text-gray-400 font-outfit max-w-md mx-auto leading-relaxed">
          Navigate the chronological and narrative pathways of interstellar franchises, connected by gravity nodes in the zero-gravity expanse.
        </p>
      </div>

      {/* Renders the timeline explorer */}
      <TimelineExplorer />

    </div>
  );
};

export default TimelinePage;
