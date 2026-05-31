/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, RotateCw, Download, Video, CheckCircle, AlertCircle, RefreshCw, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { LyricLine, StyleSettings, CreatorMode } from '../types';
import { drawLyricFrame } from '../utils/canvasRenderer';
import { formatTime } from '../utils/lrcParser';
import JSZip from 'jszip';
import * as Mp4Muxer from 'mp4-muxer';

interface PreviewPlayerProps {
  lines: LyricLine[]; // full list
  selectedLines: LyricLine[]; // selected sub-range list
  settings: StyleSettings;
  mode: CreatorMode;
}

export function PreviewPlayer({ lines, selectedLines, settings, mode }: PreviewPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playheadRef = useRef<number>(0); // active relative time in seconds
  const animationFrameId = useRef<number | null>(null);
  const lastTickTime = useRef<number | null>(null);

  // Player State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [totalClientDuration, setTotalClientDuration] = useState<number>(0);

  // Slide Index state for images mode
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);

  // Keep activeSlideIndex bounded when selections change
  useEffect(() => {
    if (activeSlideIndex >= selectedLines.length) {
      setActiveSlideIndex(Math.max(0, selectedLines.length - 1));
    }
  }, [selectedLines, activeSlideIndex]);
  
  // Compiling / Exporting state
  const [exportRes, setExportRes] = useState<string>('1080');
  const [exportFps, setExportFps] = useState<number>(30);
  const [exportMode, setExportMode] = useState<string>('high');
  const [isExportingVideo, setIsExportingVideo] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportStatusText, setExportStatusText] = useState<string>('');
  const [isExportingZip, setIsExportingZip] = useState<boolean>(false);
  const [zipProgress, setZipProgress] = useState<number>(0);
  const [modalFeedback, setModalFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Compute boundaries for playback
  const rangeStartSecond = selectedLines.length > 0 ? selectedLines[0].time : 0;

  // Track the duration buffer of the last line
  const getLastLineDurationBuffer = () => {
    if (selectedLines.length === 0) return 4.0;
    const lastLine = selectedLines[selectedLines.length - 1];
    const lastIdxInAll = lines.findIndex((l) => l.id === lastLine.id);
    if (lastIdxInAll !== -1 && lastIdxInAll < lines.length - 1) {
      const nextTime = lines[lastIdxInAll + 1].time;
      return Math.max(1.5, Math.min(8.0, nextTime - lastLine.time));
    }
    return 4.0;
  };

  const currentBufferSec = getLastLineDurationBuffer();
  const calculatedDuration = selectedLines.length > 0
    ? (selectedLines[selectedLines.length - 1].time - selectedLines[0].time + currentBufferSec)
    : 0;

  // Keep total duration reactive
  useEffect(() => {
    setTotalClientDuration(calculatedDuration);
    playheadRef.current = 0;
    setCurrentTime(0);
    setIsPlaying(false);
  }, [selectedLines, calculatedDuration]);

  // Find currently active lyric line text at specific seconds
  const getActiveLyricAtTime = (secs: number) => {
    if (selectedLines.length === 0) return '';
    
    // Absolute time
    const absoluteTime = rangeStartSecond + secs;

    // Filter lines that are <= current absolute time
    const pastOrCurrentLines = selectedLines.filter((l) => l.time <= absoluteTime);
    if (pastOrCurrentLines.length === 0) {
      // If time is before the first selected lyric, show first selected lyric or empty
      return selectedLines[0].text;
    }

    const currentLine = pastOrCurrentLines[pastOrCurrentLines.length - 1];
    return currentLine.text;
  };

  // Find animation progress of current lyric
  const getAnimationProgressAtTime = (secs: number) => {
    if (selectedLines.length === 0 || settings.animationType === 'none') return 1.0;

    const absoluteTime = rangeStartSecond + secs;
    const pastOrCurrentLines = selectedLines.filter((l) => l.time <= absoluteTime);
    if (pastOrCurrentLines.length === 0) return 1.0;

    const currentLine = pastOrCurrentLines[pastOrCurrentLines.length - 1];
    const timeSinceLyricStarted = absoluteTime - currentLine.time;
    
    // Smooth 500ms transition using easeOutCubic curve for organic feel
    const transitionDuration = 0.5;
    if (timeSinceLyricStarted <= 0) return 0.0;
    if (timeSinceLyricStarted >= transitionDuration) return 1.0;

    const rawProgress = timeSinceLyricStarted / transitionDuration;
    // Cubic Ease-Out
    return 1 - Math.pow(1 - rawProgress, 3);
  };

  // Dynamic Canvas dimensions mapping
  const getCanvasDimensions = () => {
    switch (settings.aspectRatio) {
      case '16:9':
        return { width: 960, height: 540 };
      case '1:1':
        return { width: 720, height: 720 };
      case '4:5':
        return { width: 576, height: 720 };
      case '9:16':
      default:
        return { width: 540, height: 960 };
    }
  };

  const { width: canvasWidth, height: canvasHeight } = getCanvasDimensions();

  // Render Frame on the Canvas
  const triggerRender = (secs: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (mode === 'images') {
      if (selectedLines.length === 0) {
        drawLyricFrame(ctx, canvasWidth, canvasHeight, '', settings, 1.0);
        return;
      }
      const idx = Math.min(activeSlideIndex, selectedLines.length - 1);
      const activeLine = selectedLines[idx];
      drawLyricFrame(ctx, canvasWidth, canvasHeight, activeLine ? activeLine.text : '', settings, 1.0);
    } else {
      // Clear and draw
      const text = getActiveLyricAtTime(secs);
      const progress = getAnimationProgressAtTime(secs);
      drawLyricFrame(ctx, canvasWidth, canvasHeight, text, settings, progress);
    }
  };

  // Force re-render once fonts are fully downloaded / available in browser
  useEffect(() => {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        triggerRender(currentTime);
      });
    }
  }, []);

  // Re-render immediately when settings, selections, or sizing changes
  useEffect(() => {
    triggerRender(currentTime);
  }, [settings, selectedLines, currentTime, canvasWidth, canvasHeight, activeSlideIndex, mode]);

  // SINGLE SLIDE DOWNLOAD (PNG)
  const handleDownloadSingleSlide = () => {
    if (selectedLines.length === 0) return;
    const idx = Math.min(activeSlideIndex, selectedLines.length - 1);
    const line = selectedLines[idx];
    if (!line) return;

    try {
      // Determine target resolution based on ratio and exportRes selector
      let exportWidth = 1080;
      let exportHeight = 1920; 
      
      const resFactor = exportRes === '1080' ? 1 : (exportRes === '720' ? 0.666 : 0.444);
      
      if (settings.aspectRatio === '16:9') {
        exportWidth = Math.round(1920 * resFactor);
        exportHeight = Math.round(1080 * resFactor);
      } else if (settings.aspectRatio === '1:1') {
        exportWidth = Math.round(1080 * resFactor);
        exportHeight = Math.round(1080 * resFactor);
      } else if (settings.aspectRatio === '4:5') {
        exportWidth = Math.round(1080 * resFactor);
        exportHeight = Math.round(1350 * resFactor);
      } else {
        exportWidth = Math.round(1080 * resFactor);
        exportHeight = Math.round(1920 * resFactor);
      }

      // Ensure dimensions are even
      exportWidth = exportWidth % 2 === 0 ? exportWidth : exportWidth - 1;
      exportHeight = exportHeight % 2 === 0 ? exportHeight : exportHeight - 1;

      const offlineCanvas = document.createElement('canvas');
      offlineCanvas.width = exportWidth;
      offlineCanvas.height = exportHeight;
      const offlineCtx = offlineCanvas.getContext('2d');

      if (!offlineCtx) {
        throw new Error('Could not instantiate canvas context');
      }

      // Render the frame at full progress
      drawLyricFrame(offlineCtx, exportWidth, exportHeight, line.text, settings, 1.0);
      
      const dataURL = offlineCanvas.toDataURL('image/png');
      
      const link = document.createElement('a');
      link.href = dataURL;
      const timestampSlug = formatTime(line.time).replace(':', '-').replace('.', '-');
      const textSlug = line.text
        ? line.text.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_')
        : `blank_${idx}`;
      link.download = `Slide_${idx + 1}_[${timestampSlug}]_${textSlug}.png`;
      link.click();
    } catch (err: any) {
      setModalFeedback({
        type: 'error',
        message: err?.message || 'Failed generating single slide image.',
      });
    }
  };

  // Handle Playback Loop
  useEffect(() => {
    if (isPlaying) {
      lastTickTime.current = performance.now();
      
      const updateFrame = (nowTime: number) => {
        if (!isPlaying || lastTickTime.current === null) return;
        
        const delta = (nowTime - lastTickTime.current) / 1000;
        lastTickTime.current = nowTime;

        playheadRef.current += delta;
        
        if (playheadRef.current >= totalClientDuration) {
          playheadRef.current = 0; // loop back or pause
          setCurrentTime(0);
          setIsPlaying(false);
          triggerRender(0);
          return;
        }

        setCurrentTime(playheadRef.current);
        triggerRender(playheadRef.current);
        animationFrameId.current = requestAnimationFrame(updateFrame);
      };

      animationFrameId.current = requestAnimationFrame(updateFrame);
    } else {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      lastTickTime.current = null;
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPlaying, totalClientDuration, settings, selectedLines]);

  // Playback Buttons Controls
  const handlePlayPause = () => {
    if (selectedLines.length === 0) return;
    setIsPlaying(!isPlaying);
  };

  const handleStopReset = () => {
    setIsPlaying(false);
    playheadRef.current = 0;
    setCurrentTime(0);
    triggerRender(0);
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (totalClientDuration === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const seekTime = percentage * totalClientDuration;
    
    playheadRef.current = seekTime;
    setCurrentTime(seekTime);
    triggerRender(seekTime);
  };

  // ASPECT RATIO SIZE CALCULATORS FOR PREVIEW DISP
  const getAspectRatioClasses = () => {
    switch (settings.aspectRatio) {
      case '16:9':
        return 'aspect-video w-full max-w-lg';
      case '1:1':
        return 'aspect-square w-full max-w-xs';
      case '4:5':
        return 'aspect-[4/5] w-full max-w-[280px]';
      case '9:16':
      default:
        return 'aspect-[9/16] w-full max-w-[230px]';
    }
  };

  // EXPORT 1: PNG SLIDES (ZIP)
  const handleExportZip = async () => {
    if (selectedLines.length === 0) return;
    setIsExportingZip(true);
    setZipProgress(0);

    try {
      const zip = new JSZip();
      
      // Determine target resolution based on ratio and exportRes selector
      let exportWidth = 1080;
      let exportHeight = 1920; 
      
      const resFactor = exportRes === '1080' ? 1 : (exportRes === '720' ? 0.666 : 0.444);
      
      if (settings.aspectRatio === '16:9') {
        exportWidth = Math.round(1920 * resFactor);
        exportHeight = Math.round(1080 * resFactor);
      } else if (settings.aspectRatio === '1:1') {
        exportWidth = Math.round(1080 * resFactor);
        exportHeight = Math.round(1080 * resFactor);
      } else if (settings.aspectRatio === '4:5') {
        exportWidth = Math.round(1080 * resFactor);
        exportHeight = Math.round(1350 * resFactor);
      } else {
        exportWidth = Math.round(1080 * resFactor);
        exportHeight = Math.round(1920 * resFactor);
      }

      // Ensure dimensions are even
      exportWidth = exportWidth % 2 === 0 ? exportWidth : exportWidth - 1;
      exportHeight = exportHeight % 2 === 0 ? exportHeight : exportHeight - 1;

      const offlineCanvas = document.createElement('canvas');
      offlineCanvas.width = exportWidth;
      offlineCanvas.height = exportHeight;
      const offlineCtx = offlineCanvas.getContext('2d');

      if (!offlineCtx) {
        throw new Error('Could not instantiate canvas context');
      }

      for (let i = 0; i < selectedLines.length; i++) {
        const line = selectedLines[i];
        
        drawLyricFrame(offlineCtx, exportWidth, exportHeight, line.text, settings, 1.0);
        
        const dataURL = offlineCanvas.toDataURL('image/png');
        const base64Data = dataURL.replace(/^data:image\/(png|jpg);base64,/, "");
        
        const timestampSlug = formatTime(line.time).replace(':', '-').replace('.', '-');
        const textSlug = line.text
          ? line.text.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_')
          : `blank_${i}`;
          
        zip.file(`${(i + 1).toString().padStart(2, '0')}_[${timestampSlug}]_${textSlug}.png`, base64Data, { base64: true });
        
        setZipProgress(Math.round(((i + 1) / selectedLines.length) * 100));
        await new Promise((r) => setTimeout(r, 60));
      }

      setZipProgress(100);
      const content = await zip.generateAsync({ type: 'blob' });
      
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `LyricDrop_Slides_${Date.now()}.zip`;
      link.click();

      setModalFeedback({
        type: 'success',
        message: `Successfully bundled and downloaded ${selectedLines.length} slides inside a high-resolution ZIP archive!`,
      });
    } catch (err: any) {
      setModalFeedback({
        type: 'error',
        message: err?.message || 'Failed generating your ZIP files.',
      });
    } finally {
      setIsExportingZip(false);
    }
  };

  // EXPORT 2: VIDEO COMPILING (CANVAS RECORDER)
  const handleExportVideo = async () => {
    if (selectedLines.length === 0) return;
    
    if (totalClientDuration > 60) {
      setModalFeedback({
        type: 'error',
        message: 'Selected lyrics exceed the maximum 60-second limit allowed.',
      });
      return;
    }

    if (!('VideoEncoder' in window)) {
       setModalFeedback({
         type: 'error',
         message: 'Your browser is critically outdated. Please use a modern browser (Chrome 94+, Edge, Safari 16.4+) to encode stable timeline video.'
       });
       return;
    }

    setIsPlaying(false);
    setIsExportingVideo(true);
    setExportProgress(0);
    setExportStatusText('Initializing offline VideoEncoder...');

    try {
      let exportWidth = 1080;
      let exportHeight = 1920; 
      
      const resFactor = exportRes === '1080' ? 1 : (exportRes === '720' ? 0.666 : 0.444);
      
      if (settings.aspectRatio === '16:9') {
        exportWidth = Math.round(1920 * resFactor);
        exportHeight = Math.round(1080 * resFactor);
      } else if (settings.aspectRatio === '1:1') {
        exportWidth = Math.round(1080 * resFactor);
        exportHeight = Math.round(1080 * resFactor);
      } else if (settings.aspectRatio === '4:5') {
        exportWidth = Math.round(1080 * resFactor);
        exportHeight = Math.round(1350 * resFactor);
      } else {
        exportWidth = Math.round(1080 * resFactor);
        exportHeight = Math.round(1920 * resFactor);
      }

      // Ensure dimensions are even (required by h264 encoder)
      exportWidth = exportWidth % 2 === 0 ? exportWidth : exportWidth - 1;
      exportHeight = exportHeight % 2 === 0 ? exportHeight : exportHeight - 1;

      const recordCanvas = document.createElement('canvas');
      recordCanvas.width = exportWidth;
      recordCanvas.height = exportHeight;
      const recordCtx = recordCanvas.getContext('2d', { alpha: false });
      if (!recordCtx) throw new Error('Could not resolve canvas context');

      drawLyricFrame(recordCtx, exportWidth, exportHeight, getActiveLyricAtTime(0), settings, 0);

      const targetFps = exportFps;
      const totalFrames = Math.max(10, Math.ceil(totalClientDuration * targetFps));
      
      let bitrate = 5_000_000;
      if (exportMode === 'high') bitrate = 8_000_000;
      else if (exportMode === 'fast') bitrate = 2_500_000;

      let muxer = new Mp4Muxer.Muxer({
        target: new Mp4Muxer.ArrayBufferTarget(),
        video: {
          codec: 'avc',
          width: exportWidth,
          height: exportHeight
        },
        fastStart: 'in-memory',
        firstTimestampBehavior: 'offset'
      });

      let videoEncoder = new window.VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta as any),
        error: (e) => {
          console.error("VideoEncoder Error:", e);
          setModalFeedback({ type: 'error', message: 'Video encoding failed: ' + e.message });
        }
      });

      // Encode using High or Main profile to support 1080p (Level 4.2)
      const encoderConfig: VideoEncoderConfig = {
        codec: 'avc1.4D002A', // Main profile, Level 4.2
        width: exportWidth,
        height: exportHeight,
        bitrate: bitrate,
        framerate: targetFps,
      };

      try {
          const support = await window.VideoEncoder.isConfigSupported(encoderConfig);
          if (support.supported) {
              videoEncoder.configure(encoderConfig);
          } else {
              videoEncoder.configure({ ...encoderConfig, codec: 'avc1.42002A' }); // fallback to Baseline profile, Level 4.2
          }
      } catch (e) {
          videoEncoder.configure({ ...encoderConfig, codec: 'avc1.42002A' }); // fallback
      }

      for (let frameNum = 0; frameNum <= totalFrames; frameNum++) {
        // Backpressure check: Ensure we do not overflow the encoder queue!
        while (videoEncoder.encodeQueueSize > 5) {
            await new Promise(r => setTimeout(r, 10));
        }

        // Yield occasionally to prevent UI freezing
        if (frameNum % 15 === 0) {
            const pct = Math.min(99, Math.round((frameNum / totalFrames) * 100));
            setExportProgress(pct);
            setExportStatusText(`Rendering frame ${frameNum}/${totalFrames} (${pct}%)`);
            await new Promise(r => setTimeout(r, 0));
        }

        const frameSec = frameNum / targetFps;
        
        const text = getActiveLyricAtTime(frameSec);
        const transitionProgress = getAnimationProgressAtTime(frameSec);
        
        drawLyricFrame(recordCtx, exportWidth, exportHeight, text, settings, transitionProgress);

        const timestampMicro = Math.round((frameNum * 1000000) / targetFps);
        const durationMicro = Math.round(1000000 / targetFps);

        let videoFrame = new window.VideoFrame(recordCanvas, {
            timestamp: timestampMicro,
            duration: durationMicro
        });
        
        const isKeyFrame = frameNum % (targetFps * 2) === 0;
        videoEncoder.encode(videoFrame, { keyFrame: isKeyFrame });
        videoFrame.close();
      }

      setExportStatusText('Finalizing video container...');
      setExportProgress(100);

      await videoEncoder.flush();
      muxer.finalize();
      
      let buffer = muxer.target.buffer;
      let blob = new Blob([buffer], { type: 'video/mp4' });
      
      const videoURL = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = videoURL;
      a.download = `LyricDrop_${exportRes}p_${Date.now()}.mp4`;
      a.click();

      setModalFeedback({
        type: 'success',
        message: 'Your lyric video has been generated seamlessly and perfectly synced!',
      });
    } catch (error: any) {
      console.error(error);
      setModalFeedback({
        type: 'error',
        message: error?.message || 'Encoder failed. Please double check browser limitations.',
      });
    } finally {
      setIsExportingVideo(false);
    }
  };

  return (
    <div className="border-2 border-black bg-white p-6 rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-black flex flex-col items-center">
      
      {/* Title */}
      <div className="w-full text-left mb-4">
        <h2 className="text-sm font-black uppercase tracking-widest text-black flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center border-2 border-black bg-black text-brat text-xs font-mono font-bold rounded-none">
            4
          </span>
          STUDIO PREVIEW
        </h2>
        <p className="text-[11px] font-medium text-zinc-500 uppercase font-mono tracking-tight mt-1.5">
          Play preview instantly or render into your chosen social aspect ratio.
        </p>
      </div>

      {/* Main Canvas Frame Container */}
      <div className="w-full bg-zinc-100 rounded-none border-2 border-black p-4 flex items-center justify-center relative min-h-[380px]">
        {/* Dynamic Aspect Ratio Shield with flat double border */}
        <div className={`relative flex items-center justify-center overflow-hidden rounded-none border-2 border-black bg-black shadow-none transition-all duration-300 ${getAspectRatioClasses()}`}>
          <canvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            className="w-full h-full object-contain cursor-pointer"
            onClick={mode === 'video' ? handlePlayPause : undefined}
          />

          {/* Gritty screen overlay */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px]" />
          
          {/* Pause Indicator overlay */}
          {mode === 'video' && !isPlaying && selectedLines.length > 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none transition-all">
              <div className="h-14 w-14 rounded-none border-2 border-black bg-brat flex items-center justify-center text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] pointer-events-auto cursor-pointer" onClick={handlePlayPause}>
                <Play className="h-6 w-6 fill-current ml-0.5" />
              </div>
            </div>
          )}
        </div>
      </div>

      {mode === 'video' ? (
        <>
          {/* Playback Controls & Timings */}
          <div className="w-full mt-4 space-y-3">
            {/* Progress Bar & Seek */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-bold font-mono text-zinc-650 uppercase">
                <span>Progress timeline</span>
                <span className="text-black font-black">
                  {formatTime(currentTime)} / {formatTime(totalClientDuration)}
                </span>
              </div>

              <div
                onClick={handleProgressBarClick}
                className="w-full h-3 rounded-none bg-white border-2 border-black cursor-pointer overflow-hidden relative group"
              >
                <div
                  className="h-full bg-black transition-all duration-75"
                  style={{ width: `${totalClientDuration > 0 ? (currentTime / totalClientDuration) * 100 : 0}%` }}
                />
                {/* Grabber indicator */}
                <div
                  className="absolute top-0 bottom-0 w-1 bg-black text-black pointer-events-none"
                  style={{ left: `calc(${totalClientDuration > 0 ? (currentTime / totalClientDuration) * 100 : 0}% - 2px)` }}
                />
              </div>
            </div>

            {/* Action Controls */}
            <div className="flex items-center justify-between gap-3 bg-zinc-100 p-3 rounded-none border-2 border-black">
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePlayPause}
                  disabled={selectedLines.length === 0}
                  className={`flex h-10 w-10 items-center justify-center border-2 border-black rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-transform active:translate-x-[1px] active:translate-y-[1px] cursor-pointer ${
                    selectedLines.length === 0
                      ? 'bg-zinc-200 text-zinc-400 border-zinc-300 shadow-none'
                      : isPlaying
                      ? 'bg-amber-400 text-black'
                      : 'bg-brat text-black'
                  }`}
                >
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current ml-0.5" />}
                </button>

                <button
                  onClick={handleStopReset}
                  disabled={selectedLines.length === 0}
                  className="flex h-10 w-10 items-center justify-center border-2 border-black rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-transform active:translate-x-[1px] active:translate-y-[1px] bg-white hover:bg-zinc-50 hover:text-black transition-all text-black cursor-pointer disabled:opacity-50"
                >
                  <RotateCw className="h-4.5 w-4.5 stroke-[2.5]" />
                </button>
              </div>

              <div className="text-[10px] font-bold font-mono text-zinc-650 uppercase tracking-tight truncate max-w-[150px] sm:max-w-none">
                {selectedLines.length > 0 ? (
                  <span>Clip: {selectedLines.length} slides ready</span>
                ) : (
                  <span>Select lyrics to play</span>
                )}
              </div>
            </div>
          </div>

          {/* Live Timeline Preview */}
          <div className="w-full mt-4 p-4 border-2 border-black bg-zinc-50 space-y-2.5 rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black font-mono text-black flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-brat animate-ping" />
                Live Timeline Preview
              </label>
              <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase">
                Click lines to scrub
              </span>
            </div>
            {selectedLines.length === 0 ? (
              <div className="text-[11px] font-mono text-zinc-400 font-semibold uppercase p-2 text-center">
                No lines selected
              </div>
            ) : (
              <div className="max-h-52 overflow-y-auto space-y-1.5 rounded-none font-mono text-black">
                {selectedLines.map((line, idx) => {
                  // Calculate end time
                  let endTime = line.time + 4.0;
                  if (idx < selectedLines.length - 1) {
                    endTime = selectedLines[idx + 1].time;
                  } else {
                    endTime = line.time + getLastLineDurationBuffer();
                  }

                  const relativeStartTime = line.time - rangeStartSecond;
                  const relativeEndTime = endTime - rangeStartSecond;
                  
                  // Determine if active
                  const isActive = currentTime >= relativeStartTime && currentTime < relativeEndTime;

                  return (
                    <div
                      key={line.id}
                      onClick={() => {
                        const seekTime = Math.max(0, relativeStartTime);
                        playheadRef.current = seekTime;
                        setCurrentTime(seekTime);
                        triggerRender(seekTime);
                      }}
                      className={`border-2 p-2.5 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-none ${
                        isActive
                          ? 'bg-black text-brat border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                          : 'bg-white text-black border-black hover:bg-zinc-100 hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]'
                      }`}
                    >
                      <div className="flex flex-col min-w-0">
                        <span className={`text-[9.5px] font-black tracking-tight ${isActive ? 'text-brat' : 'text-zinc-650'}`}>
                          {formatTime(line.time)} → {formatTime(endTime)}
                        </span>
                        <span className="text-xs font-black uppercase tracking-wide mt-1 truncate max-w-[200px] sm:max-w-md">
                          {line.text || <em className="opacity-30">(blank)</em>}
                        </span>
                      </div>
                      {isActive && (
                        <span className="text-[9px] font-black uppercase bg-brat text-black px-1.5 py-0.5 rounded-none self-start sm:self-auto shrink-0 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] border border-black animate-pulse">
                          Live
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {/* SLIDES BUNDLE PREVIEWER (ONE-BY-ONE CONTROLS AND SINGLE DOWNLOAD) */}
          <div className="w-full mt-4 space-y-4 border-2 border-black p-4 bg-zinc-50 relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] animate-fade-in">
            <div className="flex items-center justify-between border-b pb-2.5 border-zinc-200">
              <label className="text-[10px] uppercase font-black font-mono text-black flex items-center gap-1.5">
                <span className="inline-block px-1.5 py-0.5 bg-black text-white text-[8px] font-black rounded-none">
                  SLIDE {selectedLines.length > 0 ? activeSlideIndex + 1 : 0} OF {selectedLines.length}
                </span>
                SLIDE NAVIGATOR
              </label>
              {selectedLines.length > 0 && (
                <span className="text-[8.5px] font-mono font-black text-zinc-500 uppercase bg-white border border-black px-1.5 py-0.5">
                  [{formatTime(selectedLines[Math.min(activeSlideIndex, selectedLines.length - 1)]?.time || 0)}]
                </span>
              )}
            </div>

            {selectedLines.length === 0 ? (
              <div className="text-[11px] font-mono text-zinc-400 font-semibold uppercase p-4 text-center">
                Select lyrics in selection panel to preview slides
              </div>
            ) : (
              <div className="space-y-4">
                {/* Active lyric snippet displaying in Navigator for visual hierarchy */}
                <div className="bg-white border-2 border-black p-3 font-mono text-xs uppercase leading-relaxed font-bold flex items-start gap-2 max-h-24 overflow-y-auto">
                  <span className="text-zinc-400 font-black tracking-normal mr-1">{String(activeSlideIndex + 1).padStart(2, '0')}.</span>
                  <span className="text-black break-words">
                    {selectedLines[Math.min(activeSlideIndex, selectedLines.length - 1)]?.text || <em className="opacity-30">(blank space)</em>}
                  </span>
                </div>

                {/* Left/Right controls + Download Slide button */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex items-center bg-black p-1 border-2 border-black rounded-none shrink-0 justify-around select-none">
                    <button
                      type="button"
                      onClick={() => setActiveSlideIndex((prev) => Math.max(0, prev - 1))}
                      disabled={activeSlideIndex === 0}
                      className="px-4 py-1.5 text-xs text-white hover:text-brat disabled:opacity-20 disabled:hover:text-white rounded-none cursor-pointer font-black transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5 stroke-[3]" />
                    </button>
                    <div className="h-4 w-[1px] bg-zinc-700/50" />
                    <button
                      type="button"
                      onClick={() => setActiveSlideIndex((prev) => Math.min(selectedLines.length - 1, prev + 1))}
                      disabled={activeSlideIndex >= selectedLines.length - 1}
                      className="px-4 py-1.5 text-xs text-white hover:text-brat disabled:opacity-20 disabled:hover:text-white rounded-none cursor-pointer font-black transition-colors"
                    >
                      <ChevronRight className="h-5 w-5 stroke-[3]" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadSingleSlide}
                    className="flex items-center justify-center gap-2 rounded-none bg-brat border-2 border-black p-2.5 text-xs font-black text-black tracking-wider uppercase transition-all cursor-pointer font-mono shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none bg-amber-400"
                  >
                    <Download className="h-4.5 w-4.5 stroke-[2.5]" />
                    <span>Download Slide PNG</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Production Exporter Section */}
      <div className="w-full mt-5 pt-5 border-t-2 border-black space-y-4">
        {mode === 'video' ? (
          <>
            <div className="space-y-1">
              <label className="text-[11px] uppercase font-black font-mono text-black flex items-center gap-1.5">
                <span className="h-2 w-2 bg-black rounded-none" />
                HD Video Export Engine
              </label>
              <p className="text-[9.5px] font-mono uppercase font-bold text-zinc-500">
                Configure resolution, frame rate, and bitrate quality before compiling to MP4 video.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <select 
                value={exportRes}
                onChange={(e) => setExportRes(e.target.value)}
                className="w-full text-[10px] sm:text-xs border-2 border-black p-2 font-mono rounded-none outline-none focus:bg-zinc-100 font-extrabold cursor-pointer"
                disabled={isExportingVideo}
              >
                <option value="1080">1080p FHD</option>
                <option value="720">720p HD</option>
                <option value="480">480p SD</option>
              </select>

              <select 
                value={exportFps}
                onChange={(e) => setExportFps(Number(e.target.value))}
                className="w-full text-[10px] sm:text-xs border-2 border-black p-2 font-mono rounded-none outline-none focus:bg-zinc-100 font-extrabold cursor-pointer"
                disabled={isExportingVideo}
              >
                <option value="30">30 FPS</option>
                <option value="24">24 FPS</option>
              </select>

              <select 
                value={exportMode}
                onChange={(e) => setExportMode(e.target.value)}
                className="w-full text-[10px] sm:text-xs border-2 border-black p-2 font-mono rounded-none outline-none focus:bg-zinc-100 font-extrabold cursor-pointer"
                disabled={isExportingVideo}
              >
                <option value="high">High Quality</option>
                <option value="balanced">Balanced</option>
                <option value="fast">Fast</option>
              </select>
            </div>

            {/* Export MP4 Video button */}
            <button
              type="button"
              onClick={handleExportVideo}
              disabled={selectedLines.length === 0 || totalClientDuration > 60 || isExportingZip || isExportingVideo}
              className="w-full flex items-center justify-center gap-2.5 rounded-none bg-brat border-2 border-black p-3.5 text-xs font-black text-black transition-all cursor-pointer select-none disabled:opacity-40 disabled:cursor-not-allowed group shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none uppercase tracking-wider font-mono"
            >
              {isExportingVideo ? (
                <>
                  <RefreshCw className="h-4.5 w-4.5 animate-spin text-black" />
                  <span>Compiling Video ({exportProgress}%)</span>
                </>
              ) : (
                <>
                  <Video className="h-4.5 w-4.5 text-black stroke-[2.5] group-hover:scale-110 transition-transform" />
                  <span>Render & Export MP4</span>
                </>
              )}
            </button>
          </>
        ) : (
          <>
            <div className="space-y-1">
              <label className="text-[11px] uppercase font-black font-mono text-black flex items-center gap-1.5">
                <span className="h-2 w-2 bg-black rounded-none" />
                Lossless Slide Export (ZIP)
              </label>
              <p className="text-[9.5px] font-mono uppercase font-bold text-zinc-500">
                Render each active lyric card into an individual pixel-perfect transparent/opaque design slide.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex items-center border-2 border-black bg-zinc-50 p-2 font-mono text-[10px] text-zinc-700 font-bold justify-between select-none">
                <span>FORMAT:</span>
                <span className="text-black font-black bg-white px-2 py-0.5 border border-black">LOSSLESS PNG</span>
              </div>
              
              <div className="flex items-center gap-2">
                <select 
                  value={exportRes}
                  onChange={(e) => setExportRes(e.target.value)}
                  className="w-full text-[10px] sm:text-xs border-2 border-black p-2 font-mono rounded-none outline-none focus:bg-zinc-100 font-extrabold cursor-pointer"
                  disabled={isExportingZip}
                >
                  <option value="1080">FHD (1080p target resolution)</option>
                  <option value="720">HD (720p target resolution)</option>
                  <option value="480">SD (480p target resolution)</option>
                </select>
              </div>
            </div>

            {/* Export Slides ZIP button */}
            <button
              type="button"
              onClick={handleExportZip}
              disabled={selectedLines.length === 0 || isExportingZip || isExportingVideo}
              className="w-full flex items-center justify-center gap-2.5 rounded-none bg-white border-2 border-black hover:bg-zinc-50 p-3.5 text-xs font-black text-black transition-all cursor-pointer select-none disabled:opacity-40 disabled:cursor-not-allowed group shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none uppercase tracking-wider font-mono"
            >
              {isExportingZip ? (
                <>
                  <RefreshCw className="h-4.5 w-4.5 text-black animate-spin" />
                  <span>Bundling ZIP ({zipProgress}%)</span>
                </>
              ) : (
                <>
                  <Download className="h-4.5 w-4.5 text-black stroke-[2.5] group-hover:scale-110 transition-transform" />
                  <span>Generate ZIP Slides Bundle</span>
                </>
              )}
            </button>
          </>
        )}
      </div>

      {/* COMPILING PROCESS & REFACTOR OVERLAYS */}
      {isExportingVideo && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black max-w-sm w-full p-6 text-center space-y-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none text-black">
            <div className="w-16 h-16 bg-brat border-2 border-black rounded-none flex items-center justify-center mx-auto text-black animate-pulse">
              <Video className="h-7 w-7 stroke-[2.5]" />
            </div>
            
            <div>
              <h3 className="text-base font-black uppercase text-black">Compiling Lyric Video</h3>
              <p className="text-[11px] text-zinc-650 leading-relaxed font-semibold uppercase font-mono mt-1">
                Please wait while we render and compile frames at high-definition 1080p. Do not close this tab.
              </p>
            </div>

            {/* Frame Counter */}
            <div className="bg-zinc-100 rounded-none border border-black p-3 text-[10px] font-mono font-bold text-zinc-800">
              {exportStatusText}
            </div>

            <div className="space-y-1.5">
              <div className="w-full bg-zinc-200 border-2 border-black rounded-none h-4 overflow-hidden relative">
                <div className="bg-brat h-full transition-all duration-100" style={{ width: `${exportProgress}%` }} />
              </div>
              <div className="flex justify-between items-center text-[10px] font-bold font-mono text-zinc-550">
                <span>Progress: {exportProgress}%</span>
                <span>Rendering active</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FEEDBACK STATUS MODAL */}
      {modalFeedback && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black max-w-sm w-full p-6 text-center space-y-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none text-black">
            <div className={`w-14 h-14 rounded-none border-2 border-black flex items-center justify-center mx-auto ${
              modalFeedback.type === 'success' ? 'bg-brat text-black' : 'bg-red-100 text-red-700'
            }`}>
              {modalFeedback.type === 'success' ? <CheckCircle className="h-7 w-7 stroke-[2.5]" /> : <AlertCircle className="h-7 w-7 stroke-[2.5]" />}
            </div>

            <div>
              <h3 className="text-base font-black uppercase text-black">
                {modalFeedback.type === 'success' ? 'Export Successful' : 'Export Failed'}
              </h3>
              <p className="text-[11px] text-zinc-650 leading-relaxed font-semibold uppercase font-mono mt-1">
                {modalFeedback.message}
              </p>
            </div>

            <button
              onClick={() => setModalFeedback(null)}
              className="w-full rounded-none bg-black border-2 border-black py-2.5 text-xs font-black uppercase tracking-wide text-white cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
