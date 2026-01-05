'use client';

import { useReimaginationContext } from '@/contexts/ReimaginationContext';
import { cn } from '@/lib/utils/cn';

export function CanvasToolbar() {
  const { state } = useReimaginationContext();

  const handleUndo = () => {
    (window as unknown as { canvasUndo: () => void }).canvasUndo?.();
  };

  const handleClear = () => {
    (window as unknown as { canvasClear: () => void }).canvasClear?.();
  };

  const hasRegions = state.paintedRegions.length > 0;

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleUndo}
        disabled={!hasRegions}
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors',
          hasRegions
            ? 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
        )}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
        </svg>
        Undo
      </button>

      <button
        type="button"
        onClick={handleClear}
        disabled={!hasRegions}
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors',
          hasRegions
            ? 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
        )}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        Clear All
      </button>
    </div>
  );
}
