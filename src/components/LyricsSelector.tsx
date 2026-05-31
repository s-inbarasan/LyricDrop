/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { ChevronDown, AlertTriangle, CheckSquare, Layers, Clock, ListChecks, Edit2, Check, X } from 'lucide-react';
import { LyricLine } from '../types';
import { formatTime } from '../utils/lrcParser';

interface LyricsSelectorProps {
  lines: LyricLine[];
  errors: string[];
  selectedLines: LyricLine[];
  setSelectedLines: (lines: LyricLine[]) => void;
  selectionMode: 'range' | 'multi';
  setSelectionMode: (mode: 'range' | 'multi') => void;
  maxSeconds?: number;
  onLyricEdit?: (id: string, newText: string) => void;
}

export function LyricsSelector({
  lines,
  errors,
  selectedLines,
  setSelectedLines,
  selectionMode,
  setSelectionMode,
  maxSeconds = 60,
  onLyricEdit,
}: LyricsSelectorProps) {
  const [startIndex, setStartIndex] = useState<number>(0);
  const [endIndex, setEndIndex] = useState<number>(0);
  const [showDiagnostics, setShowDiagnostics] = useState<boolean>(false);
  
  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Synchronize state when lines change, preserving indices or relative selections where possible
  useEffect(() => {
    if (lines.length > 0) {
      if (selectedLines.length > 0) {
        const remapped = selectedLines
          .map(selLine => {
            const exactMatch = lines.find(l => l.id === selLine.id || (l.text === selLine.text && Math.abs(l.time - selLine.time) < 0.1));
            if (exactMatch) return exactMatch;
            
            const textMatch = lines.find(l => l.text === selLine.text);
            if (textMatch) return textMatch;

            const timeMatch = lines.find(l => Math.abs(l.time - selLine.time) < 0.15);
            if (timeMatch) return timeMatch;

            return null;
          })
          .filter((l): l is LyricLine => l !== null);

        if (remapped.length > 0) {
          setSelectedLines(remapped);
          
          const selectedIndices = remapped
            .map(selLine => lines.findIndex(l => l.id === selLine.id))
            .filter(idx => idx !== -1);
          if (selectedIndices.length > 0) {
            setStartIndex(Math.min(...selectedIndices));
            setEndIndex(Math.max(...selectedIndices));
          }
        } else {
          const fallbackEnd = Math.min(lines.length - 1, 4);
          setStartIndex(0);
          setEndIndex(fallbackEnd);
          setSelectedLines(lines.slice(0, fallbackEnd + 1));
        }
      } else {
        const fallbackEnd = Math.min(lines.length - 1, 4);
        setStartIndex(0);
        setEndIndex(fallbackEnd);
        setSelectedLines(lines.slice(0, fallbackEnd + 1));
      }
    } else {
      setSelectedLines([]);
    }
  }, [lines]);

  // Transition flawlessly when user switches selection modes
  const handleModeSwitch = (newMode: 'range' | 'multi') => {
    if (newMode === selectionMode) return;

    if (newMode === 'range' && lines.length > 0) {
      if (selectedLines.length > 0) {
        const selectedIndices = selectedLines
          .map(selLine => lines.findIndex(l => l.id === selLine.id))
          .filter(idx => idx !== -1);
        
        if (selectedIndices.length > 0) {
          const minIdx = Math.min(...selectedIndices);
          const maxIdx = Math.max(...selectedIndices);
          setStartIndex(minIdx);
          setEndIndex(maxIdx);
          setSelectedLines(lines.slice(minIdx, maxIdx + 1));
        } else {
          const fallbackEnd = Math.min(lines.length - 1, 4);
          setStartIndex(0);
          setEndIndex(fallbackEnd);
          setSelectedLines(lines.slice(0, fallbackEnd + 1));
        }
      } else {
        const fallbackEnd = Math.min(lines.length - 1, 4);
        setStartIndex(0);
        setEndIndex(fallbackEnd);
        setSelectedLines(lines.slice(0, fallbackEnd + 1));
      }
    }
    // Clicking multi mode keeps the exact current selection layout intact!
    setSelectionMode(newMode);
  };

  // Handle Range Selection change
  const handleRangeChange = (startIdx: number, endIdx: number) => {
    let s = startIdx;
    let e = endIdx;
    if (s > e) {
      const temp = s;
      s = e;
      e = temp;
    }
    setStartIndex(s);
    setEndIndex(e);
    setSelectedLines(lines.slice(s, e + 1));
  };

  // Handle individual Line check/uncheck in multi-select mode
  const handleLineToggle = (line: LyricLine) => {
    if (selectedLines.some((l) => l.id === line.id)) {
      setSelectedLines(selectedLines.filter((l) => l.id !== line.id));
    } else {
      const newSelections = [...selectedLines, line].sort((a, b) => a.time - b.time);
      setSelectedLines(newSelections);
    }
  };

  // Compute timing statistics
  const getTimingStats = () => {
    if (selectedLines.length === 0) return { duration: 0, isExceeded: false };

    const firstTime = selectedLines[0].time;
    const lastLineIndex = lines.findIndex((l) => l.id === selectedLines[selectedLines.length - 1].id);
    
    let lastTime = selectedLines[selectedLines.length - 1].time;
    // Buffer calculation: The lyric line displays until either:
    // 1. The next lyric begins
    // 2. Or if it's the last lyric, we add a default on-screen display duration of 4 seconds
    let lineDurationBuffer = 4.0;
    if (lastLineIndex !== -1 && lastLineIndex < lines.length - 1) {
      const nextTime = lines[lastLineIndex + 1].time;
      const calculatedGap = nextTime - lastTime;
      // Cap gap between 1.5s to 8s for realistic timing
      lineDurationBuffer = Math.max(1.5, Math.min(8.0, calculatedGap));
    }

    const totalDuration = lastTime - firstTime + lineDurationBuffer;
    const isExceeded = totalDuration > maxSeconds;

    return {
      duration: Math.round(totalDuration * 100) / 100,
      isExceeded,
    };
  };

  const { duration: totalDuration, isExceeded: isDurationExceeded } = getTimingStats();

  if (lines.length === 0) {
    return (
      <div className="border-2 border-black bg-zinc-50 p-10 text-center rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-black">
        <Layers className="mx-auto h-10 w-10 text-zinc-400 stroke-[2] mb-3" />
        <h3 className="text-sm font-black uppercase tracking-widest text-black">No lyrics loaded</h3>
        <p className="text-xs text-zinc-600 mt-2 max-w-sm mx-auto font-medium font-mono uppercase">
          Write or paste timestamped LRC lyrics in the input box above to trigger parsing automatically.
        </p>
      </div>
    );
  }

  return (
    <div id="lyrics-selector" className="border-2 border-black bg-white p-6 rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-black">
      {/* Title Header */}
      <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h2 className="text-sm font-black uppercase tracking-widest text-black flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center border-2 border-black bg-black text-brat text-xs font-mono font-bold rounded-none">
              2
            </span>
            SELECT LYRICS RANGE
          </h2>
          <p className="text-[11px] font-medium text-zinc-500 uppercase font-mono tracking-tight mt-1.5">
            Pick the lines of text to render in your clip or slides.
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex bg-black p-0.5 border-2 border-black rounded-none self-start">
          <button
            type="button"
            onClick={() => handleModeSwitch('range')}
            className={`px-3 py-1 text-[10px] font-black uppercase transition-colors rounded-none cursor-pointer ${
              selectionMode === 'range'
                ? 'bg-brat text-black'
                : 'text-white hover:bg-zinc-800'
            }`}
          >
            Interval
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('multi')}
            className={`px-3 py-1 text-[10px] font-black uppercase transition-colors rounded-none cursor-pointer ${
              selectionMode === 'multi'
                ? 'bg-brat text-black'
                : 'text-white hover:bg-zinc-800'
            }`}
          >
            Checklist
          </button>
        </div>
      </div>



      {/* Diagnostics / Parsing Warnings if exists */}
      {errors.length > 0 && (
        <div className="mb-4 bg-yellow-50 border-2 border-black p-3 text-black rounded-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-yellow-700">
              <AlertTriangle className="h-4 w-4 shrink-0 text-black" />
              <span>Parser warnings ({errors.length})</span>
            </div>
            <button
              onClick={() => setShowDiagnostics(!showDiagnostics)}
              className="text-[10px] font-bold font-mono text-black underline cursor-pointer"
            >
              {showDiagnostics ? 'HIDE DETAILS' : 'SHOW DETAILS'}
            </button>
          </div>
          {showDiagnostics && (
            <ul className="mt-2 space-y-1 pl-4 list-disc text-[10px] font-mono text-zinc-700 max-h-24 overflow-y-auto bg-white border border-black p-2">
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Quick Interval Picker for range selection */}
      {selectionMode === 'range' && (
        <div className="mb-4 grid grid-cols-2 gap-4 bg-zinc-100 border-2 border-black p-4 rounded-none">
          <div>
            <label className="text-[10px] font-bold font-mono text-zinc-700 uppercase tracking-wider block mb-1">
              Start Lyric
            </label>
            <div className="relative border-2 border-black bg-white rounded-none">
              <select
                value={startIndex}
                onChange={(e) => handleRangeChange(parseInt(e.target.value, 10), endIndex)}
                className="w-full appearance-none bg-white px-3 py-2 text-xs font-bold text-black border-0 focus:outline-none focus:bg-zinc-50 cursor-pointer font-mono rounded-none"
              >
                {lines.map((line, idx) => (
                  <option key={line.id} value={idx}>
                    [{formatTime(line.time)}] {line.text.substring(0, 26)}{line.text.length > 26 ? '...' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-black pointer-events-none stroke-[2.5]" />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold font-mono text-zinc-700 uppercase tracking-wider block mb-1">
              End Lyric
            </label>
            <div className="relative border-2 border-black bg-white rounded-none">
              <select
                value={endIndex}
                onChange={(e) => handleRangeChange(startIndex, parseInt(e.target.value, 10))}
                className="w-full appearance-none bg-white px-3 py-2 text-xs font-bold text-black border-0 focus:outline-none focus:bg-zinc-50 cursor-pointer font-mono rounded-none"
              >
                {lines.map((line, idx) => (
                  <option key={line.id} value={idx}>
                    [{formatTime(line.time)}] {line.text.substring(0, 26)}{line.text.length > 26 ? '...' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-black pointer-events-none stroke-[2.5]" />
            </div>
          </div>
        </div>
      )}

      {/* Structured List of lyrics with thick border */}
      <div className="max-h-60 overflow-y-auto border-2 border-black bg-white p-0.5 rounded-none divide-y divide-black">
        {lines.map((line, idx) => {
          const isSelected = selectedLines.some((l) => l.id === line.id);
          const isInRange =
            selectionMode === 'range' &&
            idx >= Math.min(startIndex, endIndex) &&
            idx <= Math.max(startIndex, endIndex);

          const activeHighlight = selectionMode === 'range' ? isInRange : isSelected;

          return (
            <div
              key={line.id}
              onClick={() => {
                if (selectionMode === 'multi') {
                  handleLineToggle(line);
                } else {
                  if (idx <= endIndex) {
                    handleRangeChange(idx, endIndex);
                  } else {
                    handleRangeChange(startIndex, idx);
                  }
                }
              }}
              className={`flex items-center gap-3 px-3 py-2 text-xs transition-all cursor-pointer ${
                activeHighlight
                  ? 'bg-brat/20 text-black border-l-4 border-black'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-black'
              }`}
            >
              {selectionMode === 'multi' ? (
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => {}} // handled by row click
                  className="rounded-none border-2 border-black bg-white text-black focus:ring-0 h-4 w-4 cursor-pointer accent-black"
                />
              ) : (
                <div
                  className={`h-2.5 w-2.5 rounded-none border border-black ${
                    activeHighlight ? 'bg-black' : 'bg-white'
                  } transition-all`}
                />
              )}

              {/* Timestamp tag */}
              <span className={`font-mono text-[10px] shrink-0 font-bold ${activeHighlight ? 'text-black' : 'text-zinc-400'}`}>
                {formatTime(line.time)}
              </span>

              {/* Lyric Text or Edit Mode */}
              {editingId === line.id ? (
                <div className="flex-1 flex items-center min-w-0" onClick={(e) => e.stopPropagation()}>
                  {confirmingId === line.id ? (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 w-full bg-orange-50 border border-orange-200 p-1">
                      <span className="text-[10px] font-bold uppercase shrink-0 text-orange-600">Save changes?</span>
                      <div className="flex gap-1 sm:ml-auto">
                        <button 
                          onClick={(e) => { e.stopPropagation(); onLyricEdit?.(line.id, editValue); setEditingId(null); setConfirmingId(null); }}
                          className="bg-black text-white px-2 py-0.5 text-[10px] font-bold uppercase hover:bg-zinc-800 transition-colors"
                        >
                          Yes
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setConfirmingId(null); }}
                          className="bg-zinc-200 text-black px-2 py-0.5 text-[10px] font-bold uppercase hover:bg-zinc-300 transition-colors"
                        >
                          No
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 flex-1 w-full relative">
                      <input 
                        ref={inputRef}
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') setConfirmingId(line.id); if (e.key === 'Escape') setEditingId(null); }}
                        className="flex-1 border border-black bg-white px-2 py-1 text-xs font-bold leading-relaxed tracking-tight min-w-0 focus:outline-none focus:ring-1 focus:ring-brat"
                      />
                      <button 
                        onClick={(e) => { e.stopPropagation(); setConfirmingId(line.id); }}
                        className="p-1 text-emerald-600 hover:text-white hover:bg-emerald-600 shrink-0 transition-colors border border-transparent hover:border-black"
                        title="Save"
                      >
                        <Check className="h-4 w-4 stroke-[3]" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setEditingId(null); }}
                        className="p-1 text-zinc-500 hover:text-white hover:bg-red-600 shrink-0 transition-colors border border-transparent hover:border-black"
                        title="Cancel"
                      >
                        <X className="h-4 w-4 stroke-[3]" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex items-start justify-between min-w-0 group gap-2 py-0.5">
                  <span className={`block whitespace-normal break-words flex-1 min-w-0 pr-2 leading-relaxed font-bold tracking-tight uppercase ${activeHighlight ? 'text-black' : 'text-zinc-750'}`}>
                    {line.text || <span className="italic text-zinc-400 font-medium">[Instrumental]</span>}
                  </span>
                  {onLyricEdit && (
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingId(line.id); setEditValue(line.text); setConfirmingId(null); setTimeout(() => inputRef.current?.focus(), 50); }}
                      className="p-1.5 text-zinc-500 hover:text-black hover:bg-brat transition-all shrink-0 border border-zinc-300 hover:border-black bg-white/80 self-start mt-0.5 shadow-[1px_1px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none"
                      title="Edit line"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Timing Stats Bar */}
      <div className="mt-4 flex flex-col sm:flex-row justify-between items-center bg-zinc-100 border-2 border-black p-4 rounded-none gap-3 text-black">
        <div className="flex items-center gap-3">
          <Clock className={`h-5 w-5 ${isDurationExceeded ? 'text-red-600' : 'text-black'} stroke-[2.5]`} />
          <div>
            <div className="text-[9px] uppercase font-bold font-mono text-zinc-650">DURATION METERS</div>
            <div className="text-base font-black text-black flex items-center gap-2 mt-0.5">
              <span className={isDurationExceeded ? 'text-red-600 underline decoration-wavy' : 'text-black'}>
                {totalDuration} SECONDS
              </span>
              <span className="text-[10px] font-mono font-bold text-zinc-500">({selectedLines.length} SLIDES)</span>
            </div>
          </div>
        </div>

        {/* Dynamic validation warnings */}
        {isDurationExceeded ? (
          <div className="flex items-center gap-1.5 bg-red-100 border-2 border-red-600 px-3 py-1 text-[10px] text-red-700 font-black uppercase rounded-none">
            <AlertTriangle className="h-3 w-3 shrink-0" />
            <span>Range Limit Exceeded</span>
          </div>
        ) : selectedLines.length === 0 ? (
          <div className="text-[10px] text-orange-750 font-black uppercase bg-orange-50 border-2 border-orange-500 px-3 py-1 rounded-none">
            Choose at least 1 row
          </div>
        ) : (
          <div className="text-[10px] text-emerald-800 font-black uppercase bg-emerald-100 border-2 border-emerald-600 px-3 py-1 rounded-none">
            Timing verified
          </div>
        )}
      </div>

      {/* Warnings & Notices */}
      {isDurationExceeded && (
        <div className="mt-3 text-[11px] font-mono p-3 bg-red-100 border-2 border-black text-red-800 rounded-none leading-snug font-bold">
          ⚠️ <span>Selected lyrics exceed the maximum 60-second duration.</span> Please shrink your selected range intervals to re-enable export modes.
        </div>
      )}
    </div>
  );
}
