'use client';

import type { FeatureType } from '@/types/reimagine';
import { cn } from '@/lib/utils/cn';

interface FeatureButtonProps {
  feature: FeatureType;
  isSelected: boolean;
  onClick: () => void;
}

export function FeatureButton({ feature, isSelected, onClick }: FeatureButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all text-sm font-medium',
        isSelected
          ? 'border-gray-900 bg-gray-900 text-white shadow-md'
          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
      )}
    >
      <span
        className="w-4 h-4 rounded-full flex-shrink-0"
        style={{ backgroundColor: feature.color }}
      />
      <span className="truncate">{feature.name}</span>
    </button>
  );
}
