import { OscillatorParam } from '../types';

const reverseBits = (x: number, bits: number) => {
  let y = 0;
  for (let i = 0; i < bits; i++) {
    y = (y << 1) | (x & 1);
    x >>= 1;
  }
  return y;
};

export class SimulationEngine {
  private currentSample: number = 0;
  private lastRawSample: number = 0; // The raw amplitude of the very last sample processed
  private sampleRate: number = 44100;
  private fftSize: number = 8192;
  
  // Ring Buffer for the Heerens Energy signal
  private energyBuffer: Float32Array | null = null;
  
  // Time tracking for Sliding Window
  private lastFrameTime: number = 0;
  
  private lastSpectrum: Float32Array | null = null;
  private smoothingTimeConstant: number = 0.3;

  public setSampleRate(rate: number) {
    this.sampleRate = rate;
  }

  // Duplicate logic from AudioEngine to ensure identical values
  private calculateAmplitude(
    osc: OscillatorParam, 
    allOscs: OscillatorParam[], 
    globalHeerens: boolean
  ): number {
    const isAnySolo = allOscs.some(o => o.solo);
    if (!osc.active) return 0;
    if (isAnySolo && !osc.solo) return 0;
    
    let amplitude = osc.multiplier;
    if (globalHeerens && osc.useHeerens) {
      const activeHeerensOscs = allOscs.filter(o => o.active && o.useHeerens);
      if (activeHeerensOscs.length > 0) {
        const fMin = Math.min(...activeHeerensOscs.map(o => o.frequency));
        if (osc.frequency > 0) {
          amplitude = (fMin / osc.frequency) * 1.0;
        }
      }
    }
    return amplitude;
  }

  public generateHeerensData(oscillators: OscillatorParam[], globalHeerens: boolean): Uint8Array {
    // Initialize buffers if needed
    if (!this.energyBuffer || this.energyBuffer.length !== this.fftSize) {
        this.energyBuffer = new Float32Array(this.fftSize);
        this.lastFrameTime = performance.now();
        this.lastRawSample = 0;
        // Do not reset currentSample, allows continuity if parameters change
    }

    // 1. Calculate Delta (How many samples passed since last frame?)
    const now = performance.now();
    let dt = now - this.lastFrameTime;
    this.lastFrameTime = now;

    // Safety: If dt is huge (tab inactive > 500ms), clamp it to one frame (16ms)
    // to prevent calculating millions of samples at once and freezing the UI.
    if (dt > 500) dt = 16.66; 

    // Calculate needed samples. 
    // Example: 16.6ms * 44.1kHz = ~735 samples
    let samplesNeeded = Math.round(this.sampleRate * (dt / 1000));
    
    // Safety: Ensure we don't process more than the buffer size in one go
    if (samplesNeeded > this.fftSize) samplesNeeded = this.fftSize;
    if (samplesNeeded < 1) samplesNeeded = 1; // Always process at least 1 to keep moving

    // 2. Generate Chunk & 3. Process Chunk (Heerens Math)
    // We generate ONLY the new slice of time.
    
    const activeOscs = oscillators
        .map(o => ({
            freq: o.frequency,
            amp: this.calculateAmplitude(o, oscillators, globalHeerens),
            phaseRad: (o.phase * Math.PI) / 180
        }))
        .filter(o => o.amp > 0);

    const chunkEnergies = new Float32Array(samplesNeeded);

    // If silence, fill chunk with 0 (but we still update buffer to scroll out old data)
    if (activeOscs.length === 0) {
        chunkEnergies.fill(0);
        this.currentSample += samplesNeeded;
        this.lastRawSample = 0;
    } else {
        // Generate new waveforms and apply Heerens immediately on this small chunk
        for (let i = 0; i < samplesNeeded; i++) {
            const t = (this.currentSample + i) / this.sampleRate;
            let rawValue = 0;
            
            // Optimization: Unrolled simple loop
            for (let o = 0; o < activeOscs.length; o++) {
                const osc = activeOscs[o];
                rawValue += osc.amp * Math.sin(2 * Math.PI * osc.freq * t + osc.phaseRad);
            }

            // --- HEERENS MATH (Differentiation & Squaring) ---
            // v = dx/dt. We use discrete difference.
            // Critical: Use lastRawSample from previous chunk for the very first sample here
            const velocity = rawValue - this.lastRawSample;
            
            // Energy ~ velocity squared
            chunkEnergies[i] = velocity * velocity;

            // Update state
            this.lastRawSample = rawValue;
        }
        this.currentSample += samplesNeeded;
    }

    // 4. Update Ring Buffer (Sliding Window)
    // Shift existing data left
    this.energyBuffer.copyWithin(0, samplesNeeded);
    // Copy new chunk to the end
    this.energyBuffer.set(chunkEnergies, this.fftSize - samplesNeeded);

    // 5. Prepare Windowed Buffer for FFT
    // We work on a copy to apply Hanning window without corrupting the ring buffer history
    const windowedBuffer = new Float32Array(this.fftSize);
    for (let i = 0; i < this.fftSize; i++) {
       // Hanning Window
       const win = 0.5 * (1 - Math.cos(2 * Math.PI * i / (this.fftSize - 1)));
       windowedBuffer[i] = this.energyBuffer[i] * win;
    }

    // 6. FFT
    const spectrum = this.computeRealFFTMagnitude(windowedBuffer);

    // 7. Smoothing & Normalization (Same as before)
    if (!this.lastSpectrum || this.lastSpectrum.length !== spectrum.length) {
        this.lastSpectrum = new Float32Array(spectrum.length);
    }

    const output = new Uint8Array(spectrum.length);
    for (let i = 0; i < spectrum.length; i++) {
        // Smooth
        this.lastSpectrum[i] = (this.smoothingTimeConstant * this.lastSpectrum[i]) + 
                               ((1 - this.smoothingTimeConstant) * spectrum[i]);
        
        const val = this.lastSpectrum[i];
        
        // Log mapping
        const db = 10 * Math.log10(val + 1e-10); 
        
        const minDb = -30;
        const maxDb = 50; 
        
        let normalized = (db - minDb) / (maxDb - minDb);
        if (normalized < 0) normalized = 0;
        if (normalized > 1) normalized = 1;
        
        output[i] = Math.floor(normalized * 255);
    }
    
    // Mask DC
    output[0] = 0; 
    output[1] = 0;
    
    return output;
  }

  private computeRealFFTMagnitude(realInput: Float32Array): Float32Array {
      const n = realInput.length;
      const levels = 31 - Math.clz32(n); 
      
      const real = new Float32Array(n);
      const imag = new Float32Array(n);

      for (let i = 0; i < n; i++) {
          real[i] = realInput[reverseBits(i, levels)];
      }

      for (let size = 2; size <= n; size *= 2) {
          const half = size / 2;
          const angleStep = -Math.PI / half;
          let wReal = 1;
          let wImag = 0;
          const wRealStep = Math.cos(angleStep);
          const wImagStep = Math.sin(angleStep);

          for (let j = 0; j < half; j++) {
              for (let i = j; i < n; i += size) {
                  const k = i + half;
                  const tReal = wReal * real[k] - wImag * imag[k];
                  const tImag = wReal * imag[k] + wImag * real[k];
                  
                  real[k] = real[i] - tReal;
                  imag[k] = imag[i] - tImag;
                  real[i] += tReal;
                  imag[i] += tImag;
              }
              const tempWReal = wReal * wRealStep - wImag * wImagStep;
              wImag = wReal * wImagStep + wImag * wRealStep;
              wReal = tempWReal;
          }
      }

      const outputSize = n / 2;
      const mags = new Float32Array(outputSize);
      for (let i = 0; i < outputSize; i++) {
          mags[i] = Math.sqrt(real[i] * real[i] + imag[i] * imag[i]);
      }
      return mags;
  }
}

export const simulationEngine = new SimulationEngine();