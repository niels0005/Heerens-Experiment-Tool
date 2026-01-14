import React, { useState, useRef, useEffect } from 'react';
import { EXPERIMENTS } from '../constants';
import { Experiment } from '../types';

interface ControlsProps {
  isPlaying: boolean;
  onPlayToggle: () => void;
  volume: number;
  onVolumeChange: (v: number) => void;
  globalHeerens: boolean;
  onGlobalHeerensChange: (v: boolean) => void;
  onSelectExperiment: (ex: Experiment) => void;
  selectedExperiment: Experiment | null;
  onNextExperiment: () => void;
  onPrevExperiment: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  isPlaying,
  onPlayToggle,
  volume,
  onVolumeChange,
  globalHeerens,
  onGlobalHeerensChange,
  onSelectExperiment,
  selectedExperiment,
  onNextExperiment,
  onPrevExperiment
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Helper to extract Goal from description
  const getGoalText = (desc: string) => {
    const parts = desc.split('Goal:');
    return parts.length > 1 ? parts[1].trim() : null;
  };

  const getOscillatorSummary = (ex: Experiment) => {
    const freqs = ex.oscillators.map(o => `${o.frequency}Hz`).join(', ');
    return freqs;
  };

  // Group experiments by Category
  const groupedExperiments = EXPERIMENTS.reduce((acc, exp) => {
    if (!acc[exp.category]) {
      acc[exp.category] = [];
    }
    acc[exp.category].push(exp);
    return acc;
  }, {} as Record<string, Experiment[]>);

  return (
    <div className="bg-slate-900 p-4 border-b border-slate-800 shadow-md flex flex-wrap gap-6 items-center justify-between z-50 relative">
      
      {/* Master Controls */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-slate-100 hidden md:block mr-4">
                Heerens<span className="text-blue-500">AVT</span>
            </h1>
            <button
            onClick={onPlayToggle}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-lg ${
                isPlaying 
                ? 'bg-red-500 hover:bg-red-600 text-white ring-4 ring-red-500/20' 
                : 'bg-emerald-500 hover:bg-emerald-600 text-white ring-4 ring-emerald-500/20'
            }`}
            title={isPlaying ? "Stop Audio" : "Start Audio"}
            >
            {isPlaying ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
            ) : (
                <svg className="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            )}
            </button>
        </div>

        <div className="flex flex-col gap-1 w-32">
            <label className="text-xs text-slate-400 font-mono uppercase">Master Vol</label>
            <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
        </div>

        <div className="flex items-center gap-3 bg-slate-800 p-2 rounded-lg border border-slate-700">
            <span className="text-xs text-slate-300 font-medium">Heerens 1/f Rule</span>
            <label className="relative inline-flex items-center cursor-pointer">
                <input 
                    type="checkbox" 
                    checked={globalHeerens} 
                    onChange={(e) => onGlobalHeerensChange(e.target.checked)}
                    className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-amber-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
            </label>
        </div>
      </div>

      {/* Experiment Selector */}
      <div className="flex-1 min-w-[300px] flex flex-col gap-1">
         <div className="flex justify-between items-baseline">
            <label className="text-xs text-slate-400 font-mono uppercase">Experiment Preset</label>
            {selectedExperiment && (
                <span className="text-[10px] text-emerald-400 font-mono">
                    ID: {selectedExperiment.id}
                </span>
            )}
         </div>
         
         <div className="flex gap-2 relative">
             <button 
                onClick={onPrevExperiment}
                disabled={!selectedExperiment || selectedExperiment.id === EXPERIMENTS[0].id}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-600 rounded text-slate-300"
                title="Previous Experiment"
             >
                &larr;
             </button>
             
             {/* Custom Dropdown Trigger */}
             <div className="flex-1 relative" ref={dropdownRef}>
                <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className={`w-full text-left flex justify-between items-center text-sm border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                        selectedExperiment 
                        ? 'bg-slate-800 text-slate-200 border-slate-600' 
                        : 'bg-slate-800 text-slate-400 border-slate-700 italic'
                    }`}
                >
                    <span className="truncate">
                        {selectedExperiment ? selectedExperiment.name : "Select an Experiment / Custom"}
                    </span>
                    <svg className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 max-h-[70vh] w-[140%] -translate-x-[20%] md:w-[100%] md:translate-x-0 overflow-y-auto bg-slate-900 border border-slate-600 rounded-lg shadow-2xl z-50">
                        {Object.entries(groupedExperiments).map(([category, experiments]) => (
                            <div key={category}>
                                <div className="sticky top-0 bg-slate-950 p-2 border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider text-amber-500/80">
                                    {category}
                                </div>
                                {experiments.map((exp) => {
                                    const goal = getGoalText(exp.description);
                                    const isSelected = selectedExperiment?.id === exp.id;
                                    
                                    return (
                                        <button
                                            key={exp.id}
                                            onClick={() => {
                                                onSelectExperiment(exp);
                                                setIsDropdownOpen(false);
                                            }}
                                            className={`w-full text-left p-3 border-b border-slate-800 hover:bg-slate-800 transition-colors group flex flex-col gap-1 ${isSelected ? 'bg-slate-800/50 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent'}`}
                                        >
                                            <div className="flex justify-between items-start">
                                                <span className={`font-bold text-sm ${isSelected ? 'text-blue-400' : 'text-slate-200'}`}>
                                                    {exp.name}
                                                </span>
                                            </div>
                                            
                                            <div className="text-xs text-slate-500 font-mono truncate w-full">
                                                {getOscillatorSummary(exp)}
                                            </div>

                                            {goal && (
                                                <div className="text-xs text-emerald-400/90 mt-1 flex gap-1 items-start">
                                                    <span className="font-bold uppercase text-[10px] tracking-wide mt-[1px]">Goal:</span>
                                                    <span className="italic">{goal}</span>
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                )}
             </div>

             <button 
                onClick={onNextExperiment}
                disabled={!selectedExperiment || selectedExperiment.id === EXPERIMENTS[EXPERIMENTS.length - 1].id}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-600 rounded text-slate-300"
                title="Next Experiment"
             >
                &rarr;
             </button>
         </div>
      </div>
    </div>
  );
};