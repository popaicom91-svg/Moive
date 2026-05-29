import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles } from 'lucide-react';

/**
 * Wraps any route that requires authentication.
 * - Shows a loading spinner while auth state is resolving.
 * - Redirects to /login if the user is not authenticated.
 * - Renders children if the user is authenticated.
 */
const ProtectedRoute = ({ children }) => {
  const { currentUser } = useAuth();

  // Still loading auth state (undefined = not yet resolved)
  if (currentUser === undefined) {
    return (
      <div className="min-h-screen bg-[#07070A] flex flex-col items-center justify-center gap-4">
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-cosmic-violet/20 border-t-cosmic-violet animate-spin" />
          <Sparkles className="text-lavender-glow animate-pulse" size={22} />
        </div>
        <span className="font-orbitron text-xs tracking-widest text-gray-500 uppercase animate-pulse">
          INITIALIZING COMMAND CENTER...
        </span>
      </div>
    );
  }

  // Not logged in → redirect to login
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
