import { NextRequest, NextResponse } from 'next/server';
import { generateReimaginedImage } from '@/lib/gemini/client';
import { analyzePaintedRegions } from '@/lib/utils/spatial';
import { buildMaskPrompt } from '@/lib/gemini/prompts';
import type { PaintedRegion } from '@/types/reimagine';

interface ReimaginationRequest {
  imageWithMaskBase64: string;
  mimeType: string;
  paintedRegions: PaintedRegion[];
  imageDimensions: {
    width: number;
    height: number;
  };
  freestylePrompt?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: ReimaginationRequest = await request.json();

    // Validate request
    if (!body.imageWithMaskBase64 || !body.mimeType) {
      return NextResponse.json(
        { error: 'Missing image data' },
        { status: 400 }
      );
    }

    if (!body.paintedRegions || body.paintedRegions.length === 0) {
      return NextResponse.json(
        { error: 'No painted regions. Please paint on the image to indicate where you want changes.' },
        { status: 400 }
      );
    }

    // Analyze painted regions to generate spatial descriptions
    const spatialDescriptions = analyzePaintedRegions(
      body.paintedRegions,
      body.imageDimensions
    );

    // Build the prompt for overlay-based editing
    const prompt = buildMaskPrompt(spatialDescriptions, body.freestylePrompt);

    console.log('Generated prompt:', prompt);

    // Call Gemini API with single image (has mask overlay)
    const result = await generateReimaginedImage({
      imageBase64: body.imageWithMaskBase64,
      mimeType: body.mimeType,
      prompt,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to generate image' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      imageBase64: result.imageBase64,
      mimeType: result.mimeType,
      prompt, // Include for debugging/transparency
    });
  } catch (error) {
    console.error('Reimagination error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
