/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Flame, Music } from 'lucide-react';
import { CreatorMode } from '../types';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  mode: CreatorMode;
  setMode: (mode: CreatorMode) => void;
}

export function Header({ mode, setMode }: HeaderProps) {
  const navigate = useNavigate();
  return (
    <header className="border-b-2 border-black bg-white px-6 py-4 z-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        {/* Logo and Branding */}
        <div 
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div className="flex h-9 w-9 rotate-12 items-center justify-center border-2 border-black bg-brat text-black font-black text-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] select-none">
            L
          </div>
          <div>
            <h1 className="font-display text-2xl font-black tracking-tighter uppercase italic text-black select-none group">
              Lyric<span className="text-zinc-700 group-hover:text-brat transition-colors">Drop</span>
            </h1>
            <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-500">
              Search or Paste Lyrics → Pick a Segment → Customize → Export
            </p>
          </div>
        </div>

        {/* Creator Mode Switcher and Version Indicator */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex bg-black p-1 rounded-none">
            <button
              onClick={() => setMode('video')}
              className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                mode === 'video'
                  ? 'bg-brat text-black'
                  : 'text-white hover:bg-zinc-800'
              }`}
            >
              Video Export
            </button>
            <button
              onClick={() => setMode('images')}
              className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                mode === 'images'
                  ? 'bg-brat text-black'
                  : 'text-white hover:bg-zinc-800'
              }`}
            >
              Lyric Slides (ZIP)
            </button>
          </div>
          
          <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest hidden md:inline">
            Version 1.0.4 • Local Web Mode
          </span>
        </div>
      </div>
    </header>
  );
}
