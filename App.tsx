import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Controls } from './components/Controls';
import { OscillatorList } from './components/OscillatorList';
import { SpectrumAnalyzer } from './components/SpectrumAnalyzer';
import { audioEngine } from './services/audioEngine';
import { OscillatorParam, Experiment, AnalyzerMode } from './types';
import { EXPERIMENTS } from './constants';

// Simple UUID generator if uuid package not available, but user said "existing libraries".
// We'll implement a simple one to avoid dependency issues in this format.
const generateId = () => Math.random().toString(36).substr(2, 9);

export default function App() {
  const [oscillators, setOscillators] = useState<OscillatorParam[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [globalHeerens, setGlobalHeerens] = useState(true);
  const [analyzerMode, setAnalyzerMode] = useState<AnalyzerMode>(AnalyzerMode.LOGARITHMIC);
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);

  // Initialize Audio Engine on mount
  useEffect(() => {
    audioEngine.init();
    return () => audioEngine.stopAll();
  }, []);

  // Sync state with Audio Engine
  useEffect(() => {
    if (isPlaying) {
      audioEngine.updateOscillators(oscillators, globalHeerens);
    } else {
      audioEngine.pause();
    }
  }, [oscillators, isPlaying, globalHeerens]);

  // Sync Volume
  useEffect(() => {
    audioEngine.setMasterVolume(volume);
  }, [volume]);

  const handlePlayToggle = () => {
    if (!isPlaying) {
      audioEngine.resume();
      audioEngine.updateOscillators(oscillators, globalHeerens);
      setIsPlaying(true);
    } else {
      audioEngine.pause();
      setIsPlaying(false);
    }
  };

  const handleAddOscillator = () => {
    const newOsc: OscillatorParam = {
      id: generateId(),
      frequency: 440,
      multiplier: 1.0,
      phase: 0,
      useHeerens: true,
      active: true,
      solo: false
    };
    setOscillators(prev => [...prev, newOsc]);
    setSelectedExperiment(null); // Custom mode
  };

  const handleUpdateOscillator = (id: string, updates: Partial<OscillatorParam>) => {
    setOscillators(prev => prev.map(osc => {
      if (osc.id === id) {
        return { ...osc, ...updates };
      }
      return osc;
    }));
    // Only set to custom if meaningful audio params change (not just checking the box, though that affects audio)
    // For simplicity, any edit makes it custom
    setSelectedExperiment(null);
  };

  const handleRemoveOscillator = (id: string) => {
    setOscillators(prev => prev.filter(o => o.id !== id));
    setSelectedExperiment(null);
  };

  const loadExperiment = (exp: Experiment) => {
    // Convert experiment config to oscillators
    const newOscs: OscillatorParam[] = exp.oscillators.map(o => ({
      ...o,
      id: generateId(),
      active: true,
      solo: false
    }));
    
    // Stop current, load new
    if (isPlaying) {
        // We don't necessarily need to stop/start, just update. 
        // But stop/start ensures phase reset cleanly for experiments relying on start phase.
        audioEngine.stopAll();
        audioEngine.resume();
    }
    setOscillators(newOscs);
    setGlobalHeerens(true); 
    setSelectedExperiment(exp);
  };

  const handleSelectExperiment = (exp: Experiment) => {
    loadExperiment(exp);
  };

  const handleNextExperiment = () => {
    if (!selectedExperiment) {
        loadExperiment(EXPERIMENTS[0]);
        return;
    }
    const idx = EXPERIMENTS.findIndex(e => e.id === selectedExperiment.id);
    if (idx < EXPERIMENTS.length - 1) {
        loadExperiment(EXPERIMENTS[idx + 1]);
    }
  };

  const handlePrevExperiment = () => {
    if (!selectedExperiment) return;
    const idx = EXPERIMENTS.findIndex(e => e.id === selectedExperiment.id);
    if (idx > 0) {
        loadExperiment(EXPERIMENTS[idx - 1]);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-slate-950 text-slate-200">
      
      {/* Top Bar */}
      <Controls 
        isPlaying={isPlaying}
        onPlayToggle={handlePlayToggle}
        volume={volume}
        onVolumeChange={setVolume}
        globalHeerens={globalHeerens}
        onGlobalHeerensChange={setGlobalHeerens}
        onSelectExperiment={handleSelectExperiment}
        selectedExperiment={selectedExperiment}
        onNextExperiment={handleNextExperiment}
        onPrevExperiment={handlePrevExperiment}
      />

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left: Oscillators */}
        <div className="w-full md:w-1/3 lg:w-1/4 h-1/2 md:h-full p-4 border-r border-slate-800 bg-slate-950">
          <OscillatorList 
            oscillators={oscillators}
            onAdd={handleAddOscillator}
            onUpdate={handleUpdateOscillator}
            onRemove={handleRemoveOscillator}
            globalHeerens={globalHeerens}
          />
        </div>

        {/* Right: Analyzer & Info */}
        <div className="flex-1 h-1/2 md:h-full p-4 flex flex-col gap-4 bg-slate-900/30">
          
          <div className="flex-1 min-h-0">
             <SpectrumAnalyzer 
                mode={analyzerMode} 
                onModeChange={setAnalyzerMode} 
                isPlaying={isPlaying}
                oscillators={oscillators}
                globalHeerens={globalHeerens}
             />
          </div>

          {/* Info Card / Theory Summary */}
          <div className="h-40 bg-slate-900 border border-slate-800 rounded-lg p-4 overflow-y-auto shadow-inner transition-colors duration-300">
             {selectedExperiment ? (
                 <div className="animate-fadeIn">
                     <div className="flex justify-between items-start mb-2">
                         <h3 className="text-sm font-bold text-amber-500">
                             Experiment {selectedExperiment.id}: {selectedExperiment.name.split(': ')[1] || selectedExperiment.name}
                         </h3>
                         <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400">ACTIVE</span>
                     </div>
                     <div className="text-sm text-slate-300 leading-relaxed">
                        {/* Highlight Goal */}
                        {selectedExperiment.description.split('Goal:').map((part, i) => (
                            <span key={i}>
                                {i === 0 ? part : (
                                    <>
                                        <br/><span className="font-bold text-emerald-400">Goal:</span> {part}
                                    </>
                                )}
                            </span>
                        ))}
                     </div>
                 </div>
             ) : (
                 <div>
                    <h3 className="text-sm font-bold text-slate-300 mb-1">Applying Physics Makes Auditory Sense</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                    According to Willem Heerens' theory, the cochlea operates not as a Fourier Analyzer, but by differentiating and squaring the incoming sound pressure.
                    This creates an energy signal proportional to the square of the frequency. The 1/f energy distribution rule suggests that for a sound to be perceived as balanced (equal energy), 
                    Amplitude must be inversely proportional to Frequency ($A \propto 1/f$).
                    <br/><br/>
                    <span className="text-slate-400 italic">Select an experiment from the dropdown above to verify the theory.</span>
                    </p>
                 </div>
             )}
          </div>

        </div>
      </div>
    </div>
  );
}