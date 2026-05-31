/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LyricLine } from '../types';

interface ParseResult {
  lines: LyricLine[];
  errors: string[];
  metadata: Record<string, string>;
}

/**
 * Parses raw LRC string content.
 * Handles nested timestamps, metadata tags, and variations in decimal/digit formats.
 */
export function parseLRC(lrcText: string): ParseResult {
  const lines: LyricLine[] = [];
  const errors: string[] = [];
  const metadata: Record<string, string> = {};

  if (!lrcText || lrcText.trim() === '') {
    return { lines, errors, metadata };
  }

  // Split by newlines
  const rawLines = lrcText.split(/\r?\n/);

  // Metadata tags usually look like: [tag:value] (e.g. [ar:Artist], [ti:Song Title])
  const metadataRegex = /^\[([a-zA-Z]+):\s*(.*)\]$/;
  // Timestamps usually look like: [01:23.45] or [01:23] or [01:23:45] or [00:23.4]
  const stampRegex = /\[(\d+):(\d+)(?:\.(\d+))?\]/g;

  rawLines.forEach((lineText, index) => {
    const trimmed = lineText.trim();
    if (!trimmed) return; // Skip completely empty lines

    // 1. Check if it's a metadata line
    const metadataMatch = trimmed.match(metadataRegex);
    if (metadataMatch) {
      const key = metadataMatch[1].toLowerCase();
      const value = metadataMatch[2].trim();
      metadata[key] = value;
      return;
    }

    // 2. Extract all timestamps on this line
    // Some lines look like [01:02.00][02:04.00] Lyrics
    const timestamps: number[] = [];
    let match;
    let lastStampIndex = 0;

    // We must reset the regex index because of the /g flag
    stampRegex.lastIndex = 0;

    while ((match = stampRegex.exec(trimmed)) !== null) {
      const mins = parseInt(match[1], 10);
      const secs = parseInt(match[2], 10);
      const fracStr = match[3] || '0';
      
      // Calculate fraction in seconds. e.g. .3 means 0.3, .35 means 0.35, .350 means 0.35
      let fraction = 0;
      if (match[3]) {
        fraction = parseInt(fracStr, 10) / Math.pow(10, fracStr.length);
      }

      const totalSeconds = mins * 60 + secs + fraction;
      if (!isNaN(totalSeconds)) {
        timestamps.push(totalSeconds);
      }
      lastStampIndex = stampRegex.lastIndex;
    }

    // Extract the text after all timestamps
    // e.g., if line is "[01:02.00][02:03.00]  Spoken lyrics here  ",
    // the text starts after the last timestamp brackets.
    let text = trimmed.substring(lastStampIndex).trim();

    // If there were timestamps found, add a line for each timestamp
    if (timestamps.length > 0) {
      timestamps.forEach((time) => {
        lines.push({
          id: `lyric-${index}-${time}-${Math.random().toString(36).substr(2, 4)}`,
          time,
          text,
          rawLine: trimmed,
        });
      });
    } else {
      // If no timestamps but it wasn't a recognized metadata line either
      // It might be a malformed tag or random text. Record warning/error.
      if (trimmed.startsWith('[') && trimmed.includes(']')) {
        errors.push(`Line ${index + 1}: Unrecognized tag structure: "${trimmed}"`);
      } else {
        // Just text without timestamps
        errors.push(`Line ${index + 1}: Missing timestamp: "${trimmed}"`);
      }
    }
  });

  // Sort lines chronologically
  lines.sort((a, b) => a.time - b.time);

  return { lines, errors, metadata };
}

/**
 * Formats a second offset into [mm:ss.cs] format
 */
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00.00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const frac = Math.floor((seconds % 1) * 100);

  const minsStr = mins.toString().padStart(2, '0');
  const secsStr = secs.toString().padStart(2, '0');
  const fracStr = frac.toString().padStart(2, '0');

  return `${minsStr}:${secsStr}.${fracStr}`;
}
