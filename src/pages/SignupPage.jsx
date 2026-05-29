import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Sparkles, Mail, Lock, User, Eye, EyeOff, UserPlus } from 'lucide-react';

const SignupPage = () => {
  const { signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      await signUp(email, password);
      navigate('/home');
    } catch (err) {
      setError('Could not create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate('/home');
    } catch (err) {
      setError('Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07070A] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(109,74,255,0.15)_0%,transparent_60%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(255,179,71,0.08)_0%,transparent_60%)] pointer-events-none" />

      {[...Array(8)].map((_, i) => (
        <div key={i} className="absolute w-1 h-1 rounded-full bg-neon-amber/30"
          style={{ left: `${8 + i * 12}%`, top: `${20 + (i % 3) * 22}%`, animation: `float ${5 + i * 0.4}s ease-in-out infinite`, animationDelay: `${i * 0.3}s` }} />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="relative w-8 h-8 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-cosmic-violet/40 animate-[spin_4s_linear_infinite]" />
              <div className="w-3.5 h-3.5 bg-cosmic-violet rounded-full shadow-[0_0_12px_#6D4AFF]" />
            </div>
            <span className="font-orbitron font-black text-xl tracking-wider bg-gradient-to-r from-white via-lavender-glow to-cosmic-violet bg-clip-text text-transparent">
              Movie<span className="text-neon-amber font-normal text-xs align-super ml-0.5">Canvas</span>
            </span>
          </Link>
          <h1 className="font-orbitron font-black text-2xl text-white tracking-wider">CREATE ACCOUNT</h1>
          <p className="text-gray-400 font-outfit text-sm mt-2">Join the cinematic universe for free</p>
        </div>

        <div className="glass-panel-heavy border border-neon-amber/20 rounded-3xl p-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-neon-amber to-transparent" />

          {error && (
            <div className="mb-5 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 font-outfit">
              {error}
            </div>
          )}

          {/* Google */}
          <button
            onClick={handleGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl text-white font-outfit text-sm transition-all cursor-pointer disabled:opacity-50 mb-5"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-gray-500 text-xs font-orbitron">OR</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Display name (optional)"
                className="w-full bg-black/40 border border-white/10 focus:border-neon-amber focus:ring-1 focus:ring-neon-amber rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-all placeholder:text-gray-600 font-outfit"
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="w-full bg-black/40 border border-white/10 focus:border-neon-amber focus:ring-1 focus:ring-neon-amber rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-all placeholder:text-gray-600 font-outfit"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 characters)"
                required
                className="w-full bg-black/40 border border-white/10 focus:border-neon-amber focus:ring-1 focus:ring-neon-amber rounded-xl pl-11 pr-12 py-3 text-sm text-white outline-none transition-all placeholder:text-gray-600 font-outfit"
              />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 cursor-pointer">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-neon-amber to-yellow-500 text-black font-orbitron font-black text-sm rounded-xl hover:shadow-[0_0_25px_rgba(255,179,71,0.5)] disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <Sparkles size={16} className="animate-spin" />
              ) : (
                <><UserPlus size={16} /> LAUNCH MY ACCOUNT</>
              )}
            </button>
          </form>

          <p className="text-center text-gray-500 text-xs font-outfit mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-lavender-glow hover:text-white transition-colors font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default SignupPage;
