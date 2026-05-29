import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BrainCircuit, Sparkles, Heart, Zap, Smile, Compass, Flame, AlertOctagon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MOODS = [
  { id: 'mind-bending', name: 'Mind-bending', icon: BrainCircuit, color: '#6D4AFF', desc: 'Reality-shifting sci-fi', prompt: 'Recommend deep mind-bending sci-fi movies like Inception or Matrix' },
  { id: 'dark', name: 'Dark', icon: AlertOctagon, color: '#2B124C', desc: 'Grim, gritty & dystopian', prompt: 'Recommend dark atmospheric dystopian sci-fi thrillers' },
  { id: 'thrilling', name: 'Thrilling', icon: Zap, color: '#FFB347', desc: 'High-entropy adrenaline', prompt: 'Recommend fast-paced thrillers and sci-fi movies with high suspense' },
  { id: 'feel-good', name: 'Feel-good', icon: Smile, color: '#C6B7FF', desc: 'Uplifting star treks', prompt: 'Recommend feel-good sci-fi or lighthearted adventure space movies' },
  { id: 'emotional', name: 'Emotional', icon: Heart, color: '#EC4899', desc: 'Heart-wrenching narratives', prompt: 'Recommend emotional space dramas and tear-jerkers like Interstellar' },
  { id: 'nostalgic', name: 'Nostalgic', icon: Compass, color: '#3B82F6', desc: 'Classic retro aesthetics', prompt: 'Recommend classic retro sci-fi movies from the 80s or 90s' }
];

const MoodSphere = () => {
  const { playSound, setShowAssistant, sendChatMessage, setChatHistory, keys, showToast, unlockAchievement } = useApp();
  const [activeMood, setActiveMood] = useState(null);
  const [syncing, setSyncing] = useState(false);

  const handleMoodSelect = async (mood) => {
    playSound('whoosh');
    setActiveMood(mood);
    setSyncing(true);
    unlockAchievement('mood_spheres');

    // Trigger AI Assistant open
    setTimeout(() => {
      setShowAssistant(true);
      sendChatMessage(`[Mood Sync: ${mood.name}] Initiating scanning sequence for "${mood.desc}"...`, 'user');
    }, 600);

    // Simulate connection lag
    setTimeout(async () => {
      try {
        const { generateGeminiResponse } = await import('../services/gemini');
        const response = await generateGeminiResponse(mood.prompt, keys.gemini);
        
        setChatHistory(prev => [...prev, {
          sender: 'ai',
          text: response.text,
          movieRecommendations: response.movieRecommendations,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        playSound('success');
      } catch (e) {
        showToast('Error syncing with mood core', 'error');
        playSound('error');
      } finally {
        setSyncing(false);
        setActiveMood(null);
      }
    }, 1800);
  };

  return (
    <div className="glass-panel border border-white/10 rounded-3xl p-8 relative overflow-hidden flex flex-col items-center justify-center min-h-[480px]">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] opacity-20 pointer-events-none" />

      {/* Volumetric Glowing Core */}
      <div className="relative w-64 h-64 flex items-center justify-center mb-8">
        
        {/* Orbital rings */}
        <div className="absolute inset-0 border border-cosmic-violet/20 rounded-full animate-[spin_10s_linear_infinite]" 
             style={{ transform: 'rotateX(70deg) rotateY(15deg)' }} />
        <div className="absolute inset-4 border border-neon-amber/20 rounded-full animate-[spin_15s_linear_infinite_reverse]" 
             style={{ transform: 'rotateX(-60deg) rotateY(30deg)' }} />
        <div className="absolute inset-8 border border-lavender-glow/25 rounded-full animate-[spin_8s_linear_infinite]" 
             style={{ transform: 'rotateX(20deg) rotateY(-45deg)' }} />

        {/* Central Glowing Fiber-Optic Sphere */}
        <motion.div 
          animate={{
            scale: syncing ? [1, 1.15, 1.05] : [1, 1.05, 1],
            boxShadow: syncing 
              ? `0 0 60px ${activeMood?.color || '#6D4AFF'}, inset 0 0 30px ${activeMood?.color || '#C6B7FF'}`
              : `0 0 35px rgba(109,74,255,0.4), inset 0 0 20px rgba(198,183,255,0.2)`
          }}
          transition={{
            duration: syncing ? 1.5 : 4,
            repeat: syncing ? Infinity : Infinity,
            ease: "easeInOut"
          }}
          className="w-40 h-40 rounded-full bg-gradient-to-br from-cosmic-violet/40 via-nebula-purple/50 to-black border border-white/20 flex flex-col items-center justify-center relative overflow-hidden"
        >
          {/* Inner electric particle simulation */}
          <div className="absolute inset-0 bg-radial-gradient opacity-40 mix-blend-color-dodge" />
          
          <AnimatePresence mode="wait">
            {syncing ? (
              <motion.div 
                key="sync"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center text-center px-4"
              >
                <BrainCircuit className="text-neon-amber animate-bounce" size={32} />
                <span className="text-[9px] font-orbitron tracking-widest text-neon-amber font-bold mt-2">NEURAL SYNC</span>
                <span className="text-[8px] text-gray-400 font-mono mt-1 animate-pulse">LOCKING COORDS...</span>
              </motion.div>
            ) : (
              <motion.div 
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center text-center px-4"
              >
                <BrainCircuit className="text-lavender-glow mb-1 animate-pulse" size={28} />
                <span className="font-orbitron font-bold text-[10px] tracking-widest text-white">MOOD SPHERE</span>
                <span className="text-[8px] text-gray-400 mt-1 uppercase tracking-wider font-outfit">Select emotional gravity</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Floating Mood Nodes Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full max-w-lg z-10">
        {MOODS.map((mood) => {
          const Icon = mood.icon;
          const isSelected = activeMood?.id === mood.id;
          
          return (
            <button
              key={mood.id}
              onClick={() => handleMoodSelect(mood)}
              onMouseEnter={() => playSound('hover')}
              disabled={syncing}
              className={`p-3.5 rounded-2xl border text-left transition-all duration-300 relative overflow-hidden group cursor-pointer disabled:opacity-50 ${
                isSelected
                  ? 'bg-cosmic-violet/20 border-cosmic-violet shadow-[0_0_15px_rgba(109,74,255,0.3)]'
                  : 'bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10'
              }`}
            >
              {/* Glow accent */}
              <div 
                className="absolute -right-6 -bottom-6 w-12 h-12 rounded-full blur-md opacity-20 transition-all duration-300 group-hover:scale-150"
                style={{ backgroundColor: mood.color }}
              />

              <div className="flex items-center gap-2.5">
                <div 
                  className="p-1.5 rounded-lg border border-white/10 flex items-center justify-center transition-colors group-hover:bg-white/5"
                  style={{ color: mood.color }}
                >
                  <Icon size={16} />
                </div>
                <div>
                  <h4 className="font-orbitron font-bold text-xs text-white tracking-wider group-hover:text-lavender-glow transition-colors">
                    {mood.name}
                  </h4>
                  <p className="text-[9px] text-gray-400 mt-0.5 font-outfit truncate w-28">
                    {mood.desc}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MoodSphere;
