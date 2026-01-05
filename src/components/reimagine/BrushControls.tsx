'use client';

import { useReimaginationContext } from '@/contexts/ReimaginationContext';
import { MIN_BRUSH_SIZE, MAX_BRUSH_SIZE } from '@/constants/features';

export function BrushControls() {
  const { state, dispatch } = useReimaginationContext();

  const handleBrushSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'SET_BRUSH_SIZE', payload: Number(e.target.value) });
  };

  return (
    <div className="flex items-center gap-4">
      <label className="text-sm font-medium text-gray-700">
        Brush Size
      </label>
      <input
        type="range"
        min={MIN_BRUSH_SIZE}
        max={MAX_BRUSH_SIZE}
        value={state.brushSize}
        onChange={handleBrushSizeChange}
        className="w-32 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-900"
      />
      <span className="text-sm text-gray-500 w-8 text-right">
        {state.brushSize}
      </span>
    </div>
  );
}
