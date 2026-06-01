import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { fetchMovies } from '../services/tmdb';
import {
  Search, Play, Star, Plus, ChevronLeft, ChevronRight, Clock, Heart,
  Flame, TrendingUp, Calendar, Clapperboard, Sparkles, BrainCircuit,
  Smile, Zap, Compass, Sunset, RefreshCw, X,
  Shuffle, Eye, Sliders
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// ─── CONSTANTS ─────────────────────────────────────────────────────────────────
const CATEGORY_TABS = [
  { id: 'popular',    label: 'Popular',     icon: Flame,      endpoint: '/movie/popular' },
  { id: 'top_rated',  label: 'Top Rated',   icon: Star,       endpoint: '/movie/top_rated' },
  { id: 'upcoming',   label: 'Upcoming',    icon: Calendar,   endpoint: '/movie/upcoming' },
  { id: 'now_playing',label: 'Now Playing', icon: Clapperboard,endpoint: '/movie/now_playing' },
];

const MOOD_TAGS = [
  { id: 'feel-good', label: 'Feel Good',    icon: Smile,       color: '#C6B7FF', prompt: 'feel-good happy uplifting movies' },
  { id: 'thrilling', label: 'Thrilling',    icon: Zap,         color: '#FFB347', prompt: 'thriller suspense action high tension' },
  { id: 'emotional', label: 'Emotional',    icon: Heart,       color: '#EC4899', prompt: 'emotional drama tearjerker romance' },
  { id: 'mind-bend', label: 'Mind Bending', icon: BrainCircuit, color: '#6D4AFF', prompt: 'mind-bending sci-fi reality twists' },
  { id: 'dark',      label: 'Dark',         icon: Sunset,      color: '#2B124C', prompt: 'dark dystopian atmospheric thriller' },
  { id: 'romantic',  label: 'Romantic',     icon: Compass,     color: '#F43F5E', prompt: 'romantic love story heartwarming' },
];

const BALANCE_GENRES = [
  { label: 'Action',   color: '#FF6B6B', id: 28 },
  { label: 'Drama',    color: '#6D4AFF', id: 18 },
  { label: 'Comedy',   color: '#FFB347', id: 35 },
  { label: 'Sci-Fi',   color: '#00D4FF', id: 878 },
  { label: 'Horror',   color: '#FF4444', id: 27 },
];

// ─── SKELETON LOADERS ──────────────────────────────────────────────────────────
const MovieCardSkeleton = () => (
  <div className="flex-shrink-0 w-36 sm:w-44 flex flex-col gap-2">
    <div className="aspect-[2/3] bg-white/5 rounded-2xl border border-white/5 animate-pulse skeleton-shimmer-sweep" />
    <div className="h-3.5 bg-white/5 rounded-full w-3/4 animate-pulse" />
    <div className="h-3 bg-white/5 rounded-full w-1/2 animate-pulse" />
  </div>
);

// ─── MOVIE CARD ────────────────────────────────────────────────────────────────
const MoviePosterCard = ({ movie, onClick, onWatchlist, inWatchlist }) => (
  <motion.div
    layout
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex-shrink-0 w-36 sm:w-44 group cursor-pointer"
    onClick={onClick}
  >
    <div className="relative aspect-[2/3] rounded-2xl overflow-hidden border border-white/5 group-hover:border-cosmic-violet/50 transition-all duration-300 shadow-lg group-hover:shadow-[0_8px_25px_rgba(109,74,255,0.25)]">
      <img
        src={movie.poster_path?.startsWith('http') ? movie.poster_path : `https://image.tmdb.org/t/p/w342${movie.poster_path}`}
        alt={movie.title}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=342&auto=format&fit=crop&q=80'; }}
      />

      {/* Overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Badges */}
      {movie.vote_average >= 8 && (
        <div className="absolute top-2 left-2 bg-neon-amber/90 text-black text-[8px] font-orbitron font-black px-1.5 py-0.5 rounded-md">
          TOP
        </div>
      )}

      {/* Action buttons on hover */}
      <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-2">
        <button
          onClick={(e) => { e.stopPropagation(); onClick(); }}
          className="flex-1 flex items-center justify-center gap-1 py-2 bg-cosmic-violet text-white text-[9px] font-orbitron font-bold rounded-xl hover:bg-lavender-glow hover:text-black transition-colors cursor-pointer"
        >
          <Play size={10} fill="white" /> Watch
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onWatchlist(movie); }}
          className={`p-2 rounded-xl border transition-colors cursor-pointer ${inWatchlist ? 'bg-cosmic-violet/40 border-cosmic-violet text-lavender-glow' : 'bg-black/40 border-white/20 text-gray-400 hover:text-white'}`}
          title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
        >
          <Plus size={12} />
        </button>
      </div>
    </div>

    <div className="mt-2 px-0.5">
      <p className="font-orbitron font-bold text-[10px] text-white truncate group-hover:text-lavender-glow transition-colors">{movie.title}</p>
      <div className="flex items-center gap-1.5 mt-0.5">
        <Star size={9} fill="#FFB347" className="text-neon-amber flex-shrink-0" />
        <span className="text-[9px] text-neon-amber font-orbitron">{movie.vote_average?.toFixed(1)}</span>
        <span className="text-[9px] text-gray-500">{movie.release_date?.slice(0, 4)}</span>
      </div>
    </div>
  </motion.div>
);

// ─── HORIZONTAL SCROLL SECTION ─────────────────────────────────────────────────
const ScrollRow = ({ title, icon: Icon, movies, loading, onCardClick, watchlist, onWatchlist }) => {
  const rowRef = useRef(null);
  const scroll = (dir) => rowRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-orbitron font-bold text-sm text-white tracking-wider flex items-center gap-2">
          {Icon && <Icon size={15} className="text-cosmic-violet" />}
          {title}
        </h3>
        <div className="flex gap-2">
          <button onClick={() => scroll(-1)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-gray-400 hover:text-white transition-all cursor-pointer"><ChevronLeft size={14} /></button>
          <button onClick={() => scroll(1)}  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-gray-400 hover:text-white transition-all cursor-pointer"><ChevronRight size={14} /></button>
        </div>
      </div>
      <div ref={rowRef} className="flex gap-4 overflow-x-auto scrollbar-none pb-2 scroll-smooth">
        {loading
          ? [...Array(8)].map((_, i) => <MovieCardSkeleton key={i} />)
          : movies.map((m) => (
            <MoviePosterCard
              key={m.id}
              movie={m}
              onClick={() => onCardClick(m.id)}
              onWatchlist={onWatchlist}
              inWatchlist={watchlist.some(w => w.id === m.id)}
            />
          ))
        }
      </div>
    </div>
  );
};

// ─── TRENDING SIDEBAR ITEM ─────────────────────────────────────────────────────
const TrendingItem = ({ rank, movie, onClick }) => (
  <div onClick={onClick} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 cursor-pointer group transition-all">
    <span className={`font-orbitron font-black text-lg w-6 text-center flex-shrink-0 ${rank === 1 ? 'text-neon-amber' : rank === 2 ? 'text-gray-300' : rank === 3 ? 'text-amber-600' : 'text-gray-600'}`}>
      {rank}
    </span>
    <img
      src={movie.poster_path?.startsWith('http') ? movie.poster_path : `https://image.tmdb.org/t/p/w92${movie.poster_path}`}
      alt={movie.title}
      className="w-10 h-14 object-cover rounded-lg border border-white/10 flex-shrink-0"
      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=92&auto=format&fit=crop&q=80'; }}
    />
    <div className="min-w-0 flex-1">
      <p className="font-orbitron font-bold text-[10px] text-white truncate group-hover:text-lavender-glow transition-colors">{movie.title}</p>
      <div className="flex items-center gap-1 mt-0.5">
        <Star size={8} fill="#FFB347" className="text-neon-amber" />
        <span className="text-[9px] text-neon-amber font-orbitron">{movie.vote_average?.toFixed(1)}</span>
      </div>
    </div>
  </div>
);

// ─── MAIN HOME PAGE ─────────────────────────────────────────────────────────────
const Home = () => {
  const { keys, playSound, watchlist, toggleWatchlist, continueWatching, setShowAssistant, sendChatMessage } = useApp();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Data
  const [heroMovies,      setHeroMovies]      = useState([]);
  const [heroIdx,         setHeroIdx]         = useState(0);
  const [categoryMovies,  setCategoryMovies]  = useState([]);
  const [trendingMovies,  setTrendingMovies]  = useState([]);
  const [loadingCat,      setLoadingCat]      = useState(true);
  const [loadingTrend,    setLoadingTrend]    = useState(true);

  // UI
  const [activeTab,       setActiveTab]       = useState('popular');
  const [searchQuery,     setSearchQuery]     = useState('');
  const [searchResults,   setSearchResults]   = useState(null);
  const [searching,       setSearching]       = useState(false);
  const [activeMood,      setActiveMood]      = useState(null);

  // Shuffle state
  const [shuffling,       setShuffling]       = useState(false);
  const [shuffleMovie,    setShuffleMovie]    = useState(null);

  // Balance state
  const [balanceValues,   setBalanceValues]   = useState({ 28: 60, 18: 40, 35: 50, 878: 70, 27: 20 });
  const [balanceMovies,   setBalanceMovies]   = useState([]);
  const [balanceLoading,  setBalanceLoading]  = useState(false);

  // Auto-rotate hero every 7s
  useEffect(() => {
    if (heroMovies.length < 2) return;
    const t = setInterval(() => setHeroIdx(i => (i + 1) % heroMovies.length), 7000);
    return () => clearInterval(t);
  }, [heroMovies]);

  // Load trending (hero + right panel)
  useEffect(() => {
    (async () => {
      setLoadingTrend(true);
      try {
        const data = await fetchMovies('/trending/movie/week', keys.tmdb);
        const results = data.results || [];
        setHeroMovies(results.slice(0, 5));
        setTrendingMovies(results.slice(0, 10));
      } catch (e) { console.error(e); }
      finally { setLoadingTrend(false); }
    })();
  }, [keys.tmdb]);

  // Load category movies when tab changes
  useEffect(() => {
    const tab = CATEGORY_TABS.find(t => t.id === activeTab);
    if (!tab) return;
    (async () => {
      setLoadingCat(true);
      try {
        const data = await fetchMovies(tab.endpoint, keys.tmdb);
        setCategoryMovies(data.results || []);
      } catch (e) { console.error(e); }
      finally { setLoadingCat(false); }
    })();
  }, [activeTab, keys.tmdb]);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) { setSearchResults(null); return; }
    setSearching(true);
    try {
      const data = await fetchMovies('/search/movie', keys.tmdb, { query: searchQuery });
      setSearchResults(data.results || []);
    } catch (e) { console.error(e); }
    finally { setSearching(false); }
  };

  const handleCardClick = (id) => { playSound('click'); navigate(`/movie/${id}`); };

  const handleMoodClick = (mood) => {
    playSound('whoosh');
    const newActive = mood.id === activeMood ? null : mood.id;
    setActiveMood(newActive);
    if (newActive) {
      setShowAssistant(true);
      // Brief delay so chat panel opens first, then message fires
      setTimeout(() => {
        sendChatMessage(
          `I'm in the mood for ${mood.label} movies. Based on the vibe "${mood.prompt}", what are the best picks right now? Include TMDB IDs so I can click on them.`,
          'user'
        );
      }, 500);
    }
  };

  // ── SHUFFLE ──────────────────────────────────────────────────────────────────
  const handleShuffle = async () => {
    if (shuffling) return;
    playSound('whoosh');
    setShuffling(true);
    setShuffleMovie(null);
    try {
      const page = Math.floor(Math.random() * 5) + 1;
      const data = await fetchMovies('/trending/movie/week', keys.tmdb, { page });
      const list = (data.results || []).filter(m => m.poster_path);
      if (list.length > 0) {
        setShuffleMovie(list[Math.floor(Math.random() * list.length)]);
        playSound('success');
      }
    } catch (e) { console.error(e); }
    finally { setShuffling(false); }
  };

  // ── BALANCE ───────────────────────────────────────────────────────────────────
  const handleBalanceApply = async () => {
    // Find the top genre by slider value
    const topGenreId = Object.entries(balanceValues).sort(([,a],[,b]) => b - a)[0][0];
    setBalanceLoading(true);
    try {
      const data = await fetchMovies('/discover/movie', keys.tmdb, {
        with_genres: topGenreId,
        sort_by: 'vote_average.desc',
        'vote_count.gte': 200,
      });
      setBalanceMovies((data.results || []).slice(0, 10));
      playSound('success');
    } catch (e) { console.error(e); }
    finally { setBalanceLoading(false); }
  };

  const heroMovie = heroMovies[heroIdx] || null;

  return (
    <div className="flex min-h-screen pt-20">

      {/* ── LEFT SIDEBAR (hidden on mobile, shown on xl) ── */}
      <aside className="hidden xl:flex flex-col fixed left-6 top-24 bottom-6 w-56 glass-panel border border-white/10 rounded-2xl z-30 overflow-hidden">
        {/* User block */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <img
              src={currentUser?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop&q=80'}
              alt="User"
              className="w-9 h-9 rounded-full border-2 border-cosmic-violet object-cover"
            />
            <div className="min-w-0">
              <p className="font-orbitron font-bold text-xs text-white truncate">{currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Commander'}</p>
              <p className="text-[9px] text-cosmic-violet font-orbitron">Quantum Explorer</p>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {[
            { label: 'Home',        icon: Flame,        path: '/home' },
            { label: 'Trending',    icon: TrendingUp,   path: '/home' },
            { label: 'Watchlist',   icon: Plus,         path: '/profile' },
            { label: 'AI Assistant',icon: Sparkles,     path: null },
            { label: 'Timeline',    icon: Calendar,     path: '/timeline' },
            { label: 'Profile',     icon: Compass,      path: '/profile' },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => { playSound('click'); item.path ? navigate(item.path) : setShowAssistant(true); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all text-left group cursor-pointer"
            >
              <item.icon size={15} className="text-cosmic-violet group-hover:text-lavender-glow transition-colors" />
              <span className="font-outfit text-xs">{item.label}</span>
              {item.label === 'AI Assistant' && (
                <span className="ml-auto text-[8px] bg-neon-amber text-black font-orbitron font-bold px-1.5 py-0.5 rounded">NEW</span>
              )}
            </button>
          ))}
        </nav>

        {/* Quick stats */}
        <div className="p-3 border-t border-white/10 grid grid-cols-2 gap-2">
          {[
            { label: 'Watchlist', val: watchlist.length },
            { label: 'Continue',  val: continueWatching.length },
          ].map(s => (
            <div key={s.label} className="glass-panel rounded-xl p-2 text-center border border-white/5">
              <p className="font-orbitron font-black text-lg text-white">{s.val}</p>
              <p className="text-[8px] text-gray-500 font-outfit">{s.label}</p>
            </div>
          ))}
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 xl:ml-64 xl:mr-72 px-3 sm:px-6 pb-16 space-y-8 max-w-full">

        {/* ── SEARCH BAR ── */}
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search movies, shows, people..."
            className="w-full bg-white/5 border border-white/10 focus:border-cosmic-violet rounded-2xl pl-11 pr-28 py-3 text-sm text-white outline-none transition-all placeholder:text-gray-500 font-outfit"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {searchResults && (
              <button type="button" onClick={() => { setSearchResults(null); setSearchQuery(''); }}
                className="p-1.5 text-gray-500 hover:text-white cursor-pointer">
                <X size={14} />
              </button>
            )}
            <button type="submit"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-orbitron font-bold text-[10px] rounded-xl cursor-pointer hover:shadow-[0_0_15px_#6D4AFF] transition-all">
              {searching ? <RefreshCw size={12} className="animate-spin" /> : <Sparkles size={12} />} AI
            </button>
          </div>
        </form>

        {/* ── SEARCH RESULTS ── */}
        {searchResults && (
          <div className="space-y-4">
            <h3 className="font-orbitron font-bold text-sm text-white tracking-wider">
              Search Results ({searchResults.length})
            </h3>
            <div className="flex gap-4 overflow-x-auto scrollbar-none pb-2">
              {searchResults.slice(0, 20).map(m => (
                <MoviePosterCard key={m.id} movie={m} onClick={() => handleCardClick(m.id)} onWatchlist={toggleWatchlist} inWatchlist={watchlist.some(w => w.id === m.id)} />
              ))}
            </div>
          </div>
        )}

        {/* ── HERO CAROUSEL ── */}
        {!searchResults && (
          <AnimatePresence mode="wait">
            {heroMovie ? (
              <motion.div
                key={heroMovie.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="relative w-full rounded-3xl overflow-hidden border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] group"
                style={{ aspectRatio: '21/9' }}
              >
                {/* Backdrop */}
                <img
                  src={heroMovie.backdrop_path?.startsWith('http') ? heroMovie.backdrop_path : `https://image.tmdb.org/t/p/original${heroMovie.backdrop_path}`}
                  alt={heroMovie.title}
                  className="absolute inset-0 w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-[1.5s]"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=1200&auto=format&fit=crop&q=80'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-[#07070A] to-transparent" />

                {/* Content */}
                <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-10 z-10 max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 font-orbitron text-[9px] font-black bg-cosmic-violet border-none px-3 py-1 rounded text-white tracking-widest uppercase shadow-[0_0_12px_#6D4AFF] w-fit mb-3">
                    <Flame size={9} className="animate-pulse" /> Trending Space Signal
                  </span>
                  <h1 className="font-orbitron font-black text-2xl sm:text-4xl text-white tracking-wider leading-tight glow-text-lavender mb-2">
                    {heroMovie.title?.toUpperCase()}
                  </h1>
                  <div className="flex items-center gap-3 mb-3 flex-wrap">
                    <span className="flex items-center gap-1 text-neon-amber font-orbitron font-bold text-sm">
                      <Star size={13} fill="#FFB347" /> {heroMovie.vote_average?.toFixed(1)}
                    </span>
                    <span className="text-gray-400 text-xs font-outfit">{heroMovie.release_date?.slice(0,4)}</span>
                    <span className="text-gray-500 text-xs font-outfit">Sci-Fi · Adventure</span>
                  </div>
                  <p className="text-gray-300 font-outfit text-xs sm:text-sm line-clamp-2 leading-relaxed mb-5">
                    {heroMovie.overview}
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleCardClick(heroMovie.id)}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-orbitron font-black text-xs rounded-xl hover:shadow-[0_0_25px_rgba(109,74,255,0.7)] transition-all cursor-pointer"
                    >
                      <Play size={14} fill="black" /> Watch Trailer
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleWatchlist(heroMovie); playSound('click'); }}
                      className="flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-orbitron font-bold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      <Plus size={14} /> Watchlist
                    </button>
                  </div>
                </div>

                {/* Hero dot indicators */}
                <div className="absolute bottom-4 right-6 flex gap-2 z-10">
                  {heroMovies.map((_, i) => (
                    <button key={i} onClick={() => setHeroIdx(i)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${i === heroIdx ? 'w-6 bg-cosmic-violet' : 'w-1.5 bg-white/30'}`} />
                  ))}
                </div>

                {/* Prev/next */}
                <button onClick={() => setHeroIdx(i => (i - 1 + heroMovies.length) % heroMovies.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-black/40 hover:bg-black/60 border border-white/10 rounded-full text-white transition-all cursor-pointer z-10">
                  <ChevronLeft size={18} />
                </button>
                <button onClick={() => setHeroIdx(i => (i + 1) % heroMovies.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black/40 hover:bg-black/60 border border-white/10 rounded-full text-white transition-all cursor-pointer z-10">
                  <ChevronRight size={18} />
                </button>
              </motion.div>
            ) : (
              <div className="w-full rounded-3xl bg-white/5 animate-pulse border border-white/5 skeleton-shimmer-sweep" style={{ aspectRatio: '21/9' }} />
            )}
          </AnimatePresence>
        )}

        {/* ── CATEGORY TABS ── */}
        {!searchResults && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
              {CATEGORY_TABS.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => { playSound('click'); setActiveTab(tab.id); }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-orbitron font-bold tracking-wider whitespace-nowrap transition-all cursor-pointer flex-shrink-0 ${
                      activeTab === tab.id
                        ? 'bg-cosmic-violet/20 border-cosmic-violet text-lavender-glow shadow-[0_0_12px_rgba(109,74,255,0.3)]'
                        : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon size={12} /> {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Category Movies Row */}
            <ScrollRow
              title={CATEGORY_TABS.find(t => t.id === activeTab)?.label + ' Movies'}
              icon={CATEGORY_TABS.find(t => t.id === activeTab)?.icon}
              movies={categoryMovies}
              loading={loadingCat}
              onCardClick={handleCardClick}
              watchlist={watchlist}
              onWatchlist={toggleWatchlist}
            />
          </div>
        )}

        {/* ── AI MOOD PICKS ── */}
        {!searchResults && (
          <div className="glass-panel border border-white/10 rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-orbitron font-bold text-sm text-white tracking-wider flex items-center gap-2">
                <Sparkles size={14} className="text-neon-amber animate-pulse" />
                AI Mood Picks
                <span className="text-[8px] bg-cosmic-violet/20 border border-cosmic-violet/30 text-lavender-glow px-2 py-0.5 rounded-full font-outfit ml-1">Powered by Gemini AI</span>
              </h3>
              <span className="text-[9px] text-gray-500 font-outfit">Click a mood → opens AI chat</span>
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {MOOD_TAGS.map(mood => {
                const Icon = mood.icon;
                return (
                  <button
                    key={mood.id}
                    onClick={() => handleMoodClick(mood)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-outfit font-semibold transition-all cursor-pointer ${
                      activeMood === mood.id
                        ? 'scale-95 shadow-lg'
                        : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
                    }`}
                    style={activeMood === mood.id ? { backgroundColor: `${mood.color}25`, borderColor: mood.color, color: mood.color } : {}}
                  >
                    <Icon size={13} style={{ color: mood.color }} />
                    {mood.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── SHUFFLE WIDGET ── */}
        {!searchResults && (
          <div className="glass-panel border border-white/10 rounded-3xl p-6 sm:p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,179,71,0.04)_0%,transparent_70%)] pointer-events-none" />
            <div className="flex flex-col sm:flex-row items-center gap-8">
              {/* Shuffle orb */}
              <div className="relative flex-shrink-0">
                <div className="absolute inset-0 rounded-full bg-neon-amber/10 blur-xl animate-pulse" />
                <motion.button
                  onClick={handleShuffle}
                  animate={{ y: [0, -8, 0], rotate: shuffling ? 360 : 0 }}
                  transition={{
                    y: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
                    rotate: shuffling ? { duration: 1.2, repeat: Infinity, ease: 'linear' } : { duration: 0.4 },
                  }}
                  className={`relative w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 shadow-2xl ${
                    shuffling
                      ? 'border-neon-amber bg-neon-amber/10 text-neon-amber shadow-[0_0_40px_#FFB347]'
                      : 'border-cosmic-violet bg-black text-white hover:border-neon-amber hover:shadow-[0_0_35px_#FFB347]'
                  }`}
                >
                  {shuffling ? <RefreshCw size={28} className="animate-spin text-neon-amber" /> : <Shuffle size={28} className="text-lavender-glow" />}
                  <span className="font-orbitron font-bold text-[8px] tracking-widest uppercase mt-1.5">
                    {shuffling ? 'Scanning...' : 'Drift'}
                  </span>
                </motion.button>
              </div>

              {/* Text + result */}
              <div className="flex-1 min-w-0">
                <h3 className="font-orbitron font-bold text-sm text-white tracking-wider mb-1 flex items-center gap-2">
                  <Shuffle size={14} className="text-neon-amber" /> QUANTUM DRIFT
                </h3>
                <p className="text-xs text-gray-400 font-outfit mb-4 leading-relaxed">
                  Tired of scrolling? Hit the orb and let the AI pick a random cosmic title instantly — anti-analysis paralysis mode.
                </p>

                <AnimatePresence mode="wait">
                  {shuffleMovie ? (
                    <motion.div
                      key={shuffleMovie.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex items-center gap-4 p-3 bg-white/5 border border-neon-amber/20 rounded-2xl"
                    >
                      <img
                        src={shuffleMovie.poster_path?.startsWith('http') ? shuffleMovie.poster_path : `https://image.tmdb.org/t/p/w92${shuffleMovie.poster_path}`}
                        alt={shuffleMovie.title}
                        className="w-12 h-16 object-cover rounded-xl border border-white/10 flex-shrink-0"
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=92&auto=format&fit=crop&q=80'; }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-orbitron font-bold text-sm text-white truncate">{shuffleMovie.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Star size={10} fill="#FFB347" className="text-neon-amber" />
                          <span className="text-[10px] text-neon-amber font-orbitron">{shuffleMovie.vote_average?.toFixed(1)}</span>
                          <span className="text-[10px] text-gray-500">{shuffleMovie.release_date?.slice(0,4)}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-outfit mt-1 line-clamp-2">{shuffleMovie.overview}</p>
                      </div>
                      <div className="flex flex-col gap-2 flex-shrink-0">
                        <button onClick={() => { playSound('click'); navigate(`/movie/${shuffleMovie.id}`); }}
                          className="flex items-center gap-1 px-3 py-1.5 bg-cosmic-violet text-white text-[9px] font-orbitron font-bold rounded-xl cursor-pointer hover:bg-lavender-glow hover:text-black transition-colors">
                          <Eye size={10} /> View
                        </button>
                        <button onClick={handleShuffle}
                          className="flex items-center gap-1 px-3 py-1.5 bg-white/5 border border-white/10 text-gray-300 text-[9px] font-orbitron rounded-xl cursor-pointer hover:bg-white/10 transition-colors">
                          <RefreshCw size={10} /> Again
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-3 p-3 bg-white/3 border border-white/5 rounded-2xl"
                    >
                      <div className="w-12 h-16 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center">
                        <Shuffle size={18} className="text-gray-600" />
                      </div>
                      <p className="text-xs text-gray-500 font-outfit">Hit the orb to discover your next movie...</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}

        {/* ── GENRE BALANCE ── */}
        {!searchResults && (
          <div className="glass-panel border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h3 className="font-orbitron font-bold text-sm text-white tracking-wider flex items-center gap-2">
                <Sliders size={14} className="text-cosmic-violet" /> GENRE BALANCE
              </h3>
              <button
                onClick={handleBalanceApply}
                disabled={balanceLoading}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-orbitron font-bold text-[10px] rounded-xl cursor-pointer hover:shadow-[0_0_15px_#6D4AFF] disabled:opacity-50 transition-all"
              >
                {balanceLoading ? <RefreshCw size={12} className="animate-spin" /> : <Sparkles size={12} />}
                FIND MY BALANCE
              </button>
            </div>

            <p className="text-xs text-gray-400 font-outfit">Slide each genre to match your current taste — we'll surface the best matching films.</p>

            {/* Sliders */}
            <div className="space-y-4">
              {BALANCE_GENRES.map(genre => (
                <div key={genre.id} className="flex items-center gap-4">
                  <span className="font-orbitron font-bold text-[10px] text-gray-400 w-16 flex-shrink-0">{genre.label}</span>
                  <div className="flex-1 relative">
                    <input
                      type="range" min="0" max="100" value={balanceValues[genre.id]}
                      onChange={e => setBalanceValues(prev => ({ ...prev, [genre.id]: parseInt(e.target.value) }))}
                      className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                      style={{ accentColor: genre.color }}
                    />
                    <div className="absolute top-1/2 left-0 h-1.5 rounded-full -translate-y-1/2 pointer-events-none transition-all"
                      style={{ width: `${balanceValues[genre.id]}%`, backgroundColor: genre.color, opacity: 0.4 }} />
                  </div>
                  <span className="font-orbitron text-[10px] font-bold w-8 text-right flex-shrink-0" style={{ color: genre.color }}>
                    {balanceValues[genre.id]}%
                  </span>
                </div>
              ))}
            </div>

            {/* Balance results */}
            {balanceMovies.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-orbitron font-bold text-xs text-white tracking-wider">Recommended for Your Balance</h4>
                <div className="flex gap-3 overflow-x-auto scrollbar-none pb-1">
                  {balanceMovies.map(m => (
                    <MoviePosterCard
                      key={m.id}
                      movie={m}
                      onClick={() => { playSound('click'); navigate(`/movie/${m.id}`); }}
                      onWatchlist={toggleWatchlist}
                      inWatchlist={watchlist.some(w => w.id === m.id)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── CONTINUE WATCHING ── */}
        {!searchResults && continueWatching.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-orbitron font-bold text-sm text-white tracking-wider flex items-center gap-2">
              <Clock size={14} className="text-cosmic-violet" /> Continue Watching
              <span className="ml-auto text-[9px] text-gray-500 font-outfit cursor-pointer hover:text-white">View All</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {continueWatching.map(item => (
                <div
                  key={item.id}
                  onClick={() => handleCardClick(item.id)}
                  className="glass-panel border border-white/5 hover:border-cosmic-violet/40 rounded-2xl overflow-hidden cursor-pointer group transition-all"
                >
                  <div className="aspect-[16/9] relative">
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 z-10 transition-colors" />
                    <img
                      src={item.backdrop_path?.startsWith('http') ? item.backdrop_path : `https://image.tmdb.org/t/p/w300${item.backdrop_path}`}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=300&auto=format&fit=crop&q=80'; }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 z-20 transition-opacity">
                      <div className="w-10 h-10 rounded-full bg-cosmic-violet flex items-center justify-center shadow-[0_0_20px_#6D4AFF]">
                        <Play size={16} fill="white" className="ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <div className="p-3 space-y-2">
                    <p className="font-orbitron font-bold text-xs text-white truncate group-hover:text-lavender-glow">{item.title}</p>
                    <div>
                      <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-cosmic-violet to-lavender-glow" style={{ width: `${item.progress}%` }} />
                      </div>
                      <div className="flex justify-between mt-1 text-[8px] font-orbitron text-gray-500">
                        <span>{item.progress}%</span>
                        <span>RESUME</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── YOUR WATCHLIST (inline preview) ── */}
        {!searchResults && watchlist.length > 0 && (
          <ScrollRow
            title="Your Watchlist"
            icon={Plus}
            movies={watchlist}
            loading={false}
            onCardClick={handleCardClick}
            watchlist={watchlist}
            onWatchlist={toggleWatchlist}
          />
        )}
      </div>

      {/* ── RIGHT TRENDING SIDEBAR ── */}
      <aside className="hidden xl:flex flex-col fixed right-6 top-24 bottom-6 w-64 glass-panel border border-white/10 rounded-2xl z-30 overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="font-orbitron font-bold text-xs text-white tracking-wider flex items-center gap-2">
            <TrendingUp size={13} className="text-neon-amber" /> Trending Now
          </h3>
          <span className="text-[9px] text-cosmic-violet font-orbitron cursor-pointer hover:text-lavender-glow">View All</span>
        </div>

        <div className="flex-1 overflow-y-auto neon-scrollbar p-2 space-y-1">
          {loadingTrend
            ? [...Array(8)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5">
                  <div className="w-6 h-4 bg-white/5 rounded animate-pulse" />
                  <div className="w-10 h-14 bg-white/5 rounded-lg animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-2.5 bg-white/5 rounded-full w-3/4 animate-pulse" />
                    <div className="h-2 bg-white/5 rounded-full w-1/2 animate-pulse" />
                  </div>
                </div>
              ))
            : trendingMovies.map((m, i) => (
                <TrendingItem key={m.id} rank={i + 1} movie={m} onClick={() => handleCardClick(m.id)} />
              ))
          }
        </div>

        {/* AI Widget */}
        <div className="p-3 border-t border-white/10">
          <div className="glass-panel border border-cosmic-violet/30 rounded-2xl p-4 relative overflow-hidden cursor-pointer hover:border-cosmic-violet/60 transition-all"
            onClick={() => { playSound('whoosh'); setShowAssistant(true); }}>
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cosmic-violet to-transparent" />
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-cosmic-violet/20 border border-cosmic-violet flex items-center justify-center flex-shrink-0 animate-pulse">
                <Sparkles size={14} className="text-lavender-glow" />
              </div>
              <div className="min-w-0">
                <p className="font-orbitron font-bold text-xs text-white">Hi, I'm Canvas AI</p>
                <p className="text-[9px] text-gray-400 font-outfit mt-0.5">Your personal movie assistant</p>
              </div>
            </div>
            <button className="mt-3 w-full py-2 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-orbitron font-bold text-[9px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-[0_0_15px_#6D4AFF] transition-all">
              <Sparkles size={10} /> Let's Chat
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default Home;
