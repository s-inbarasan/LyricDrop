/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { LRCEntryPanel } from './components/LRCEntryPanel';
import { LyricsSelector } from './components/LyricsSelector';
import { StyleCustomizer } from './components/StyleCustomizer';
import { PreviewPlayer } from './components/PreviewPlayer';
import { CreatorMode, StyleSettings, LyricLine } from './types';
import { parseLRC, formatTime } from './utils/lrcParser';
import { Sliders, HelpCircle, Music } from 'lucide-react';
import { SEO } from './components/SEO';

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

function StudioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');
  const mode: CreatorMode = (modeParam === 'video' || modeParam === 'images') ? modeParam : 'video';
  
  const setMode = (newMode: CreatorMode) => {
    setSearchParams({ mode: newMode });
  };

  const [lrcText, setLrcText] = useState<string>(DEFAULT_LRC_CONTENT);
  const [selectedLines, setSelectedLines] = useState<LyricLine[]>([]);
  const [selectionMode, setSelectionMode] = useState<'range' | 'multi'>('range');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [settings, setSettings] = useState<StyleSettings>({
    fontSize: 42,
    fontWeight: 'normal',
    lineSpacing: 1.25,
    textAlign: 'center',
    uppercase: false,
    backgroundColor: '#8ace00',
    textColor: '#000000',
    aspectRatio: '9:16',
    animationType: 'fade-up',
    fontStyle: 'sans',
    letterSpacing: 'tighter',
  });

  const parsedData = useMemo(() => {
    return parseLRC(lrcText);
  }, [lrcText]);

  const handleUploadedFileText = (text: string) => {
    setLrcText(text);
  };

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

  return (
    <div className="min-h-screen bg-[#E5E5E5] text-black flex flex-col font-sans selection:bg-black selection:text-brat">
      <SEO title="Editor" path="/editor" />
      <Header mode={mode} setMode={setMode} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 md:px-6">
        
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          <div className="col-span-12 lg:col-span-7 space-y-6">
            <LRCEntryPanel
              lrcText={lrcText}
              onChange={setLrcText}
              onFileUpload={handleUploadedFileText}
            />

            <LyricsSelector
              lines={parsedData.lines}
              errors={parsedData.errors}
              selectedLines={selectedLines}
              setSelectedLines={setSelectedLines}
              selectionMode={selectionMode}
              setSelectionMode={setSelectionMode}
              onLyricEdit={handleLyricEdit}
            />

            <StyleCustomizer
              settings={settings}
              setSettings={setSettings}
            />
          </div>

          <div className="col-span-12 lg:col-span-5 lg:sticky lg:top-6 space-y-6">
            <PreviewPlayer
              lines={parsedData.lines}
              selectedLines={selectedLines}
              settings={settings}
              mode={mode}
            />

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

      <footer className="mt-12 py-6 border-t-2 border-black bg-white text-center text-xs text-zinc-850 font-mono font-bold uppercase tracking-wider">
        <p>© 2026 LyricDrop • High-Performance Content Studio.</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/editor" element={<StudioPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
