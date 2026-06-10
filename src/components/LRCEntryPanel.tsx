/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Upload, FileText, Check, Search, Music, Clock } from 'lucide-react';

interface LRCEntryPanelProps {
  lrcText: string;
  onChange: (text: string) => void;
  onFileUpload: (text: string) => void;
}

interface SearchResult {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number;
  syncedLyrics: string | null;
  plainLyrics: string | null;
}

export function LRCEntryPanel({ lrcText, onChange, onFileUpload }: LRCEntryPanelProps) {
  const [activeTab, setActiveTab] = useState<'search' | 'paste' | 'upload' | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Search state
  const [trackName, setTrackName] = useState('');
  const [artistName, setArtistName] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [previewId, setPreviewId] = useState<number | null>(null);

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackName.trim()) return;
    setIsSearching(true);
    setSearchError('');
    setSearchResults([]);
    setPreviewId(null);
    try {
      const params = new URLSearchParams();
      params.append('track_name', trackName);
      if (artistName) params.append('artist_name', artistName);
      
      const res = await fetch(`https://lrclib.net/api/search?${params.toString()}`);
      if (!res.ok) throw new Error('Search failed');
      const data = await res.json();
      setSearchResults(data);
    } catch (err) {
      setSearchError('Failed to search lyrics. Try again later.');
    } finally {
      setIsSearching(false);
    }
  };

  const useLyrics = (lyrics: string) => {
    onChange(lyrics);
    setSearchResults([]);
    setTrackName('');
    setArtistName('');
    showSuccessMessage('Lyrics imported successfully! Scroll down to select your segment.');
    setTimeout(() => {
      document.getElementById('lyrics-selector')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        onFileUpload(text);
        showSuccessMessage(`File "${file.name}" loaded successfully!`);
        setTimeout(() => {
          document.getElementById('lyrics-selector')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const showSuccessMessage = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="border-2 border-black bg-white p-4 sm:p-6 rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-black">
      {/* Panel Title */}
      <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h2 className="text-sm font-black uppercase tracking-widest text-black flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center border-2 border-black bg-black text-brat text-xs font-mono font-bold rounded-none">
              1
            </span>
            GET LYRICS
          </h2>
          <p className="text-[11px] font-medium text-zinc-500 uppercase font-mono tracking-tight mt-1.5">
            Select a method to input timestamped .LRC data
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className={`grid grid-cols-1 sm:grid-cols-3 gap-2 ${activeTab ? 'mb-6' : 'mb-0'}`}>
        <button
          onClick={() => setActiveTab('search')}
          className={`flex items-center justify-center gap-2 py-3 text-xs font-black uppercase border-2 transition-all ${
            activeTab === 'search' ? 'border-black bg-brat text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'border-black bg-white text-zinc-500 hover:bg-zinc-100'
          }`}
        >
          <Search className="w-4 h-4" /> Search Online
        </button>
        <button
          onClick={() => setActiveTab('paste')}
          className={`flex items-center justify-center gap-2 py-3 text-xs font-black uppercase border-2 transition-all ${
            activeTab === 'paste' ? 'border-black bg-brat text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'border-black bg-white text-zinc-500 hover:bg-zinc-100'
          }`}
        >
          <FileText className="w-4 h-4" /> Paste Text
        </button>
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex items-center justify-center gap-2 py-3 text-xs font-black uppercase border-2 transition-all ${
            activeTab === 'upload' ? 'border-black bg-brat text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'border-black bg-white text-zinc-500 hover:bg-zinc-100'
          }`}
        >
          <Upload className="w-4 h-4" /> Upload File
        </button>
      </div>

      {/* Tab Content: Search */}
      {activeTab === 'search' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-1 duration-200">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
            <input
              placeholder="Song Name (e.g. Not Like Us)"
              value={trackName}
              onChange={(e) => setTrackName(e.target.value)}
              className="flex-[2] bg-white border-2 border-black px-3 py-2 font-mono text-sm placeholder-zinc-400 focus:outline-none focus:bg-zinc-50 rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              required
            />
            <input
              placeholder="Artist (Optional)"
              value={artistName}
              onChange={(e) => setArtistName(e.target.value)}
              className="flex-1 bg-white border-2 border-black px-3 py-2 font-mono text-sm placeholder-zinc-400 focus:outline-none focus:bg-zinc-50 rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            />
            <button 
              type="submit" 
              disabled={isSearching}
              className="bg-black text-brat px-6 py-2 font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:translate-x-[1px] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-y-[2px] disabled:opacity-50 transition-all cursor-pointer rounded-none"
            >
              {isSearching ? 'Searching...' : 'Search'}
            </button>
          </form>
          
          {searchError && (
            <div className="bg-red-100 text-red-700 border-2 border-red-500 p-2 text-xs font-bold font-mono">
              {searchError}
            </div>
          )}

          {searchResults.length > 0 && (
            <div className="mt-4 border-2 border-black bg-zinc-50 divide-y-2 divide-black max-h-[300px] overflow-y-auto shadow-inner">
              {searchResults.map(result => (
                <div key={result.id} className="p-3 flex flex-col gap-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-black text-sm truncate uppercase">{result.trackName}</div>
                      <div className="text-xs font-mono font-bold text-zinc-600 truncate">{result.artistName} {result.albumName ? `• ${result.albumName}` : ''}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-white px-1 border border-black uppercase text-black">
                          <Clock className="w-3 h-3" /> {formatDuration(result.duration)}
                        </span>
                        {result.syncedLyrics ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-brat px-1 border border-black uppercase text-black">
                            <Check className="w-3 h-3"/> Synced LRC Available
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-zinc-200 px-1 border border-black uppercase text-zinc-500">
                            No Synced Lyrics
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewId(previewId === result.id ? null : result.id)}
                        className="px-3 py-1.5 bg-white border-2 border-black text-[10px] font-black uppercase hover:bg-zinc-100 transition-colors cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none"
                      >
                        {previewId === result.id ? 'Close' : 'Preview'}
                      </button>
                      <button
                        type="button"
                        disabled={!result.syncedLyrics}
                        onClick={() => useLyrics(result.syncedLyrics!)}
                        className="px-3 py-1.5 bg-black text-brat border-2 border-black text-[10px] font-black uppercase hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none"
                      >
                        Use Lyrics
                      </button>
                    </div>
                  </div>
                  
                  {previewId === result.id && (
                    <div className="w-full mt-2 bg-white border-2 border-black p-3 text-[10px] font-mono whitespace-pre-line max-h-48 overflow-y-auto ml-0 sm:ml-4 sm:w-[calc(100%-1rem)] relative shadow-inner">
                      {result.syncedLyrics || result.plainLyrics || 'No lyrics available.'}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Paste Text */}
      {activeTab === 'paste' && (
        <div className="animate-in fade-in slide-in-from-bottom-1 duration-200">
          <textarea
            value={lrcText}
            onChange={(e) => onChange(e.target.value)}
            placeholder={`[00:10.00]I think about it all the time\n[00:14.30]That boy is on my mind\n[00:18.00]Can't stop thinking`}
            className="h-44 w-full border-2 border-black bg-white p-4 font-mono text-sm leading-relaxed text-black placeholder-zinc-400 focus:outline-none focus:bg-zinc-50/50 resize-y rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          />
        </div>
      )}

      {/* Tab Content: Upload File */}
      {activeTab === 'upload' && (
        <div 
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`animate-in fade-in slide-in-from-bottom-1 duration-200 flex flex-col items-center justify-center min-h-[176px] border-4 border-dashed transition-all p-8 text-center ${
            dragActive
              ? 'border-brat bg-brat/10 cursor-alias'
              : 'border-black bg-zinc-50 hover:bg-zinc-100 cursor-pointer'
          }`}
          onClick={triggerFileSelect}
        >
          <Upload className="h-10 w-10 mb-3 text-black" />
          <h3 className="text-sm font-black uppercase mb-1">Drag & Drop .LRC File Here</h3>
          <p className="text-xs font-mono font-bold text-zinc-500 mb-4 opacity-80 uppercase">Or click anywhere to browse device</p>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-none bg-black border-2 border-black hover:bg-zinc-800 px-4 py-2 text-xs font-bold text-brat transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] pointer-events-none"
          >
            <FileText className="h-3.5 w-3.5" />
            SELECT FILE
          </button>
        </div>
      )}

      <input
        type="file"
        accept=".lrc,.txt"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Notification Toast */}
      {successMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-none bg-brat border-2 border-black px-4 py-2 text-sm text-black font-mono font-bold animate-fade-in shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <Check className="h-5 w-5 shrink-0 text-black stroke-[3]" />
          <span>{successMsg}</span>
        </div>
      )}
    </div>
  );
}
