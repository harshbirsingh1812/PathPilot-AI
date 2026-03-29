'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/db/client';
import { Flame, LogOut, User } from 'lucide-react';
import AuthModal from './AuthModal';
import { motion } from 'framer-motion';

export default function Navbar() {
  const [session, setSession] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) updateStreak(session.user.id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) updateStreak(session.user.id);
      else setStreak(0);
    });

    return () => subscription.unsubscribe();
  }, []);

  const updateStreak = async (userId: string) => {
    try {
      // 1. Get current profile
      const { data: profile, error: getError } = await supabase
        .from('user_profiles')
        .select('streak_count, last_active')
        .eq('user_id', userId)
        .single();
      
      let newStreak = 1;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (profile) {
        const lastActiveDate = new Date(profile.last_active);
        lastActiveDate.setHours(0,0,0,0);
        
        const diffDays = Math.round((today.getTime() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
          // Already logged in today
          setStreak(profile.streak_count);
          return;
        } else if (diffDays === 1) {
          // Logged in yesterday, increment streak
          newStreak = profile.streak_count + 1;
        } else {
          // Streak broken
          newStreak = 1;
        }
        
        // Update profile
        await supabase
          .from('user_profiles')
          .update({ streak_count: newStreak, last_active: new Date().toISOString() })
          .eq('user_id', userId);

      } else {
        // Create profile
        await supabase
          .from('user_profiles')
          .insert([{ user_id: userId, streak_count: 1, last_active: new Date().toISOString() }]);
      }
      
      setStreak(newStreak);
    } catch (error) {
      console.error('Error updating streak:', error);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-40 bg-[#0a0a1a]/80 backdrop-blur-md border-b border-white/10 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center">
            <span className="text-white font-bold tracking-tighter">P</span>
          </div>
          <span className="text-white font-semibold hidden sm:inline-block tracking-wide">PathPilot</span>
        </div>

        <div className="flex items-center gap-4">
          {session ? (
            <>
              {/* Streak Counter */}
              <motion.div 
                key={streak}
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-1.5 bg-orange-500/10 border border-orange-500/30 px-3 py-1.5 rounded-full"
              >
                <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
                <span className="text-orange-400 font-bold text-sm tracking-wider">{streak} Day{streak !== 1 ? 's' : ''}</span>
              </motion.div>
              
              <button 
                onClick={handleSignOut}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-white/50 hover:text-white transition-colors text-sm"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <button 
              onClick={() => setIsAuthModalOpen(true)}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-2 rounded-full transition-colors text-sm font-medium border border-white/5"
            >
              <User className="w-4 h-4 hidden sm:inline" />
              Sign In
            </button>
          )}
        </div>
      </nav>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  );
}
