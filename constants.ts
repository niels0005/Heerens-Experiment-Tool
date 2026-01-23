import { Experiment } from './types';

const CAT_3_2 = "3.2. Pitch perception in incomplete harmonic sound complexes";
const CAT_3_3 = "3.3. Residual pitch perception in enharmonic tone series";
const CAT_3_4 = "3.4. Addition of harmonics and their influence on beat phenomena";
const CAT_3_5 = "3.5. Modifying a beat frequency by adding a low frequency stimulus";
const CAT_3_7 = "3.7. Is pitch shift in an enharmonic tone complex an illusion?";
const CAT_3_8 = "3.8. Infrasound can also be heard according to the squaring principle";
const CAT_4_0 = "4.0. Phase & Pitch Verification (CI Experiments)";

export const EXPERIMENTS: Experiment[] = [
  // --- 3.2 ---
  {
    id: '3.2.0',
    category: CAT_3_2,
    name: 'Experiment 3.2.0',
    description: 'f0=200, f1=400, f2=700, f3=900 Hz. Goal: You will hear a harmonic tone (missing fundamental).',
    oscillators: [
      { frequency: 200, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 700, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 900, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },
  {
    id: '3.2.1a',
    category: CAT_3_2,
    name: 'Experiment 3.2.1 (99Hz)',
    description: 'Adds f4=99Hz (Amp 2). Goal: You will hear a beat of 2 Hz.',
    oscillators: [
      { frequency: 200, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 700, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 900, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 99, multiplier: 2.0, phase: 0, useHeerens: false },
    ]
  },
  {
    id: '3.2.1b',
    category: CAT_3_2,
    name: 'Experiment 3.2.1 (101Hz)',
    description: 'Adds f4=101Hz (Amp 2). Goal: You will hear a beat of 2 Hz.',
    oscillators: [
      { frequency: 200, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 700, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 900, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 101, multiplier: 2.0, phase: 0, useHeerens: false },
    ]
  },

  // --- 3.3 ---
  {
    id: '3.3.1',
    category: CAT_3_3,
    name: 'Experiment 3.3.1',
    description: '1400, 1600.5, 1800 Hz (1/f). Goal: 1 Hz beat in the phantom tone.',
    oscillators: [
      { frequency: 1400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1600.5, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1800, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },
  {
    id: '3.3.2',
    category: CAT_3_3,
    name: 'Experiment 3.3.2',
    description: '1400, 1599.5, 1800 Hz (1/f). Goal: 1 Hz beat.',
    oscillators: [
      { frequency: 1400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1599.5, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1800, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },

  // --- 3.4 ---
  {
    id: '3.4.0',
    category: CAT_3_4,
    name: 'Experiment 3.4.0',
    description: '1200, 1400, 1599.5, 1800, 2000 Hz (1/f). Goal: Beat slows to 0.5 Hz.',
    oscillators: [
      { frequency: 1200, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1599.5, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1800, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2000, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },

  // --- 3.5 ---
  {
    id: '3.5.2',
    category: CAT_3_5,
    name: 'Experiment 3.5.2 (Success)',
    description: '1400, 1601, 1800 (1/f) + 100 Hz (Flat). Goal: 100Hz SQUARES to 200Hz, changing beat 2Hz -> 1Hz.',
    oscillators: [
      { frequency: 1400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1601, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1800, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 100, multiplier: 2.0, phase: 0, useHeerens: false },
    ]
  },
  {
    id: '3.5.3',
    category: CAT_3_5,
    name: 'Experiment 3.5.3 (Counter Proof)',
    description: '1400, 1601, 1800 (1/f) + 200 Hz (Flat, Amp 1.41). Goal: 200Hz SQUARES to 400Hz, so beat STAYS 2Hz.',
    oscillators: [
      { frequency: 1400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1601, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1800, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 200, multiplier: 1.414, phase: 0, useHeerens: false },
    ]
  },

  // --- 3.7 ---
  {
    id: '3.7.0',
    category: CAT_3_7,
    name: 'Experiment 3.7.0',
    description: '7-Tone Harmonic: 1400 to 2600 Hz steps of 200 (1/f).',
    oscillators: [
      { frequency: 1400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1600, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1800, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2000, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2200, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2600, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },
  {
    id: '3.7.1',
    category: CAT_3_7,
    name: 'Experiment 3.7.1 (Pitch Shift Illusion)',
    description: '3.7.0 + Twin: 201, 402 Hz (Flat, Mult 2.45). Goal: 1 Hz beat.',
    oscillators: [
      { frequency: 1400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1600, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1800, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2000, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2200, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2600, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 201, multiplier: 2.45, phase: 0, useHeerens: false },
      { frequency: 402, multiplier: 2.45, phase: 0, useHeerens: false },
    ]
  },
  {
    id: '3.7.3',
    category: CAT_3_7,
    name: 'Experiment 3.7.3 (Enharmonic)',
    description: '1430 to 2630 Hz steps of 200 (1/f).',
    oscillators: [
      { frequency: 1430, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1630, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1830, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2030, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2230, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2430, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2630, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },
  {
    id: '3.7.6',
    category: CAT_3_7,
    name: 'Experiment 3.7.6 (Illusion Proof)',
    description: '3.7.3 + Twin 203, 406 Hz. Goal: 3 Hz beat proves pitch stays 200Hz.',
    oscillators: [
      { frequency: 1430, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1630, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1830, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2030, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2230, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2430, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2630, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 203, multiplier: 2.45, phase: 0, useHeerens: false },
      { frequency: 406, multiplier: 2.45, phase: 0, useHeerens: false },
    ]
  },

  // --- 3.8 ---
  {
    id: '3.8.1',
    category: CAT_3_8,
    name: 'Experiment 3.8.1',
    description: '600, 610, 620 Hz (1/f). Goal: 10 Hz vibrato.',
    oscillators: [
      { frequency: 600, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 610, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 620, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },
  {
    id: '3.8.2',
    category: CAT_3_8,
    name: 'Experiment 3.8.2',
    description: '600, 609, 620 Hz (1/f). Goal: 2 Hz beat in vibrato.',
    oscillators: [
      { frequency: 600, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 609, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 620, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },
  {
    id: '3.8.9',
    category: CAT_3_8,
    name: 'Experiment 3.8.9 (Phase Cancellation)',
    description: '600, 609, 620, 700, 720 (0°) + 711 Hz (180°!). Goal: Beat disappears.',
    oscillators: [
      { frequency: 600, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 609, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 620, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 700, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 711, multiplier: 1.0, phase: 180, useHeerens: true },
      { frequency: 720, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },

  // --- 4.0 (CI Experiments) ---
  {
    id: '4.0A',
    category: CAT_4_0,
    name: 'Exp 4.0A: Reference (All Phase 0)',
    description: 'Harmonics 4-10 of 200Hz (800-2000Hz). All phases 0°. Expectation: Clear 200 Hz tone.',
    oscillators: [
      { frequency: 800, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1000, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1200, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1400, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1600, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1800, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 2000, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },
  {
    id: '4.0B',
    category: CAT_4_0,
    name: 'Exp 4.0B: CI Phase Alternation',
    description: 'Alternating phases (0°/90°). Standard theory: Pitch doubles to 400Hz. Heerens: Stays 200Hz due to differentiation.',
    oscillators: [
      { frequency: 800, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1000, multiplier: 1.0, phase: 90, useHeerens: true },
      { frequency: 1200, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1400, multiplier: 1.0, phase: 90, useHeerens: true },
      { frequency: 1600, multiplier: 1.0, phase: 0, useHeerens: true },
      { frequency: 1800, multiplier: 1.0, phase: 90, useHeerens: true },
      { frequency: 2000, multiplier: 1.0, phase: 0, useHeerens: true },
    ]
  },
];