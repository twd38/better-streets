import type { PaintedRegion, SpatialDescription } from '@/types/reimagine';
import { STREET_FEATURES } from '@/constants/features';

interface ImageDimensions {
  width: number;
  height: number;
}

/**
 * Analyzes painted regions and generates spatial descriptions for the AI prompt.
 * Divides the image into a 3x3 grid and determines which areas were painted.
 */
export function analyzePaintedRegions(
  regions: PaintedRegion[],
  imageDimensions: ImageDimensions
): SpatialDescription[] {
  if (regions.length === 0) return [];

  const { width, height } = imageDimensions;

  // Group regions by feature
  const featureRegions = new Map<string, PaintedRegion[]>();
  for (const region of regions) {
    const existing = featureRegions.get(region.featureId) || [];
    existing.push(region);
    featureRegions.set(region.featureId, existing);
  }

  const descriptions: SpatialDescription[] = [];

  for (const [featureId, featureRegs] of featureRegions) {
    const feature = STREET_FEATURES.find((f) => f.id === featureId);
    if (!feature) continue;

    // Calculate the combined bounding box of all regions for this feature
    const combinedBounds = {
      left: Math.min(...featureRegs.map((r) => r.bounds.left)),
      top: Math.min(...featureRegs.map((r) => r.bounds.top)),
      right: Math.max(...featureRegs.map((r) => r.bounds.left + r.bounds.width)),
      bottom: Math.max(...featureRegs.map((r) => r.bounds.top + r.bounds.height)),
    };

    // Calculate center of the combined region
    const centerX = (combinedBounds.left + combinedBounds.right) / 2;
    const centerY = (combinedBounds.top + combinedBounds.bottom) / 2;

    // Determine horizontal position
    let horizontalPosition: string;
    if (centerX < width * 0.33) {
      horizontalPosition = 'left';
    } else if (centerX > width * 0.67) {
      horizontalPosition = 'right';
    } else {
      horizontalPosition = 'center';
    }

    // Determine vertical position
    let verticalPosition: string;
    if (centerY < height * 0.33) {
      verticalPosition = 'upper';
    } else if (centerY > height * 0.67) {
      verticalPosition = 'lower';
    } else {
      verticalPosition = 'middle';
    }

    // Check if region spans across the image
    const spanWidth = combinedBounds.right - combinedBounds.left;
    const spanHeight = combinedBounds.bottom - combinedBounds.top;

    let location: string;

    if (spanWidth > width * 0.6) {
      // Spans most of the width
      if (verticalPosition === 'upper') {
        location = 'across the top of the street';
      } else if (verticalPosition === 'lower') {
        location = 'across the bottom of the street';
      } else {
        location = 'across the middle of the street';
      }
    } else if (spanHeight > height * 0.6) {
      // Spans most of the height (vertical stripe)
      if (horizontalPosition === 'left') {
        location = 'along the left side of the street';
      } else if (horizontalPosition === 'right') {
        location = 'along the right side of the street';
      } else {
        location = 'in the center of the street';
      }
    } else {
      // Localized region
      if (horizontalPosition === 'center' && verticalPosition === 'middle') {
        location = 'in the center of the image';
      } else if (horizontalPosition === 'center') {
        location = `in the ${verticalPosition} center area`;
      } else if (verticalPosition === 'middle') {
        location = `on the ${horizontalPosition} side`;
      } else {
        location = `in the ${verticalPosition} ${horizontalPosition} area`;
      }
    }

    descriptions.push({
      featureId,
      featureName: feature.name,
      location,
      promptSuffix: feature.promptSuffix,
    });
  }

  return descriptions;
}
