'use client';

import {
  Bike,
  Footprints,
  TreeDeciduous,
  StretchHorizontal,
  Bus,
  Armchair,
  UtensilsCrossed,
  Cone,
  Upload,
  Trash2,
  Bug,
  Wand2,
  TramFront,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { useReimaginationContext } from '@/contexts/ReimaginationContext';
import { STREET_FEATURES } from '@/constants/features';
import { cn } from '@/lib/utils';

const FEATURE_ICONS: Record<string, LucideIcon> = {
  'bike-lane': Bike,
  'sidewalk': Footprints,
  'trees': TreeDeciduous,
  'crosswalk': StretchHorizontal,
  'bus-lane': Bus,
  'parklet': Armchair,
  'outdoor-dining': UtensilsCrossed,
  'traffic-calming': Cone,
  'light-rail': TramFront,
  'remove': Trash2,
  'freestyle': Wand2,
};

export function FeatureToolbar() {
  const { state, dispatch } = useReimaginationContext();

  const handleFeatureSelect = (featureId: string) => {
    const feature = STREET_FEATURES.find((f) => f.id === featureId);
    if (feature) {
      if (state.selectedFeature?.id === featureId) {
        dispatch({ type: 'SELECT_FEATURE', payload: null });
      } else {
        dispatch({ type: 'SELECT_FEATURE', payload: feature });
      }
    }
  };

  const handleUploadClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          dispatch({
            type: 'SET_ORIGINAL_IMAGE',
            payload: {
              file,
              url,
              dimensions: { width: img.width, height: img.height },
            },
          });
        };
        img.src = url;
      }
    };
    input.click();
  };

  const handleToggleDebug = () => {
    dispatch({ type: 'TOGGLE_DEBUG_DRAWER' });
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div className="h-full flex flex-col items-center py-3 gap-1">
        {/* Upload Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 text-gray-400 hover:text-white hover:bg-[#404040]"
              onClick={handleUploadClick}
            >
              <Upload className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Upload Image</TooltipContent>
        </Tooltip>

        <Separator className="w-8 my-2 bg-[#404040]" />

        {/* Feature Tools */}
        {STREET_FEATURES.map((feature) => {
          const Icon = FEATURE_ICONS[feature.id];
          const isSelected = state.selectedFeature?.id === feature.id;

          return (
            <Tooltip key={feature.id}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    'h-10 w-10 relative',
                    isSelected
                      ? 'text-white bg-[#404040]'
                      : 'text-gray-400 hover:text-white hover:bg-[#404040]'
                  )}
                  onClick={() => handleFeatureSelect(feature.id)}
                  disabled={!state.originalImage.url}
                >
                  {isSelected && (
                    <div
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-r"
                      style={{ backgroundColor: feature.color }}
                    />
                  )}
                  {Icon && <Icon className="h-5 w-5" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: feature.color }}
                />
                {feature.name}
              </TooltipContent>
            </Tooltip>
          );
        })}

        {/* Spacer to push debug button to bottom */}
        <div className="flex-1" />

        {/* Debug Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                'h-10 w-10',
                state.debugDrawerOpen
                  ? 'text-yellow-500 bg-[#404040]'
                  : 'text-gray-400 hover:text-white hover:bg-[#404040]'
              )}
              onClick={handleToggleDebug}
            >
              <Bug className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Debug Info</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
