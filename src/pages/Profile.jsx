import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { generateGeminiResponse } from '../services/gemini';
import { Award, Heart, Film, Clock, Play, Trash2, ArrowRight, Sparkles, RefreshCw, Activity, Shield, Percent } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { 
    user, 
    watchlist, 
    toggleWatchlist, 
    favorites, 
    continueWatching, 
    achievements, 
    playSound, 
    keys,
    showToast 
  } = useApp();
  
  const [aiCollections, setAiCollections] = useState([
    {
      name: "🌌 QUANTUM ARCHIVES",
      items: [
        { id: 27205, title: "Inception", desc: "A mind-bending journey through nested dream layers that perfectly resonates with your cognitive exploration." },
        { id: 157336, title: "Interstellar", desc: "A spectacular cosmic odyssey detailing space-time dilation, gravity anomalies, and human resilience." }
      ]
    },
    {
      name: "🪐 DESERT VOYAGE",
      items: [
        { id: 438631, title: "Dune", desc: "A sweeping sci-fi epic set on the desert planet Arrakis, loaded with deep political tension and planetary ecology." }
      ]
    }
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const navigate = useNavigate();

  const handleCardClick = (id) => {
    playSound('click');
    navigate(`/movie/${id}`);
  };

  // Generate Custom AI Collections based on watchlist
  const handleGenerateAICollections = async () => {
    if (watchlist.length === 0) {
      showToast('Add movies to your watchlist first to align AI scanner!', 'info');
      playSound('error');
      return;
    }

    setAiLoading(true);
    playSound('whoosh');

    const watchlistTitles = watchlist.map(m => m.title).join(', ');
    const prompt = `Based on my current movie watchlist: [${watchlistTitles}]. 
    Create two customized themed movie collections. Output exactly in this structure:
    Collection 1: [Name of collection]
    - [Recommendation 1 Title] (ID: [Insert a fake or real TMDB ID]): [1-sentence reason why it matches my taste]
    - [Recommendation 2 Title] (ID: [Insert a fake or real TMDB ID]): [1-sentence reason why it matches my taste]

    Collection 2: [Name of collection]
    - [Recommendation 3 Title] (ID: [Insert a fake or real TMDB ID]): [1-sentence reason why it matches my taste]
    - [Recommendation 4 Title] (ID: [Insert a fake or real TMDB ID]): [1-sentence reason why it matches my taste]
    `;

    try {
      const response = await generateGeminiResponse(prompt, keys.gemini);
      const text = response.text;

      const collections = text.split('Collection 2:');
      const coll1Text = collections[0] || '';
      const coll2Text = collections[1] || '';

      const coll1Name = coll1Text.replace('Collection 1:', '').split('\n')[0]?.trim() || 'QUANTUM ARCHIVE';
      const coll2Name = coll2Text.split('\n')[0]?.trim() || 'COSMIC DRIFT';

      const parseItems = (txt) => {
        const lines = txt.split('\n');
        const items = [];
        const idRegex = /(?:ID:?\s*|id:?\s*)(\d+)/;
        
        for (const line of lines) {
          if (line.trim().startsWith('-')) {
            const idMatch = line.match(idRegex);
            const movieId = idMatch ? parseInt(idMatch[1]) : 27205; 
            const content = line.replace(/^\-\s*/, '').replace(/\(ID:?\s*\d+\):?/, '').trim();
            const [title, desc] = content.split(':');
            items.push({
              id: movieId,
              title: title?.trim() || 'Recommended Film',
              desc: desc?.trim() || 'Selected by Gemini Core analysis.',
            });
          }
        }
        return items;
      };

      setAiCollections([
        { name: coll1Name, items: parseItems(coll1Text) },
        { name: coll2Name, items: parseItems(coll2Text) }
      ]);
      playSound('success');
    } catch (e) {
      showToast('Error syncing with Gemini collections node.', 'error');
      playSound('error');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="pt-20 pb-12 px-3 sm:px-6 lg:pl-32 lg:pr-12 max-w-7xl mx-auto space-y-8 sm:space-y-12">
      
      {/* 1. Holographic Profile Command Panel */}
      <div className="glass-panel border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden flex flex-col md:flex-row gap-8 items-center justify-between shadow-[0_20px_50px_rgba(109,74,255,0.15)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(109,74,255,0.1)_0%,transparent_50%)] pointer-events-none" />

        {/* User Card */}
        <div className="flex flex-col sm:flex-row gap-6 items-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-full border-2 border-cosmic-violet animate-pulse scale-105" />
            <img 
              src={user.photoURL}
              alt={user.displayName}
              className="w-24 h-24 rounded-full object-cover border-4 border-white/5 shadow-2xl relative z-10"
            />
          </div>

          <div className="text-center sm:text-left space-y-1">
            <span className="font-orbitron text-[9px] font-black text-neon-amber border border-neon-amber/20 px-2 py-0.5 rounded uppercase tracking-widest bg-neon-amber/10">
              COMMANDER INDEX
            </span>
            <h2 className="font-orbitron font-black text-2xl text-white tracking-wide glow-text-lavender">
              {user.displayName.toUpperCase()}
            </h2>
            <p className="text-xs text-gray-400 font-outfit">{user.email}</p>
            <p className="text-[10px] text-cosmic-violet font-orbitron font-bold tracking-widest uppercase mt-2">
              Rank: {user.rank}
            </p>
          </div>
        </div>

        {/* Level XP Card */}
        <div className="w-full md:w-80 glass-panel border border-white/5 rounded-2xl p-5 space-y-3 bg-black/40">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-orbitron font-bold text-gray-400 tracking-widest">SYSTEM XP DECK</span>
            <span className="text-xs font-orbitron font-bold text-lavender-glow">Level {user.level}</span>
          </div>
          
          <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden relative">
            <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-cosmic-violet to-lavender-glow" 
                 style={{ width: `${(user.exp / user.nextLevelExp) * 100}%` }} />
          </div>

          <div className="flex justify-between items-center text-[9px] font-orbitron text-gray-500">
            <span>{user.exp} XP</span>
            <span>{user.nextLevelExp} XP TO LEVEL UP</span>
          </div>
        </div>

      </div>

      {/* 2. User Statistics Dashboard (New Feature) */}
      <div className="space-y-4">
        <h3 className="font-orbitron font-bold text-sm text-white tracking-widest uppercase flex items-center gap-1.5">
          <Activity size={16} className="text-neon-amber animate-pulse" />
          COMMAND TELEMETRY & METRICS
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-2 relative overflow-hidden bg-black/20">
            <div className="flex justify-between items-center text-[10px] font-orbitron font-bold text-gray-500 tracking-widest uppercase">
              <span>Streaming Hours</span>
              <Clock size={14} className="text-cosmic-violet" />
            </div>
            <p className="font-orbitron font-black text-2xl text-white glow-text-lavender">124.8 hrs</p>
            <div className="text-[8px] text-gray-400 font-outfit mt-1">Cumulative sector watch-time.</div>
          </div>

          <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-2 relative overflow-hidden bg-black/20">
            <div className="flex justify-between items-center text-[10px] font-orbitron font-bold text-gray-500 tracking-widest uppercase">
              <span>AI Sync Efficiency</span>
              <Percent size={14} className="text-neon-amber" />
            </div>
            <p className="font-orbitron font-black text-2xl text-neon-amber glow-text-amber">98.4%</p>
            <div className="text-[8px] text-gray-400 font-outfit mt-1">Assistant response coordinates accuracy.</div>
          </div>

          <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-2 relative overflow-hidden bg-black/20">
            <div className="flex justify-between items-center text-[10px] font-orbitron font-bold text-gray-500 tracking-widest uppercase">
              <span>Sectors Mapped</span>
              <Shield size={14} className="text-cosmic-violet" />
            </div>
            <p className="font-orbitron font-black text-2xl text-white glow-text-lavender">14 / 24</p>
            <div className="text-[8px] text-gray-400 font-outfit mt-1">Franchise Timelines fully decoded.</div>
          </div>

          <div className="glass-panel border border-white/5 rounded-2xl p-5 space-y-3 relative overflow-hidden bg-black/20">
            <span className="text-[10px] font-orbitron font-bold text-gray-500 tracking-widest uppercase block">Favorite Genres</span>
            <div className="space-y-1.5">
              {[
                { name: 'Sci-Fi', val: 78, col: 'bg-cosmic-violet' },
                { name: 'Thriller', val: 45, col: 'bg-neon-amber' },
                { name: 'Action', val: 30, col: 'bg-lavender-glow' }
              ].map(gen => (
                <div key={gen.name} className="space-y-0.5">
                  <div className="flex justify-between text-[8px] font-orbitron text-gray-400">
                    <span>{gen.name}</span>
                    <span>{gen.val}%</span>
                  </div>
                  <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                    <div className={`h-full ${gen.col}`} style={{ width: `${gen.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Lists Grid (Watchlist & Favorites) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Watchlist */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-orbitron font-bold text-sm text-white tracking-widest uppercase flex items-center gap-1.5">
              <Film size={16} className="text-cosmic-violet animate-pulse" />
              Watchlist Coordinates ({watchlist.length})
            </h3>
          </div>

          {watchlist.length === 0 ? (
            <div className="glass-panel border border-white/5 rounded-2xl py-16 text-center">
              <p className="text-xs text-gray-500 font-outfit">Your watchlist deck is empty. Sync movies from the deck to fill coordinates.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {watchlist.map((m) => (
                <div 
                  key={m.id}
                  className="glass-card rounded-2xl p-2.5 flex flex-col gap-2 relative group"
                >
                  <div className="aspect-[2/3] rounded-xl overflow-hidden relative border border-white/5">
                    <img 
                      src={m.poster_path?.startsWith('http') ? m.poster_path : `https://image.tmdb.org/t/p/w185${m.poster_path}`}
                      alt={m.title}
                      className="w-full h-full object-cover cursor-pointer"
                      onClick={() => handleCardClick(m.id)}
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=185&auto=format&fit=crop&q=80';
                      }}
                    />
                    
                    <button
                      onClick={() => toggleWatchlist(m)}
                      className="absolute top-2 right-2 p-1.5 bg-black/80 hover:bg-red-500/20 text-gray-400 hover:text-red-400 border border-white/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Remove from Watchlist"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <h4 className="font-orbitron font-bold text-[10px] text-white truncate px-1 group-hover:text-lavender-glow">
                    {m.title}
                  </h4>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Favorites */}
        <div className="space-y-6">
          <h3 className="font-orbitron font-bold text-sm text-white tracking-widest uppercase flex items-center gap-1.5">
            <Heart size={16} className="text-rose-400 animate-pulse" />
            Favorite Sectors ({favorites.length})
          </h3>

          {favorites.length === 0 ? (
            <div className="glass-panel border border-white/5 rounded-2xl py-12 text-center">
              <p className="text-xs text-gray-500 font-outfit">No favorite selections registered yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {favorites.map((m) => (
                <div 
                  key={m.id}
                  onClick={() => handleCardClick(m.id)}
                  className="glass-card rounded-xl p-3 border border-white/5 flex gap-3 items-center cursor-pointer hover:border-rose-500/30 group"
                >
                  <img 
                    src={m.poster_path?.startsWith('http') ? m.poster_path : `https://image.tmdb.org/t/p/w92${m.poster_path}`}
                    alt={m.title}
                    className="w-10 h-14 object-cover rounded-lg border border-white/10"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=100&auto=format&fit=crop&q=80';
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <span className="font-orbitron font-bold text-[10px] text-white truncate block group-hover:text-rose-400">{m.title}</span>
                    <span className="text-[9px] text-neon-amber font-orbitron mt-1 block">⭐ {m.vote_average?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* 4. Continue Watching */}
      <div className="space-y-4">
        <h3 className="font-orbitron font-bold text-sm text-white tracking-widest uppercase flex items-center gap-1.5">
          <Clock size={16} className="text-cosmic-violet" />
          Active Flight Decks (Continue Watching)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {continueWatching.map((item) => (
            <div 
              key={item.id}
              onClick={() => handleCardClick(item.id)}
              className="glass-panel border border-white/5 hover:border-cosmic-violet/40 rounded-2xl overflow-hidden cursor-pointer group transition-all"
            >
              <div className="aspect-[21/9] relative">
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 z-10 transition-colors" />
                <img 
                  src={item.backdrop_path?.startsWith('http') ? item.backdrop_path : `https://image.tmdb.org/t/p/w300${item.backdrop_path}`}
                  alt={item.title}
                  className="w-full h-full object-cover scale-100 group-hover:scale-103 transition-transform"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=300&auto=format&fit=crop&q=80';
                  }}
                />
                
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 z-20 transition-opacity">
                  <div className="w-10 h-10 rounded-full bg-cosmic-violet text-white flex items-center justify-center shadow-lg">
                    <Play size={16} fill="white" className="ml-0.5" />
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-2.5">
                <span className="font-orbitron font-bold text-xs text-white group-hover:text-lavender-glow block truncate">
                  {item.title}
                </span>

                <div className="space-y-1">
                  <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-cosmic-violet" style={{ width: `${item.progress}%` }} />
                  </div>
                  <div className="flex justify-between text-[8px] font-orbitron text-gray-500">
                    <span>{item.progress}% WATCHED</span>
                    <span>RESUME COMMAND</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. AI Custom Collections Synthesizer */}
      <div className="glass-panel border border-cosmic-violet/20 rounded-3xl p-6 relative overflow-hidden space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-cosmic-violet/10 border border-cosmic-violet/40 flex items-center justify-center">
              <Sparkles className="text-lavender-glow" size={16} />
            </div>
            <div>
              <h3 className="font-orbitron font-bold text-sm tracking-widest text-white uppercase">AI Collections Synthesis</h3>
              <p className="text-[9px] text-gray-400 mt-0.5 font-outfit">Generates tailored thematic collection playlists using Gemini core reasoning.</p>
            </div>
          </div>

          <button
            onClick={handleGenerateAICollections}
            disabled={aiLoading}
            className="px-5 py-2 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-orbitron font-bold text-xs tracking-wider rounded-xl hover:shadow-[0_0_15px_#6D4AFF] disabled:opacity-50 transition-all cursor-pointer flex items-center gap-2"
          >
            {aiLoading ? (
              <>
                <RefreshCw className="animate-spin" size={12} />
                COMPILING NEURAL PATHWAYS...
              </>
            ) : (
              <>
                <Sparkles size={12} />
                GENERATE COLLECTION
              </>
            )}
          </button>
        </div>

        {/* Collection Display */}
        {aiLoading && (
          <div className="py-12 flex flex-col items-center gap-3">
            <div className="relative w-10 h-10 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-cosmic-violet/20 border-t-cosmic-violet animate-spin" />
            </div>
            <span className="text-[10px] text-gray-500 font-orbitron tracking-widest animate-pulse uppercase">READING WATCHLIST MEMORY NODES...</span>
          </div>
        )}

        {aiCollections && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {aiCollections.map((col, cIdx) => (
              <div key={cIdx} className="glass-panel border border-white/5 rounded-2xl p-5 space-y-4">
                <h4 className="font-orbitron font-bold text-xs text-lavender-glow tracking-widest border-b border-white/5 pb-2.5 uppercase">
                  🪐 {col.name}
                </h4>
                
                <div className="space-y-3">
                  {col.items.map((item, iIdx) => (
                    <div 
                      key={iIdx}
                      onClick={() => handleCardClick(item.id)}
                      className="p-3 bg-black/40 hover:bg-cosmic-violet/10 border border-white/5 hover:border-cosmic-violet/20 rounded-xl cursor-pointer transition-all duration-300 group flex justify-between items-center"
                    >
                      <div className="min-w-0 flex-1 pr-3">
                        <span className="font-orbitron font-bold text-[10px] text-white group-hover:text-lavender-glow block truncate">
                          {item.title}
                        </span>
                        <span className="text-[9px] text-gray-400 mt-1 block line-clamp-2 leading-relaxed">
                          {item.desc}
                        </span>
                      </div>
                      <ArrowRight size={14} className="text-gray-600 group-hover:text-lavender-glow transition-colors" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 6. Achievement Badges Grid */}
      <div className="space-y-4">
        <h3 className="font-orbitron font-bold text-sm text-white tracking-widest uppercase flex items-center gap-1.5">
          <Award size={16} className="text-neon-amber animate-pulse" />
          Quantum Achievements Unlocked
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {achievements.map((ach) => (
            <div 
              key={ach.id}
              className={`glass-panel border rounded-2xl p-3 flex flex-col items-center justify-between text-center min-h-[120px] transition-all duration-300 ${
                ach.unlocked 
                  ? 'border-cosmic-violet bg-cosmic-violet/5 shadow-[0_0_12px_rgba(109,74,255,0.15)]'
                  : 'border-white/5 bg-black/20 opacity-40 hover:opacity-60'
              }`}
            >
              <div className="text-2xl mt-1 select-none">{ach.icon}</div>
              <div className="w-full">
                <span className={`font-orbitron font-bold text-[9px] truncate block ${ach.unlocked ? 'text-white' : 'text-gray-500'}`}>
                  {ach.title}
                </span>
                <span className="text-[7px] text-gray-500 font-outfit mt-0.5 line-clamp-2 leading-tight block">
                  {ach.desc}
                </span>
              </div>
              <span className="text-[7px] font-orbitron font-semibold text-neon-amber tracking-wider mt-1 block">
                {ach.unlocked ? ach.date || 'UNLOCKED' : 'LOCKED'}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Profile;
