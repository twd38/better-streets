import type { SpatialDescription } from "@/types/reimagine";
import { STREET_FEATURES } from "@/constants/features";

/**
 * Builds a prompt for image editing with white overlay mask.
 * The white painted area on the image shows where changes should be made.
 */
export function buildMaskPrompt(descriptions: SpatialDescription[], freestylePrompt?: string): string {
  if (descriptions.length === 0) {
    return "Return this image exactly as it is with no modifications.";
  }

  // Check if any description is for freestyle
  const hasFreestyle = descriptions.some((d) => d.featureId === "freestyle");

  // Get unique feature names for what to create (excluding freestyle)
  const featureNames = [...new Set(descriptions.filter(d => d.featureId !== "freestyle").map((d) => d.featureName))];
  const featureDescriptions = featureNames.map((name) => {
    const feature = STREET_FEATURES.find((f) => f.name === name);
    return feature ? getCleanFeatureDescription(feature.id) : name;
  });

  // Build the features text - include freestyle prompt if present
  let featuresText = featureDescriptions.join("; ");
  if (hasFreestyle && freestylePrompt) {
    if (featuresText) {
      featuresText += `; ${freestylePrompt}`;
    } else {
      featuresText = freestylePrompt;
    }
  }

  const prompt =
    `Edit this street photo. There is a white painted area showing where to make changes.\n\n` +
    `Replace the white painted area with: ${featuresText}\n\n` +
    `Requirements:\n` +
    `- Hyper-realistic result that is indistinguishable from the original photograph\n` +
    `- Match the exact lighting, shadows, color grading, and camera perspective of the original\n` +
    `- New elements must blend seamlessly as if captured in the same photograph\n` +
    `- Remove any vehicles in that area\n` +
    `- Keep everything else identical`;

  return prompt;
}

/**
 * Gets a detailed, realistic feature description for high-quality image generation
 */
function getCleanFeatureDescription(featureId: string): string {
  const descriptions: Record<string, string> = {
    "bike-lane":
      "a protected bicycle lane with green-painted asphalt surface, white dashed lane markings, and a bicycle symbol painted on the pavement",
    sidewalk:
      "a wide concrete pedestrian sidewalk with realistic concrete texture and expansion joints",
    trees:
      "mature street trees with full green leafy canopies casting natural shadows on the ground",
    crosswalk:
      "a high-visibility continental crosswalk with bold white rectangular stripes painted on the asphalt",
    "bus-lane":
      'a dedicated bus lane with terra-cotta red painted asphalt surface showing light road texture, white "BUS ONLY" text stenciled on the pavement, and white lane boundary lines',
    parklet:
      "a wooden deck parklet platform with bench seating, planters with greenery, and a low railing",
    "outdoor-dining":
      "an outdoor cafe dining area with metal bistro tables, chairs, umbrellas, and potted plants",
    "traffic-calming":
      "concrete curb extensions (bulb-outs) with textured pavement and bollards",
    "light-rail":
      "a modern light rail transit line with steel rails embedded flush in the street pavement, overhead catenary wires supported by sleek metal poles, and a contemporary transit platform with a shelter",
    remove:
      "REMOVE any objects (cars, people, signs, etc.) and seamlessly fill with the surrounding background (road, sidewalk, grass, etc.) using content-aware fill",
  };
  return descriptions[featureId] || featureId;
}

/**
 * Legacy prompt builder (kept for reference)
 */
export function buildPrompt(descriptions: SpatialDescription[]): string {
  if (descriptions.length === 0) {
    return "Return this image exactly as it is with no modifications.";
  }

  const featureDescriptions = descriptions.map((desc) => desc.promptSuffix);
  const featuresText = featureDescriptions.join("\n\n");

  const prompt =
    `Edit this street photograph. The image has colored painted areas indicating where changes should be made.\n\n` +
    `INSTRUCTIONS:\n${featuresText}\n\n` +
    `CRITICAL REQUIREMENTS:\n` +
    `1. ONLY modify the areas that have been painted with color overlays. Every pixel outside the painted areas must remain EXACTLY identical to the original.\n` +
    `2. The new elements must be HYPER-REALISTIC and match the exact photographic style, lighting, color temperature, and perspective of the original image.\n` +
    `3. The additions should look like they were captured in the same photograph - seamless integration with matching grain, exposure, and depth of field.\n` +
    `4. Preserve the exact same image dimensions, resolution, and aspect ratio.`;

  return prompt;
}

/**
 * Gets a list of feature names for display purposes.
 */
export function getFeatureList(descriptions: SpatialDescription[]): string[] {
  return descriptions.map((d) => d.featureName);
}
