import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  getMovieDetails, 
  getMovieCredits, 
  getMovieVideos, 
  getWatchProviders, 
  getSimilarMovies, 
  getMovieReviews,
  getMovieImages
} from '../services/tmdb';
import { detectSpoiler, generateGeminiResponse } from '../services/gemini';
import { 
  ChevronLeft, Play, Star, Calendar, Clock, DollarSign, 
  Sparkles, Globe, MessageSquare, ShieldAlert, Heart, Eye, EyeOff, LayoutTemplate 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';



const MovieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { keys, playSound, watchlist, toggleWatchlist, favorites, toggleFavorite, addToContinueWatching, showToast, unlockAchievement } = useApp();

  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [providers, setProviders] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);

  // AI Insights State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState(null);
  const [activeTab, setActiveTab] = useState('themes'); 

  // Community Comments State
  const [newComment, setNewComment] = useState('');
  const [isSpoilerComment, setIsSpoilerComment] = useState(false);
  const [commentChecking, setCommentChecking] = useState(false);

  useEffect(() => {
    const loadMovieData = async () => {
      setLoading(true);
      setAiInsights(null); 
      try {
        const [detailsData, creditsData, videosData, providersData, similarData, reviewsData, imagesData] = await Promise.all([
          getMovieDetails(id, keys.tmdb),
          getMovieCredits(id, keys.tmdb),
          getMovieVideos(id, keys.tmdb),
          getWatchProviders(id, keys.tmdb),
          getSimilarMovies(id, keys.tmdb),
          getMovieReviews(id, keys.tmdb),
          getMovieImages(id, keys.tmdb)
        ]);

        setMovie(detailsData);
        setCast(creditsData.cast || []);
        
        // Find official trailer
        const trailerVid = videosData.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube') || videosData.results?.[0];
        setTrailer(trailerVid);
        
        // Watch providers
        setProviders(providersData.results?.US || null);
        setSimilar(similarData.results || []);

        // Build screenshot gallery from real TMDB backdrop stills
        const backdrops = (imagesData.backdrops || []).slice(0, 6);
        if (backdrops.length > 0) {
          setGallery(backdrops.map(b => b.file_path?.startsWith('http') ? b.file_path : `https://image.tmdb.org/t/p/w780${b.file_path}`));
        } else if (detailsData?.backdrop_path) {
          // Fall back to the movie's main backdrop
          setGallery([detailsData.backdrop_path?.startsWith('http') ? detailsData.backdrop_path : `https://image.tmdb.org/t/p/w780${detailsData.backdrop_path}`]);
        } else {
          setGallery([]);
        }

        // Process reviews and auto-detect spoilers
        const rawReviews = reviewsData.results || [];
        const processedReviews = [];
        
        for (const review of rawReviews) {
          const hasSpoiler = review.is_spoiler || await detectSpoiler(review.content, detailsData.title, keys.gemini);
          processedReviews.push({
            id: review.id || Math.random().toString(),
            author: review.author || 'User-Agent',
            content: review.content,
            is_spoiler: hasSpoiler,
            revealed: false,
            reactions: { "❤️": 0, "🚀": 0, "🧠": 0 }
          });
        }
        setReviews(processedReviews);

      } catch (err) {
        console.error('Error fetching movie details', err);
        showToast('System node failed to retrieve files.', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadMovieData();
  }, [id, keys.tmdb]);

  // Request Gemini AI Movie Analysis
  const handleAIAnalysis = async () => {
    if (!movie) return;
    setAiLoading(true);
    playSound('whoosh');

    const prompt = `Perform a high-level cosmic sci-fi analysis of the movie **${movie.title}**. Return your thoughts structured in 4 distinct keys, outputting exactly:
    ---THEMES---
    [Describe the primary philosophical themes in 3 bullet points, each 1 sentence]
    ---ENDING---
    [Describe and deconstruct the ending sequence in 1 detailed paragraph]
    ---COMPARISON---
    [Compare this movie to 2 other notable films, providing a 1-sentence comparison for each]
    ---TRIVIA---
    [List 2 mind-bending production facts or easter eggs, each 1 sentence]
    `;

    try {
      const response = await generateGeminiResponse(prompt, keys.gemini);
      const text = response.text;
      
      const themesArr = text.split('---THEMES---')[1]?.split('---ENDING---')[0]?.trim().split('\n').filter(Boolean) || [];
      const endingStr = text.split('---ENDING---')[1]?.split('---COMPARISON---')[0]?.trim() || '';
      const comparisonArr = text.split('---COMPARISON---')[1]?.split('---TRIVIA---')[0]?.trim().split('\n').filter(Boolean) || [];
      const triviaArr = text.split('---TRIVIA---')[1]?.trim().split('\n').filter(Boolean) || [];

      setAiInsights({
        themes: themesArr.map(t => t.replace(/^[*\-\s]+/, '')),
        ending: endingStr,
        comparison: comparisonArr.map(c => c.replace(/^[*\-\s]+/, '')),
        trivia: triviaArr.map(t => t.replace(/^[*\-\s]+/, ''))
      });
      playSound('success');
    } catch (err) {
      showToast('Error syncing with Gemini AI core.', 'error');
      playSound('error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setCommentChecking(true);
    playSound('click');

    try {
      const isSpoiler = isSpoilerComment || await detectSpoiler(newComment, movie.title, keys.gemini);
      
      const commentObj = {
        id: Date.now().toString(),
        author: 'Commander Nova (You)',
        content: newComment,
        is_spoiler: isSpoiler,
        revealed: !isSpoiler,
        reactions: { "❤️": 0, "🚀": 0, "🧠": 0 }
      };

      setReviews(prev => [commentObj, ...prev]);
      setNewComment('');
      setIsSpoilerComment(false);
      showToast('Community transmission broadcasted!', 'success');
      playSound('success');
    } catch (err) {
      showToast('Transmission error.', 'error');
    } finally {
      setCommentChecking(false);
    }
  };

  const handleReaction = (commentId, emoji) => {
    playSound('click');
    setReviews(prev =>
      prev.map(c => {
        if (c.id === commentId) {
          return {
            ...c,
            reactions: {
              ...c.reactions,
              [emoji]: c.reactions[emoji] + 1
            }
          };
        }
        return c;
      })
    );
  };

  const handleRevealComment = (commentId) => {
    playSound('success');
    unlockAchievement('spoiler_shield');
    setReviews(prev =>
      prev.map(c => {
        if (c.id === commentId) {
          return { ...c, revealed: true };
        }
        return c;
      })
    );
  };

  const isSavedInWatchlist = movie ? watchlist.some(m => m.id === movie.id) : false;
  const isSavedInFavorites = movie ? favorites.some(m => m.id === movie.id) : false;

  const activeProviders = providers 
    ? [...(providers.flatrate || []), ...(providers.buy || []), ...(providers.rent || [])].slice(0, 4)
    : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07070A] flex items-center justify-center pt-24">
        <div className="flex flex-col items-center">
          <div className="relative w-16 h-16 flex items-center justify-center mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-cosmic-violet/20 border-t-cosmic-violet animate-spin" />
            <Sparkles className="text-lavender-glow animate-pulse" size={24} />
          </div>
          <span className="font-orbitron text-xs tracking-widest text-gray-400 uppercase animate-pulse">SYNCHRONIZING CINEMATIC DECK...</span>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-[#07070A] flex items-center justify-center pt-24">
        <div className="text-center space-y-4">
          <p className="text-gray-400 text-sm">Failed to locate movie index coordinate.</p>
          <button onClick={() => navigate('/')} className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-orbitron font-bold">
            RETURN TO DECK
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:pl-32 lg:pr-12 max-w-7xl mx-auto space-y-12 relative">
      
      {/* Back button */}
      <button 
        onClick={() => { playSound('click'); navigate(-1); }}
        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white font-orbitron tracking-widest uppercase transition-colors cursor-pointer"
      >
        <ChevronLeft size={16} />
        Back to orbit
      </button>

      {/* 1. Backdrop Hero Section & Video Trailer display */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Trailer Screen */}
        <div className="lg:col-span-2 aspect-video bg-black rounded-3xl overflow-hidden glass-panel border border-cosmic-violet/20 shadow-2xl relative">
          {trailer ? (
            <iframe 
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=1&loop=1&playlist=${trailer.key}`}
              title={movie.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3">
              <Play className="text-gray-600 animate-pulse" size={48} />
              <span className="text-xs text-gray-500 font-orbitron tracking-widest">NO VIDEO SIGNAL IN SECTOR</span>
            </div>
          )}
        </div>

        {/* Quick Save Poster Info Card */}
        <div className="glass-panel-heavy border border-white/10 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-cosmic-violet/10 blur-xl pointer-events-none" />
          
          <div className="flex gap-4">
            <img 
              src={movie.poster_path?.startsWith('http') ? movie.poster_path : `https://image.tmdb.org/t/p/w185${movie.poster_path}`}
              alt={movie.title}
              className="w-24 h-36 object-cover rounded-xl border border-white/10 shadow-lg shadow-black"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=185&auto=format&fit=crop&q=80';
              }}
            />
            <div className="flex-1 flex flex-col justify-center min-w-0">
              <h2 className="font-orbitron font-black text-base text-white leading-snug tracking-wider truncate">
                {movie.title?.toUpperCase()}
              </h2>
              {movie.tagline && (
                <p className="text-[10px] text-neon-amber font-outfit italic mt-1.5 leading-tight line-clamp-2">
                  "{movie.tagline}"
                </p>
              )}
              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs text-neon-amber font-orbitron font-bold flex items-center gap-0.5">
                  <Star size={12} fill="#FFB347" /> {movie.vote_average?.toFixed(1)}
                </span>
                <span className="text-[9px] text-gray-500 font-orbitron">({movie.vote_count})</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-300 font-outfit leading-relaxed mt-4 line-clamp-4">
            {movie.overview}
          </p>

          <div className="flex gap-3 mt-6">
            <button 
              onClick={() => toggleWatchlist(movie)}
              className={`flex-1 py-3 rounded-xl border text-xs font-orbitron font-bold tracking-widest cursor-pointer transition-all ${
                isSavedInWatchlist
                  ? 'bg-cosmic-violet/30 border-cosmic-violet text-lavender-glow shadow-[0_0_12px_rgba(109,74,255,0.2)]'
                  : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {isSavedInWatchlist ? 'SAVED WATCH' : 'ADD WATCHLIST'}
            </button>
            <button 
              onClick={() => toggleFavorite(movie)}
              className={`px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                isSavedInFavorites
                  ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.2)]'
                  : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Heart size={16} fill={isSavedInFavorites ? '#F43F5E' : 'transparent'} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Floating Metadata Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-panel border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <Calendar className="text-cosmic-violet" size={20} />
          <div>
            <span className="text-[9px] text-gray-500 font-orbitron tracking-widest uppercase block">RELEASE CYCLE</span>
            <span className="text-xs font-orbitron font-bold text-white">{movie.release_date || 'N/A'}</span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <Clock className="text-cosmic-violet" size={20} />
          <div>
            <span className="text-[9px] text-gray-500 font-orbitron tracking-widest uppercase block">FLIGHT TIME</span>
            <span className="text-xs font-orbitron font-bold text-white">{movie.runtime ? `${movie.runtime} min` : 'N/A'}</span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <DollarSign className="text-neon-amber" size={20} />
          <div>
            <span className="text-[9px] text-gray-500 font-orbitron tracking-widest uppercase block">FINANCIAL MASS</span>
            <span className="text-xs font-orbitron font-bold text-white">
              {movie.budget ? `$${(movie.budget / 1000000).toFixed(1)}M` : 'CLASSIFIED'}
            </span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <Globe className="text-cosmic-violet" size={20} />
          <div>
            <span className="text-[9px] text-gray-500 font-orbitron tracking-widest uppercase block">GENRE SECTORS</span>
            <span className="text-[10px] font-orbitron font-bold text-white truncate max-w-[120px] block">
              {movie.genres?.map(g => g.name).join(', ') || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. GEMINI AI Movie Insights Deck */}
      <div className="glass-panel border border-cosmic-violet/20 rounded-3xl p-6 relative overflow-hidden space-y-6">
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-radial from-cosmic-violet/5 to-transparent blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-cosmic-violet/10 border border-cosmic-violet/40 flex items-center justify-center">
              <Sparkles className="text-lavender-glow animate-pulse" size={16} />
            </div>
            <div>
              <h3 className="font-orbitron font-bold text-sm tracking-widest text-white uppercase">GEMINI NEURAL COGNITION</h3>
              <p className="text-[9px] text-gray-400 mt-0.5 font-outfit">Holographic insights & structural movie deconstruction.</p>
            </div>
          </div>

          {!aiInsights && (
            <button
              onClick={handleAIAnalysis}
              disabled={aiLoading}
              className="px-5 py-2 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-orbitron font-bold text-xs tracking-wider rounded-xl hover:shadow-[0_0_15px_#6D4AFF] disabled:opacity-50 transition-all cursor-pointer flex items-center gap-2"
            >
              {aiLoading ? (
                <>
                  <RefreshCw className="animate-spin" size={12} />
                  SYNAPSE INITIALIZING...
                </>
              ) : (
                <>
                  <Sparkles size={12} />
                  SYNTHESIZE INSIGHTS
                </>
              )}
            </button>
          )}
        </div>

        {/* AI Insight Tabs & Content */}
        {aiLoading && (
          <div className="py-12 flex flex-col items-center gap-3">
            <div className="relative w-10 h-10 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-cosmic-violet/20 border-t-cosmic-violet animate-spin" />
            </div>
            <span className="text-[10px] text-gray-500 font-orbitron tracking-widest animate-pulse uppercase">Syncing neural synapses...</span>
          </div>
        )}

        {aiInsights && (
          <div className="flex flex-col md:flex-row gap-6">
            <div className="md:w-48 flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-3 md:pb-0 border-b md:border-b-0 md:border-r border-white/5 pr-0 md:pr-4 whitespace-nowrap">
              {[
                { id: 'themes', label: 'Themes' },
                { id: 'ending', label: 'Ending Explained' },
                { id: 'comparison', label: 'Comparisons' },
                { id: 'trivia', label: 'Easter Eggs' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { playSound('click'); setActiveTab(tab.id); }}
                  className={`px-3 py-2 rounded-lg text-left text-xs font-orbitron tracking-wider cursor-pointer transition-all ${
                    activeTab === tab.id
                      ? 'bg-cosmic-violet/20 text-lavender-glow border-l-2 border-cosmic-violet font-bold'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 min-h-[140px] flex items-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="w-full text-xs sm:text-sm text-gray-300 leading-relaxed font-outfit"
                >
                  {activeTab === 'themes' && (
                    <ul className="list-disc pl-5 space-y-3">
                      {aiInsights.themes.map((t, idx) => (
                        <li key={idx} className="marker:text-cosmic-violet">{t}</li>
                      ))}
                    </ul>
                  )}

                  {activeTab === 'ending' && (
                    <div className="space-y-3">
                      <span className="font-orbitron font-bold text-[9px] bg-red-500/20 text-red-300 border border-red-500/30 px-2 py-0.5 rounded tracking-widest uppercase">
                        ⚠️ DEEP DECONSTRUCTION WARNING
                      </span>
                      <p className="leading-relaxed whitespace-pre-line">{aiInsights.ending}</p>
                    </div>
                  )}

                  {activeTab === 'comparison' && (
                    <ul className="list-disc pl-5 space-y-3">
                      {aiInsights.comparison.map((c, idx) => (
                        <li key={idx} className="marker:text-neon-amber">{c}</li>
                      ))}
                    </ul>
                  )}

                  {activeTab === 'trivia' && (
                    <ul className="list-disc pl-5 space-y-3">
                      {aiInsights.trivia.map((t, idx) => (
                        <li key={idx} className="marker:text-lavender-glow">{t}</li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      {/* 4. Spinning Holographic Earth watch aggregator */}
      <div className="glass-panel border border-white/5 rounded-3xl p-6 relative overflow-hidden flex flex-col md:flex-row gap-8 items-center justify-between">
        <div className="space-y-3 max-w-sm">
          <h3 className="font-orbitron font-bold text-sm tracking-widest text-white uppercase flex items-center gap-1.5">
            <Globe size={16} className="text-cosmic-violet animate-pulse" />
            HOLOGRAM AGGREGATOR
          </h3>
          <p className="text-xs text-gray-400 font-outfit leading-relaxed">
            Streaming availability indexes mapped across planetary telemetry. Orbiting provider transceivers link back to network nodes.
          </p>
        </div>

        {/* The Holographic Globe Widget */}
        <div className="relative w-56 h-56 flex items-center justify-center bg-black/20 rounded-full border border-white/5 shadow-inner">
          
          {/* Animated SVG wireframe Earth */}
          <div className="absolute z-10 select-none">
            <svg className="w-28 h-28 animate-[spin_40s_linear_infinite]" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(109, 74, 255, 0.15)" strokeWidth="0.8" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(109, 74, 255, 0.35)" strokeWidth="1.2" className="animate-pulse" />
              <ellipse cx="50" cy="50" rx="40" ry="12" fill="none" stroke="rgba(109, 74, 255, 0.2)" strokeWidth="0.8" />
              <ellipse cx="50" cy="50" rx="40" ry="24" fill="none" stroke="rgba(109, 74, 255, 0.2)" strokeWidth="0.8" />
              <ellipse cx="50" cy="50" rx="12" ry="40" fill="none" stroke="rgba(109, 74, 255, 0.2)" strokeWidth="0.8" />
              <ellipse cx="50" cy="50" rx="24" ry="40" fill="none" stroke="rgba(109, 74, 255, 0.2)" strokeWidth="0.8" />
            </svg>
          </div>

          {/* Orbiting transceivers */}
          {activeProviders.length > 0 ? (
            activeProviders.map((p, idx) => {
              const angle = (idx * (360 / activeProviders.length) * Math.PI) / 180;
              const radius = 70;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              return (
                <motion.div
                  key={idx}
                  animate={{
                    // slow rotation oscillation
                    x: [x, Math.cos(angle + 0.15) * radius, x],
                    y: [y, Math.sin(angle + 0.15) * radius, y]
                  }}
                  transition={{
                    duration: 10 + idx * 2,
                    repeat: Infinity,
                    ease: 'linear'
                  }}
                  className="absolute z-20 w-12 h-12 rounded-full glass-panel border border-cosmic-violet/40 bg-black/80 flex items-center justify-center text-[10px] font-orbitron font-bold text-center px-1 text-white shadow-[0_0_10px_#6D4AFF] hover:border-neon-amber hover:shadow-[0_0_15px_#FFB347] transition-all cursor-pointer"
                  title={p.provider_name}
                >
                  <span className="text-[7px] text-center leading-tight truncate">{p.provider_name}</span>
                  {/* Neon laser line pointer pointing to Earth */}
                  <div className="absolute w-[2px] bg-gradient-to-t from-cosmic-violet/40 to-transparent" 
                       style={{ 
                         height: '35px', 
                         top: '100%', 
                         transformOrigin: 'top center',
                         transform: `rotate(${-angle * 180 / Math.PI + 90}deg)` 
                       }} 
                  />
                </motion.div>
              );
            })
          ) : (
            <div className="absolute z-20 text-[9px] font-orbitron font-bold text-gray-500 uppercase tracking-widest text-center">
              NO LIVE STREAM SIGNAL
            </div>
          )}
        </div>
      </div>

      {/* 5. Screenshot Gallery */}
      <div className="space-y-4">
        <h3 className="font-orbitron font-bold text-xs tracking-widest text-gray-400 uppercase flex items-center gap-2">
          <LayoutTemplate size={14} className="text-neon-amber" />
          PRODUCTION SCREENSHOT INDEX
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {gallery.map((src, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ scale: 1.02 }}
              className="aspect-video bg-white/5 rounded-2xl overflow-hidden border border-white/5 relative group cursor-zoom-in"
            >
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10" />
              <img 
                src={src} 
                alt="production film still" 
                className="w-full h-full object-cover scale-100 group-hover:scale-103 transition-transform duration-700"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80';
                }}
              />
              <div className="absolute bottom-3 left-3 z-20 bg-black/60 px-2 py-0.5 rounded text-[8px] font-orbitron text-gray-400 tracking-wider">
                STILL NODE {idx + 1}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* 6. Cast Carousel */}
      <div className="space-y-4">
        <h3 className="font-orbitron font-bold text-xs tracking-widest text-gray-400 uppercase">Interactive Cast Deck</h3>
        <div className="flex gap-4 overflow-x-auto pb-4 neon-scrollbar">
          {cast.slice(0, 10).map((member) => (
            <div 
              key={member.id}
              className="flex-shrink-0 w-28 glass-card border border-white/5 rounded-2xl p-2 text-center flex flex-col items-center gap-2"
            >
              <img 
                src={member.profile_path?.startsWith('http') ? member.profile_path : `https://image.tmdb.org/t/p/w185${member.profile_path}`}
                alt={member.name}
                className="w-16 h-16 rounded-full object-cover border border-cosmic-violet/40"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
                }}
              />
              <div className="w-full">
                <p className="font-orbitron font-bold text-[10px] text-white truncate">{member.name}</p>
                <p className="text-[8px] text-gray-400 font-outfit truncate mt-0.5">{member.character}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7. Community Floating Reviews & Spoiler Shield */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="glass-panel border border-white/5 rounded-3xl p-6 h-fit">
          <h4 className="font-orbitron font-bold text-xs text-white tracking-wider mb-4 uppercase flex items-center gap-2">
            <MessageSquare size={14} className="text-cosmic-violet" />
            Transmit Review
          </h4>

          <form onSubmit={handleAddComment} className="space-y-4">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Inject review comment into public network stream..."
              disabled={commentChecking}
              rows="4"
              className="w-full bg-black/40 border border-white/10 focus:border-cosmic-violet focus:ring-1 focus:ring-cosmic-violet rounded-xl p-3.5 text-xs text-gray-200 outline-none transition-all placeholder:text-gray-600 disabled:opacity-50"
            />
            
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[10px] text-gray-400 font-orbitron tracking-widest cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isSpoilerComment}
                  onChange={(e) => setIsSpoilerComment(e.target.checked)}
                  className="accent-cosmic-violet"
                />
                CONTAINS PLOT SPOILERS
              </label>

              <button
                type="submit"
                disabled={commentChecking || !newComment.trim()}
                className="px-5 py-2.5 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-orbitron font-bold text-xs tracking-wider rounded-xl hover:shadow-[0_0_12px_#6D4AFF] disabled:opacity-50 transition-all cursor-pointer"
              >
                {commentChecking ? 'ANALYZING...' : 'BROADCAST'}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h4 className="font-orbitron font-bold text-xs text-gray-400 tracking-wider uppercase">COMMUNITY TRANSMISSIONS</h4>
          
          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2 neon-scrollbar">
            {reviews.length === 0 ? (
              <p className="text-xs text-gray-500 font-outfit italic py-4">No reviews broadcasted for this index yet. Be the first to synchronize.</p>
            ) : (
              reviews.map((c) => (
                <div 
                  key={c.id}
                  className="glass-panel border border-white/5 rounded-2xl p-4 relative overflow-hidden flex flex-col gap-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-orbitron font-bold text-[10px] text-lavender-glow">{c.author}</span>
                    {c.is_spoiler && (
                      <span className="text-[8px] font-orbitron font-black text-red-400 flex items-center gap-1">
                        <ShieldAlert size={10} />
                        SPOILER DATA SHIELDED
                      </span>
                    )}
                  </div>

                  <div className="relative">
                    {c.is_spoiler && !c.revealed ? (
                      <div className="relative rounded-lg p-3 bg-black/60 border border-red-500/20 overflow-hidden">
                        <div className="absolute inset-0 bg-[#0c0514]/90 backdrop-blur-md z-10 flex flex-col items-center justify-center p-3 text-center">
                          <EyeOff className="text-red-400 animate-pulse mb-1.5" size={16} />
                          <button
                            onClick={() => handleRevealComment(c.id)}
                            className="px-3 py-1 bg-red-500/20 hover:bg-red-500/40 text-[9px] text-red-200 border border-red-500/40 font-orbitron font-black tracking-widest rounded-md cursor-pointer transition-colors"
                          >
                            REVEAL DATA NODE
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 blur-sm select-none select-all-none">{c.content}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-300 font-outfit leading-relaxed">{c.content}</p>
                    )}
                  </div>

                  <div className="flex gap-2 mt-2 border-t border-white/5 pt-2.5">
                    {Object.keys(c.reactions).map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => handleReaction(c.id, emoji)}
                        className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-outfit text-gray-400 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{emoji}</span>
                        <span className="text-[9px] font-orbitron">{c.reactions[emoji]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default MovieDetail;
