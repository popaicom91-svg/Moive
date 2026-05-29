import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Sparkles, Play, Film, Brain, Star, Shield, ChevronRight, Zap } from 'lucide-react';

const FEATURES = [
  {
    icon: Film,
    color: '#6D4AFF',
    title: 'Infinite Movie Universe',
    desc: 'Explore millions of movies powered by real-time TMDB data — posters, trailers, cast, ratings and more.',
  },
  {
    icon: Brain,
    color: '#FFB347',
    title: 'Gemini AI Assistant',
    desc: 'Ask anything about movies. Get holographic AI insights, ending breakdowns, and mood-based recommendations.',
  },
  {
    icon: Star,
    color: '#C6B7FF',
    title: 'Personal Command Deck',
    desc: 'Build your watchlist, mark favorites, track what you\'re watching, and unlock cinematic achievements.',
  },
  {
    icon: Shield,
    color: '#10B981',
    title: 'Spoiler Shield',
    desc: 'Community reviews are AI-scanned for spoilers and automatically blurred until you choose to reveal them.',
  },
];

const SHOWCASE_MOVIES = [
  { title: 'INCEPTION', year: '2010', rating: '8.8', backdrop: 'https://image.tmdb.org/t/p/w780/8Z3n5N348k1kEB4c5g569tqgQ5Z.jpg' },
  { title: 'INTERSTELLAR', year: '2014', rating: '8.7', backdrop: 'https://image.tmdb.org/t/p/w780/xJHokZbljvjC5S2NVv6GUNIavhc.jpg' },
  { title: 'DUNE', year: '2021', rating: '7.8', backdrop: 'https://image.tmdb.org/t/p/w780/lz77l2eL88Xf9sI9fI3l7B0b78A.jpg' },
];

const LandingPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const featuresRef = useRef(null);

  // If already logged in, skip to home
  useEffect(() => {
    if (currentUser) navigate('/home');
  }, [currentUser]);

  const scrollToFeatures = () => {
    featuresRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#07070A] overflow-x-hidden">

      {/* ── Navbar ───────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 sm:px-12">
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-cosmic-violet/40 animate-[spin_4s_linear_infinite]" />
            <div className="w-3.5 h-3.5 bg-cosmic-violet rounded-full shadow-[0_0_12px_#6D4AFF]" />
          </div>
          <span className="font-orbitron font-black text-lg tracking-wider bg-gradient-to-r from-white via-lavender-glow to-cosmic-violet bg-clip-text text-transparent">
            Movie<span className="text-neon-amber font-normal text-xs align-super ml-0.5">Canvas</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 text-sm font-outfit text-gray-400 hover:text-white transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/signup')}
            className="px-5 py-2 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-outfit font-bold text-sm rounded-xl hover:shadow-[0_0_20px_#6D4AFF] transition-all cursor-pointer"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* ── Hero Section ─────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">

        {/* Animated movie backdrop collage */}
        <div className="absolute inset-0 grid grid-cols-3 opacity-20 pointer-events-none">
          {SHOWCASE_MOVIES.map((m, i) => (
            <div key={i} className="relative overflow-hidden">
              <img
                src={m.backdrop}
                alt={m.title}
                className="w-full h-full object-cover scale-110"
                style={{ animation: `float ${6 + i * 2}s ease-in-out infinite` }}
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=780&auto=format&fit=crop&q=80'; }}
              />
            </div>
          ))}
        </div>

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#07070A]/80 via-[#07070A]/40 to-[#07070A] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07070A]/60 via-transparent to-[#07070A]/60 pointer-events-none" />

        {/* Floating particles */}
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-cosmic-violet/60"
            style={{
              left: `${10 + (i * 7.5)}%`,
              top: `${20 + (i % 4) * 18}%`,
              animation: `float ${4 + i * 0.6}s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
              opacity: 0.3 + (i % 3) * 0.2,
            }}
          />
        ))}

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 font-orbitron text-[10px] font-black text-neon-amber border border-neon-amber/30 px-4 py-1.5 rounded-full uppercase tracking-widest bg-neon-amber/10 mb-8">
              <Zap size={10} className="animate-pulse" />
              Powered by TMDB + Gemini AI
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-orbitron font-black text-4xl sm:text-6xl lg:text-7xl text-white leading-tight tracking-wider mb-6"
          >
            YOUR CINEMATIC{' '}
            <span className="bg-gradient-to-r from-cosmic-violet via-lavender-glow to-neon-amber bg-clip-text text-transparent">
              COMMAND
            </span>{' '}
            CENTER
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-gray-400 font-outfit text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-10"
          >
            Discover movies with AI-powered recommendations, watch trailers, explore franchise timelines, 
            and build your personal watchlist — all inside a stunning holographic OS interface.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={() => navigate('/signup')}
              className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-orbitron font-black text-sm rounded-2xl hover:shadow-[0_0_35px_rgba(109,74,255,0.6)] transition-all cursor-pointer w-full sm:w-auto justify-center"
            >
              <Sparkles size={16} className="group-hover:animate-spin" />
              ENTER THE UNIVERSE
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={scrollToFeatures}
              className="flex items-center gap-2 px-8 py-4 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white font-orbitron font-bold text-sm rounded-2xl transition-all cursor-pointer w-full sm:w-auto justify-center"
            >
              <Play size={14} fill="white" />
              SEE FEATURES
            </button>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-8 mt-14 flex-wrap"
          >
            {[
              { val: '1M+', label: 'Movies & Shows' },
              { val: 'AI', label: 'Gemini Powered' },
              { val: '100%', label: 'Free to Use' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-orbitron font-black text-2xl text-white glow-text-lavender">{s.val}</p>
                <p className="text-[10px] text-gray-500 font-orbitron tracking-widest uppercase mt-0.5">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-50">
          <div className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center pt-1.5">
            <div className="w-1 h-2 bg-white/60 rounded-full animate-[float_1.5s_ease-in-out_infinite]" />
          </div>
        </div>
      </section>

      {/* ── Features Section ─────────────────────── */}
      <section ref={featuresRef} className="py-24 px-4 sm:px-8 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="font-orbitron text-[10px] font-bold text-cosmic-violet tracking-widest uppercase">
            SYSTEM FEATURES
          </span>
          <h2 className="font-orbitron font-black text-3xl sm:text-4xl text-white mt-3 tracking-wider">
            EVERYTHING YOU NEED
          </h2>
          <p className="text-gray-400 font-outfit mt-4 max-w-xl mx-auto">
            A full cinematic operating system at your fingertips, powered by the latest AI and live movie data.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-panel border border-white/10 rounded-3xl p-7 group hover:border-cosmic-violet/40 transition-all duration-500 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl opacity-10 pointer-events-none" style={{ backgroundColor: f.color }} />
                <div className="w-12 h-12 rounded-2xl border border-white/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform" style={{ backgroundColor: `${f.color}20` }}>
                  <Icon size={22} style={{ color: f.color }} />
                </div>
                <h3 className="font-orbitron font-bold text-base text-white tracking-wider mb-2">{f.title}</h3>
                <p className="text-gray-400 font-outfit text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── Movie Showcase Strip ──────────────────── */}
      <section className="py-16 px-4 sm:px-8 max-w-6xl mx-auto">
        <h2 className="font-orbitron font-black text-2xl text-center text-white tracking-wider mb-10">
          <span className="text-cosmic-violet">LIVE</span> CONTENT FROM TMDB
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {SHOWCASE_MOVIES.map((m, i) => (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 group cursor-pointer"
              onClick={() => navigate('/signup')}
            >
              <img
                src={m.backdrop}
                alt={m.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=780&auto=format&fit=crop&q=80'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="font-orbitron font-black text-white text-sm tracking-wider">{m.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-neon-amber text-xs font-orbitron">⭐ {m.rating}</span>
                  <span className="text-gray-400 text-xs font-outfit">{m.year}</span>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-12 h-12 rounded-full bg-cosmic-violet/80 flex items-center justify-center shadow-[0_0_20px_#6D4AFF]">
                  <Play size={18} fill="white" className="ml-1" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA Section ──────────────────────────── */}
      <section className="py-24 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(109,74,255,0.15)_0%,transparent_70%)] pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative max-w-2xl mx-auto"
        >
          <h2 className="font-orbitron font-black text-3xl sm:text-5xl text-white tracking-wider leading-tight mb-6">
            READY TO EXPLORE?
          </h2>
          <p className="text-gray-400 font-outfit mb-10">
            Create your free account in seconds and gain instant access to the full cinematic universe.
          </p>
          <button
            onClick={() => navigate('/signup')}
            className="group inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-cosmic-violet via-lavender-glow to-neon-amber text-black font-orbitron font-black text-sm rounded-2xl hover:shadow-[0_0_40px_rgba(109,74,255,0.5)] transition-all cursor-pointer"
          >
            <Sparkles size={16} className="group-hover:animate-spin" />
            LAUNCH YOUR DASHBOARD
          </button>
          <p className="text-gray-600 text-xs font-outfit mt-4">No credit card required. Free forever.</p>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center">
        <p className="text-gray-600 text-xs font-outfit">
          © 2026 MovieCanvas — Powered by TMDB & Gemini AI
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;
