'use client';

import { useReimaginationContext } from '@/contexts/ReimaginationContext';
import { Wand2 } from 'lucide-react';

export function FreestylePromptInput() {
  const { state, dispatch } = useReimaginationContext();

  // Only show when freestyle is selected
  if (state.selectedFeature?.id !== 'freestyle') {
    return null;
  }

  const handlePromptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'SET_FREESTYLE_PROMPT', payload: e.target.value });
  };

  return (
    <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-[100] w-full max-w-2xl px-4">
      <div className="relative">
        {/* Glassy background */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xl rounded-2xl border border-white/30 shadow-2xl" />

        {/* Input container */}
        <div className="relative flex items-center gap-3 px-4 py-3">
          <Wand2 className="h-5 w-5 text-purple-400 flex-shrink-0" />
          <input
            type="text"
            value={state.freestylePrompt}
            onChange={handlePromptChange}
            placeholder="Describe what you want to add to the painted area..."
            className="flex-1 bg-transparent text-white placeholder-white/50 text-sm outline-none"
            autoFocus
          />
          {state.freestylePrompt && (
            <span className="text-xs text-white/40 flex-shrink-0">
              Press Generate when ready
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
