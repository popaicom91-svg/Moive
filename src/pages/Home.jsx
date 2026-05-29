import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { fetchMovies } from '../services/tmdb';
import { Search, SlidersHorizontal, Film, Play, Star, Calendar, RefreshCw, KeyRound, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import MoodSphere from '../components/MoodSphere';
import ShuffleButton from '../components/ShuffleButton';

const GENRES = [
  { id: 878, name: 'Sci-Fi' },
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 53, name: 'Thriller' },
  { id: 18, name: 'Drama' },
  { id: 9648, name: 'Mystery' },
  { id: 16, name: 'Animation' }
];

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'ja', name: 'Japanese' },
  { code: 'de', name: 'German' }
];

const STREAMING_PROVIDERS = [
  { name: 'Netflix', color: '#E50914' },
  { name: 'Prime Video', color: '#00A8E1' },
  { name: 'Disney+', color: '#113CCF' },
  { name: 'Hulu', color: '#3DBB3E' }
];

const Home = () => {
  const { keys, playSound } = useApp();
  const [movies, setMovies] = useState([]);
  const [trendingHero, setTrendingHero] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Filter States
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [minRating, setMinRating] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [sortBy, setSortBy] = useState('popularity.desc');

  const navigate = useNavigate();

  // Load Movies
  useEffect(() => {
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const trendingData = await fetchMovies('/trending/movie/week', keys.tmdb);
        const trendingList = trendingData.results || [];
        setMovies(trendingList);
        
        if (trendingList.length > 0) {
          setTrendingHero(trendingList[0]);
        }
      } catch (err) {
        console.error('Error fetching home movies', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, [keys.tmdb]);

  // Handle Search & Filter submit
  const handleSearchSubmit = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    playSound('click');

    try {
      let data;
      if (searchQuery.trim()) {
        data = await fetchMovies('/search/movie', keys.tmdb, { query: searchQuery });
      } else {
        const params = {};
        if (selectedGenre) params.with_genres = selectedGenre;
        if (minRating > 0) params['vote_average.gte'] = minRating;
        if (selectedLanguage) params.with_original_language = selectedLanguage;
        params.sort_by = sortBy;
        data = await fetchMovies('/discover/movie', keys.tmdb, params);
      }
      setMovies(data.results || []);
    } catch (err) {
      console.error('Error searching movies', err);
    } finally {
      setLoading(false);
    }
  };

  // Reset all filters
  const resetFilters = async () => {
    playSound('click');
    setSearchQuery('');
    setSelectedGenre(null);
    setMinRating(0);
    setSelectedLanguage(null);
    setSelectedProvider(null);
    setSortBy('popularity.desc');
    setLoading(true);
    try {
      const trendingData = await fetchMovies('/trending/movie/week', keys.tmdb);
      setMovies(trendingData.results || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (id) => {
    playSound('click');
    navigate(`/movie/${id}`);
  };

  return (
    <div className="pt-20 pb-12 px-3 sm:px-6 lg:pl-32 lg:pr-12 max-w-7xl mx-auto space-y-8 sm:space-y-12">

      {/* No API Key Warning Banner */}
      {!keys.tmdb && (
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
          <KeyRound size={20} className="shrink-0 text-amber-400" />
          <div className="flex-1 min-w-0">
            <p className="font-orbitron font-bold text-xs tracking-wider">NO TMDB API KEY DETECTED</p>
            <p className="text-[11px] font-outfit text-amber-200/70 mt-0.5">
              Add your free TMDB API key in <strong>Settings</strong> to load real movie posters and live data.
            </p>
          </div>
          <a
            href="https://www.themoviedb.org/settings/api"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 rounded-xl text-[10px] font-orbitron font-bold tracking-wider transition-all shrink-0"
          >
            GET KEY <ExternalLink size={10} />
          </a>
        </div>
      )}

      
      {/* 1. Cinematic Giant Floating Hero Screen */}
      {trendingHero && (
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative w-full aspect-[21/9] rounded-3xl overflow-hidden glass-panel border border-cosmic-violet/20 group cursor-pointer shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
          onClick={() => handleCardClick(trendingHero.id)}
        >
          <div className="absolute inset-0 bg-black/60 z-10 transition-all group-hover:bg-black/45" />
          <img 
            src={`https://image.tmdb.org/t/p/original${trendingHero.backdrop_path}`}
            alt={trendingHero.title}
            className="absolute inset-0 w-full h-full object-cover object-top scale-105 group-hover:scale-100 transition-all duration-1000"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=1200&auto=format&fit=crop&q=80';
            }}
          />

          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#07070A] via-black/80 to-transparent z-10" />
          
          <div className="absolute bottom-6 left-6 right-6 md:bottom-12 md:left-12 md:right-12 z-20 flex flex-col justify-end items-start gap-2 max-w-2xl">
            <span className="font-orbitron text-[9px] font-black bg-cosmic-violet border border-white/10 px-3 py-1 rounded text-white tracking-widest uppercase shadow-[0_0_10px_#6D4AFF]">
              🔥 Trending Space Signal
            </span>
            <h1 className="font-orbitron font-black text-2xl md:text-4xl text-white tracking-wider glow-text-lavender leading-tight group-hover:text-neon-amber transition-colors">
              {trendingHero.title?.toUpperCase()}
            </h1>
            <p className="text-xs md:text-sm text-gray-300 font-outfit line-clamp-2 leading-relaxed">
              {trendingHero.overview}
            </p>
            <div className="flex items-center gap-4 mt-2">
              <span className="flex items-center gap-1 text-xs text-neon-amber font-orbitron font-semibold">
                <Star size={13} fill="#FFB347" /> {trendingHero.vote_average?.toFixed(1)}
              </span>
              <span className="text-[10px] text-gray-400 font-orbitron font-medium uppercase">
                Released: {trendingHero.release_date}
              </span>
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-white/5 rounded-full border border-white/5 text-[9px] font-orbitron font-bold text-gray-300 hover:text-white transition-colors">
                <Play size={10} fill="white" className="animate-pulse" /> COMMAND SCREEN
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* 2. Floating Futuristic Search Controls */}
      <div className="glass-panel border border-white/10 rounded-2xl p-5 relative overflow-hidden">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="w-full md:flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movie archives by titles, director name, or AI insights..."
              className="w-full bg-black/40 border border-white/10 focus:border-cosmic-violet focus:ring-1 focus:ring-cosmic-violet rounded-xl pl-12 pr-4 py-3 text-sm text-gray-200 outline-none transition-all placeholder:text-gray-600"
            />
          </div>

          <div className="flex w-full md:w-auto items-center gap-3">
            <button 
              type="button"
              onClick={() => { playSound('click'); setShowFilters(!showFilters); }}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-orbitron font-bold tracking-wider cursor-pointer transition-all ${
                showFilters 
                  ? 'bg-cosmic-violet/20 border-cosmic-violet text-lavender-glow shadow-[0_0_12px_rgba(109,74,255,0.2)]'
                  : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <SlidersHorizontal size={14} />
              FILTERS
            </button>

            <button
              type="button"
              onClick={resetFilters}
              className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 text-gray-400 hover:text-white rounded-xl cursor-pointer"
              title="Reset System Filters"
            >
              <RefreshCw size={14} />
            </button>

            <button 
              type="submit"
              className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-orbitron font-bold text-xs tracking-wider rounded-xl hover:shadow-[0_0_20px_#6D4AFF] transition-all cursor-pointer"
            >
              QUERY
            </button>
          </div>
        </form>

        {/* Expandable Advanced Filters Drawer */}
        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-5 pt-4 border-t border-white/5 flex flex-col gap-6"
            >
              {/* Genre Chips */}
              <div>
                <h4 className="text-[10px] font-orbitron font-bold text-gray-500 mb-3 tracking-widest uppercase">Select Genre Coordinate</h4>
                <div className="flex flex-wrap gap-2">
                  {GENRES.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setSelectedGenre(selectedGenre === g.id ? null : g.id);
                      }}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-outfit cursor-pointer transition-all ${
                        selectedGenre === g.id
                          ? 'bg-cosmic-violet/30 border-cosmic-violet text-lavender-glow shadow-[0_0_10px_rgba(109,74,255,0.2)]'
                          : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {g.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Rating Slider */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-[10px] font-orbitron font-bold text-gray-500 tracking-widest uppercase">Minimum Rating</h4>
                    <span className="text-xs text-neon-amber font-orbitron font-bold">⭐ {minRating.toFixed(1)}+</span>
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={minRating}
                    onChange={(e) => setMinRating(parseFloat(e.target.value))}
                    className="w-full accent-cosmic-violet bg-gray-800 rounded-lg appearance-none h-1.5 cursor-pointer"
                  />
                </div>

                {/* Language Filters */}
                <div>
                  <h4 className="text-[10px] font-orbitron font-bold text-gray-500 mb-2 tracking-widest uppercase">Language Nodes</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {LANGUAGES.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setSelectedLanguage(selectedLanguage === l.code ? null : l.code);
                        }}
                        className={`px-2 py-1 rounded-md border text-[9px] font-orbitron font-bold tracking-wider cursor-pointer transition-all ${
                          selectedLanguage === l.code
                            ? 'bg-cosmic-violet/20 border-cosmic-violet text-lavender-glow'
                            : 'bg-white/5 border-white/5 text-gray-400 hover:text-white'
                        }`}
                      >
                        {l.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Streaming Providers */}
                <div>
                  <h4 className="text-[10px] font-orbitron font-bold text-gray-500 mb-2 tracking-widest uppercase">Streaming Transceivers</h4>
                  <div className="flex flex-wrap gap-2">
                    {STREAMING_PROVIDERS.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setSelectedProvider(selectedProvider === p.name ? null : p.name);
                        }}
                        className={`px-3 py-1.5 rounded-lg border text-[10px] font-orbitron tracking-wider cursor-pointer transition-all ${
                          selectedProvider === p.name
                            ? 'bg-white/10 text-white shadow-md'
                            : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                        style={{ borderColor: selectedProvider === p.name ? p.color : undefined }}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort Order */}
                <div>
                  <h4 className="text-[10px] font-orbitron font-bold text-gray-500 mb-2 tracking-widest uppercase">Telemetry Sorting</h4>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-300 outline-none focus:border-cosmic-violet font-outfit"
                  >
                    <option value="popularity.desc">Popularity Gradient</option>
                    <option value="vote_average.desc">Critical Rating Scale</option>
                    <option value="release_date.desc">Release Timeline Recency</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. Movie Grid List */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="font-orbitron font-bold text-sm tracking-widest text-gray-400 uppercase flex items-center gap-2">
            <Film size={14} className="text-cosmic-violet" />
            Active Cinematic Grid ({movies.length})
          </h3>
          <span className="text-[9px] text-gray-600 font-orbitron tracking-widest">ZERO-G ALIGNED</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {[...Array(10)].map((_, idx) => (
              <div key={idx} className="flex flex-col gap-3">
                <div className="aspect-[2/3] bg-white/5 rounded-2xl border border-white/5 animate-pulse relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2.5s_infinite]" />
                </div>
                <div className="h-4 bg-white/5 rounded-full w-3/4 animate-pulse" />
                <div className="h-3 bg-white/5 rounded-full w-1/2 animate-pulse" />
              </div>
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="glass-panel border border-white/5 rounded-2xl py-16 text-center">
            <p className="text-sm text-gray-400 font-outfit">No active movies detected in this sector coordinates. Try broadening your query parameters.</p>
          </div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6"
          >
            <AnimatePresence>
              {movies.map((m) => (
                <MovieCard 
                  key={m.id}
                  movie={m}
                  onClick={() => handleCardClick(m.id)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* 4. Secondary Side Panels (Mood Sphere and Shuffle Button) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
        <MoodSphere />
        <ShuffleButton />
      </div>

    </div>
  );
};

export default Home;
