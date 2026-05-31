/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlignLeft, AlignCenter, AlignRight, Type, Film, Palette, Monitor, RotateCcw } from 'lucide-react';
import { StyleSettings, AspectRatio, FontStyle, FontWeight, TextAlignment, AnimationType } from '../types';

interface StyleCustomizerProps {
  settings: StyleSettings;
  setSettings: React.Dispatch<React.SetStateAction<StyleSettings>>;
}

const PRESET_THEMES = [
  {
    name: 'BRAT GREEN 💚',
    backgroundColor: '#8ace00',
    textColor: '#000000',
    fontStyle: 'sans' as FontStyle,
    fontWeight: 'normal' as FontWeight,
    letterSpacing: 'tighter',
    uppercase: false,
  },
  {
    name: 'ONYX BLACK 🖤',
    backgroundColor: '#000000',
    textColor: '#ffffff',
    fontStyle: 'display' as FontStyle,
    fontWeight: 'bold' as FontWeight,
    letterSpacing: 'tight',
    uppercase: false,
  },
  {
    name: 'SNOW WHITE 🤍',
    backgroundColor: '#ffffff',
    textColor: '#0f111a',
    fontStyle: 'serif' as FontStyle,
    fontWeight: 'normal' as FontWeight,
    letterSpacing: 'normal',
    uppercase: false,
  },
  {
    name: 'CYBERPUNK 🪐',
    backgroundColor: '#ff0055',
    textColor: '#00ffff',
    fontStyle: 'mono' as FontStyle,
    fontWeight: 'bold' as FontWeight,
    letterSpacing: 'wide',
    uppercase: false,
  }
];

export function StyleCustomizer({ settings, setSettings }: StyleCustomizerProps) {
  const [pendingReset, setPendingReset] = React.useState<'aspectRatio' | 'theme' | 'typography' | 'animation' | 'fontSize' | 'lineSpacing' | null>(null);

  const updateSetting = <K extends keyof StyleSettings>(key: K, value: StyleSettings[K]) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const applyPreset = (preset: typeof PRESET_THEMES[number]) => {
    setSettings((prev) => ({
      ...prev,
      backgroundColor: preset.backgroundColor,
      textColor: preset.textColor,
      fontStyle: preset.fontStyle,
      fontWeight: preset.fontWeight,
      letterSpacing: preset.letterSpacing as any,
      uppercase: preset.uppercase,
    }));
  };

  return (
    <div className="border-2 border-black bg-white p-6 rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-black space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-sm font-black uppercase tracking-widest text-black flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center border-2 border-black bg-black text-brat text-xs font-mono font-bold rounded-none">
            3
          </span>
          STYLE CUSTOMIZATION
        </h2>
        <p className="text-[11px] font-medium text-zinc-500 uppercase font-mono tracking-tight mt-1.5">
          Tune aesthetics, fonts, and slide dimensions.
        </p>
      </div>

      {/* Aspect Ratio */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold font-mono text-zinc-700 uppercase tracking-wider block">
            Aspect Ratio
          </label>
          {pendingReset === 'aspectRatio' ? (
            <div className="flex items-center gap-1 bg-red-100/80 text-red-800 border-2 border-black px-1.5 py-0.5 rounded-none font-mono text-[9px] select-none">
              <span className="font-black mr-1">RESET?</span>
              <button
                type="button"
                onClick={() => {
                  updateSetting('aspectRatio', '9:16');
                  setPendingReset(null);
                }}
                className="px-1.5 bg-black text-white hover:bg-red-650 hover:text-white transition-colors cursor-pointer rounded-none font-black text-[9px]"
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setPendingReset(null)}
                className="px-1.5 bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer rounded-none font-black text-[9px] border border-black"
              >
                NO
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPendingReset('aspectRatio')}
              className="flex items-center gap-1.5 px-2 py-1 text-[9px] font-black font-mono uppercase bg-zinc-100 text-zinc-600 hover:bg-black hover:text-white border border-transparent hover:border-black active:translate-y-[0.5px] transition-all cursor-pointer rounded-none"
              title="Reset Aspect Ratio"
            >
              <RotateCcw className="h-2.5 w-2.5 text-current stroke-[2.5]" />
              <span>Reset</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {(['9:16', '16:9', '1:1', '4:5'] as AspectRatio[]).map((ratio) => {
            const labels: Record<AspectRatio, string> = {
              '9:16': 'Reels',
              '16:9': 'Wide',
              '1:1': 'Square',
              '4:5': 'Feed',
            };
            const isActive = settings.aspectRatio === ratio;
            return (
              <button
                key={ratio}
                type="button"
                onClick={() => updateSetting('aspectRatio', ratio)}
                className={`rounded-none border-2 border-black p-2.5 text-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-brat text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-white text-zinc-800 hover:bg-zinc-150'
                }`}
              >
                <div className="text-xs font-black tracking-tight">{ratio}</div>
                <div className="text-[8px] font-bold font-mono uppercase tracking-tight mt-0.5 opacity-80">{labels[ratio]}</div>
              </button>
            );
          })}
        </div>
        {/* Theme Presets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Palette className="h-3.5 w-3.5 text-black stroke-[2.5]" />
            <label className="text-[10px] font-bold font-mono text-zinc-700 uppercase tracking-wider block">
              Theme Presets & Palette
            </label>
          </div>
          {pendingReset === 'theme' ? (
            <div className="flex items-center gap-1 bg-red-100/80 text-red-800 border-2 border-black px-1.5 py-0.5 rounded-none font-mono text-[9px] select-none">
              <span className="font-black mr-1">RESET?</span>
              <button
                type="button"
                onClick={() => {
                  setSettings((prev) => ({
                    ...prev,
                    backgroundColor: '#8ace00',
                    textColor: '#000000',
                  }));
                  setPendingReset(null);
                }}
                className="px-1.5 bg-black text-white hover:bg-red-650 hover:text-white transition-colors cursor-pointer rounded-none font-black text-[9px]"
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setPendingReset(null)}
                className="px-1.5 bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer rounded-none font-black text-[9px] border border-black"
              >
                NO
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPendingReset('theme')}
              className="flex items-center gap-1.5 px-2 py-1 text-[9px] font-black font-mono uppercase bg-zinc-100 text-zinc-650 hover:bg-black hover:text-white border border-transparent hover:border-black active:translate-y-[0.5px] transition-all cursor-pointer rounded-none"
              title="Reset Theme Colors"
            >
              <RotateCcw className="h-2.5 w-2.5 text-current stroke-[2.5]" />
              <span>Reset</span>
            </button>
          )}
        </div>      </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PRESET_THEMES.map((theme) => {
            const isActive = settings.backgroundColor.toLowerCase() === theme.backgroundColor.toLowerCase() &&
                             settings.textColor.toLowerCase() === theme.textColor.toLowerCase();
            return (
              <button
                key={theme.name}
                type="button"
                onClick={() => applyPreset(theme)}
                className={`flex flex-col items-center justify-between rounded-none border-2 border-black p-2 transition-all text-center cursor-pointer ${
                  isActive
                    ? 'bg-brat text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-white text-zinc-850 hover:bg-zinc-50'
                }`}
              >
                <div className="text-[9px] font-black uppercase tracking-tight text-black">{theme.name}</div>
                <div className="mt-1.5 flex h-3.5 w-full items-center justify-center gap-1 overflow-hidden border border-black bg-white">
                  <span className="h-full w-1/2 block" style={{ backgroundColor: theme.backgroundColor }} />
                  <span className="h-full w-1/2 block" style={{ backgroundColor: theme.textColor }} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Color Pickers */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <span className="text-[10px] uppercase font-bold font-mono text-zinc-650 block mb-1">Background</span>
            <div className="flex items-center gap-2 rounded-none bg-white border-2 border-black p-1.5">
              <input
                type="color"
                value={settings.backgroundColor}
                onChange={(e) => updateSetting('backgroundColor', e.target.value)}
                className="h-6 w-9 rounded-none border-2 border-black bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={settings.backgroundColor.toUpperCase()}
                onChange={(e) => updateSetting('backgroundColor', e.target.value)}
                className="w-full bg-transparent font-mono text-xs text-black font-extrabold uppercase focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold font-mono text-zinc-650 block mb-1">Text Color</span>
            <div className="flex items-center gap-2 rounded-none bg-white border-2 border-black p-1.5">
              <input
                type="color"
                value={settings.textColor}
                onChange={(e) => updateSetting('textColor', e.target.value)}
                className="h-6 w-9 rounded-none border-2 border-black bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={settings.textColor.toUpperCase()}
                onChange={(e) => updateSetting('textColor', e.target.value)}
                className="w-full bg-transparent font-mono text-xs text-black font-extrabold uppercase focus:outline-none"
              />
            </div>
          </div>
        </div>
        {/* Typography Controls */}
      <div className="space-y-4 border-t-2 border-black pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Type className="h-3.5 w-3.5 text-black stroke-[2.5]" />
            <label className="text-[10px] font-bold font-mono text-zinc-700 uppercase tracking-wider block">
              Typography Style
            </label>
          </div>
          {pendingReset === 'typography' ? (
            <div className="flex items-center gap-1 bg-red-100/80 text-red-800 border-2 border-black px-1.5 py-0.5 rounded-none font-mono text-[9px] select-none">
              <span className="font-black mr-1">RESET?</span>
              <button
                type="button"
                onClick={() => {
                  setSettings((prev) => ({
                    ...prev,
                    fontStyle: 'sans',
                    fontWeight: 'normal',
                    fontSize: 42,
                    lineSpacing: 1.25,
                    textAlign: 'center',
                    uppercase: false,
                    letterSpacing: 'tighter',
                  }));
                  setPendingReset(null);
                }}
                className="px-1.5 bg-black text-white hover:bg-red-650 hover:text-white transition-colors cursor-pointer rounded-none font-black text-[9px]"
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setPendingReset(null)}
                className="px-1.5 bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer rounded-none font-black text-[9px] border border-black"
              >
                NO
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPendingReset('typography')}
              className="flex items-center gap-1.5 px-2 py-1 text-[9px] font-black font-mono uppercase bg-zinc-100 text-zinc-650 hover:bg-black hover:text-white border border-transparent hover:border-black active:translate-y-[0.5px] transition-all cursor-pointer rounded-none"
              title="Reset Typography"
            >
              <RotateCcw className="h-2.5 w-2.5 text-current stroke-[2.5]" />
              <span>Reset</span>
            </button>
          )}
        </div>      </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Font Selection */}
          <div>
            <span className="text-[10px] uppercase font-bold font-mono text-zinc-650 block mb-1">Font Family</span>
            <select
              value={settings.fontStyle}
              onChange={(e) => updateSetting('fontStyle', e.target.value as FontStyle)}
              className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black focus:outline-none cursor-pointer rounded-none"
            >
              <option value="sans">💻 Arial Narrow (Brat Sans)</option>
              <option value="display">⭐️ Space Grotesk (Brat Display)</option>
              <option value="mono">📟 JetBrains Mono (Terminal)</option>
              <option value="serif">📚 Playfair (Editorial)</option>
            </select>
          </div>

          {/* Font Weight */}
          <div>
            <span className="text-[10px] uppercase font-bold font-mono text-zinc-650 block mb-1">Font Weight</span>
            <select
              value={settings.fontWeight}
              onChange={(e) => updateSetting('fontWeight', e.target.value as FontWeight)}
              className="w-full border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black focus:outline-none cursor-pointer rounded-none"
            >
              <option value="normal">Normal (400)</option>
              <option value="semibold">Semibold (600)</option>
              <option value="bold">Bold (700)</option>
              <option value="black">Black (900 Heavy)</option>
            </select>
          </div>
        </div>

        {/* Size Slider, Line Height, Uppercase */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] font-bold font-mono text-zinc-700 uppercase">
              <span className="flex items-center gap-1.5">
                Font Size (<span className="text-black font-black font-mono">{settings.fontSize}px</span>)
              </span>
              {pendingReset === 'fontSize' ? (
                <div className="flex items-center gap-1 bg-red-100/80 text-red-800 border border-black px-1.5 py-0.5 rounded-none font-mono text-[8px] select-none">
                  <span className="font-black mr-0.5">RESET?</span>
                  <button
                    type="button"
                    onClick={() => {
                      updateSetting('fontSize', 42);
                      setPendingReset(null);
                    }}
                    className="px-1.5 bg-black text-white hover:bg-red-650 hover:text-white transition-colors cursor-pointer rounded-none font-black text-[8px]"
                  >
                    YES
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingReset(null)}
                    className="px-1.5 bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer rounded-none font-black text-[8px] border border-black"
                  >
                    NO
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPendingReset('fontSize')}
                  className="flex items-center gap-1 px-1.5 py-0.5 text-[8.5px] font-black font-mono uppercase bg-zinc-100 text-zinc-650 hover:bg-black hover:text-white border border-transparent hover:border-black active:translate-y-[0.5px] transition-all cursor-pointer rounded-none"
                  title="Reset Font Size to default (42px)"
                >
                  <RotateCcw className="h-2 w-2 stroke-[2.5]" />
                  <span>Reset</span>
                </button>
              )}
            </div>
            <input
              type="range"
              min="24"
              max="80"
              step="1"
              value={settings.fontSize}
              onChange={(e) => updateSetting('fontSize', parseInt(e.target.value, 10))}
              className="w-full h-2 bg-zinc-200 border border-black rounded-none appearance-none cursor-pointer accent-black"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] font-bold font-mono text-zinc-700 uppercase">
              <span className="flex items-center gap-1.5">
                Line Spacing (<span className="text-black font-black font-mono">{settings.lineSpacing}x</span>)
              </span>
              {pendingReset === 'lineSpacing' ? (
                <div className="flex items-center gap-1 bg-red-100/80 text-red-800 border border-black px-1.5 py-0.5 rounded-none font-mono text-[8px] select-none">
                  <span className="font-black mr-0.5">RESET?</span>
                  <button
                    type="button"
                    onClick={() => {
                      updateSetting('lineSpacing', 1.25);
                      setPendingReset(null);
                    }}
                    className="px-1.5 bg-black text-white hover:bg-red-650 hover:text-white transition-colors cursor-pointer rounded-none font-black text-[8px]"
                  >
                    YES
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingReset(null)}
                    className="px-1.5 bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer rounded-none font-black text-[8px] border border-black"
                  >
                    NO
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPendingReset('lineSpacing')}
                  className="flex items-center gap-1 px-1.5 py-0.5 text-[8.5px] font-black font-mono uppercase bg-zinc-100 text-zinc-650 hover:bg-black hover:text-white border border-transparent hover:border-black active:translate-y-[0.5px] transition-all cursor-pointer rounded-none"
                  title="Reset Line Spacing to default (1.25x)"
                >
                  <RotateCcw className="h-2 w-2 stroke-[2.5]" />
                  <span>Reset</span>
                </button>
              )}
            </div>
            <input
              type="range"
              min="0.9"
              max="2.0"
              step="0.05"
              value={settings.lineSpacing}
              onChange={(e) => updateSetting('lineSpacing', parseFloat(e.target.value))}
              className="w-full h-2 bg-zinc-200 border border-black rounded-none appearance-none cursor-pointer accent-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Text alignment and letter-spacing */}
          <div>
            <span className="text-[10px] uppercase font-bold font-mono text-zinc-650 block mb-1">Align Text</span>
            <div className="flex items-center gap-1 bg-black p-1 rounded-none border-2 border-black">
              <button
                type="button"
                onClick={() => updateSetting('textAlign', 'left')}
                className={`flex-1 flex justify-center py-1 transition-colors cursor-pointer rounded-none ${
                  settings.textAlign === 'left' ? 'bg-brat text-black' : 'text-white hover:bg-zinc-800'
                }`}
              >
                <AlignLeft className="h-3.5 w-3.5 stroke-[2.5]" />
              </button>
              <button
                type="button"
                onClick={() => updateSetting('textAlign', 'center')}
                className={`flex-1 flex justify-center py-1 transition-colors cursor-pointer rounded-none ${
                  settings.textAlign === 'center' ? 'bg-brat text-black' : 'text-white hover:bg-zinc-800'
                }`}
              >
                <AlignCenter className="h-3.5 w-3.5 stroke-[2.5]" />
              </button>
              <button
                type="button"
                onClick={() => updateSetting('textAlign', 'right')}
                className={`flex-1 flex justify-center py-1 transition-colors cursor-pointer rounded-none ${
                  settings.textAlign === 'right' ? 'bg-brat text-black' : 'text-white hover:bg-zinc-800'
                }`}
              >
                <AlignRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </button>
            </div>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold font-mono text-zinc-650 block mb-1">Case Settings</span>
            <label className="flex items-center justify-between gap-2.5 bg-white border-2 border-black px-3 py-1.5 h-[34px] cursor-pointer text-xs font-bold select-none rounded-none text-black">
              <span className="text-black uppercase">UPPERCASE</span>
              <input
                type="checkbox"
                checked={settings.uppercase}
                onChange={(e) => updateSetting('uppercase', e.target.checked)}
                className="rounded-none border-2 border-black text-black focus:ring-0 bg-transparent h-4 w-4 cursor-pointer accent-black"
              />
            </label>
          </div>
        </div>

        {/* Tracking spacing options */}
        <div>
          <span className="text-[10px] uppercase font-bold font-mono text-zinc-650 block mb-1 font-bold">Letter Spacing (Tracking)</span>
          <div className="grid grid-cols-5 gap-1.5 bg-black p-1 border-2 border-black rounded-none">
            {(['tighter', 'tight', 'normal', 'wide', 'widest'] as const).map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => updateSetting('letterSpacing', track)}
                className={`py-1 text-[9px] font-black uppercase tracking-wider text-center transition-all cursor-pointer rounded-none ${
                  settings.letterSpacing === track
                    ? 'bg-brat text-black'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {track}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Animation Effects */}
      <div className="space-y-2 border-t-2 border-black pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Film className="h-3.5 w-3.5 text-black stroke-[2.5]" />
            <label className="text-[10px] font-bold font-mono text-zinc-700 uppercase tracking-wider block">
              Transition Effect
            </label>
          </div>
          {pendingReset === 'animation' ? (
            <div className="flex items-center gap-1 bg-red-100/80 text-red-800 border-2 border-black px-1.5 py-0.5 rounded-none font-mono text-[9px] select-none">
              <span className="font-black mr-1">RESET?</span>
              <button
                type="button"
                onClick={() => {
                  updateSetting('animationType', 'fade-up');
                  setPendingReset(null);
                }}
                className="px-1.5 bg-black text-white hover:bg-red-650 hover:text-white transition-colors cursor-pointer rounded-none font-black text-[9px]"
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setPendingReset(null)}
                className="px-1.5 bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer rounded-none font-black text-[9px] border border-black"
              >
                NO
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPendingReset('animation')}
              className="flex items-center gap-1.5 px-2 py-1 text-[9px] font-black font-mono uppercase bg-zinc-100 text-zinc-650 hover:bg-black hover:text-white border border-transparent hover:border-black active:translate-y-[0.5px] transition-all cursor-pointer rounded-none"
              title="Reset Transition Effect"
            >
              <RotateCcw className="h-2.5 w-2.5 text-current stroke-[2.5]" />
              <span>Reset</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-1.5 bg-black p-1 border-2 border-black rounded-none">
          {(['none', 'fade', 'fade-up', 'scale-in'] as AnimationType[]).map((anim) => {
            const animLabels: Record<AnimationType, string> = {
              none: 'Static',
              fade: 'Fade',
              'fade-up': 'Slide',
              'scale-in': 'Pop',
            };
            return (
              <button
                key={anim}
                type="button"
                onClick={() => updateSetting('animationType', anim)}
                className={`py-1.5 text-[10px] font-black uppercase text-center transition-all cursor-pointer rounded-none ${
                  settings.animationType === anim
                    ? 'bg-brat text-black'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {animLabels[anim]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
