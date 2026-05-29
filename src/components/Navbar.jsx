import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Shield, Sparkles, Settings, Volume2, VolumeX, Menu, X, LogOut, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { user, keys, saveApiKeys, soundEnabled, setSoundEnabled, playSound, setShowAssistant } = useApp();
  const { currentUser, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [tmdbInput, setTmdbInput] = useState(keys.tmdb || '');
  const [geminiInput, setGeminiInput] = useState(keys.gemini || '');
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    playSound('click');
    await signOut();
    navigate('/');
  };

  const handleSaveKeys = (e) => {
    e.preventDefault();
    saveApiKeys(tmdbInput, geminiInput);
    setShowSettings(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-[95%] max-w-7xl">
        <div className="glass-panel rounded-2xl px-6 py-3 flex items-center justify-between border border-white/10 relative overflow-hidden">
          {/* Subtle scanner line animation */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cosmic-violet/5 to-transparent h-1/2 w-full animate-scanline pointer-events-none" />

          {/* Logo & Brand */}
          <Link 
            to="/" 
            className="flex items-center gap-3 group"
            onClick={() => playSound('whoosh')}
            onMouseEnter={() => playSound('hover')}
          >
            <div className="relative w-8 h-8 flex items-center justify-center">
              {/* Outer ring */}
              <div className="absolute inset-0 rounded-full border border-cosmic-violet/40 animate-[spin_4s_linear_infinite]" />
              {/* Floating core */}
              <div className="w-3.5 h-3.5 bg-cosmic-violet rounded-full shadow-[0_0_12px_#6D4AFF] group-hover:scale-125 transition-transform" />
              {/* Gravity node */}
              <div className="absolute w-2 h-2 bg-neon-amber rounded-full shadow-[0_0_8px_#FFB347]" 
                   style={{ animation: 'spin 2.5s linear infinite', transformOrigin: 'center 14px' }} />
            </div>
            <span className="font-orbitron font-black text-lg tracking-wider bg-gradient-to-r from-white via-lavender-glow to-cosmic-violet bg-clip-text text-transparent">
              Movie<span className="text-neon-amber font-normal text-xs align-super ml-0.5">Canvas</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {currentUser && (
              <>
                <Link
                  to="/home"
                  onClick={() => playSound('click')}
                  onMouseEnter={() => playSound('hover')}
                  className={`font-outfit font-medium text-sm tracking-wide transition-all duration-300 relative py-1 ${
                    isActive('/home') ? 'text-lavender-glow glow-text-lavender' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  System Deck
                  {isActive('/home') && <motion.div layoutId="nav-underline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cosmic-violet to-neon-amber" />}
                </Link>
                <Link
                  to="/timeline"
                  onClick={() => playSound('click')}
                  onMouseEnter={() => playSound('hover')}
                  className={`font-outfit font-medium text-sm tracking-wide transition-all duration-300 relative py-1 ${
                    isActive('/timeline') ? 'text-lavender-glow glow-text-lavender' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Time Weaver
                  {isActive('/timeline') && <motion.div layoutId="nav-underline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cosmic-violet to-neon-amber" />}
                </Link>
                <Link
                  to="/profile"
                  onClick={() => playSound('click')}
                  onMouseEnter={() => playSound('hover')}
                  className={`font-outfit font-medium text-sm tracking-wide transition-all duration-300 relative py-1 ${
                    isActive('/profile') ? 'text-lavender-glow glow-text-lavender' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Holo Dashboard
                  {isActive('/profile') && <motion.div layoutId="nav-underline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cosmic-violet to-neon-amber" />}
                </Link>
              </>
            )}
          </div>

          {/* Right Controls */}
          <div className="hidden md:flex items-center gap-3">
            {currentUser ? (
              <>
                {/* XP Badge */}
                <div className="flex items-center gap-3 px-3 py-1 bg-white/5 rounded-full border border-white/5">
                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 leading-none">{user.rank}</p>
                    <div className="w-20 h-1.5 bg-gray-800 rounded-full overflow-hidden mt-1 relative">
                      <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-cosmic-violet to-lavender-glow shadow-[0_0_8px_#6D4AFF]" style={{ width: `${(user.exp / user.nextLevelExp) * 100}%` }} />
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cosmic-violet to-nebula-purple border border-white/20 flex items-center justify-center font-orbitron font-bold text-xs shadow-[0_0_10px_rgba(109,74,255,0.4)]">
                    L{user.level}
                  </div>
                </div>
                {/* Sound */}
                <button onClick={() => { setSoundEnabled(!soundEnabled); if (!soundEnabled) setTimeout(() => playSound('success'), 50); }}
                  className="p-2 hover:bg-white/5 rounded-full border border-transparent hover:border-white/10 text-gray-400 hover:text-white transition-all cursor-pointer">
                  {soundEnabled ? <Volume2 size={18} className="text-neon-amber" /> : <VolumeX size={18} />}
                </button>
                {/* Settings */}
                <button onClick={() => { playSound('click'); setShowSettings(true); }}
                  className="p-2 hover:bg-white/5 rounded-full border border-transparent hover:border-white/10 text-gray-400 hover:text-white transition-all cursor-pointer">
                  <Settings size={18} />
                </button>
                {/* AI Button */}
                <motion.button onClick={() => { playSound('whoosh'); setShowAssistant(true); }}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="px-4 py-1.5 bg-gradient-to-r from-cosmic-violet to-[#8C6DFF] rounded-lg border border-white/20 text-white font-outfit text-xs font-semibold tracking-wider flex items-center gap-2 shadow-[0_0_15px_#6D4AFF] cursor-pointer">
                  <Sparkles size={13} className="animate-pulse" /> AI ASSISTANT
                </motion.button>
                {/* Logout */}
                <button onClick={handleLogout}
                  className="p-2 hover:bg-red-500/10 rounded-full border border-transparent hover:border-red-500/30 text-gray-500 hover:text-red-400 transition-all cursor-pointer" title="Sign Out">
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm font-outfit text-gray-400 hover:text-white transition-colors">Sign In</Link>
                <Link to="/signup" className="px-5 py-2 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-outfit font-bold text-sm rounded-xl hover:shadow-[0_0_20px_#6D4AFF] transition-all cursor-pointer">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-3 md:hidden">
            <button 
              onClick={() => {
                playSound('click');
                setShowSettings(true);
              }}
              className="p-2 text-gray-400 hover:text-white"
            >
              <Settings size={20} />
            </button>
            <button 
              onClick={() => {
                playSound('click');
                setIsOpen(!isOpen);
              }}
              className="p-2 text-gray-400 hover:text-white"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Panel */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-panel-heavy rounded-2xl p-6 mt-2 border border-white/10 flex flex-col gap-4 md:hidden"
            >
              {currentUser ? (
                <>
                  <Link to="/home" onClick={() => { playSound('click'); setIsOpen(false); }} className="font-outfit font-medium text-base text-gray-300 hover:text-white">System Deck</Link>
                  <Link to="/timeline" onClick={() => { playSound('click'); setIsOpen(false); }} className="font-outfit font-medium text-base text-gray-300 hover:text-white">Time Weaver</Link>
                  <Link to="/profile" onClick={() => { playSound('click'); setIsOpen(false); }} className="font-outfit font-medium text-base text-gray-300 hover:text-white">Holo Dashboard</Link>
                  <hr className="border-white/10 my-1" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-outfit">Sound Effects</span>
                    <button onClick={() => { setSoundEnabled(!soundEnabled); playSound('success'); }} className="p-2 bg-white/5 rounded-full border border-white/10">
                      {soundEnabled ? <Volume2 size={16} className="text-neon-amber" /> : <VolumeX size={16} />}
                    </button>
                  </div>
                  <motion.button onClick={() => { playSound('whoosh'); setShowAssistant(true); setIsOpen(false); }}
                    className="w-full py-2.5 bg-gradient-to-r from-cosmic-violet to-[#8C6DFF] rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_0_15px_#6D4AFF]">
                    <Sparkles size={15} /> AI ASSISTANT
                  </motion.button>
                  <button onClick={() => { handleLogout(); setIsOpen(false); }}
                    className="w-full py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-sm font-outfit text-red-400 flex items-center justify-center gap-2">
                    <LogOut size={15} /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsOpen(false)} className="font-outfit font-medium text-base text-gray-300 hover:text-white">Sign In</Link>
                  <Link to="/signup" onClick={() => setIsOpen(false)} className="w-full py-2.5 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-bold text-sm rounded-xl text-center">Create Account</Link>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Holographic Security Key Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Modal backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-md"
            />

            {/* Modal Window */}
            <motion.div 
              initial={{ scale: 0.95, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 30, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="glass-panel-heavy border border-cosmic-violet/30 rounded-3xl p-8 w-full max-w-lg relative overflow-hidden"
            >
              {/* Top glow decoration */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cosmic-violet to-transparent" />

              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-orbitron font-bold text-xl tracking-wider bg-gradient-to-r from-white to-lavender-glow bg-clip-text text-transparent flex items-center gap-2">
                    <Shield size={20} className="text-cosmic-violet" />
                    ENCRYPTION KEYS
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 font-outfit">Configure API keys for live TMDB & Gemini AI functions.</p>
                </div>
                <button 
                  onClick={() => { playSound('click'); setShowSettings(false); }}
                  className="p-1 hover:bg-white/5 rounded-full border border-transparent hover:border-white/10 text-gray-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Warning/Info message */}
              <div className="bg-cosmic-violet/10 border border-cosmic-violet/20 rounded-2xl p-4 mb-6 text-xs text-gray-300 font-outfit leading-relaxed">
                <p className="font-semibold text-lavender-glow mb-1">🛰️ Active Simulation Mode Status</p>
                If keys are left blank, the system automatically runs inside <strong>Simulation Mode</strong> using pre-compiled high-fidelity movie records and simulated AI assistant cycles. Your keys are saved securely in your browser's local sandbox.
              </div>

              <form onSubmit={handleSaveKeys} className="flex flex-col gap-5">
                <div>
                  <label className="block text-xs font-orbitron font-semibold text-gray-400 mb-2 tracking-wider">TMDB API KEY / ACCESS TOKEN</label>
                  <input 
                    type="password"
                    value={tmdbInput}
                    onChange={(e) => setTmdbInput(e.target.value)}
                    placeholder="Enter TMDB key or paste v4 token"
                    className="w-full bg-black/40 border border-white/10 focus:border-cosmic-violet focus:ring-1 focus:ring-cosmic-violet rounded-xl px-4 py-3 text-sm text-gray-200 outline-none transition-all placeholder:text-gray-600 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-orbitron font-semibold text-gray-400 mb-2 tracking-wider">GEMINI AI API KEY</label>
                  <input 
                    type="password"
                    value={geminiInput}
                    onChange={(e) => setGeminiInput(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full bg-black/40 border border-white/10 focus:border-cosmic-violet focus:ring-1 focus:ring-cosmic-violet rounded-xl px-4 py-3 text-sm text-gray-200 outline-none transition-all placeholder:text-gray-600 font-mono"
                  />
                </div>

                <div className="flex gap-3 justify-end mt-4">
                  <button 
                    type="button"
                    onClick={() => { playSound('click'); setShowSettings(false); }}
                    className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-300 text-sm font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2.5 bg-gradient-to-r from-cosmic-violet to-lavender-glow text-black font-semibold text-sm rounded-xl hover:shadow-[0_0_20px_#6D4AFF] transition-all cursor-pointer"
                  >
                    Save Configuration
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
