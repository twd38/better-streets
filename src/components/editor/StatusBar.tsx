"use client";

import { useCallback } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReimaginationContext } from "@/contexts/ReimaginationContext";
import { nanoid } from "nanoid";

// Apply box blur to image data (for feathering mask edges)
function boxBlur(imageData: ImageData, radius: number): ImageData {
  const { width, height, data } = imageData;
  const result = new Uint8ClampedArray(data.length);

  // Horizontal pass
  const temp = new Uint8ClampedArray(data.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = x + dx;
        if (nx >= 0 && nx < width) {
          sum += data[(y * width + nx) * 4];
          count++;
        }
      }
      const idx = (y * width + x) * 4;
      temp[idx] = sum / count;
      temp[idx + 1] = temp[idx];
      temp[idx + 2] = temp[idx];
      temp[idx + 3] = 255;
    }
  }

  // Vertical pass
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;
      for (let dy = -radius; dy <= radius; dy++) {
        const ny = y + dy;
        if (ny >= 0 && ny < height) {
          sum += temp[(ny * width + x) * 4];
          count++;
        }
      }
      const idx = (y * width + x) * 4;
      result[idx] = sum / count;
      result[idx + 1] = result[idx];
      result[idx + 2] = result[idx];
      result[idx + 3] = 255;
    }
  }

  return new ImageData(result, width, height);
}

// Dilate mask (expand white areas)
function dilateMask(imageData: ImageData, radius: number): ImageData {
  const { width, height, data } = imageData;
  const result = new Uint8ClampedArray(data.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let maxVal = 0;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const idx = (ny * width + nx) * 4;
            maxVal = Math.max(maxVal, data[idx]);
          }
        }
      }
      const idx = (y * width + x) * 4;
      result[idx] = maxVal;
      result[idx + 1] = maxVal;
      result[idx + 2] = maxVal;
      result[idx + 3] = 255;
    }
  }

  return new ImageData(result, width, height);
}

// Composite generated image with original using feathered mask
// Allows soft blending at edges for natural transitions
async function compositeImages(
  originalUrl: string,
  generatedUrl: string,
  maskBase64: string,
  featherRadius: number = 5
): Promise<string> {
  return new Promise((resolve, reject) => {
    const originalImg = new Image();
    const generatedImg = new Image();
    const maskImg = new Image();

    let loaded = 0;
    const onLoad = () => {
      loaded++;
      if (loaded < 3) return;

      // Create canvas at original image size
      const canvas = document.createElement("canvas");
      canvas.width = originalImg.width;
      canvas.height = originalImg.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Failed to get canvas context"));
        return;
      }

      // Draw original image first
      ctx.drawImage(originalImg, 0, 0, canvas.width, canvas.height);
      const originalData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // Draw generated image (scaled to match original dimensions)
      ctx.drawImage(generatedImg, 0, 0, canvas.width, canvas.height);
      const generatedData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // Draw mask (scaled to match original dimensions)
      ctx.drawImage(maskImg, 0, 0, canvas.width, canvas.height);
      let maskData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // Dilate mask slightly to allow spillover, then blur for soft edges
      const dilateRadius = Math.ceil(featherRadius * 0.3);
      maskData = dilateMask(maskData, dilateRadius);
      maskData = boxBlur(maskData, featherRadius);
      maskData = boxBlur(maskData, featherRadius); // Second pass for smoother result

      // Composite with feathered mask
      const resultData = ctx.createImageData(canvas.width, canvas.height);
      for (let i = 0; i < maskData.data.length; i += 4) {
        const maskValue = maskData.data[i]; // Red channel (grayscale)
        const blend = maskValue / 255; // 0 = original, 1 = generated

        resultData.data[i] =
          originalData.data[i] * (1 - blend) + generatedData.data[i] * blend;
        resultData.data[i + 1] =
          originalData.data[i + 1] * (1 - blend) +
          generatedData.data[i + 1] * blend;
        resultData.data[i + 2] =
          originalData.data[i + 2] * (1 - blend) +
          generatedData.data[i + 2] * blend;
        resultData.data[i + 3] = 255; // Full opacity
      }

      ctx.putImageData(resultData, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };

    originalImg.onload = onLoad;
    generatedImg.onload = onLoad;
    maskImg.onload = onLoad;

    originalImg.onerror = () =>
      reject(new Error("Failed to load original image"));
    generatedImg.onerror = () =>
      reject(new Error("Failed to load generated image"));
    maskImg.onerror = () => reject(new Error("Failed to load mask image"));

    originalImg.src = originalUrl;
    generatedImg.src = generatedUrl;
    maskImg.src = `data:image/png;base64,${maskBase64}`;
  });
}

export function StatusBar() {
  const { state, dispatch } = useReimaginationContext();

  const handleGenerate = useCallback(async () => {
    if (!state.originalImage.url || !state.originalImage.dimensions) return;
    if (state.paintedRegions.length === 0) return;

    dispatch({ type: "START_PROCESSING" });

    try {
      // Export the image with white mask overlay drawn on top
      const exportImageWithMask = (
        window as unknown as { exportImageWithMask?: () => string | null }
      ).exportImageWithMask;
      const imageWithMaskBase64 = exportImageWithMask?.();

      // Also export just the mask for compositing
      const exportMask = (
        window as unknown as { exportMask?: () => string | null }
      ).exportMask;
      const maskBase64 = exportMask?.();

      if (!imageWithMaskBase64 || !maskBase64) {
        throw new Error("Failed to export image. Please try painting again.");
      }

      // Save as data URL for debug info
      const maskDataUrl = `data:image/png;base64,${imageWithMaskBase64}`;

      // Call the API with the single image (original + mask overlay)
      const apiResponse = await fetch("/api/reimagine", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageWithMaskBase64,
          mimeType: "image/png",
          paintedRegions: state.paintedRegions,
          imageDimensions: state.originalImage.dimensions,
          freestylePrompt: state.freestylePrompt || undefined,
        }),
      });

      const data = await apiResponse.json();

      if (!apiResponse.ok || !data.success) {
        throw new Error(data.error || "Failed to generate image");
      }

      // Save debug info
      dispatch({
        type: "SET_DEBUG_INFO",
        payload: {
          maskDataUrl,
          prompt: data.prompt || null,
          timestamp: new Date(),
        },
      });

      // Create data URL from response
      const generatedUrl = `data:${data.mimeType};base64,${data.imageBase64}`;

      // Get unique features used
      const featuresUsed = [
        ...new Set(state.paintedRegions.map((r) => r.featureId)),
      ];

      // Apply compositing based on masking strictness slider
      // 0 = no compositing (full AI output with shadows, context)
      // 100 = strict compositing (tight boundaries, small feather)
      let resultUrl: string;
      if (state.maskingStrictness === 0) {
        // Loose: use Gemini's full output to preserve shadows and context
        resultUrl = generatedUrl;
      } else {
        // Calculate feather radius: higher strictness = smaller feather
        // Strictness 100 -> feather 2px (very tight)
        // Strictness 50 -> feather 15px (balanced)
        // Strictness 10 -> feather 28px (loose with some blending)
        const featherRadius = Math.max(2, Math.round(30 - (state.maskingStrictness * 0.28)));
        resultUrl = await compositeImages(
          state.originalImage.url,
          generatedUrl,
          maskBase64,
          featherRadius
        );
      }

      // Load the generated image to get its dimensions
      const resultDimensions = await new Promise<{
        width: number;
        height: number;
      }>((resolve) => {
        const img = new Image();
        img.onload = () => {
          resolve({ width: img.naturalWidth, height: img.naturalHeight });
        };
        img.src = resultUrl;
      });

      // Add to iterations
      dispatch({
        type: "ADD_ITERATION",
        payload: {
          id: nanoid(),
          resultUrl,
          timestamp: new Date(),
          features: featuresUsed,
          prompt: data.prompt || "",
          dimensions: resultDimensions,
        },
      });

      dispatch({
        type: "SET_RESULT",
        payload: { url: resultUrl, dimensions: resultDimensions },
      });
    } catch (error) {
      console.error("Generation error:", error);
      dispatch({
        type: "SET_ERROR",
        payload:
          error instanceof Error ? error.message : "Failed to generate image",
      });
    }
  }, [state.originalImage, state.paintedRegions, state.freestylePrompt, state.maskingStrictness, dispatch]);

  // Check if freestyle is selected and requires a prompt
  const isFreestyleWithoutPrompt =
    state.paintedRegions.some(r => r.featureId === 'freestyle') &&
    !state.freestylePrompt.trim();

  const canGenerate =
    state.originalImage.url &&
    state.paintedRegions.length > 0 &&
    !state.isProcessing &&
    !isFreestyleWithoutPrompt;

  return (
    <div className="h-full flex items-center justify-between px-4">
      {/* Left - Status */}
      <div className="flex items-center gap-3">
        {state.selectedFeature ? (
          <>
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: state.selectedFeature.color }}
            />
            <span className="text-sm text-white">
              {state.selectedFeature.name}
            </span>
          </>
        ) : (
          <span className="text-sm text-gray-500">No feature selected</span>
        )}
      </div>

      {/* Center - Region count */}
      <div className="text-sm text-gray-400">
        {state.paintedRegions.length > 0 ? (
          <span>
            {state.paintedRegions.length} region
            {state.paintedRegions.length !== 1 ? "s" : ""} marked
          </span>
        ) : (
          <span>Paint on the image to mark areas</span>
        )}
      </div>

      {/* Right - Generate button */}
      <Button
        onClick={handleGenerate}
        disabled={!canGenerate}
        className="bg-green-600 hover:bg-green-700 text-white h-8 px-4 gap-2"
      >
        {state.isProcessing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Generate
          </>
        )}
      </Button>

      {/* Error display */}
      {state.error && (
        <div className="absolute bottom-12 right-4 bg-red-900/90 text-red-200 text-sm px-4 py-2 rounded-lg max-w-sm">
          {state.error}
          <button
            onClick={() => dispatch({ type: "CLEAR_ERROR" })}
            className="ml-2 text-red-400 hover:text-red-300"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
