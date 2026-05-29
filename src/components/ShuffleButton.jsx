import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Shuffle, HelpCircle, Eye, Sparkles, RefreshCw, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchMovies } from '../services/tmdb';


const ShuffleButton = () => {
  const { playSound, keys, showToast, unlockAchievement } = useApp();
  const [shuffling, setShuffling] = useState(false);
  const [randomMovie, setRandomMovie] = useState(null);
  const [orbitalPosters, setOrbitalPosters] = useState([]);
  const navigate = useNavigate();

  // Fetch real trending posters for the orbital animation on mount
  useEffect(() => {
    if (!keys.tmdb) return;
    fetchMovies('/trending/movie/week', keys.tmdb)
      .then(data => {
        const paths = (data.results || [])
          .filter(m => m.poster_path)
          .slice(0, 5)
          .map(m => m.poster_path);
        setOrbitalPosters(paths);
      })
      .catch(() => {});
  }, [keys.tmdb]);

  const handleShuffle = async () => {
    playSound('whoosh');
    setShuffling(true);
    setRandomMovie(null);
    unlockAchievement('shuffled');

    // Simulate quantum drift calculations
    setTimeout(async () => {
      try {
        const { fetchMovies } = await import('../services/tmdb');
        // Fetch trending movies (or use fallback)
        const data = await fetchMovies('/trending/movie/week', keys.tmdb);
        const moviesList = data.results || [];
        
        if (moviesList.length > 0) {
          const randomIndex = Math.floor(Math.random() * moviesList.length);
          setRandomMovie(moviesList[randomIndex]);
          playSound('success');
        } else {
          showToast('Failed to connect to quantum generator.', 'error');
          playSound('error');
        }
      } catch (err) {
        showToast('Error syncing random movie cards.', 'error');
        playSound('error');
      } finally {
        setShuffling(false);
      }
    }, 1800);
  };

  const handleGoToMovie = () => {
    if (randomMovie) {
      playSound('click');
      navigate(`/movie/${randomMovie.id}`);
      setRandomMovie(null);
    }
  };

  return (
    <div className="glass-panel border border-white/10 rounded-3xl p-8 relative overflow-hidden flex flex-col items-center justify-center min-h-[480px]">
      
      {/* Gravity particles background inside panel */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(109,74,255,0.05)_0%,transparent_70%)] pointer-events-none" />

      {/* Orbiting Debris (Movie posters) */}
      <div className="relative w-64 h-64 flex items-center justify-center mb-8">
        
        {/* Orbital Path Rings */}
        <div className="absolute w-52 h-52 border border-white/5 rounded-full pointer-events-none" />
        <div className="absolute w-60 h-60 border border-cosmic-violet/10 rounded-full pointer-events-none" />

        {/* Orbiting posters */}
        {!shuffling && !randomMovie && orbitalPosters.map((poster, idx) => {
          // Space out the posters in orbit angles (360 / 5 = 72 deg)
          const angle = (idx * 72 * Math.PI) / 180;
          const radius = 105;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;

          return (
            <motion.div
              key={idx}
              animate={{
                // Drift slightly in floating gravity
                y: [y, y - 6, y],
                x: [x, x + 3, x]
              }}
              transition={{
                duration: 6 + idx,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className="absolute w-10 h-14 rounded-md border border-white/10 overflow-hidden shadow-lg shadow-black/80 pointer-events-none z-0"
            >
              <img 
                src={`https://image.tmdb.org/t/p/w92${poster}`}
                alt="orbital debris"
                className="w-full h-full object-cover opacity-35"
              />
            </motion.div>
          );
        })}

        {/* Central Shuffle Button */}
        <motion.button
          onClick={handleShuffle}
          onMouseEnter={() => playSound('hover')}
          animate={{
            y: [0, -10, 0],
            rotate: shuffling ? 360 : 0
          }}
          transition={{
            y: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
            rotate: shuffling ? { duration: 1.5, repeat: Infinity, ease: 'linear' } : { duration: 0.5 }
          }}
          className={`relative z-10 w-32 h-32 rounded-full flex flex-col items-center justify-center border-4 shadow-2xl cursor-pointer transition-all duration-300 ${
            shuffling
              ? 'bg-cosmic-violet/20 border-neon-amber text-neon-amber shadow-[0_0_40px_#FFB347]'
              : 'bg-black border-cosmic-violet text-white hover:text-neon-amber shadow-[0_0_30px_#6D4AFF] hover:shadow-[0_0_40px_#FFB347] hover:border-neon-amber'
          }`}
        >
          {shuffling ? (
            <RefreshCw className="animate-spin text-neon-amber" size={32} />
          ) : (
            <Shuffle className="text-lavender-glow hover:text-neon-amber transition-colors" size={32} />
          )}
          <span className="font-orbitron font-bold text-[9px] tracking-widest uppercase mt-2">
            {shuffling ? 'Drifting...' : 'Quantum Drift'}
          </span>
        </motion.button>
      </div>

      <div className="z-10 text-center max-w-sm px-4">
        <h4 className="font-orbitron font-bold text-sm text-white tracking-wider">ANTI-ANALYSIS PARALYSIS</h4>
        <p className="text-xs text-gray-400 mt-2 font-outfit leading-relaxed">
          Tired of scrolling through catalogs? Initiate a quantum drift to bypass decision paralysis and retrieve a random cosmic title instantly.
        </p>
      </div>

      {/* Holographic Result Overlay Modal */}
      <AnimatePresence>
        {randomMovie && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setRandomMovie(null)}
            />

            <motion.div
              initial={{ scale: 0.9, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 40, opacity: 0 }}
              className="glass-panel-heavy border border-neon-amber/40 rounded-3xl p-6 w-full max-w-md relative overflow-hidden"
            >
              {/* Scanline overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-neon-amber/5 to-transparent h-1/2 w-full animate-scanline pointer-events-none" />

              <div className="flex justify-between items-start mb-4">
                <span className="font-orbitron text-[10px] bg-neon-amber px-2 py-0.5 rounded text-black font-bold tracking-widest flex items-center gap-1">
                  <Sparkles size={10} />
                  QUANTUM DESTINATION REACHED
                </span>
                <button 
                  onClick={() => setRandomMovie(null)}
                  className="p-1 hover:bg-white/5 rounded-full text-gray-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Movie Showcase */}
              <div className="flex gap-4">
                <img 
                  src={`https://image.tmdb.org/t/p/w185${randomMovie.poster_path}`}
                  alt={randomMovie.title}
                  className="w-28 h-40 object-cover rounded-xl border border-white/10 shadow-lg shadow-black"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=185&auto=format&fit=crop&q=80';
                  }}
                />
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <h3 className="font-orbitron font-black text-base text-white tracking-wide leading-snug">
                      {randomMovie.title || randomMovie.name}
                    </h3>
                    <p className="text-[10px] text-gray-400 mt-1 font-outfit">
                      Released: {randomMovie.release_date || 'N/A'}
                    </p>
                    <p className="text-xs text-gray-300 mt-2 font-outfit line-clamp-4 leading-relaxed">
                      {randomMovie.overview}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-neon-amber font-orbitron font-semibold">⭐ {randomMovie.vote_average?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 justify-end mt-6">
                <button
                  onClick={handleShuffle}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={12} />
                  Shuffle Again
                </button>
                <button
                  onClick={handleGoToMovie}
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black hover:shadow-[0_0_15px_#6D4AFF] transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye size={12} />
                  View Deck
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShuffleButton;
