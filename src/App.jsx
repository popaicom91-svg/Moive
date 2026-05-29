import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext';
import { useAuth } from './context/AuthContext';
import ParticleBackground from './components/ParticleBackground';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AIAssistant from './components/AIAssistant';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Home from './pages/Home';
import MovieDetail from './pages/MovieDetail';
import Profile from './pages/Profile';
import TimelinePage from './pages/TimelinePage';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';

const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -15 }}
    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    className="w-full h-full"
  >
    {children}
  </motion.div>
);

// Layout wrapper for authenticated pages (navbar + sidebar + AI)
const AuthLayout = ({ children }) => (
  <>
    <Navbar />
    <Sidebar />
    <AIAssistant />
    <main className="relative z-10 w-full min-h-screen">
      {children}
    </main>
  </>
);

function App() {
  const { notifications } = useApp();
  const { currentUser } = useAuth();
  const location = useLocation();

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const springConfig = { damping: 45, stiffness: 220, mass: 0.4 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  React.useEffect(() => {
    const handleMouseMove = (e) => { mouseX.set(e.clientX); mouseY.set(e.clientY); };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="relative min-h-screen select-none selection:bg-cosmic-violet/40 selection:text-white">
      {/* Cursor aura (desktop only) */}
      <motion.div className="cursor-aura-glow hidden md:block" style={{ left: cursorX, top: cursorY }} />

      {/* Particle backdrop always visible */}
      <ParticleBackground />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* ── Public routes (no auth needed) ── */}
          <Route path="/" element={<PageTransition><LandingPage /></PageTransition>} />
          <Route path="/login" element={
            currentUser ? <Navigate to="/home" replace /> :
            <PageTransition><LoginPage /></PageTransition>
          } />
          <Route path="/signup" element={
            currentUser ? <Navigate to="/home" replace /> :
            <PageTransition><SignupPage /></PageTransition>
          } />

          {/* ── Protected routes (auth required) ── */}
          <Route path="/home" element={
            <ProtectedRoute>
              <AuthLayout>
                <PageTransition><Home /></PageTransition>
              </AuthLayout>
            </ProtectedRoute>
          } />
          <Route path="/movie/:id" element={
            <ProtectedRoute>
              <AuthLayout>
                <PageTransition><MovieDetail /></PageTransition>
              </AuthLayout>
            </ProtectedRoute>
          } />
          <Route path="/timeline" element={
            <ProtectedRoute>
              <AuthLayout>
                <PageTransition><TimelinePage /></PageTransition>
              </AuthLayout>
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <AuthLayout>
                <PageTransition><Profile /></PageTransition>
              </AuthLayout>
            </ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>

      {/* Global Toast Notifications */}
      <div className="fixed bottom-6 left-4 sm:left-6 z-[100] flex flex-col gap-3 max-w-sm pointer-events-none">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: -30, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.9, transition: { duration: 0.2 } }}
              className="glass-panel border-cosmic-violet/40 rounded-xl px-4 py-3 flex items-center gap-3 pointer-events-auto shadow-[0_8px_20px_rgba(109,74,255,0.15)] overflow-hidden relative"
            >
              <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${
                n.type === 'success' ? 'bg-emerald-500 shadow-[0_0_8px_#10B981]' :
                n.type === 'error' ? 'bg-red-500 shadow-[0_0_8px_#EF4444]' :
                'bg-cosmic-violet shadow-[0_0_8px_#6D4AFF]'
              }`} />
              <div className="flex-shrink-0">
                {n.type === 'success' ? <CheckCircle className="text-emerald-400" size={16} /> :
                 n.type === 'error' ? <AlertCircle className="text-red-400" size={16} /> :
                 <Info className="text-cosmic-violet" size={16} />}
              </div>
              <div className="text-xs font-outfit text-gray-200 pr-1 leading-relaxed">{n.message}</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
