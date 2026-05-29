import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Calendar, ArrowRight, Activity, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FRANCHISES = {
  nolan: {
    name: "NOLAN TIME-SLIP CHRONICLES",
    desc: "A timeline mapping Nolan's exploration of temporal mechanics, dreams, and black holes.",
    nodes: [
      { id: 603, title: 'The Matrix', year: '1999', event: 'Simulated Reality Initialized', desc: 'Humans are harvested as bio-electric batteries within a digital dreamscape.', poster: '/f89U3wLpqHYJ5k7m2bbhrN8math.jpg', rating: 8.2 },
      { id: 27205, title: 'Inception', year: '2010', event: 'Subconscious Infiltration', desc: 'Implanting thoughts within nested layers of dreaming architectures.', poster: '/9gk7adHYeHC504KCuE762gQ2XwB.jpg', rating: 8.4 },
      { id: 157336, title: 'Interstellar', year: '2014', event: 'Singularity Time-Dilation', desc: 'Travelling through a wormhole where 1 hour on Miller\'s Planet is 7 years on Earth.', poster: '/gEU2Qv4wZ2wVBSfvIGw5fgj2jQN.jpg', rating: 8.4 },
      { id: 329865, title: 'Arrival', year: '2016', event: 'Non-Linear Time Comprehension', desc: 'Understanding heptapod speech unlocks memories of the future.', poster: '/x26ev05w6g6fnpt7znHi61hA4cr.jpg', rating: 7.6 },
      { id: 577922, title: 'Tenet', year: '2020', event: 'Temporal Entropy Inversion', desc: 'Objects and people travelling backwards through the stream of time.', poster: '/a56810XYcZBrir36XI28mYn7KCg.jpg', rating: 7.2 }
    ]
  },
  dune: {
    name: "DUNE METRIC CONTINUUM",
    desc: "Chronological rise of Muad'Dib across Arrakis sand seas.",
    nodes: [
      { id: 438631, title: 'Dune', year: '2021', event: 'Atreides Fall on Arrakis', desc: 'House Atreides takes control of the spice planet before being betrayed.', poster: '/d5N0Qg8P51tYv0H24TY53wR76nk.jpg', rating: 7.8 },
      { id: 507089, title: 'Dune: Part Two', year: '2024', event: 'Fremen Holy War Rising', desc: 'Paul unites with the Fremen, rides the great worm, and claims the Imperial Throne.', poster: '/czembhy2jBhG46n54vhCQtxdTMI.jpg', rating: 8.3 }
    ]
  }
};

const TimelineExplorer = () => {
  const { playSound, unlockAchievement } = useApp();
  const [selectedFranchise, setSelectedFranchise] = useState('nolan');
  const [hoveredNode, setHoveredNode] = useState(null);
  const navigate = useNavigate();

  const currentFranchise = FRANCHISES[selectedFranchise];

  const handleNodeClick = (movieId) => {
    playSound('click');
    unlockAchievement('timeline');
    navigate(`/movie/${movieId}`);
  };

  return (
    <div className="glass-panel border border-white/10 rounded-3xl p-8 relative overflow-hidden flex flex-col min-h-[480px]">
      {/* Laser line gradient */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-neon-amber to-transparent animate-pulse" />

      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
        <div>
          <h3 className="font-orbitron font-bold text-lg tracking-wider text-white flex items-center gap-2">
            <Activity size={18} className="text-neon-amber animate-pulse" />
            TIME WEAVER MAP
          </h3>
          <p className="text-xs text-gray-400 mt-1 font-outfit">{currentFranchise.desc}</p>
        </div>

        {/* Toggle Controls */}
        <div className="flex gap-2 p-1 bg-black/40 rounded-xl border border-white/5">
          {Object.keys(FRANCHISES).map((key) => (
            <button
              key={key}
              onClick={() => {
                playSound('click');
                setSelectedFranchise(key);
              }}
              className={`px-4 py-1.5 rounded-lg font-orbitron text-[10px] font-bold tracking-widest cursor-pointer transition-all ${
                selectedFranchise === key
                  ? 'bg-cosmic-violet/30 border border-cosmic-violet/40 text-lavender-glow shadow-[0_0_10px_rgba(109,74,255,0.2)]'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {key.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Ribbon Map Container */}
      <div className="flex-1 flex items-center justify-start overflow-x-auto py-12 px-6 neon-scrollbar scroll-smooth relative">
        
        {/* Glowing laser path connecting all nodes */}
        <div className="absolute left-10 right-10 h-0.5 bg-gradient-to-r from-cosmic-violet via-neon-amber to-cosmic-violet top-1/2 -translate-y-1/2 shadow-[0_0_12px_#6D4AFF] z-0 pointer-events-none" />

        {/* Floating Nodes */}
        <div className="flex justify-between w-full min-w-[700px] z-10">
          {currentFranchise.nodes.map((node, index) => {
            const isHovered = hoveredNode === index;
            
            return (
              <div 
                key={node.id} 
                className="relative flex flex-col items-center w-40"
                onMouseEnter={() => {
                  playSound('hover');
                  setHoveredNode(index);
                }}
                onMouseLeave={() => setHoveredNode(null)}
              >
                {/* Year Badge Above */}
                <motion.div 
                  animate={{ y: isHovered ? -12 : 0 }}
                  className="bg-black/80 border border-white/10 px-2.5 py-1 rounded-full text-[9px] font-orbitron font-bold text-gray-400 group-hover:text-white tracking-widest shadow-md mb-8 z-10"
                >
                  {node.year}
                </motion.div>

                {/* The Connector Ring */}
                <div 
                  onClick={() => handleNodeClick(node.id)}
                  className="cursor-pointer relative w-8 h-8 flex items-center justify-center rounded-full bg-black border-2 border-cosmic-violet hover:border-neon-amber shadow-[0_0_15px_#6D4AFF] hover:shadow-[0_0_20px_#FFB347] transition-all duration-300 z-10"
                >
                  {/* Inside node */}
                  <div className={`w-3.5 h-3.5 rounded-full transition-all duration-300 ${isHovered ? 'bg-neon-amber' : 'bg-cosmic-violet'}`} />
                  
                  {/* Volumetric ping aura */}
                  <div className="absolute inset-0 rounded-full border border-cosmic-violet animate-ping opacity-25" />
                </div>

                {/* Node Title & Event Info */}
                <div className="text-center mt-6 w-32 px-1">
                  <h4 className="font-orbitron font-black text-xs text-white tracking-wide truncate">
                    {node.title}
                  </h4>
                  <p className="text-[9px] text-neon-amber mt-1 font-outfit font-semibold truncate">
                    {node.event}
                  </p>
                </div>

                {/* Expanded Floating Holographic Preview Card (Absolute tooltip style) */}
                <AnimatePresence>
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 15, scale: 0.95 }}
                      className="absolute bottom-28 w-56 glass-panel-heavy border border-neon-amber/30 rounded-2xl p-4 shadow-[0_15px_30px_rgba(255,179,71,0.15)] z-20 pointer-events-none"
                    >
                      <div className="flex gap-3">
                        <img 
                          src={`https://image.tmdb.org/t/p/w92${node.poster}`}
                          alt={node.title}
                          className="w-14 h-20 object-cover rounded-lg border border-white/10"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=100&auto=format&fit=crop&q=80';
                          }}
                        />
                        <div className="flex-1 flex flex-col justify-center min-w-0">
                          <span className="text-[10px] font-orbitron font-bold text-white truncate">{node.title}</span>
                          <span className="text-[8px] text-gray-400 mt-1 font-outfit line-clamp-3 leading-relaxed">{node.desc}</span>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-[9px] text-neon-amber font-mono">⭐ {node.rating}</span>
                            <span className="text-[8px] text-white/40 font-orbitron">CLICK TO VIEW</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TimelineExplorer;
