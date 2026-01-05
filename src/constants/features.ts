import type { FeatureType } from '@/types/reimagine';

export const STREET_FEATURES: FeatureType[] = [
  {
    id: 'bike-lane',
    name: 'Bike Lane',
    color: '#22C55E',
    promptSuffix: 'Create a protected bike lane with bright green painted surface, white lane markings, and a physical barrier or buffer zone separating it from vehicle traffic in the area of this photo that has been painted bright green (#22C55E). Do not edit the image outside of the painted area.',
    strictMasking: true, // Road paint stays within boundaries
  },
  {
    id: 'sidewalk',
    name: 'Sidewalk',
    color: '#A78BFA',
    promptSuffix: 'Create a wide pedestrian sidewalk with high-quality concrete or stone paving, ADA-compliant curb ramps, and clear separation from the roadway in the area of this photo that has been painted light purple (#A78BFA). Do not edit the image outside of the painted area.',
    strictMasking: true, // Concrete stays within boundaries
  },
  {
    id: 'trees',
    name: 'Street Trees',
    color: '#065F46',
    promptSuffix: 'Create mature deciduous street trees with full leafy canopies providing natural shade, planted in tree wells or a continuous planting strip in the area of this photo that has been painted dark green (#065F46). Do not edit the image outside of the painted area.',
    strictMasking: false, // Trees cast shadows, have canopies extending beyond trunk
  },
  {
    id: 'crosswalk',
    name: 'Crosswalk',
    color: '#FBBF24',
    promptSuffix: 'Create a high-visibility continental-style crosswalk with bold white rectangular stripes painted perpendicular to the direction of pedestrian travel in the area of this photo that has been painted yellow (#FBBF24). Do not edit the image outside of the painted area.',
    strictMasking: true, // Road paint stays within boundaries
  },
  {
    id: 'bus-lane',
    name: 'Bus Lane',
    color: '#EF4444',
    promptSuffix: 'Create a dedicated bus-only lane with bright red painted surface and white "BUS ONLY" text markings in the area of this photo that has been painted red (#EF4444). Do not edit the image outside of the painted area.',
    strictMasking: true, // Road paint stays within boundaries
  },
  {
    id: 'parklet',
    name: 'Parklet',
    color: '#06B6D4',
    promptSuffix: 'Create a street parklet with wooden deck platform, built-in bench seating, potted plants and greenery, extending from the curb into the parking lane in the area of this photo that has been painted cyan (#06B6D4). Do not edit the image outside of the painted area.',
    strictMasking: false, // Parklets have shadows, plants may extend
  },
  {
    id: 'outdoor-dining',
    name: 'Outdoor Dining',
    color: '#EC4899',
    promptSuffix: 'Create an outdoor cafe dining area with bistro-style tables, chairs, decorative planters, and string lights or umbrellas for ambiance in the area of this photo that has been painted pink (#EC4899). Do not edit the image outside of the painted area.',
    strictMasking: false, // Umbrellas cast shadows, furniture has context
  },
  {
    id: 'traffic-calming',
    name: 'Traffic Calming',
    color: '#F97316',
    promptSuffix: 'Create traffic calming features including curb extensions (bulb-outs), raised crosswalks, or a planted median island to slow vehicle speeds in the area of this photo that has been painted orange (#F97316). Do not edit the image outside of the painted area.',
    strictMasking: false, // May include plantings with shadows
  },
  {
    id: 'light-rail',
    name: 'Light Rail',
    color: '#0EA5E9',
    promptSuffix: 'Create a modern light rail transit line with embedded rail tracks in the street, overhead catenary wires and poles, and a light rail platform or station stop in the area of this photo that has been painted sky blue (#0EA5E9). Do not edit the image outside of the painted area.',
    strictMasking: false, // Overhead wires and shadows may extend beyond
  },
  {
    id: 'remove',
    name: 'Remove Objects',
    color: '#78716C',
    promptSuffix: 'Remove the objects in the painted area and fill with the surrounding background.',
    strictMasking: true, // Removal should stay within boundaries
  },
  {
    id: 'freestyle',
    name: 'Freestyle',
    color: '#8B5CF6',
    promptSuffix: '', // Will be replaced by user's custom prompt
    strictMasking: false, // Default to loose masking for freestyle
  },
];

export const DEFAULT_BRUSH_SIZE = 30;
export const MIN_BRUSH_SIZE = 5;
export const MAX_BRUSH_SIZE = 100;
export const BRUSH_OPACITY = 0.5;
