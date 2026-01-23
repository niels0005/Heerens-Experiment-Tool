import { OscillatorParam } from '../types';

export class AudioEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private nodes: Map<string, { osc: OscillatorNode; gain: GainNode; lastPhase: number }> = new Map();
  private isRunning: boolean = false;

  constructor() {
    // Lazy initialization in init() to handle autoplay policies
  }

  public init() {
    if (!this.context) {
      this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.context.createGain();
      this.analyser = this.context.createAnalyser();
      
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.context.destination);

      // Analyzer settings for high precision
      this.analyser.fftSize = 2048 * 4; // High resolution
      this.analyser.smoothingTimeConstant = 0.2; // React fairly quickly
      
      // Default maxDecibels is -30, which causes visual clipping (hitting the roof) 
      // at moderate volumes. Setting it to 0 allows full dynamic range display.
      this.analyser.minDecibels = -100;
      this.analyser.maxDecibels = 0;

      this.masterGain.gain.value = 0.5;
    }
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public setMasterVolume(value: number) {
    if (this.masterGain && this.context) {
      // Smooth transition to avoid clicks
      this.masterGain.gain.setTargetAtTime(value, this.context.currentTime, 0.05);
    }
  }

  public resume() {
    if (this.context && this.context.state === 'suspended') {
      this.context.resume();
    }
    this.isRunning = true;
  }

  public pause() {
    if (this.context) {
      this.context.suspend();
    }
    this.isRunning = false;
  }

  /**
   * Calculates the actual gain for a specific oscillator based on Heerens 1/f theory
   */
  private calculateAmplitude(
    osc: OscillatorParam, 
    allOscs: OscillatorParam[], 
    globalHeerens: boolean
  ): number {
    // Solo Logic
    const isAnySolo = allOscs.some(o => o.solo);

    // MUTE Priority: If active is false, it's muted.
    if (!osc.active) return 0;
    
    // SOLO Priority: If any track is soloed, this track must also be soloed to play.
    if (isAnySolo && !osc.solo) return 0;

    let amplitude = osc.multiplier;

    // Heerens Logic
    if (globalHeerens && osc.useHeerens) {
      // Find f_min among all active oscillators that also have useHeerens=true
      const activeHeerensOscs = allOscs.filter(o => o.active && o.useHeerens);
      
      if (activeHeerensOscs.length > 0) {
        const fMin = Math.min(...activeHeerensOscs.map(o => o.frequency));
        // Avoid division by zero
        if (osc.frequency > 0) {
          // Strictly enforce 1/f ratio relative to fMin, ignoring manual multiplier
          amplitude = (fMin / osc.frequency) * 1.0;
        }
      }
    }
    
    return amplitude;
  }

  /**
   * Updates the AudioContext graph to match the provided React state
   */
  public updateOscillators(params: OscillatorParam[], globalHeerens: boolean) {
    if (!this.context) return;

    // 1. Remove oscillators that are no longer in the list
    const activeIds = new Set(params.map(p => p.id));

    // Cleanup removed nodes
    for (const [id, nodeSet] of this.nodes) {
      if (!activeIds.has(id)) {
        this.stopOscillator(id);
      }
    }

    // Create or Update
    params.forEach(p => {
      const targetGain = this.calculateAmplitude(p, params, globalHeerens);

      if (!this.nodes.has(p.id)) {
        // Create new
        this.createOscillator(p);
        // Apply initial gain immediately
        const node = this.nodes.get(p.id);
        if (node) {
             node.gain.gain.setValueAtTime(targetGain, this.context!.currentTime);
        }
      } else {
        const existing = this.nodes.get(p.id)!;
        
        // Frequency update
        existing.osc.frequency.setTargetAtTime(p.frequency, this.context!.currentTime, 0.05);

        // Gain update (Smooth transition)
        existing.gain.gain.setTargetAtTime(targetGain, this.context!.currentTime, 0.05);

        // Phase update check
        // We only update if phase has changed to avoid unnecessary setPeriodicWave calls
        if (existing.lastPhase !== p.phase) {
            this.applyPhase(existing.osc, p.phase);
            existing.lastPhase = p.phase;
        }
      }
    });
  }

  public recreateOscillator(p: OscillatorParam) {
    this.stopOscillator(p.id);
    this.createOscillator(p);
  }

  private stopOscillator(id: string) {
    const nodeSet = this.nodes.get(id);
    if (nodeSet) {
      try {
        nodeSet.osc.stop();
        nodeSet.osc.disconnect();
        nodeSet.gain.disconnect();
      } catch (e) {
        console.warn("Error stopping oscillator", e);
      }
      this.nodes.delete(id);
    }
  }

  private applyPhase(osc: OscillatorNode, phaseDeg: number) {
    if (!this.context) return;

    const phaseRad = (phaseDeg * Math.PI) / 180;
    const real = new Float32Array(2);
    const imag = new Float32Array(2);
    
    // Web Audio PeriodicWave: 
    // x(t) = Sum( real[n]*cos(nt) + imag[n]*sin(nt) )
    // We want sine wave with phase shift: sin(t + phi)
    // sin(t + phi) = sin(t)cos(phi) + cos(t)sin(phi)
    // So:
    // coeff of sin(t) (imag[1]) is cos(phi)
    // coeff of cos(t) (real[1]) is sin(phi)
    
    real[0] = 0;
    imag[0] = 0;
    real[1] = Math.sin(phaseRad); 
    imag[1] = Math.cos(phaseRad); 

    const wave = this.context.createPeriodicWave(real, imag, { disableNormalization: false });
    osc.setPeriodicWave(wave);
  }

  private createOscillator(p: OscillatorParam) {
    if (!this.context || !this.masterGain) return;

    const gainNode = this.context.createGain();
    gainNode.gain.value = 0; // Init at 0

    const osc = this.context.createOscillator();
    osc.frequency.value = p.frequency;

    // Apply initial Phase
    this.applyPhase(osc, p.phase);

    // Connections
    osc.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    osc.start();

    this.nodes.set(p.id, { osc, gain: gainNode, lastPhase: p.phase });
  }

  public stopAll() {
    this.nodes.forEach((val, key) => {
      this.stopOscillator(key);
    });
    if (this.context) {
      this.context.suspend();
    }
    this.isRunning = false;
  }
}

export const audioEngine = new AudioEngine();