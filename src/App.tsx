/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { LRCEntryPanel } from './components/LRCEntryPanel';
import { LyricsSelector } from './components/LyricsSelector';
import { StyleCustomizer } from './components/StyleCustomizer';
import { PreviewPlayer } from './components/PreviewPlayer';
import { CreatorMode, StyleSettings, LyricLine } from './types';
import { parseLRC, formatTime } from './utils/lrcParser';
import { Sliders, HelpCircle, Music } from 'lucide-react';

const DEFAULT_LRC_CONTENT = `[ar:Charli]
[ti:360]
[00:00.00]LyricDrop is in the mirror
[00:02.50]I think about it all the time
[00:05.00]Yeah, that boy is on my mind
[00:08.50]Can't stop thinking about the style
[00:11.00]We're dropping lyrics on the slide
[00:14.00]Green background and bold text vibe
[00:17.50]Everything should run locally
[00:20.00]Fast, modern, and professional`;

export default function App() {
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [mode, setMode] = useState<CreatorMode>('video');
  const [lrcText, setLrcText] = useState<string>(DEFAULT_LRC_CONTENT);
  const [selectedLines, setSelectedLines] = useState<LyricLine[]>([]);
  const [selectionMode, setSelectionMode] = useState<'range' | 'multi'>('range');

  // Reset scroll position to top when switching between landing and main editor
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [showLanding]);

  // Core BRAT-inspired default style
  const [settings, setSettings] = useState<StyleSettings>({
    fontSize: 42,
    fontWeight: 'normal',
    lineSpacing: 1.25,
    textAlign: 'center',
    uppercase: false,
    backgroundColor: '#8ace00', // Brat lime green
    textColor: '#000000',
    aspectRatio: '9:16',
    animationType: 'fade-up',
    fontStyle: 'sans',
    letterSpacing: 'tighter',
  });

  // Calculate parsed lyric items using speed-optimized react useMemo
  const parsedData = useMemo(() => {
    return parseLRC(lrcText);
  }, [lrcText]);

  // Handle direct uploaded file text feeding
  const handleUploadedFileText = (text: string) => {
    setLrcText(text);
  };

  // Handle editing a specific lyric line
  const handleLyricEdit = (lyricId: string, newText: string) => {
    const lineToEdit = parsedData.lines.find(l => l.id === lyricId);
    if (!lineToEdit) return;

    const oldRaw = lineToEdit.rawLine;
    let newRaw: string;

    if (lineToEdit.text) {
      const textIndex = oldRaw.lastIndexOf(lineToEdit.text);
      if (textIndex !== -1) {
        newRaw = oldRaw.substring(0, textIndex) + newText + oldRaw.substring(textIndex + lineToEdit.text.length);
      } else {
        newRaw = `[${formatTime(lineToEdit.time)}]${newText}`;
      }
    } else {
      newRaw = oldRaw + newText;
    }

    setLrcText(prev => prev.replace(oldRaw, newRaw));
  };

  if (showLanding) {
    return <LandingPage onLaunch={() => setShowLanding(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#E5E5E5] text-black flex flex-col font-sans selection:bg-black selection:text-brat">
      {/* Dynamic Header */}
      <Header mode={mode} setMode={setMode} onGoToLanding={() => setShowLanding(true)} />

      {/* Main Studio Arena */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 md:px-6">
        
        {/* Top visual banner on first load */}
        <div className="mb-6 border-2 border-black bg-white p-5 flex items-start gap-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none">
          <div className="h-10 w-10 shrink-0 border-2 border-black bg-black text-brat flex items-center justify-center rounded-none relative">
            <Sliders className="h-5 w-5 text-brat" />
            <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-brat border border-black" />
          </div>
          <div>
            <h2 className="text-xs font-black uppercase text-black tracking-widest">CREATOR STUDIO</h2>
            <p className="text-xs text-zinc-600 mt-1 leading-relaxed font-semibold font-mono">
              Design viral lyric slides and story video sequences. Customize parameters (on side layout or stacked settings panels) and see instant canvas updates adapted fully for both desktop setups and mobile screen viewpoints.
            </p>
          </div>
        </div>

        {/* Studio Grid split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Controls & Configuration (Left-side, taking 7 cols on desktop) */}
          <div className="col-span-12 lg:col-span-7 space-y-6">
            
            {/* Step 1: LRC Input & File Parser */}
            <LRCEntryPanel
              lrcText={lrcText}
              onChange={setLrcText}
              onFileUpload={handleUploadedFileText}
            />

            {/* Step 2: Custom Interval / Lyric Range Selector */}
            <LyricsSelector
              lines={parsedData.lines}
              errors={parsedData.errors}
              selectedLines={selectedLines}
              setSelectedLines={setSelectedLines}
              selectionMode={selectionMode}
              setSelectionMode={setSelectionMode}
              onLyricEdit={handleLyricEdit}
            />

            {/* Step 3: Typography & Colors customizer */}
            <StyleCustomizer
              settings={settings}
              setSettings={setSettings}
            />

          </div>

          {/* Interactive Live Monitor Preview (Right-side, sticky on desktop, 5 cols) */}
          <div className="col-span-12 lg:col-span-5 lg:sticky lg:top-6 space-y-6">
            
            {/* Live Studio Monitor View with full resolution exports */}
            <PreviewPlayer
              lines={parsedData.lines}
              selectedLines={selectedLines}
              settings={settings}
              mode={mode}
            />

            {/* Floating FAQ Tips Card */}
            <div className="border-2 border-black bg-white p-4 space-y-2 rounded-none shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <h4 className="text-xs font-black text-black flex items-center gap-1.5 uppercase tracking-widest">
                <HelpCircle className="h-3.5 w-3.5 text-black" /> Studio Local Guide
              </h4>
              <p className="text-[11px] text-zinc-650 leading-relaxed font-mono font-bold uppercase">
                100% offline & client-side! Your lyrics, timing offsets, background audio, image frame rendering, and ZIP exports operate completely in-memory inside your local web browser. High throughput without slow server uploads.
              </p>
            </div>

          </div>

        </div>
      </main>

      {/* Minimalist Footer */}
      <footer className="mt-12 py-6 border-t-2 border-black bg-white text-center text-xs text-zinc-850 font-mono font-bold uppercase tracking-wider">
        <p>© 2026 LyricDrop • High-Performance Content Studio.</p>
      </footer>
    </div>
  );
}
