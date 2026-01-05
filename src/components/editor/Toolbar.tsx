'use client';

import { Paintbrush, Eraser, Undo2, Redo2, ZoomIn, ZoomOut, Maximize, Eye, EyeOff, Focus, Menu, FilePlus, Download, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useReimaginationContext } from '@/contexts/ReimaginationContext';
import { MIN_BRUSH_SIZE, MAX_BRUSH_SIZE } from '@/constants/features';

export function Toolbar() {
  const { state, dispatch } = useReimaginationContext();

  const handleToolChange = (value: string) => {
    if (value === 'brush' || value === 'eraser') {
      dispatch({ type: 'SET_TOOL', payload: value });
    }
  };

  const handleBrushSizeChange = (value: number[]) => {
    dispatch({ type: 'SET_BRUSH_SIZE', payload: value[0] });
  };

  const handleMaskingStrictnessChange = (value: number[]) => {
    dispatch({ type: 'SET_MASKING_STRICTNESS', payload: value[0] });
  };

  const handleUndo = () => {
    (window as unknown as { canvasUndo?: () => void }).canvasUndo?.();
  };

  const handleZoom = (action: 'in' | 'out' | 'fit') => {
    if (action === 'in') {
      dispatch({ type: 'SET_ZOOM', payload: Math.min(state.zoomLevel + 0.25, 3) });
    } else if (action === 'out') {
      dispatch({ type: 'SET_ZOOM', payload: Math.max(state.zoomLevel - 0.25, 0.25) });
    } else {
      dispatch({ type: 'SET_ZOOM', payload: 1 });
    }
  };

  const handleToggleView = () => {
    dispatch({
      type: 'SET_VIEW_MODE',
      payload: state.viewMode === 'current' ? 'original' : 'current',
    });
  };

  const handleNewProject = () => {
    dispatch({ type: 'RESET' });
  };

  const handleExport = () => {
    // Get the most recent image URL (either from result or iterations)
    const imageUrl = state.resultImage.url || state.iterations[0]?.resultUrl;
    if (!imageUrl) return;

    // Create a download link
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `better-streets-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportBeforeAfter = async () => {
    const beforeUrl = state.initialImage.url;
    const afterUrl = state.resultImage.url || state.iterations[0]?.resultUrl;
    if (!beforeUrl || !afterUrl) return;

    // Load both images
    const loadImage = (url: string): Promise<HTMLImageElement> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
      });
    };

    try {
      const [beforeImg, afterImg] = await Promise.all([
        loadImage(beforeUrl),
        loadImage(afterUrl),
      ]);

      // Use the width of the images (assume they're the same size)
      const width = Math.max(beforeImg.width, afterImg.width);
      const singleImageHeight = Math.max(beforeImg.height, afterImg.height);

      // Divider dimensions
      const dividerHeight = 4;

      // Calculate total height without cropping
      const totalHeight = (singleImageHeight * 2) + dividerHeight;

      // Check if we exceed 2:1 ratio
      const maxHeight = width * 2;
      let cropAmount = 0;
      let finalImageHeight = singleImageHeight;

      if (totalHeight > maxHeight) {
        // Calculate how much we need to crop from each image
        const excessHeight = totalHeight - maxHeight;
        cropAmount = Math.ceil(excessHeight / 2);
        finalImageHeight = singleImageHeight - cropAmount;
      }

      const finalTotalHeight = (finalImageHeight * 2) + dividerHeight;

      // Create canvas
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = finalTotalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Draw before image (cropped from center if needed)
      ctx.drawImage(
        beforeImg,
        0, cropAmount / 2, // Source x, y (crop from top)
        beforeImg.width, beforeImg.height - cropAmount, // Source width, height
        0, 0, // Dest x, y
        width, finalImageHeight // Dest width, height
      );

      // Draw "Before" label overlay on before image (bottom-left corner)
      const labelPadding = Math.round(width * 0.02);
      const labelFontSize = Math.round(width * 0.025);
      const labelHeight = labelFontSize * 1.8;
      const labelMargin = Math.round(width * 0.015);

      ctx.font = `${labelFontSize}px system-ui, -apple-system, sans-serif`;
      const beforeTextWidth = ctx.measureText('Before').width;
      const beforeLabelWidth = beforeTextWidth + (labelPadding * 2);

      // Draw label background
      ctx.fillStyle = 'rgba(50, 50, 50, 0.85)';
      ctx.beginPath();
      ctx.roundRect(
        labelMargin,
        finalImageHeight - labelHeight - labelMargin,
        beforeLabelWidth,
        labelHeight,
        4
      );
      ctx.fill();

      // Draw label text
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        'Before',
        labelMargin + labelPadding,
        finalImageHeight - labelHeight / 2 - labelMargin
      );

      // Draw black divider line
      const dividerY = finalImageHeight;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, dividerY, width, dividerHeight);

      // Draw after image (cropped from center if needed)
      const afterImageY = dividerY + dividerHeight;
      ctx.drawImage(
        afterImg,
        0, cropAmount / 2, // Source x, y (crop from top)
        afterImg.width, afterImg.height - cropAmount, // Source width, height
        0, afterImageY, // Dest x, y
        width, finalImageHeight // Dest width, height
      );

      // Draw "After" label overlay on after image (bottom-left corner)
      const afterTextWidth = ctx.measureText('After').width;
      const afterLabelWidth = afterTextWidth + (labelPadding * 2);

      // Draw label background
      ctx.fillStyle = 'rgba(50, 50, 50, 0.85)';
      ctx.beginPath();
      ctx.roundRect(
        labelMargin,
        afterImageY + finalImageHeight - labelHeight - labelMargin,
        afterLabelWidth,
        labelHeight,
        4
      );
      ctx.fill();

      // Draw label text
      ctx.fillStyle = '#ffffff';
      ctx.fillText(
        'After',
        labelMargin + labelPadding,
        afterImageY + finalImageHeight - labelHeight / 2 - labelMargin
      );

      // Download the result
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `better-streets-before-after-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Failed to create before/after image:', error);
    }
  };

  const canToggleView = state.iterations.length > 0;
  const canExport = state.resultImage.url || state.iterations.length > 0;
  const canExportBeforeAfter = state.initialImage.url && (state.resultImage.url || state.iterations.length > 0);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="h-full flex items-center justify-between px-4">
        {/* Left Section - Menu */}
        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-white hover:bg-[#404040]"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 bg-[#2c2c2c] border-[#404040]">
              <DropdownMenuItem
                onClick={handleNewProject}
                className="text-gray-300 focus:text-white focus:bg-[#404040] cursor-pointer"
              >
                <FilePlus className="mr-2 h-4 w-4" />
                New Project
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleExport}
                disabled={!canExport}
                className="text-gray-300 focus:text-white focus:bg-[#404040] cursor-pointer disabled:opacity-50"
              >
                <Download className="mr-2 h-4 w-4" />
                Export
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleExportBeforeAfter}
                disabled={!canExportBeforeAfter}
                className="text-gray-300 focus:text-white focus:bg-[#404040] cursor-pointer disabled:opacity-50"
              >
                <Download className="mr-2 h-4 w-4" />
                Export Before/After
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-[#404040]" />
              <DropdownMenuItem
                disabled
                className="text-gray-500 cursor-not-allowed"
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share
                <span className="ml-auto text-xs text-gray-600">Soon</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Center Section - Tools */}
        <div className="flex items-center gap-4">
          {/* Tool Toggle */}
          <ToggleGroup
            type="single"
            value={state.currentTool}
            onValueChange={handleToolChange}
            className="bg-[#404040] rounded-md p-0.5"
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <ToggleGroupItem
                  value="brush"
                  className="data-[state=on]:bg-[#5c5c5c] data-[state=on]:text-white text-gray-400 h-8 w-8 p-0"
                >
                  <Paintbrush className="h-4 w-4" />
                </ToggleGroupItem>
              </TooltipTrigger>
              <TooltipContent>Brush (B)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <ToggleGroupItem
                  value="eraser"
                  className="data-[state=on]:bg-[#5c5c5c] data-[state=on]:text-white text-gray-400 h-8 w-8 p-0"
                >
                  <Eraser className="h-4 w-4" />
                </ToggleGroupItem>
              </TooltipTrigger>
              <TooltipContent>Eraser (E)</TooltipContent>
            </Tooltip>
          </ToggleGroup>

          <Separator orientation="vertical" className="h-6 bg-[#404040]" />

          {/* Brush Size */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">Size</span>
            <Slider
              value={[state.brushSize]}
              onValueChange={handleBrushSizeChange}
              min={MIN_BRUSH_SIZE}
              max={MAX_BRUSH_SIZE}
              step={1}
              className="w-28"
            />
            <span className="text-xs text-gray-400 w-6 text-right">{state.brushSize}</span>
          </div>

          <Separator orientation="vertical" className="h-6 bg-[#404040]" />

          {/* Masking Strictness */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-3">
                <Focus className="h-4 w-4 text-gray-400" />
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">Loose</span>
                  <Slider
                    value={[state.maskingStrictness]}
                    onValueChange={handleMaskingStrictnessChange}
                    min={0}
                    max={100}
                    step={10}
                    className="w-20"
                  />
                  <span className="text-xs text-gray-500">Strict</span>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p className="font-medium">Mask Strictness</p>
              <p className="text-xs text-gray-400 mt-1">
                Loose: AI can add shadows and context beyond painted area.
                Strict: Changes stay within painted boundaries.
              </p>
            </TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="h-6 bg-[#404040]" />

          {/* Undo/Redo */}
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-400 hover:text-white hover:bg-[#404040]"
                  onClick={handleUndo}
                  disabled={state.paintedRegions.length === 0}
                >
                  <Undo2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Undo (⌘Z)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-400 hover:text-white hover:bg-[#404040]"
                  disabled
                >
                  <Redo2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Redo (⌘⇧Z)</TooltipContent>
            </Tooltip>
          </div>

          <Separator orientation="vertical" className="h-6 bg-[#404040]" />

          {/* Toggle Original/Current View */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={`h-8 px-3 gap-2 ${
                  state.viewMode === 'original'
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'text-gray-400 hover:text-white hover:bg-[#404040]'
                }`}
                onClick={handleToggleView}
                disabled={!canToggleView}
              >
                {state.viewMode === 'original' ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
                <span className="text-xs">
                  {state.viewMode === 'original' ? 'Original' : 'Current'}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {canToggleView
                ? `Switch to ${state.viewMode === 'original' ? 'current' : 'original'} image`
                : 'Generate an image first to compare'}
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Right Section - Zoom */}
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-white hover:bg-[#404040]"
                onClick={() => handleZoom('out')}
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Zoom Out</TooltipContent>
          </Tooltip>

          <span className="text-xs text-gray-400 w-12 text-center">
            {Math.round(state.zoomLevel * 100)}%
          </span>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-white hover:bg-[#404040]"
                onClick={() => handleZoom('in')}
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Zoom In</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-white hover:bg-[#404040]"
                onClick={() => handleZoom('fit')}
              >
                <Maximize className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Fit to Screen</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}
