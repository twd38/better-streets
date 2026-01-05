'use client';

import { History } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useReimaginationContext } from '@/contexts/ReimaginationContext';
import { STREET_FEATURES } from '@/constants/features';
import { cn } from '@/lib/utils';

export function HistoryPanel() {
  const { state, dispatch } = useReimaginationContext();

  const handleSelectIteration = (id: string) => {
    dispatch({ type: 'SELECT_ITERATION', payload: id });
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  };

  const getFeatureColor = (featureId: string) => {
    return STREET_FEATURES.find((f) => f.id === featureId)?.color || '#888';
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[#404040]">
        <History className="h-4 w-4 text-gray-400" />
        <span className="text-sm font-medium text-white">History</span>
        {state.iterations.length > 0 && (
          <span className="text-xs text-gray-500 ml-auto">
            {state.iterations.length}
          </span>
        )}
      </div>

      {/* Content */}
      <ScrollArea className="flex-1 h-0">
        <div className="p-3 space-y-2 pb-4">
          {state.iterations.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-500 text-sm">No generations yet</div>
              <div className="text-gray-600 text-xs mt-1">
                Paint on the canvas and click Generate
              </div>
            </div>
          ) : (
            state.iterations.map((iteration, index) => {
              const isSelected = state.resultImage.url === iteration.resultUrl;

              return (
                <button
                  key={iteration.id}
                  onClick={() => handleSelectIteration(iteration.id)}
                  className={cn(
                    'w-full rounded-lg overflow-hidden border-2 transition-colors',
                    isSelected
                      ? 'border-green-500'
                      : 'border-transparent hover:border-[#505050]'
                  )}
                >
                  {/* Thumbnail */}
                  <div className="aspect-video bg-[#1e1e1e] relative">
                    <img
                      src={iteration.resultUrl}
                      alt={`Generation ${state.iterations.length - index}`}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="p-2 bg-[#333333]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">
                        Gen {state.iterations.length - index}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatTime(iteration.timestamp)}
                      </span>
                    </div>

                    {/* Feature dots */}
                    <div className="flex gap-1 mt-1">
                      {iteration.features.map((featureId) => (
                        <div
                          key={featureId}
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: getFeatureColor(featureId) }}
                        />
                      ))}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
