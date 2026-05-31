/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LyricLine {
  id: string;
  time: number; // in seconds
  text: string;
  rawLine: string;
}

export type AspectRatio = '9:16' | '16:9' | '1:1' | '4:5';

export type FontStyle = 'sans' | 'mono' | 'serif' | 'display';

export type FontWeight = 'normal' | 'semibold' | 'bold' | 'black';

export type TextAlignment = 'left' | 'center' | 'right';

export type AnimationType = 'none' | 'fade' | 'fade-up' | 'scale-in';

export interface StyleSettings {
  fontSize: number; // base size indicator or relative scaling
  fontWeight: FontWeight;
  lineSpacing: number; // in relative units or Tailwind classes
  textAlign: TextAlignment;
  uppercase: boolean;
  backgroundColor: string; // hex color code or custom color
  textColor: string; // hex color code
  aspectRatio: AspectRatio;
  animationType: AnimationType;
  fontStyle: FontStyle;
  letterSpacing: 'tighter' | 'tight' | 'normal' | 'wide' | 'widest';
}

export type CreatorMode = 'video' | 'images';
