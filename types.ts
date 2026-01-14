export interface OscillatorParam {
  id: string;
  frequency: number;
  multiplier: number;
  phase: number; // 0-360 degrees
  useHeerens: boolean; // Local toggle for 1/f
  active: boolean; // Mute/Unmute (True = Play, False = Mute)
  solo: boolean;   // Solo toggle
}

export interface Experiment {
  id: string;
  category: string;
  name: string;
  description: string;
  // Presets don't define IDs, active state, or solo state
  oscillators: Omit<OscillatorParam, 'id' | 'active' | 'solo'>[];
}

export enum AnalyzerMode {
  LOGARITHMIC = 'Logarithmic (dB)',
  LINEAR_HEERENS = 'Heerens Energy (Lin^6)',
}