'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, CheckCircle2, Circle, Info } from 'lucide-react';
import confetti from 'canvas-confetti';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Step } from '@/types/roadmap';

interface RoadmapCardProps {
  step: Step;
  index: number;
}

export default function RoadmapCard({ step, index }: RoadmapCardProps) {
  const [completed, setCompleted] = useState(false);

  const handleComplete = () => {
    if (!completed) {
      setCompleted(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#06b6d4', '#ffffff'] // Violet, Cyan, White
      });
    } else {
      setCompleted(false);
    }
  };

  // Staggered animation variant
  const cardVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.5, 
        delay: index * 0.15
      } 
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className={`relative w-full max-w-2xl mx-auto mb-8 p-6 rounded-2xl transition-all duration-300 ${
        completed 
          ? 'bg-violet-900/20 border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.1)]' 
          : 'bg-white/5 backdrop-blur-md border border-white/10 hover:border-violet-500/50 hover:bg-white/10'
      }`}
    >
      {/* Week Badge */}
      <div className="absolute -left-3 -top-3 w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold shadow-[0_0_15px_rgba(139,92,246,0.5)] border border-violet-400">
        W{step.week}
      </div>

      <div className="ml-4">
        {/* Header: Title and Complete Button */}
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-semibold text-white tracking-wide flex items-center gap-2">
            {step.topic}
            <Tooltip.Provider delayDuration={200}>
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <button className="focus:outline-none flex items-center justify-center p-1 rounded-full hover:bg-white/5 transition-colors">
                    <Info className="w-5 h-5 text-violet-400 hover:text-cyan-400 drop-shadow-[0_0_5px_rgba(139,92,246,0.3)] transition-colors" />
                  </button>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content 
                    className="z-50 bg-[#0a0a1a]/95 backdrop-blur-xl border border-violet-500/30 text-white/90 p-3 rounded-lg shadow-[0_4px_30px_rgba(0,0,0,0.5)] max-w-sm text-sm"
                    sideOffset={5}
                  >
                    <span className="font-semibold text-violet-300 mb-1 block">AI Scout Brief:</span>
                    A concise summary of {step.topic} to get you up to speed before diving into the resources.
                    <Tooltip.Arrow className="fill-violet-500/30" />
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            </Tooltip.Provider>
          </h3>
          <button 
            onClick={handleComplete}
            className="flex-shrink-0 ml-4 group focus:outline-none"
            aria-label={completed ? "Mark as incomplete" : "Mark as complete"}
          >
            {completed ? (
              <CheckCircle2 className="w-7 h-7 text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
            ) : (
              <Circle className="w-7 h-7 text-zinc-500 group-hover:text-violet-400 transition-colors" />
            )}
          </button>
        </div>

        {/* Scout Links (Resources) */}
        <div className="flex flex-wrap gap-3 mt-4">
          {step.resources_needed.map((resource, i) => {
            // Safe parse the resource name vs the link
            let name = resource;
            let url = "#";
            const match = resource.match(/(.*?)\((.*?):\s*(https?:\/\/[^\)]+)\)/);
            if (match) {
               name = match[1].trim();
               // kind = match[2];
               url = match[3];
            } else if (resource.includes('http')) {
               const parts = resource.split(/\s(?=http)/);
               if(parts.length > 1) {
                  name = parts[0].trim();
                  url = parts[1].trim();
               }
            }
            
            // Clean up name if it still has trailing parens
            name = name.replace(/\s*\([^)]*\)$/, '').trim();

            return (
              <a
                key={i}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white/80 bg-white/5 border border-white/10 rounded-full hover:bg-violet-600/20 hover:text-white hover:border-violet-500/50 hover:shadow-[0_0_10px_rgba(139,92,246,0.3)] transition-all duration-300"
              >
                <span>{name}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 transition-opacity" />
              </a>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
