import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Authentication & Profile States
  const [user, setUser] = useState({
    uid: 'simulated-commander-117',
    email: 'commander@cosmic.os',
    displayName: 'Commander Nova',
    photoURL: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    rank: 'Quantum Explorer',
    level: 4,
    exp: 720,
    nextLevelExp: 1000,
  });

  // Movie lists
  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem('ag_watchlist');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map(item => {
        if (item.id === 438631 && (!item.poster_path || !item.poster_path.startsWith('http') || item.poster_path.includes('photo-1509316975850-ff9c5deb0cd9'))) {
          return { ...item, poster_path: 'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=600&auto=format&fit=crop&q=80' };
        }
        if (item.id === 157336 && (!item.poster_path || !item.poster_path.startsWith('http'))) {
          return { ...item, poster_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&auto=format&fit=crop&q=80' };
        }
        if (item.id === 27205 && (!item.poster_path || !item.poster_path.startsWith('http'))) {
          return { ...item, poster_path: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=300&auto=format&fit=crop&q=80' };
        }
        return item;
      });
    }
    return [
      { id: 438631, title: 'Dune', poster_path: 'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=600&auto=format&fit=crop&q=80', vote_average: 8.5, release_date: '2021' },
      { id: 157336, title: 'Interstellar', poster_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&auto=format&fit=crop&q=80', vote_average: 8.6, release_date: '2014' },
      { id: 27205, title: 'Inception', poster_path: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=300&auto=format&fit=crop&q=80', vote_average: 8.3, release_date: '2010' }
    ];
  });
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('ag_favorites');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map(item => {
        if (item.id === 438631 && (!item.poster_path || !item.poster_path.startsWith('http') || item.poster_path.includes('photo-1509316975850-ff9c5deb0cd9'))) {
          return { ...item, poster_path: 'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=600&auto=format&fit=crop&q=80' };
        }
        if (item.id === 157336 && (!item.poster_path || !item.poster_path.startsWith('http'))) {
          return { ...item, poster_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&auto=format&fit=crop&q=80' };
        }
        return item;
      });
    }
    return [
      { id: 438631, title: 'Dune', poster_path: 'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=600&auto=format&fit=crop&q=80', vote_average: 8.5 },
      { id: 157336, title: 'Interstellar', poster_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&auto=format&fit=crop&q=80', vote_average: 8.6 }
    ];
  });
  const [continueWatching, setContinueWatching] = useState(() => {
    const saved = localStorage.getItem('ag_continue_watching');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map(item => {
        if (item.id === 27205 && (!item.backdrop_path || !item.backdrop_path.startsWith('http'))) {
          return { ...item, backdrop_path: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=80' };
        }
        if (item.id === 157336 && (!item.backdrop_path || !item.backdrop_path.startsWith('http'))) {
          return { ...item, backdrop_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=500&auto=format&fit=crop&q=80' };
        }
        if (item.id === 438631 && (!item.backdrop_path || !item.backdrop_path.startsWith('http') || item.backdrop_path.includes('photo-1509316975850-ff9c5deb0cd9'))) {
          return { ...item, backdrop_path: 'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=600&auto=format&fit=crop&q=80' };
        }
        return item;
      });
    }
    return [
      { id: 27205, title: 'Inception', backdrop_path: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=80', progress: 68 },
      { id: 157336, title: 'Interstellar', backdrop_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=500&auto=format&fit=crop&q=80', progress: 42 },
      { id: 438631, title: 'Dune', backdrop_path: 'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=600&auto=format&fit=crop&q=80', progress: 85 }
    ];
  });

  // Keys & Configurations
  // Seed from .env (VITE_TMDB_API_KEY / VITE_GEMINI_API_KEY) then fall back to localStorage
  const ENV_TMDB   = import.meta.env.VITE_TMDB_API_KEY   || '';
  const ENV_GEMINI = import.meta.env.VITE_GEMINI_API_KEY || '';

  const [keys, setKeys] = useState(() => {
    const savedKeys = localStorage.getItem('ag_api_keys');
    if (savedKeys) {
      const parsed = JSON.parse(savedKeys);
      // If localStorage entry is empty/missing, fall back to env
      return {
        tmdb:   parsed.tmdb   || ENV_TMDB,
        gemini: parsed.gemini || ENV_GEMINI,
      };
    }
    return { tmdb: ENV_TMDB, gemini: ENV_GEMINI };
  });

  // Sound Config
  const [soundEnabled, setSoundEnabled] = useState(true);

  // UI state
  const [showAssistant, setShowAssistant] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'ai',
      text: "Greetings, Commander. I am Gemini, your holographic movie intelligence. I can help you find films, decipher complex endings, or build zero-gravity watchlists. What cinematic adventure shall we embark on?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [notifications, setNotifications] = useState([]);
  
  // Achievements
  const [achievements, setAchievements] = useState(() => {
    const saved = localStorage.getItem('ag_achievements');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'welcome', title: 'System Initialized', desc: 'Booted the Antigravity Movie Discovery OS.', unlocked: true, icon: '🛰️', date: new Date().toLocaleDateString() },
      { id: 'first_chat', title: 'AI Contact', desc: 'Initiated a conversation with the Gemini Assistant.', unlocked: false, icon: '🔮' },
      { id: 'watchlist_add', title: 'Cosmic Curator', desc: 'Saved your first movie to the floating watchlist.', unlocked: false, icon: '💾' },
      { id: 'mood_spheres', title: 'Emotional Resonance', desc: 'Queried recommendations using the Mood Sphere.', unlocked: false, icon: '🌀' },
      { id: 'shuffled', title: 'Quantum Drift', desc: 'Used the Anti-Analysis-Paralysis Movie Shuffle.', unlocked: false, icon: '🎲' },
      { id: 'timeline', title: 'Time Weaver', desc: 'Explored franchise chronological timelines.', unlocked: false, icon: '⏳' },
      { id: 'spoiler_shield', title: 'Anti-Matter Shield', desc: 'Revealed a spoiler-blocked community comment.', unlocked: false, icon: '🛡️' }
    ];
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('ag_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('ag_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('ag_continue_watching', JSON.stringify(continueWatching));
  }, [continueWatching]);

  useEffect(() => {
    localStorage.setItem('ag_achievements', JSON.stringify(achievements));
  }, [achievements]);

  // Audio Synthesizer (Standard Web Audio API)
  const playSound = (type) => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;

      if (type === 'click') {
        // High crisp mechanical blip
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'hover') {
        // Very soft select sweep
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1000, now + 0.05);
        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'whoosh') {
        // Low sci-fi opening sweep
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.3);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'success') {
        // Futuristic double chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === 'error') {
        // Dissonant error tone
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.setValueAtTime(120, now + 0.1);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch (e) {
      console.warn("Audio Context error:", e);
    }
  };

  // Toast Notifications
  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  };

  // Watchlist Actions
  const toggleWatchlist = (movie) => {
    const exists = watchlist.some((m) => m.id === movie.id);
    if (exists) {
      setWatchlist((prev) => prev.filter((m) => m.id !== movie.id));
      showToast(`Removed "${movie.title || movie.name}" from Watchlist`, 'info');
      playSound('click');
    } else {
      setWatchlist((prev) => [...prev, movie]);
      showToast(`Saved "${movie.title || movie.name}" to Watchlist`, 'success');
      playSound('success');
      unlockAchievement('watchlist_add');
    }
  };

  const toggleFavorite = (movie) => {
    const exists = favorites.some((m) => m.id === movie.id);
    if (exists) {
      setFavorites((prev) => prev.filter((m) => m.id !== movie.id));
      showToast(`Removed "${movie.title || movie.name}" from Favorites`, 'info');
      playSound('click');
    } else {
      setFavorites((prev) => [...prev, movie]);
      showToast(`Added "${movie.title || movie.name}" to Favorites`, 'success');
      playSound('success');
    }
  };

  const addToContinueWatching = (movie, progress) => {
    if (!movie || !movie.id) return;
    setContinueWatching((prev) => {
      const filtered = prev.filter((m) => m.id !== movie.id);
      const existing = prev.find((m) => m.id === movie.id);
      const updatedMovie = {
        id: movie.id,
        title: movie.title || movie.name,
        backdrop_path: movie.backdrop_path,
        progress: progress !== undefined ? progress : (existing ? existing.progress : Math.floor(Math.random() * 60) + 20)
      };
      return [updatedMovie, ...filtered].slice(0, 6);
    });
  };

  // Achievements unlocking
  const unlockAchievement = (id) => {
    setAchievements((prev) =>
      prev.map((ach) => {
        if (ach.id === id && !ach.unlocked) {
          showToast(`🏆 Achievement Unlocked: ${ach.title}`, 'success');
          playSound('success');
          
          // Grant experience points
          setUser((curr) => {
            const expGained = 150;
            let newExp = curr.exp + expGained;
            let newLevel = curr.level;
            let newNextLevelExp = curr.nextLevelExp;
            if (newExp >= curr.nextLevelExp) {
              newExp = newExp - curr.nextLevelExp;
              newLevel += 1;
              newNextLevelExp = Math.round(curr.nextLevelExp * 1.5);
              showToast(`🔮 Level Up! You are now Level ${newLevel}!`, 'success');
            }
            return {
              ...curr,
              exp: newExp,
              level: newLevel,
              nextLevelExp: newNextLevelExp,
              rank: getRankForLevel(newLevel)
            };
          });
          
          return { ...ach, unlocked: true, date: new Date().toLocaleDateString() };
        }
        return ach;
      })
    );
  };

  const getRankForLevel = (lvl) => {
    if (lvl >= 8) return 'Galactic Archivist';
    if (lvl >= 6) return 'Nebula Voyager';
    if (lvl >= 4) return 'Quantum Explorer';
    if (lvl >= 2) return 'Orbit Pilot';
    return 'Stellar Recruit';
  };

  // AI Assistant Chat Messages
  const sendChatMessage = (text, sender = 'user') => {
    const newMessage = {
      sender,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatHistory((prev) => [...prev, newMessage]);
    if (sender === 'user') {
      unlockAchievement('first_chat');
      playSound('click');
    }
  };

  // Save custom keys
  const saveApiKeys = (tmdbKey, geminiKey) => {
    const newKeys = { tmdb: tmdbKey, gemini: geminiKey };
    setKeys(newKeys);
    localStorage.setItem('ag_api_keys', JSON.stringify(newKeys));
    showToast('Holographic security encryption keys updated!', 'success');
    playSound('success');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        watchlist,
        favorites,
        continueWatching,
        setContinueWatching,
        keys,
        saveApiKeys,
        soundEnabled,
        setSoundEnabled,
        showAssistant,
        setShowAssistant,
        chatHistory,
        setChatHistory,
        sendChatMessage,
        selectedMood,
        setSelectedMood,
        notifications,
        showToast,
        achievements,
        unlockAchievement,
        toggleWatchlist,
        toggleFavorite,
        addToContinueWatching,
        playSound
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
