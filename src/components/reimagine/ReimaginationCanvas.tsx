'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { Canvas, PencilBrush, FabricImage } from 'fabric';
import { useReimaginationContext } from '@/contexts/ReimaginationContext';
import { configureBrush } from '@/lib/fabric/brushes';
import { DEFAULT_BRUSH_SIZE } from '@/constants/features';

export function ReimaginationCanvas() {
  const { state, dispatch } = useReimaginationContext();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<Canvas | null>(null);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const [containerSize, setContainerSize] = useState<{ width: number; height: number } | null>(null);
  const currentImageUrlRef = useRef<string | null>(null);

  // Use refs to avoid stale closures in event handlers
  const selectedFeatureRef = useRef(state.selectedFeature);
  const currentToolRef = useRef(state.currentTool);

  // Keep refs in sync with state
  useEffect(() => {
    selectedFeatureRef.current = state.selectedFeature;
  }, [state.selectedFeature]);

  useEffect(() => {
    currentToolRef.current = state.currentTool;
  }, [state.currentTool]);

  // Track container size with ResizeObserver
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const updateSize = () => {
      const rect = wrapper.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };

    // Initial measurement after a frame to ensure layout is computed
    requestAnimationFrame(updateSize);

    const observer = new ResizeObserver(updateSize);
    observer.observe(wrapper);

    return () => observer.disconnect();
  }, []);

  // Initialize canvas once when container size is known
  useEffect(() => {
    if (!canvasContainerRef.current || !containerSize) return;
    if (canvasRef.current) return; // Already initialized

    const canvasEl = document.createElement('canvas');
    canvasEl.id = 'reimagination-canvas';
    canvasContainerRef.current.appendChild(canvasEl);
    canvasElRef.current = canvasEl;

    const canvas = new Canvas(canvasEl, {
      isDrawingMode: false,
      selection: false,
      backgroundColor: 'transparent',
    });

    // Set up the brush
    canvas.freeDrawingBrush = new PencilBrush(canvas);
    canvas.freeDrawingBrush.width = DEFAULT_BRUSH_SIZE;

    canvasRef.current = canvas;

    // Listen for path creation - use refs to get current values
    canvas.on('path:created', () => {
      const currentTool = currentToolRef.current;
      const selectedFeature = selectedFeatureRef.current;

      // For eraser mode, remove the last painted path
      if (currentTool === 'eraser') {
        const objects = canvas.getObjects();
        if (objects.length > 0) {
          const eraserPath = objects[objects.length - 1];
          canvas.remove(eraserPath);
          canvas.renderAll();
        }
        return;
      }

      if (!selectedFeature) return;

      const objects = canvas.getObjects();
      const lastPath = objects[objects.length - 1];

      if (lastPath) {
        (lastPath as unknown as { featureId: string }).featureId = selectedFeature.id;

        const bounds = lastPath.getBoundingRect();
        dispatch({
          type: 'ADD_PAINTED_REGION',
          payload: {
            featureId: selectedFeature.id,
            bounds: {
              left: bounds.left,
              top: bounds.top,
              width: bounds.width,
              height: bounds.height,
            },
            timestamp: Date.now(),
          },
        });
      }
    });

    return () => {
      canvas.dispose();
      canvasRef.current = null;
      currentImageUrlRef.current = null;
      if (canvasElRef.current && canvasContainerRef.current) {
        canvasContainerRef.current.removeChild(canvasElRef.current);
        canvasElRef.current = null;
      }
    };
  }, [containerSize, dispatch]);

  // Determine which image to display based on viewMode
  const displayImage = state.viewMode === 'original' && state.initialImage.url
    ? state.initialImage
    : state.originalImage;

  // Load/update background image when URL or viewMode changes
  useEffect(() => {
    if (!canvasRef.current || !displayImage.url || !displayImage.dimensions || !containerSize) return;

    // Skip if this image is already loaded
    if (currentImageUrlRef.current === displayImage.url) return;

    const canvas = canvasRef.current;
    const imgWidth = displayImage.dimensions.width;
    const imgHeight = displayImage.dimensions.height;

    // Use measured container size with padding
    const availableWidth = containerSize.width - 32;
    const availableHeight = containerSize.height - 32;

    // Calculate scale to fit within available space while maintaining aspect ratio
    const scaleX = availableWidth / imgWidth;
    const scaleY = availableHeight / imgHeight;
    const scale = Math.min(scaleX, scaleY, 1); // Don't upscale beyond 100%

    const canvasWidth = Math.round(imgWidth * scale);
    const canvasHeight = Math.round(imgHeight * scale);

    canvas.setDimensions({
      width: canvasWidth,
      height: canvasHeight,
    });

    // Clear any existing painted paths when switching views
    const objects = canvas.getObjects();
    objects.forEach((obj) => canvas.remove(obj));

    // Load background image
    FabricImage.fromURL(displayImage.url).then((img) => {
      if (!canvasRef.current) return;

      // Set image position to origin (0,0)
      img.set({
        left: 0,
        top: 0,
        originX: 'left',
        originY: 'top',
      });

      canvasRef.current.backgroundImage = img;
      img.scaleX = scale;
      img.scaleY = scale;

      canvasRef.current.renderAll();
      currentImageUrlRef.current = displayImage.url;
    });
  }, [displayImage.url, displayImage.dimensions, containerSize]);

  // Update brush when feature, size, or tool changes
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;

    if (state.currentTool === 'eraser') {
      canvas.isDrawingMode = true;
      const brush = canvas.freeDrawingBrush as PencilBrush;
      if (brush) {
        brush.color = 'rgba(255, 255, 255, 0.8)';
        brush.width = state.brushSize;
      }
    } else if (state.selectedFeature) {
      canvas.isDrawingMode = true;
      configureBrush(canvas, state.selectedFeature, state.brushSize);
    } else {
      canvas.isDrawingMode = false;
    }
  }, [state.selectedFeature, state.brushSize, state.currentTool]);

  // Handle undo
  const handleUndo = useCallback(() => {
    if (!canvasRef.current) return;
    const objects = canvasRef.current.getObjects();
    if (objects.length > 0) {
      canvasRef.current.remove(objects[objects.length - 1]);
      canvasRef.current.renderAll();
      dispatch({ type: 'UNDO' });
    }
  }, [dispatch]);

  // Handle clear
  const handleClear = useCallback(() => {
    if (!canvasRef.current) return;
    const objects = canvasRef.current.getObjects();
    objects.forEach((obj) => canvasRef.current!.remove(obj));
    canvasRef.current.renderAll();
    dispatch({ type: 'CLEAR_REGIONS' });
  }, [dispatch]);

  // Export mask image (white paths on black background)
  const exportMask = useCallback((): string | null => {
    if (!canvasRef.current) return null;

    const canvas = canvasRef.current;
    const objects = canvas.getObjects();
    if (objects.length === 0) return null;

    // Create a temporary canvas for the mask
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width || 0;
    tempCanvas.height = canvas.height || 0;
    const ctx = tempCanvas.getContext('2d');
    if (!ctx) return null;

    // Fill with black background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

    // Draw each path in white
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#FFFFFF';

    objects.forEach((obj) => {
      if (obj.type === 'path') {
        const path = obj as unknown as { path: Array<Array<string | number>>; strokeWidth: number };
        ctx.lineWidth = path.strokeWidth || 30;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        path.path.forEach((cmd: Array<string | number>) => {
          const command = cmd[0] as string;
          if (command === 'M') {
            ctx.moveTo(cmd[1] as number, cmd[2] as number);
          } else if (command === 'Q') {
            ctx.quadraticCurveTo(
              cmd[1] as number, cmd[2] as number,
              cmd[3] as number, cmd[4] as number
            );
          } else if (command === 'L') {
            ctx.lineTo(cmd[1] as number, cmd[2] as number);
          }
        });
        ctx.stroke();
      }
    });

    return tempCanvas.toDataURL('image/png').split(',')[1];
  }, []);

  // Export image with white mask overlay drawn on top
  const exportImageWithMask = useCallback((): string | null => {
    if (!canvasRef.current) return null;

    const canvas = canvasRef.current;
    const objects = canvas.getObjects();
    if (objects.length === 0) return null;

    // Create a temporary canvas
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width || 0;
    tempCanvas.height = canvas.height || 0;
    const ctx = tempCanvas.getContext('2d');
    if (!ctx) return null;

    // Draw the background image first
    const bgImage = canvas.backgroundImage;
    if (bgImage) {
      const imgEl = (bgImage as unknown as { _element: HTMLImageElement })._element;
      if (imgEl) {
        const scaleX = (bgImage as unknown as { scaleX: number }).scaleX || 1;
        const scaleY = (bgImage as unknown as { scaleY: number }).scaleY || 1;
        ctx.drawImage(imgEl, 0, 0, imgEl.width * scaleX, imgEl.height * scaleY);
      }
    }

    // Draw each path in white on top
    ctx.strokeStyle = '#FFFFFF';

    objects.forEach((obj) => {
      if (obj.type === 'path') {
        const path = obj as unknown as { path: Array<Array<string | number>>; strokeWidth: number };
        ctx.lineWidth = path.strokeWidth || 30;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        path.path.forEach((cmd: Array<string | number>) => {
          const command = cmd[0] as string;
          if (command === 'M') {
            ctx.moveTo(cmd[1] as number, cmd[2] as number);
          } else if (command === 'Q') {
            ctx.quadraticCurveTo(
              cmd[1] as number, cmd[2] as number,
              cmd[3] as number, cmd[4] as number
            );
          } else if (command === 'L') {
            ctx.lineTo(cmd[1] as number, cmd[2] as number);
          }
        });
        ctx.stroke();
      }
    });

    return tempCanvas.toDataURL('image/png').split(',')[1];
  }, []);

  // Expose methods via window (for toolbar access)
  useEffect(() => {
    (window as unknown as { canvasUndo: () => void }).canvasUndo = handleUndo;
    (window as unknown as { canvasClear: () => void }).canvasClear = handleClear;
    (window as unknown as { getCanvas: () => Canvas | null }).getCanvas = () => canvasRef.current;
    (window as unknown as { exportMask: () => string | null }).exportMask = exportMask;
    (window as unknown as { exportImageWithMask: () => string | null }).exportImageWithMask = exportImageWithMask;
  }, [handleUndo, handleClear, exportMask, exportImageWithMask]);

  // Prevent touch scrolling while drawing on mobile
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    const preventScroll = (e: TouchEvent) => {
      if (canvasRef.current?.isDrawingMode) {
        e.preventDefault();
      }
    };

    container.addEventListener('touchstart', preventScroll, { passive: false });
    container.addEventListener('touchmove', preventScroll, { passive: false });

    return () => {
      container.removeEventListener('touchstart', preventScroll);
      container.removeEventListener('touchmove', preventScroll);
    };
  }, []);

  // Custom cursor state
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [isOverCanvas, setIsOverCanvas] = useState(false);

  // Pulsating animation during processing
  useEffect(() => {
    if (!canvasRef.current || !state.isProcessing) return;

    const canvas = canvasRef.current;
    const objects = canvas.getObjects();
    if (objects.length === 0) return;

    let animationId: number;
    let startTime: number | null = null;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;

      // Pulsate between 0.3 and 1.0 opacity over 800ms
      const progress = (elapsed % 800) / 800;
      const opacity = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(progress * Math.PI * 2));

      objects.forEach((obj) => {
        if (obj.type === 'path') {
          obj.set('opacity', opacity);
        }
      });
      canvas.renderAll();

      if (state.isProcessing) {
        animationId = requestAnimationFrame(animate);
      }
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      // Reset opacity when done
      objects.forEach((obj) => {
        if (obj.type === 'path') {
          obj.set('opacity', 1);
        }
      });
      canvas.renderAll();
    };
  }, [state.isProcessing]);

  // Track mouse position over canvas
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      setCursorPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    };

    const handleMouseEnter = () => setIsOverCanvas(true);
    const handleMouseLeave = () => {
      setIsOverCanvas(false);
      setCursorPos(null);
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseenter', handleMouseEnter);
    container.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseenter', handleMouseEnter);
      container.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const showCursor = isOverCanvas && cursorPos && (state.selectedFeature || state.currentTool === 'eraser');
  const cursorColor = state.currentTool === 'eraser'
    ? 'rgba(255, 255, 255, 0.8)'
    : state.selectedFeature?.color || '#fff';

  return (
    <div
      ref={wrapperRef}
      className="w-full h-full flex items-center justify-center"
    >
      <div
        ref={canvasContainerRef}
        className="rounded-lg overflow-hidden shadow-2xl bg-black relative"
        style={{
          cursor: state.selectedFeature || state.currentTool === 'eraser' ? 'none' : 'default',
        }}
      >
        {/* Custom brush cursor */}
        {showCursor && cursorPos && (
          <div
            className="pointer-events-none absolute rounded-full border-2"
            style={{
              width: state.brushSize,
              height: state.brushSize,
              left: cursorPos.x - state.brushSize / 2,
              top: cursorPos.y - state.brushSize / 2,
              borderColor: cursorColor,
              backgroundColor: `${cursorColor}33`,
            }}
          />
        )}
      </div>
    </div>
  );
}
