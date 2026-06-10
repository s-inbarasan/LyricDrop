import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Download, Settings, Image as ImageIcon, FileText, ChevronRight, Zap, Monitor, Type, Layers, Frame, Search } from 'lucide-react';

export function LandingPage() {
  useEffect(() => {
    document.title = 'LyricDrop – Create Lyric Videos From Timestamped Lyrics';
  }, []);

  return (
    <div className="min-h-screen bg-[#E5E5E5] text-black flex flex-col font-sans selection:bg-black selection:text-brat">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b-2 border-black bg-brat py-3 px-4 md:px-6 shadow-[0_4px_0_0_rgba(0,0,0,1)] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 rotate-12 items-center justify-center border-2 border-black bg-brat text-black font-black text-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] select-none">
            L
          </div>
          <span className="font-display font-black text-2xl tracking-tighter uppercase italic select-none">
            Lyric<span className="text-zinc-700">Drop</span>
          </span>
        </div>
        <Link
          to="/editor"
          className="text-xs font-black uppercase text-white bg-black px-4 py-2 hover:bg-zinc-800 transition-colors border-2 border-black shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]"
        >
          Editor
        </Link>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-12 md:py-24 space-y-24">
        
        {/* Hero Section */}
        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-black text-brat px-3 py-1 text-xs font-mono font-black uppercase tracking-widest border-2 border-transparent">
            No Sign In Required
          </div>
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-[0.9]">
            Turn timestamped lyrics into creator-ready videos instantly.
          </h1>
          <p className="text-base md:text-lg text-zinc-800 font-medium font-mono leading-relaxed max-w-2xl mx-auto">
            Upload an LRC file or paste timestamped lyrics, customize the design, and export videos or image slides in seconds.
          </p>
          <div className="pt-6">
            <Link
              to="/editor"
              className="group inline-flex items-center justify-center gap-3 bg-black text-brat px-8 py-4 text-lg font-black uppercase tracking-widest border-4 border-black hover:bg-brat hover:text-black transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-[8px] active:translate-y-[8px] active:shadow-none"
            >
              Get Started
              <ChevronRight className="h-6 w-6 stroke-[3]" />
            </Link>
          </div>
        </section>

        {/* Workflow Steps - Cards layout */}
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-2xl font-black uppercase tracking-tighter bg-brat inline-block px-3 py-1 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              How It Works
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
              <div className="h-10 w-10 border-2 border-black bg-black text-brat flex items-center justify-center text-lg font-black font-mono">
                1
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight">Get Lyrics</h3>
              <p className="text-sm font-mono text-zinc-650 leading-relaxed font-semibold">
                Search our built-in lyric database, upload an LRC file, or paste timestamped lyrics directly.
              </p>
              <div className="bg-zinc-100 border-2 border-black p-3 font-mono text-xs text-zinc-500">
                <div className="text-black font-bold">[00:10.00] Hello</div>
                <div className="text-black font-bold">[00:14.00] World</div>
              </div>
              <div className="space-y-1.5 pt-2">
                <span className="text-[9px] font-mono font-black uppercase text-zinc-500 tracking-wider block">
                  Recommended Databases & Guides:
                </span>
                <div className="text-xs font-mono font-bold flex flex-col gap-2">
                  <a href="https://lrclib.net/" target="_blank" rel="noreferrer" className="text-blue-600 hover:text-black underline uppercase">› LRCLIB</a>
                  <a href="https://www.quicklrc.com/resources/how-to-download-synced-lyrics-lrc-file" target="_blank" rel="noreferrer" className="text-blue-600 hover:text-black underline uppercase">› QuickLRC Guide</a>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
              <div className="h-10 w-10 border-2 border-black bg-black text-brat flex items-center justify-center text-lg font-black font-mono">
                2
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight leading-none pt-2">Search / Paste / Upload</h3>
              <p className="text-sm font-mono text-zinc-650 leading-relaxed font-semibold">
                Search online, paste timestamped lyrics directly, or upload an .lrc file into the editor.
              </p>
              <div className="flex items-center justify-center gap-3 py-3 opacity-50">
                <Search className="h-10 w-10 text-black" />
                <span className="font-black text-lg">+</span>
                <FileText className="h-10 w-10 text-black" />
              </div>
            </div>

            {/* Step 3 */}
            <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
              <div className="h-10 w-10 border-2 border-black bg-black text-brat flex items-center justify-center text-lg font-black font-mono">
                3
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight">Select</h3>
              <p className="text-sm font-mono text-zinc-650 leading-relaxed font-semibold">
                Choose any lyric segment. Maximum export duration: 60 seconds.
              </p>
              <div className="border-2 border-black divide-y-2 divide-black overflow-hidden font-mono text-[10px] bg-zinc-50 select-none">
                <div className="flex items-center gap-2 bg-brat p-2 text-black font-black">
                  <div className="h-4 w-4 shrink-0 border-2 border-black bg-black flex items-center justify-center text-brat text-[9px] font-black leading-none">✓</div>
                  <span className="text-zinc-600 font-bold shrink-0">[00:10.00]</span>
                  <span className="truncate">Hello, old friend</span>
                </div>
                <div className="flex items-center gap-2 bg-brat p-2 text-black font-black">
                  <div className="h-4 w-4 shrink-0 border-2 border-black bg-black flex items-center justify-center text-brat text-[9px] font-black leading-none">✓</div>
                  <span className="text-zinc-600 font-bold shrink-0">[00:14.00]</span>
                  <span className="truncate">Talk to you again</span>
                </div>
                <div className="flex items-center gap-2 p-2 text-zinc-400 font-bold">
                  <div className="h-4 w-4 shrink-0 border-2 border-zinc-300 bg-white" />
                  <span className="text-zinc-400 shrink-0">[00:18.00]</span>
                  <span className="truncate">Because a vision list</span>
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4 md:col-span-1 md:col-start-1">
              <div className="h-10 w-10 border-2 border-black bg-black text-brat flex items-center justify-center text-lg font-black font-mono">
                4
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight">Customize</h3>
              <p className="text-sm font-mono text-zinc-650 leading-relaxed font-semibold">
                Adjust background color, typography, aspect ratio, and animation. Changes appear instantly.
              </p>
              <div className="flex flex-wrap gap-2 py-2">
                <span className="px-2 py-1 bg-[#8ace00] text-black border-2 border-black text-xs font-black uppercase">Color</span>
                <span className="px-2 py-1 bg-white text-black border-2 border-black text-xs font-black uppercase">Font</span>
                <span className="px-2 py-1 bg-black text-white border-2 border-black text-xs font-black uppercase">Ratio</span>
              </div>
            </div>

            {/* Step 5 */}
            <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4 md:col-span-2">
              <div className="h-10 w-10 border-2 border-black bg-black text-brat flex items-center justify-center text-lg font-black font-mono">
                5
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight">Export</h3>
              <p className="text-sm font-mono text-zinc-650 leading-relaxed font-semibold">
                Download MP4 video, PNG slides, or a ZIP package containing all generated images. Ready for TikTok, Reels, Shorts, edits, and social media content.
              </p>
              <div className="flex gap-4 pt-2">
                <div className="flex-1 border-2 border-black bg-zinc-100 flex flex-col items-center justify-center p-4">
                  <Play className="h-8 w-8 mb-2" />
                  <span className="text-[10px] font-black uppercase">.MP4 video</span>
                </div>
                <div className="flex-1 border-2 border-black bg-zinc-100 flex flex-col items-center justify-center p-4">
                  <ImageIcon className="h-8 w-8 mb-2" />
                  <span className="text-[10px] font-black uppercase">.PNG slides</span>
                </div>
                <div className="flex-1 border-2 border-black bg-zinc-100 flex flex-col items-center justify-center p-4 hidden sm:flex">
                  <Layers className="h-8 w-8 mb-2" />
                  <span className="text-[10px] font-black uppercase">.ZIP</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Supported Formats & Features */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Formats */}
          <div className="space-y-6">
            <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
              <Frame className="h-5 w-5" /> Supported Formats
            </h3>
            <div className="grid grid-cols-4 gap-3">
              {['9:16', '16:9', '1:1', '4:5'].map(ratio => (
                <div key={ratio} className="border-2 border-black bg-white flex flex-col items-center justify-center aspect-square shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <span className="font-black text-sm">{ratio}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="space-y-6">
            <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
              <Zap className="h-5 w-5" /> Features
            </h3>
            <div className="flex flex-wrap gap-2">
              {[
                '⚡ Fast Browser-Based Processing',
                '🎵 LRC Support',
                '🎬 MP4 Export',
                '🖼 PNG Export',
                '📦 ZIP Export',
                '📱 Mobile Friendly',
                '🎨 BRAT-Inspired Layouts'
              ].map(feat => (
                <span key={feat} className="text-[10px] font-mono font-bold uppercase bg-white border-2 border-black px-2 py-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  {feat}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="text-center py-16 px-4 bg-brat border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4">
            Ready to Drop Your Lyrics?
          </h2>
          <p className="text-sm md:text-base font-mono font-bold uppercase text-zinc-900 mb-8 max-w-lg mx-auto">
            Create lyric videos and slides from timestamped lyrics in seconds.
          </p>
          <Link
            to="/editor"
            className="group inline-flex items-center justify-center gap-3 bg-black text-brat px-8 py-4 text-lg font-black uppercase tracking-widest border-4 border-black transition-all hover:bg-white hover:text-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none"
          >
            Launch LyricDrop
            <ChevronRight className="h-6 w-6 stroke-[3]" />
          </Link>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t-2 border-black bg-white py-8 px-6 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
             <div className="flex h-9 w-9 rotate-12 items-center justify-center border-2 border-black bg-white text-black font-black text-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] select-none">
                L
              </div>
            <span className="font-display text-2xl font-black tracking-tighter uppercase italic select-none">
              Lyric<span className="text-zinc-500">Drop</span>
            </span>
          </div>
          <p className="text-xs font-mono font-bold uppercase text-zinc-500">
            Create lyric videos from timestamped lyrics.
          </p>
        </div>
        <div className="flex gap-6 text-xs font-mono font-bold uppercase">
          <Link to="/editor" className="hover:underline hover:text-brat decoration-2 underline-offset-4">Launch App</Link>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:underline hover:text-brat decoration-2 underline-offset-4">How It Works</button>
        </div>
      </footer>
    </div>
  );
}
