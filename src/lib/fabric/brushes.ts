import type { Canvas, PencilBrush } from 'fabric';
import type { FeatureType } from '@/types/reimagine';
import { BRUSH_OPACITY } from '@/constants/features';

export function hexToRgba(hex: string, opacity: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export function configureBrush(
  canvas: Canvas,
  feature: FeatureType,
  size: number
): void {
  const brush = canvas.freeDrawingBrush as PencilBrush;
  if (!brush) return;

  const rgbaColor = hexToRgba(feature.color, BRUSH_OPACITY);

  brush.color = rgbaColor;
  brush.width = size;
}
