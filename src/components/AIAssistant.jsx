import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { generateGeminiResponse } from '../services/gemini';
import { getMovieDetails } from '../services/tmdb';
import { X, Send, Sparkles, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const AIAssistant = () => {
  const {
    keys,
    showAssistant,
    setShowAssistant,
    chatHistory,
    setChatHistory,
    sendChatMessage,
    playSound,
  } = useApp();

  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [recommendedMoviesData, setRecommendedMoviesData] = useState({});
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const presetPrompts = [
    'Recommend emotional sci-fi movies',
    'Explain the ending of Inception',
    'Best thriller movies with plot twists',
    'Movies similar to Interstellar',
  ];

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isThinking]);

  // Pre-fetch details for recommended movies inside chat messages
  useEffect(() => {
    const fetchRecDetails = async () => {
      const lastMessage = chatHistory[chatHistory.length - 1];
      if (lastMessage && lastMessage.sender === 'ai' && lastMessage.movieRecommendations?.length) {
        const ids = lastMessage.movieRecommendations;
        const newMovieData = { ...recommendedMoviesData };
        for (const id of ids) {
          if (!newMovieData[id]) {
            try {
              const details = await getMovieDetails(id, keys.tmdb);
              newMovieData[id] = details;
            } catch (err) {
              console.error(`Error loading details for recommended ID ${id}`, err);
            }
          }
        }
        setRecommendedMoviesData(newMovieData);
      }
    };
    fetchRecDetails();
  }, [chatHistory]);

  const handleSend = async (textToSend) => {
    if (!textToSend.trim()) return;
    setInput('');
    sendChatMessage(textToSend, 'user');
    setIsThinking(true);
    playSound('click');

    try {
      const response = await generateGeminiResponse(textToSend, keys.gemini);
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: response.text,
          movieRecommendations: response.movieRecommendations,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      playSound('success');
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: '⚠️ **Neural Desync**: Unable to connect to the Gemini intelligence grid. Check your connection or API keys.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      playSound('error');
    } finally {
      setIsThinking(false);
    }
  };

  const handleMovieClick = (movieId) => {
    playSound('click');
    setShowAssistant(false);
    navigate(`/movie/${movieId}`);
  };

  // Detect mobile (< 640px breakpoint)
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;

  return (
    <>
      {/* Floating Orb trigger */}
      <AnimatePresence>
        {!showAssistant && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 30 }}
            whileHover={{ scale: 1.1 }}
            className="fixed bottom-6 right-4 sm:right-6 z-40 cursor-pointer"
            onClick={() => { playSound('whoosh'); setShowAssistant(true); }}
          >
            <div className="absolute inset-0 rounded-full bg-cosmic-violet/40 blur-md animate-pulse" />
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full glass-panel border border-cosmic-violet flex items-center justify-center animate-orb-pulse">
              <Sparkles className="text-lavender-glow animate-spin" style={{ animationDuration: '6s' }} size={22} />
              <div className="absolute -top-1 -right-1 bg-neon-amber px-1.5 py-0.5 rounded text-[7px] sm:text-[8px] font-orbitron font-bold text-black uppercase tracking-wider shadow-md">
                AI
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Panel — full-screen on mobile, floating sidebar on desktop */}
      <AnimatePresence>
        {showAssistant && (
          <>
            {/* Mobile backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 sm:hidden"
              onClick={() => setShowAssistant(false)}
            />

            <motion.div
              /* Mobile: slide up from bottom. Desktop: slide in from right */
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 280 }}
              style={{}}
              className={[
                // Shared
                'fixed z-50 glass-panel-heavy border border-cosmic-violet/30 flex flex-col shadow-[0_-10px_50px_rgba(109,74,255,0.25)]',
                // Mobile: full-width bottom sheet, 85vh tall
                'inset-x-0 bottom-0 rounded-t-3xl h-[85vh]',
                // sm+: floating right panel
                'sm:inset-x-auto sm:right-4 sm:bottom-6 sm:top-24 sm:w-[400px] sm:rounded-3xl sm:h-auto sm:shadow-[0_20px_50px_rgba(109,74,255,0.2)]',
                // md+: slightly wider and more padded
                'md:right-6 md:w-[420px]',
              ].join(' ')}
            >
              {/* Drag handle (mobile only) */}
              <div className="flex justify-center pt-3 pb-1 sm:hidden">
                <div className="w-10 h-1 rounded-full bg-white/20" />
              </div>

              {/* Header */}
              <div className="px-4 py-3 border-b border-white/10 bg-white/5 flex items-center justify-between relative flex-shrink-0">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cosmic-violet to-neon-amber animate-pulse rounded-t-3xl" />
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-cosmic-violet/20 border border-cosmic-violet flex items-center justify-center animate-pulse flex-shrink-0">
                    <Sparkles className="text-lavender-glow" size={14} />
                  </div>
                  <div>
                    <h3 className="font-orbitron font-bold text-sm tracking-wider text-white">GEMINI CORE</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      <span className="text-[9px] text-emerald-400 font-orbitron tracking-widest font-semibold uppercase">INTELLIGENCE STABLE</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => { playSound('click'); setShowAssistant(false); }}
                  className="p-1.5 hover:bg-white/10 rounded-full border border-transparent hover:border-white/10 text-gray-400 hover:text-white transition-all cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 neon-scrollbar">
                {chatHistory.map((msg, index) => (
                  <div key={index} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[88%] rounded-2xl p-3 text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-cosmic-violet/30 border border-cosmic-violet/40 text-white rounded-br-none'
                        : 'bg-white/5 border border-white/5 text-gray-300 rounded-bl-none'
                    }`}>
                      {/* Markdown-lite rendering */}
                      <div className="prose prose-invert text-xs space-y-1 font-outfit break-words">
                        {msg.text.split('\n').map((line, lIdx) => {
                          const formatted = line.replace(
                            /\*\*(.*?)\*\*/g,
                            '<strong class="text-lavender-glow font-semibold">$1</strong>'
                          );
                          return <p key={lIdx} dangerouslySetInnerHTML={{ __html: formatted }} />;
                        })}
                      </div>

                      {/* Movie recommendation cards */}
                      {msg.movieRecommendations?.length > 0 && (
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          {msg.movieRecommendations.map((id) => {
                            const movie = recommendedMoviesData[id];
                            if (!movie) return (
                              <div key={id} className="h-16 bg-white/5 rounded-xl animate-pulse border border-white/5" />
                            );
                            return (
                              <div
                                key={id}
                                onClick={() => handleMovieClick(id)}
                                className="group flex gap-2 p-2 bg-black/40 hover:bg-cosmic-violet/20 border border-white/5 hover:border-cosmic-violet/40 rounded-xl cursor-pointer transition-all duration-300"
                              >
                                <img
                                  src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                                  alt={movie.title}
                                  className="w-9 h-13 object-cover rounded-md border border-white/10 flex-shrink-0"
                                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=100&auto=format&fit=crop&q=80'; }}
                                />
                                <div className="flex flex-col justify-center min-w-0">
                                  <span className="text-[10px] font-orbitron font-semibold text-white truncate leading-tight group-hover:text-lavender-glow">{movie.title}</span>
                                  <span className="text-[8px] text-gray-400 mt-0.5">⭐ {movie.vote_average?.toFixed(1) || 'N/A'}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <span className="text-[8px] text-gray-500 mt-1 font-orbitron tracking-wider uppercase px-1">{msg.timestamp}</span>
                  </div>
                ))}

                {isThinking && (
                  <div className="flex flex-col items-start">
                    <div className="bg-white/5 border border-white/5 rounded-2xl rounded-bl-none p-3.5 flex items-center gap-2">
                      <div className="relative w-4 h-4 flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full border border-cosmic-violet/50 border-t-transparent animate-spin" />
                        <Sparkles size={8} className="text-cosmic-violet" />
                      </div>
                      <span className="text-[10px] text-gray-400 font-orbitron tracking-widest animate-pulse">DECODING QUANTUM STREAM...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Preset Prompts */}
              {chatHistory.length < 4 && (
                <div className="px-3 py-2 border-t border-white/5 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none flex-shrink-0">
                  {presetPrompts.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(p)}
                      className="px-2.5 py-1 text-[9px] font-outfit border border-white/10 hover:border-cosmic-violet/50 bg-white/5 hover:bg-cosmic-violet/10 rounded-full text-gray-400 hover:text-white transition-all cursor-pointer flex-shrink-0"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <form
                onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
                className="p-3 border-t border-white/10 bg-white/5 flex gap-2 items-center flex-shrink-0"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Gemini about movies..."
                  disabled={isThinking}
                  className="flex-1 bg-black/40 border border-white/10 focus:border-cosmic-violet focus:ring-1 focus:ring-cosmic-violet rounded-xl px-4 py-2.5 text-xs text-gray-200 outline-none transition-all placeholder:text-gray-500 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isThinking || !input.trim()}
                  className="p-2.5 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-bold rounded-xl hover:shadow-[0_0_12px_#6D4AFF] disabled:opacity-50 disabled:shadow-none transition-all cursor-pointer flex items-center justify-center flex-shrink-0"
                >
                  {isThinking ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAssistant;
