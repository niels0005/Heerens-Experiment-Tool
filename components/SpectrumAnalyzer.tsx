import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../services/audioEngine';
import { simulationEngine } from '../services/simulationEngine';
import { AnalyzerMode, OscillatorParam } from '../types';

interface SpectrumAnalyzerProps {
  mode: AnalyzerMode;
  onModeChange: (mode: AnalyzerMode) => void;
  isPlaying: boolean;
  oscillators: OscillatorParam[];
  globalHeerens: boolean;
}

export const SpectrumAnalyzer: React.FC<SpectrumAnalyzerProps> = ({ 
    mode, 
    onModeChange, 
    isPlaying,
    oscillators,
    globalHeerens
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mousePosRef = useRef<{ x: number; y: number } | null>(null);
  
  // Persist visual data across re-renders (fixes freeze disappearing on state change)
  const lastDataRef = useRef<Uint8Array | null>(null);

  const [maxFreq, setMaxFreq] = useState(8000); 
  const [isFrozen, setIsFrozen] = useState(false);
  const requestRef = useRef<number>(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      mousePosRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const handleMouseLeave = () => {
    mousePosRef.current = null;
  };

  // Reset freeze state and clear buffer when changing modes
  // This prevents the "ghosting" issue where frozen data from Mode A is displayed in Mode B
  useEffect(() => {
    setIsFrozen(false);
    lastDataRef.current = null;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const analyser = audioEngine.getAnalyser();
    
    if (!canvas || !container || !analyser) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const audioBufferLength = analyser.frequencyBinCount;
    // Local buffer for this effect cycle
    const audioDataArray = new Uint8Array(audioBufferLength);
    
    const drawScene = (data: Uint8Array) => {
        const bufferLen = data.length;
        
        // 1. Clear Background
        ctx.fillStyle = '#020617'; // slate-950
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 2. Draw Grid
        ctx.beginPath();
        ctx.strokeStyle = '#1e293b'; // slate-800
        ctx.lineWidth = 1;
        
        for (let f = 0; f <= maxFreq; f += 500) {
            const x = (f / maxFreq) * canvas.width;
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.fillStyle = '#475569';
            ctx.font = '10px monospace';
            ctx.fillText(`${f}Hz`, x + 2, canvas.height - 5);
        }
        ctx.stroke();

        // 3. Draw Signal
        ctx.lineWidth = 2;
        ctx.beginPath();

        const sampleRate = analyser.context.sampleRate;
        const nyquist = sampleRate / 2;
        const maxIndex = Math.floor((maxFreq / nyquist) * bufferLen);
        
        let started = false;
        const padding = 12; // Pixels from top
        const drawHeight = canvas.height - padding;

        for (let i = 0; i < maxIndex; i++) {
            const v = data[i] / 255.0;
            const y = canvas.height - (v * drawHeight);
            const x = (i / maxIndex) * canvas.width;

            if (!started) {
                ctx.moveTo(x, y);
                started = true;
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.strokeStyle = mode === AnalyzerMode.LOGARITHMIC ? '#3b82f6' : '#f59e0b'; // Blue vs Amber
        ctx.stroke();

        // 4. Mode Text Overlay
        ctx.fillStyle = mode === AnalyzerMode.LOGARITHMIC ? '#60a5fa' : '#fbbf24';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(mode === AnalyzerMode.LOGARITHMIC ? 'LOGARITHMIC (Standard FFT)' : 'HEERENS ENERGY (Simulation)', 20, 30);
        if (mode === AnalyzerMode.LINEAR_HEERENS) {
            ctx.font = '10px sans-serif';
            ctx.fillText('Processing: (dv/dt)² -> FFT', 20, 45);
        }

        // 5. Tooltip Overlay
        if (mousePosRef.current) {
            const { x } = mousePosRef.current;
            const hoverFreq = (x / canvas.width) * maxFreq;
            const index = Math.floor((hoverFreq / nyquist) * bufferLen);
            
            if (index >= 0 && index < bufferLen) {
                const rawValue = data[index];
                const normV = rawValue / 255.0;

                // Cursor Line
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, canvas.height);
                ctx.strokeStyle = '#94a3b8';
                ctx.setLineDash([4, 4]);
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.setLineDash([]);

                // Intersection Point
                const pointY = canvas.height - (normV * drawHeight);
                let valueText = '';
                
                if (mode === AnalyzerMode.LOGARITHMIC) {
                    const minDb = analyser.minDecibels;
                    const maxDb = analyser.maxDecibels;
                    const db = minDb + normV * (maxDb - minDb);
                    valueText = `${db.toFixed(1)} dB`;
                } else {
                    valueText = `E: ${(normV * 100).toFixed(1)}%`;
                }

                ctx.beginPath();
                ctx.arc(x, pointY, 4, 0, 2 * Math.PI);
                ctx.fillStyle = '#ef4444';
                ctx.fill();

                // Tooltip Box
                const tooltipText = `${Math.round(hoverFreq)} Hz | ${valueText}`;
                ctx.font = '12px monospace';
                const textMetrics = ctx.measureText(tooltipText);
                const boxWidth = textMetrics.width + 16;
                const boxHeight = 26;
                
                let boxX = x + 10;
                let boxY = pointY - 30;

                if (boxX + boxWidth > canvas.width) boxX = x - boxWidth - 10;
                if (boxY < 0) boxY = pointY + 15;

                ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
                ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
                ctx.strokeStyle = '#475569';
                ctx.lineWidth = 1;
                ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);

                ctx.fillStyle = '#e2e8f0';
                ctx.textBaseline = 'middle';
                ctx.fillText(tooltipText, boxX + 8, boxY + boxHeight / 2);
                ctx.textBaseline = 'alphabetic';
            }
        }
    };

    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      // Redraw immediately on resize using existing data
      if (lastDataRef.current) {
          drawScene(lastDataRef.current);
      } else {
          drawScene(new Uint8Array(audioBufferLength));
      }
    };
    window.addEventListener('resize', resize);
    resize();

    const animate = () => {
        requestRef.current = requestAnimationFrame(animate);

        // Only fetch/calculate NEW data if playing and NOT frozen.
        if (isPlaying && !isFrozen) {
             if (mode === AnalyzerMode.LINEAR_HEERENS) {
                 simulationEngine.setSampleRate(analyser.context.sampleRate);
                 const simData = simulationEngine.generateHeerensData(oscillators, globalHeerens);
                 lastDataRef.current = simData;
             } else {
                 analyser.getByteFrequencyData(audioDataArray);
                 // Reference assignment is safe here because if useEffect re-runs, 
                 // lastDataRef still points to the old closure's array which holds the frozen data.
                 lastDataRef.current = audioDataArray;
             }
        }
        
        // Always draw the current state (fresh or frozen)
        if (lastDataRef.current) {
            drawScene(lastDataRef.current);
        } else if (!isPlaying) {
            // Render silence if we have no data and not playing
            drawScene(new Uint8Array(audioBufferLength));
        }
    };

    if (isPlaying) {
        animate();
    } else {
        // Handle stop state
        if (isFrozen && lastDataRef.current) {
            drawScene(lastDataRef.current);
        } else {
            drawScene(new Uint8Array(audioBufferLength));
        }
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [mode, maxFreq, isFrozen, isPlaying, oscillators, globalHeerens]);

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-xl">
      <div className="flex justify-between items-center p-2 bg-slate-900 border-b border-slate-800">
        <div className="flex gap-2">
            <button 
                onClick={() => onModeChange(AnalyzerMode.LOGARITHMIC)}
                className={`text-xs px-3 py-1 rounded transition-colors ${mode === AnalyzerMode.LOGARITHMIC ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
                Log (dB)
            </button>
            <button 
                onClick={() => onModeChange(AnalyzerMode.LINEAR_HEERENS)}
                className={`text-xs px-3 py-1 rounded transition-colors ${mode === AnalyzerMode.LINEAR_HEERENS ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
                Heerens (Energy)
            </button>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Max Freq: {maxFreq}Hz</span>
                <input 
                    type="range" 
                    min="500" 
                    max="12000" 
                    step="500"
                    value={maxFreq} 
                    onChange={(e) => setMaxFreq(Number(e.target.value))}
                    className="w-32 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                />
            </div>
            <button 
                onClick={() => setIsFrozen(!isFrozen)}
                className={`text-xs px-3 py-1 rounded border ${isFrozen ? 'bg-red-900/30 border-red-500 text-red-200' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
            >
                {isFrozen ? 'FROZEN' : 'FREEZE'}
            </button>
        </div>
      </div>
      <div ref={containerRef} className="flex-1 relative bg-slate-950 cursor-crosshair">
        <canvas 
            ref={canvasRef} 
            className="absolute inset-0 block w-full h-full"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        />
      </div>
    </div>
  );
};