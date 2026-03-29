'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, TerminalSquare, Search, Lock } from 'lucide-react';
import RoadmapCard from '@/components/RoadmapCard';
import Navbar from '@/components/Navbar';
import { Roadmap, RoadmapRequest } from '@/types/roadmap';
import { supabase } from '@/lib/db/client';

export default function Home() {
  const [goal, setGoal] = useState('');
  const [skills, setSkills] = useState('');
  const [timeline, setTimeline] = useState('4 weeks');
  const [isLoading, setIsLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Typewriter effect
  const placeholderText = "What do you want to master today?";
  const [displayText, setDisplayText] = useState('');
  
  useEffect(() => {
    let i = 0;
    setDisplayText('');
    const timer = setInterval(() => {
      if (i < placeholderText.length) {
        setDisplayText((prev) => prev + placeholderText.charAt(i));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 50);
    return () => clearInterval(timer);
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal) return;

    // Demo Mode: Bypassing authentication check
    // if (!session) {
    //    setError("You must be signed in to generate and save a roadmap.");
    //    return;
    // }

    setIsLoading(true);
    setError(null);
    setRoadmap(null);

    const skillsArray = skills.split(',').map(s => s.trim()).filter(Boolean);
    const requestBody: RoadmapRequest & { user_id?: string } = {
      goal,
      current_skills: skillsArray.length > 0 ? skillsArray : ['Beginner'],
      timeline: timeline || '4 weeks',
      user_id: session?.user?.id
    };

    try {
      const response = await fetch('/api/generate-roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }

      const data: Roadmap = await response.json();
      setRoadmap(data);
    } catch (err: any) {
      setError(err.message || 'Failed to generate roadmap');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050510] font-sans text-white overflow-hidden selection:bg-violet-500/30">
      <Navbar />

      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-violet-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-cyan-900/20 blur-[120px]" />
        <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] mix-blend-overlay"></div>
      </div>

      <main className="relative z-10 flex flex-col items-center justify-start min-h-screen pt-32 pb-24 px-6 sm:px-12">
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm font-medium text-white/80 tracking-wide">PathPilot AI v2.0</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-violet-200 to-white/70">
            Design your destiny.
          </h1>
          <p className="max-w-xl mx-auto text-lg text-white/50 leading-relaxed">
            Enter your destination, and let the AI scout structure your perfect learning journey.
          </p>
        </motion.div>

        {/* Command Bar / Loading / Result Area */}
        <AnimatePresence mode="wait">
          {!isLoading && !roadmap && (
            <motion.form 
              key="command-bar"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
              transition={{ duration: 0.4 }}
              onSubmit={handleGenerate}
              className="w-full max-w-3xl flex flex-col gap-4"
            >
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600 to-cyan-600 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
                <div className="relative flex items-center bg-[#0a0a1a]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl">
                  <TerminalSquare className="w-6 h-6 text-violet-400 ml-4 mr-2" />
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder={displayText}
                    className="flex-1 bg-transparent border-none outline-none text-xl sm:text-2xl text-white placeholder-white/30 px-4 py-3 sm:py-4 focus:ring-0 disabled:opacity-50"
                    required
                  />
                  <button 
                    type="submit"
                    className="hidden sm:flex items-center gap-2 bg-white/10 hover:bg-violet-600 text-white px-6 py-3 rounded-xl transition-all font-semibold"
                  >
                    <Search className="w-4 h-4" />
                    Generate
                  </button>
                </div>
              </div>

              {/* Additional Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                <div className="bg-white/5 border border-white/5 rounded-xl p-3 backdrop-blur-sm">
                  <label className="block text-xs uppercase tracking-wider text-white/40 mb-1 ml-1">Current Skills</label>
                  <input 
                    type="text" 
                    value={skills} 
                    onChange={(e) => setSkills(e.target.value)} 
                    placeholder="e.g. React, UI/UX" 
                    className="w-full bg-transparent border-none outline-none text-white/80 placeholder-white/20 text-sm px-1"
                  />
                </div>
                <div className="bg-white/5 border border-white/5 rounded-xl p-3 backdrop-blur-sm">
                  <label className="block text-xs uppercase tracking-wider text-white/40 mb-1 ml-1">Timeline</label>
                  <input 
                    type="text" 
                    value={timeline} 
                    onChange={(e) => setTimeline(e.target.value)} 
                    placeholder="e.g. 8 weeks" 
                    className="w-full bg-transparent border-none outline-none text-white/80 placeholder-white/20 text-sm px-1"
                  />
                </div>
              </div>

               <button 
                  type="submit"
                  className="sm:hidden w-full flex justify-center items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-xl transition-all font-semibold mt-2"
                >
                  Generate Roadmap
                </button>
            </motion.form>
          )}

          {isLoading && (
            <motion.div 
              key="loading-orb"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="flex flex-col items-center justify-center py-20"
            >
              {/* 3D Pulsing Orb */}
              <motion.div 
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 90, 180, 270, 360],
                  borderRadius: ["50%", "40%", "50%"]
                }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="w-32 h-32 relative flex items-center justify-center shadow-[0_0_50px_rgba(139,92,246,0.6)]"
                style={{
                  background: 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)'
                }}
              >
                <div className="w-24 h-24 bg-[#050510] rounded-full flex items-center justify-center backdrop-blur-2xl">
                   <Sparkles className="w-8 h-8 text-white/80 animate-pulse" />
                </div>
              </motion.div>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-8 text-xl text-white/70 font-medium tracking-widest uppercase"
              >
                Scouting the path...
              </motion.p>
            </motion.div>
          )}

          {roadmap && !isLoading && (
            <motion.div 
              key="roadmap-timeline"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="w-full max-w-4xl pt-8"
            >
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-violet-300 mb-2">
                  {roadmap.title}
                </h2>
                <div className="inline-flex gap-4">
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white/60">
                    Difficulty: {roadmap.difficulty}
                  </span>
                </div>
              </div>

              <div className="relative border-l-2 border-white/10 ml-4 sm:ml-0 md:pl-0">
                {roadmap.steps.map((step, index) => (
                  <RoadmapCard key={index} step={step} index={index} />
                ))}
              </div>

              <div className="mt-16 text-center">
                <button 
                  onClick={() => { setRoadmap(null); setGoal(''); }}
                  className="px-8 py-3 rounded-full border border-white/20 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition-all font-medium mb-12"
                >
                  Chart a new path
                </button>
              </div>
            </motion.div>
          )}

          {error && !isLoading && (
             <motion.div
               key="error"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 max-w-md w-full text-center"
             >
               {error}
               <br/>
               <button onClick={() => setError(null)} className="mt-2 text-sm underline hover:text-red-300">Clear Error</button>
             </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
