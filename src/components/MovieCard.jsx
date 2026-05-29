import React, { useRef, useState, useEffect } from 'react';
import { Star, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// TMDB Genre Mapping to render genre labels on cards dynamically
const GENRES_MAP = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western'
};

const MovieCard = ({ movie, onClick }) => {
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [glossX, setGlossX] = useState(50);
  const [glossY, setGlossY] = useState(50);
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Dynamic high quality poster URL construction
  const getPosterUrl = () => {
    if (!movie.poster_path) {
      return "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=500&auto=format&fit=crop&q=80";
    }
    if (movie.poster_path.startsWith('http')) {
      return movie.poster_path;
    }
    // Clean starting slash to avoid double-slashes and ensure correct TMDB formatting
    const cleanPath = movie.poster_path.startsWith('/') ? movie.poster_path.slice(1) : movie.poster_path;
    return `https://image.tmdb.org/t/p/w500/${cleanPath}`;
  };

  const posterUrl = getPosterUrl();

  // Solve the React onLoad cached-image bug by checking if image is already completed
  useEffect(() => {
    if (imgRef.current) {
      if (imgRef.current.complete) {
        setImageLoaded(true);
      } else {
        setImageLoaded(false); // Reset loader for new poster URL changes
      }
    }
  }, [posterUrl]);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // Position of cursor relative to center of card
    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;
    
    // Smooth 3D tilt rotations (limit to 12 degrees for luxurious feel)
    const rX = -(mouseY / (height / 2)) * 12;
    const rY = (mouseX / (width / 2)) * 12;
    
    setRotateX(rX);
    setRotateY(rY);

    // Reflective gloss coordinates (percentage)
    const gX = ((e.clientX - rect.left) / width) * 100;
    const gY = ((e.clientY - rect.top) / height) * 100;
    setGlossX(gX);
    setGlossY(gY);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const rating = movie.vote_average || 0;

  // Extract dynamic genres
  let movieGenres = [];
  if (movie.genres) {
    movieGenres = movie.genres.map(g => typeof g === 'object' ? g.name : g);
  } else if (movie.genre_ids) {
    movieGenres = movie.genre_ids.map(id => GENRES_MAP[id]).filter(Boolean);
  }
  const displayGenres = movieGenres.slice(0, 2);

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transformStyle: 'preserve-3d',
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transition: isHovered ? 'none' : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
      className="bg-[#0b0914]/85 backdrop-blur-xl border border-white/10 rounded-3xl flex flex-col cursor-pointer group relative overflow-hidden select-none shadow-[0_15px_35px_rgba(0,0,0,0.6)] hover:border-[#6D4AFF]/50 hover:shadow-[0_0_35px_rgba(109,74,255,0.4)] hover:-translate-y-3 transition-all duration-500 ease-out"
    >
      {/* 3D Glass Reflective Layer */}
      {isHovered && (
        <div 
          className="absolute inset-0 z-20 pointer-events-none mix-blend-overlay opacity-30 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at ${glossX}% ${glossY}%, rgba(255,255,255,0.8) 0%, transparent 50%)`
          }}
        />
      )}

      {/* Cyberpunk Holographic Scanner Laser Sweep Overlay on Hover */}
      {isHovered && (
        <motion.div 
          initial={{ top: '0%' }}
          animate={{ top: '100%' }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#6D4AFF] to-transparent shadow-[0_0_8px_#6D4AFF] z-20 pointer-events-none"
        />
      )}

      {/* Poster Image Container */}
      <div 
        className="aspect-[2/3] w-full overflow-hidden relative rounded-t-3xl border-b border-white/5 bg-black/40"
        style={{ transform: 'translateZ(20px)', transformStyle: 'preserve-3d' }}
      >
        {/* Shimmer skeleton until image loads */}
        <AnimatePresence>
          {!imageLoaded && (
            <motion.div 
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 bg-[#0f0d1b] z-30 flex items-center justify-center overflow-hidden"
            >
              {/* Shimmer gradient line sweep */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 rounded-full border-2 border-cosmic-violet/20 border-t-cosmic-violet animate-spin" />
                <span className="text-[8px] font-orbitron font-bold text-gray-500 tracking-widest uppercase">Initializing...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dark cinematic gradient overlays for enhanced contrast and readability */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0b0914] via-[#0b0914]/40 to-transparent z-10 transition-opacity duration-300" />
        <div className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-colors duration-500 z-10" />
        
        <img 
          ref={imgRef}
          src={posterUrl}
          alt={movie.title || movie.name}
          className={`w-full h-full object-cover scale-100 group-hover:scale-110 transition-all duration-700 ease-out ${
            imageLoaded ? 'opacity-100 blur-0' : 'opacity-0 blur-md'
          }`}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            setImageLoaded(true);
            e.target.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=500&auto=format&fit=crop&q=80';
          }}
        />

        {/* Rating Star Badge (Top Right Overlay) */}
        <div 
          className="absolute top-3 right-3 z-20 flex items-center justify-center px-2 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 shadow-lg shadow-black/80"
          style={{ transform: 'translateZ(10px)' }}
        >
          <Star size={10} fill="#FFB347" className="text-neon-amber mr-1 animate-pulse" />
          <span className="text-[10px] font-orbitron font-bold text-white">
            {rating > 0 ? rating.toFixed(1) : 'N/A'}
          </span>
        </div>

        {/* Release Year badge (Top Left Overlay) */}
        <div 
          className="absolute top-3 left-3 z-20 px-2 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 text-[9px] font-orbitron font-bold text-gray-300 tracking-wider shadow-lg shadow-black/80"
          style={{ transform: 'translateZ(10px)' }}
        >
          {movie.release_date?.split('-')[0] || 'N/A'}
        </div>

        {/* Premium Action Button Overlays on Hover */}
        <div 
          className="absolute inset-0 bg-black/70 backdrop-blur-[3px] opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 flex flex-col items-center justify-center gap-3 p-4"
          style={{ transform: 'translateZ(15px)' }}
        >
          {/* Watch Now neon button */}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            className="w-full py-2 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-orbitron font-black text-[10px] tracking-widest rounded-xl shadow-[0_0_15px_rgba(109,74,255,0.6)] hover:shadow-[0_0_25px_rgba(198,183,255,0.85)] hover:scale-[1.03] active:scale-95 transition-all duration-300 uppercase cursor-pointer"
          >
            Watch Now
          </button>
          
          {/* Trailer button */}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            className="w-full py-2 bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/30 text-white font-orbitron font-bold text-[10px] tracking-widest rounded-xl hover:scale-[1.03] active:scale-95 transition-all duration-300 uppercase cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Play size={10} fill="white" />
            Trailer
          </button>
        </div>
      </div>

      {/* Metadata Labels & Genres with custom gradients to protect readability */}
      <div 
        className="p-4 flex flex-col gap-1.5 bg-[#0b0914] rounded-b-3xl relative z-10"
        style={{ transform: 'translateZ(15px)' }}
      >
        <h4 className="font-orbitron font-bold text-xs text-white group-hover:text-lavender-glow transition-colors truncate">
          {movie.title || movie.name}
        </h4>
        
        <p className="text-[10px] text-gray-400 font-outfit line-clamp-2 leading-normal">
          {movie.overview}
        </p>

        {/* Dynamic Genre Tags */}
        {displayGenres.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-1">
            {displayGenres.map((g, i) => (
              <span 
                key={i} 
                className="px-2 py-0.5 rounded-md bg-cosmic-violet/10 border border-cosmic-violet/30 text-[8px] font-orbitron font-semibold text-lavender-glow tracking-wider uppercase shadow-[0_2px_5px_rgba(109,74,255,0.1)]"
              >
                {g}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MovieCard;
