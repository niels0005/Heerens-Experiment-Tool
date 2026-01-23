import React, { useMemo, useState, useEffect } from 'react';
import { OscillatorParam } from '../types';

interface OscillatorListProps {
  oscillators: OscillatorParam[];
  onUpdate: (id: string, updates: Partial<OscillatorParam>) => void;
  onRemove: (id: string) => void;
  onAdd: () => void;
  globalHeerens: boolean;
}

const NumberInput: React.FC<{
  value: number;
  onChange: (val: number) => void;
  className?: string;
  step?: string;
  min?: string;
  max?: string;
  disabled?: boolean;
}> = ({ value, onChange, className, step, min, max, disabled }) => {
  const [text, setText] = useState(value.toString());

  // Synchronize internal text state with external value prop
  useEffect(() => {
    const currentNum = parseFloat(text);
    
    // 1. If the prop value matches the current parsed text, don't update.
    // This prevents cursor jumps or formatting changes while typing (e.g. typing "1.0")
    if (!isNaN(currentNum) && Math.abs(currentNum - value) < 0.0001) return;
    
    // 2. Special handling for 0 vs empty string.
    // If the external value is 0, but the user has cleared the box (text is ""), keep it empty.
    if (value === 0 && text.trim() === '') return;
    
    setText(value.toString());
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newText = e.target.value;
    setText(newText);
    
    if (newText.trim() === '') {
      // Send 0 to the engine, but keep text empty so user can type fresh
      onChange(0);
    } else {
      const parsed = parseFloat(newText);
      if (!isNaN(parsed)) {
        onChange(parsed);
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLInputElement>) => {
    // Blur the input when scrolling to prevent value changes.
    // This solves the issue of accidental value changes when scrolling down the page.
    e.currentTarget.blur();
  };

  return (
    <input
      type="number"
      step={step}
      min={min}
      max={max}
      value={text}
      onChange={handleChange}
      onWheel={handleWheel}
      disabled={disabled}
      className={className}
    />
  );
};

const OscillatorCard: React.FC<{
  osc: OscillatorParam;
  onUpdate: (id: string, updates: Partial<OscillatorParam>) => void;
  onRemove: (id: string) => void;
  effectiveAmplitude: number;
  isMultiplierDisabled: boolean;
  isAudible: boolean;
}> = ({ osc, onUpdate, onRemove, effectiveAmplitude, isMultiplierDisabled, isAudible }) => {
  return (
    <div className={`bg-slate-800 border border-slate-700 rounded-lg p-3 mb-3 shadow-sm flex flex-col gap-2 relative group transition-all duration-300 ${isAudible ? 'opacity-100 hover:border-blue-500/50' : 'opacity-50 grayscale-[0.5]'}`}>
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs font-mono text-slate-400">ID: {osc.id.slice(0, 4)}</span>
        
        <div className="flex items-center gap-2">
            {/* SOLO BUTTON */}
            <button
                onClick={() => onUpdate(osc.id, { solo: !osc.solo })}
                className={`w-6 h-6 rounded flex items-center justify-center font-bold text-[10px] transition-colors ${
                    osc.solo 
                    ? 'bg-yellow-500 text-slate-900 border-yellow-600 shadow-[0_0_8px_rgba(234,179,8,0.5)]' 
                    : 'bg-slate-700 text-slate-400 hover:text-yellow-200 border border-slate-600'
                }`}
                title="Solo"
            >
                S
            </button>

            {/* MUTE BUTTON */}
            <button
                onClick={() => onUpdate(osc.id, { active: !osc.active })}
                className={`w-6 h-6 rounded flex items-center justify-center font-bold text-[10px] transition-colors ${
                    !osc.active 
                    ? 'bg-red-500 text-white border-red-600 shadow-[0_0_8px_rgba(239,68,68,0.5)]' 
                    : 'bg-slate-700 text-slate-400 hover:text-red-200 border border-slate-600'
                }`}
                title={osc.active ? "Mute" : "Unmute"}
            >
                M
            </button>

            {/* REMOVE BUTTON */}
            <button 
                onClick={() => onRemove(osc.id)}
                className="text-slate-400 hover:text-red-400 ml-2"
                title="Remove Oscillator"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Frequency */}
        <div className="flex flex-col">
          <label className="text-xs text-slate-400 mb-1">Frequency (Hz)</label>
          <NumberInput
            value={osc.frequency}
            onChange={(val) => onUpdate(osc.id, { frequency: val })}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono focus:border-blue-500 outline-none text-blue-200"
          />
        </div>

        {/* Phase */}
        <div className="flex flex-col">
          <label className="text-xs text-slate-400 mb-1">Phase (Deg)</label>
          <NumberInput
            min="0"
            max="360"
            value={osc.phase}
            onChange={(val) => onUpdate(osc.id, { phase: val })}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono focus:border-purple-500 outline-none text-purple-200"
          />
        </div>

        {/* Multiplier */}
        <div className="flex flex-col relative">
          <label className="text-xs text-slate-400 mb-1 flex justify-between">
            <span>Multiplier</span>
            <span className={`font-mono text-[10px] ${Math.abs(effectiveAmplitude - (isMultiplierDisabled ? 0 : osc.multiplier)) > 0.001 ? 'text-amber-400' : 'text-slate-500'}`} title="Effective Amplitude sent to Mixer">
              Eff: {effectiveAmplitude.toFixed(3)}
            </span>
          </label>
          <div className="relative">
            <NumberInput
              step="0.01"
              value={osc.multiplier}
              onChange={(val) => onUpdate(osc.id, { multiplier: val })}
              disabled={isMultiplierDisabled}
              className={`w-full border rounded px-2 py-1 text-sm font-mono outline-none transition-colors ${
                isMultiplierDisabled 
                  ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed opacity-50' 
                  : 'bg-slate-900 border-slate-700 focus:border-green-500 text-green-200'
              }`}
            />
            {isMultiplierDisabled && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-amber-500 font-bold pointer-events-none">
                    AUTO
                </div>
            )}
          </div>
        </div>

        {/* 1/f Toggle */}
        <div className="flex flex-col justify-end pb-1">
           <label className="flex items-center cursor-pointer gap-2">
             <div className="relative">
               <input 
                 type="checkbox" 
                 checked={osc.useHeerens} 
                 onChange={(e) => onUpdate(osc.id, { useHeerens: e.target.checked })}
                 className="sr-only peer"
               />
               <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
             </div>
             <span className="text-xs text-slate-300 select-none">1/f Curve</span>
           </label>
        </div>
      </div>
    </div>
  );
};

export const OscillatorList: React.FC<OscillatorListProps> = ({ oscillators, onUpdate, onRemove, onAdd, globalHeerens }) => {
  
  // Logic to calculate fMin for 1/f group
  const fMin = useMemo(() => {
    const activeHeerensOscs = oscillators.filter(o => o.active && o.useHeerens);
    if (activeHeerensOscs.length === 0) return 0;
    return Math.min(...activeHeerensOscs.map(o => o.frequency));
  }, [oscillators]);

  const anySolo = useMemo(() => oscillators.some(o => o.solo), [oscillators]);

  const calculateEffectiveAmplitude = (osc: OscillatorParam) => {
    // Check Silence
    if (!osc.active) return 0;
    if (anySolo && !osc.solo) return 0;

    // Global ON, Local ON -> 1/f Rule strict (Ignore multiplier)
    if (globalHeerens && osc.useHeerens) {
      if (osc.frequency <= 0) return 0;
      return (fMin / osc.frequency) * 1.0; 
    }

    // Default (Global OFF OR Local OFF) -> Multiplier direct
    return osc.multiplier;
  };

  const isAudible = (osc: OscillatorParam) => {
      if (!osc.active) return false;
      if (anySolo && !osc.solo) return false;
      return true;
  };

  return (
    <div className="h-full flex flex-col bg-slate-900/50 rounded-lg border border-slate-800 overflow-hidden">
      <div className="p-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center sticky top-0 z-10">
        <h2 className="font-semibold text-slate-200">Oscillators</h2>
        <span className="text-xs font-mono text-slate-500">{oscillators.length} Active</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {oscillators.map((osc) => (
          <OscillatorCard 
            key={osc.id} 
            osc={osc} 
            onUpdate={onUpdate} 
            onRemove={onRemove} 
            effectiveAmplitude={calculateEffectiveAmplitude(osc)}
            isMultiplierDisabled={globalHeerens && osc.useHeerens}
            isAudible={isAudible(osc)}
          />
        ))}
        {oscillators.length === 0 && (
          <div className="text-center text-slate-600 py-10 italic">
            No oscillators. Add one or select a preset.
          </div>
        )}
      </div>
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <button
          onClick={onAdd}
          className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded font-medium transition-colors shadow-lg shadow-blue-900/20"
        >
          + Add Oscillator
        </button>
      </div>
    </div>
  );
};