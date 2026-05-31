/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StyleSettings } from '../types';

/**
 * Normalizes font family selection to system-available fallbacks
 */
function getFontFamily(style: string): string {
  switch (style) {
    case 'display':
      return '"Space Grotesk", "Segoe UI", Arial, sans-serif';
    case 'mono':
      return '"JetBrains Mono", Consolas, Monaco, monospace';
    case 'serif':
      return '"Playfair Display", Georgia, "Times New Roman", serif';
    case 'sans':
    default:
      return '"Arial Narrow", "Roboto Condensed", "Liberation Sans Narrow", Arial, sans-serif';
  }
}

/**
 * Formats weights into standard Numeric CSS font-weights
 */
function getFontWeight(weight: string): string {
  switch (weight) {
    case 'semibold':
      return '600';
    case 'bold':
      return '700';
    case 'black':
      return '900';
    case 'normal':
    default:
      return '400';
  }
}

/**
 * Word wraps text on a 2D canvas context and returns an array of lines.
 * If the wrapped lines exceed the maximum height, we can signal the caller to scale down the font.
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  uppercase: boolean
): string[] {
  const words = (uppercase ? text.toUpperCase() : text).split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    // If word itself is extremely long, we handle it or draw it as is
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);
    
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

/**
 * Elegant function to paint a lyric slide frame onto a canvas of arbitrary size.
 * Handles background colors, dynamic text auto-scaling, precise line alignment,
 * and optional enter transitions/animations progress (0 to 1).
 */
export function drawLyricFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  settings: StyleSettings,
  animProgress = 1.0 // 0 to 1 for transitions; 1 indicates fully animated static state
): void {
  // 1. Draw Background
  ctx.save();
  ctx.fillStyle = settings.backgroundColor;
  ctx.fillRect(0, 0, width, height);

  // If text is blank, just paint background and exit
  if (!text || text.trim() === '') {
    ctx.restore();
    return;
  }

  // 2. Analyze content to apply BRAT text-length & line-density adaptation rules
  const wordsArray = text.trim().split(/\s+/).filter(Boolean);
  const wordCount = wordsArray.length;

  let fontSizeMultiplier = 1.0;
  let letterSpacingBoost = 0;
  let spacingAdaptationMultiplier = 1.0;

  if (wordCount > 0 && wordCount <= 3) {
    // Short lines: increase font size scale, add tracking width, and more spatial breathing space
    fontSizeMultiplier = 1.30;
    letterSpacingBoost = 2.5; 
    spacingAdaptationMultiplier = 1.25; 
  } else if (wordCount >= 11) {
    // Long lines: reduce font size scale slightly and make line height a bit tighter
    fontSizeMultiplier = 0.85;
    letterSpacingBoost = -0.5;
    spacingAdaptationMultiplier = 0.90;
  }

  // 3. Apply Aspect Ratio Gravity & Rhythm Rules
  let yBias = 0.50; // default centering for 1:1
  let ratioLineSpacingModifier = 1.0;

  switch (settings.aspectRatio) {
    case '9:16':
      yBias = 0.36; // Visually weighted upward (Classic BRAT top-heavy aesthetic)
      ratioLineSpacingModifier = 0.88; // Tight line spacing for raw impact
      break;
    case '4:5':
      yBias = 0.43; // Slightly top-biased stack
      ratioLineSpacingModifier = 1.05; // Medium line spacing density
      break;
    case '16:9':
      yBias = 0.46; // Horizontal balanced, near-center but not exact lock
      ratioLineSpacingModifier = 1.15; // Moderate line spacing
      break;
    case '1:1':
    default:
      yBias = 0.50; // True center equilibrium with balanced padding
      ratioLineSpacingModifier = 0.95; // Slightly compressed height
      break;
  }

  // 4. Safe padding (12% margin around borders)
  const paddingX = width * 0.12;
  const paddingY = height * 0.12;
  const maxTextWidth = width - paddingX * 2;
  const maxTextHeight = height - paddingY * 2;

  // 5. Dynamic Font Fit Engine
  let computedFontSize = (width / 540) * settings.fontSize * fontSizeMultiplier; 
  let lines: string[] = [];
  let totalTextHeight = 0;
  let lineHeight = 0;

  const fontFamily = getFontFamily(settings.fontStyle);
  const fontWeight = getFontWeight(settings.fontWeight);

  // Set letter spacing if supported in 2D canvas context
  const sf = width / 540; // Scaling factor based on base 540 width
  let letterSpacingPx = 0;
  if ('letterSpacing' in ctx) {
    let baseLS = 0;
    if (settings.letterSpacing === 'tighter') baseLS = -1.5;
    else if (settings.letterSpacing === 'tight') baseLS = -0.5;
    else if (settings.letterSpacing === 'wide') baseLS = 2;
    else if (settings.letterSpacing === 'widest') baseLS = 5;
    
    // Conjoin the text length tracking boost, then scale to canvas size
    letterSpacingPx = (baseLS + letterSpacingBoost) * sf;
    (ctx as any).letterSpacing = `${letterSpacingPx}px`;
  }

  // Iterative sizing to prevent any text clipping or bounding box overflow
  const minFontSize = 10;
  // Use a pseudo-random seeded generator for organic typography logic
  const pseudoRandom = (seed: string, index: number) => {
    let hash = 0;
    const str = seed + index.toString();
    for (let i = 0; i < str.length; i++) {
        hash = (hash << 5) - hash + str.charCodeAt(i);
        hash |= 0;
    }
    return (Math.abs(hash) % 1000) / 1000;
  };

  // Helper to calculate total organic width of a line
  const measureOrganicLine = (line: string, baseSize: number) => {
      const words = line.split(' ');
      let tw = 0;
      for (let i=0; i<words.length; i++) {
          tw += ctx.measureText(words[i]).width;
          if (i < words.length - 1) {
              const baseSpace = ctx.measureText(' ').width;
              // Add BRAT-style organic jitter between words based on word count / severity
              const jitterMultiplier = (pseudoRandom(line, i) * 2 - 1); // -1.0 to +1.0
              // Stronger jitter for fewer lines, tighter for punch lines
              const severity = wordCount <= 3 ? 0.35 : (wordCount > 10 ? 0.05 : 0.15);
              tw += baseSpace + (baseSpace * jitterMultiplier * severity);
          }
      }
      return tw;
  };

  while (computedFontSize >= minFontSize) {
    ctx.font = `${fontWeight} ${computedFontSize}px ${fontFamily}`;
    lines = wrapText(ctx, text, maxTextWidth, settings.uppercase);
    
    // Check width organically for each line
    let exceedsWidth = false;
    for (const l of lines) {
        if (measureOrganicLine(l, computedFontSize) > maxTextWidth) {
           exceedsWidth = true;
           break;
        }
    }

    // Apply final conjoined line spacing factor (settings * ratio modifier * word count adaptation)
    const finalLineSpacingFactor = settings.lineSpacing * ratioLineSpacingModifier * spacingAdaptationMultiplier;
    lineHeight = computedFontSize * finalLineSpacingFactor;
    totalTextHeight = lines.length * lineHeight - (lineHeight - computedFontSize); 

    if (totalTextHeight <= maxTextHeight && !exceedsWidth) {
      break; 
    }
    computedFontSize -= 2; // shrink font size dynamically and recalculate
  }

  // Set final locked font style
  ctx.font = `${fontWeight} ${computedFontSize}px ${fontFamily}`;
  ctx.fillStyle = settings.textColor;
  ctx.textBaseline = 'middle';

  // 6. Calculate coordinates & apply transition progress values
  const anim = settings.animationType;
  let alpha = 1.0;
  let yOffset = 0;
  let scale = 1.0;

  if (animProgress < 1.0) {
    if (anim === 'fade') {
      alpha = animProgress;
    } else if (anim === 'fade-up') {
      alpha = animProgress;
      const startOffset = height * 0.05;
      yOffset = startOffset * (1 - animProgress);
    } else if (anim === 'scale-in') {
      alpha = animProgress;
      scale = 0.90 + 0.10 * animProgress;
    }
  }

  // Set startY using the Visual Gravity composition yBias!
  // This positions the block perfectly with the ratio weightings, then offsets back relative to computed lines
  const startY = (height - totalTextHeight) * yBias + computedFontSize / 2;

  ctx.globalAlpha = alpha;

  if (scale !== 1.0) {
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-width / 2, -height / 2);
  }

  lines.forEach((line, index) => {
    // Slight intentional vertical offset for anti-grid organic feel
    const verticalJitter = (pseudoRandom(line, index + 100) * 2 - 1) * computedFontSize * 0.05 * (wordCount <= 3 ? 1.5 : 0.5);
    const currentY = startY + index * lineHeight + yOffset + verticalJitter;
    let currentX = paddingX; // Left alignment boundary fallback

    const organicWidth = measureOrganicLine(line, computedFontSize);

    if (settings.textAlign === 'center') {
      currentX = (width - organicWidth) / 2;
    } else if (settings.textAlign === 'right') {
      currentX = width - paddingX - organicWidth;
    }

    // Draw word by word organically
    const words = line.split(' ');
    for (let i = 0; i < words.length; i++) {
        // Draw the word
        ctx.fillText(words[i], currentX, currentY);
        
        // Advance currentX
        currentX += ctx.measureText(words[i]).width;
        if (i < words.length - 1) {
            const baseSpace = ctx.measureText(' ').width;
            const jitterMultiplier = (pseudoRandom(line, i) * 2 - 1);
            const severity = wordCount <= 3 ? 0.35 : (wordCount > 10 ? 0.05 : 0.15);
            currentX += baseSpace + (baseSpace * jitterMultiplier * severity);
        }
    }
  });

  ctx.restore(); 
}
