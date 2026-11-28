/*
 * Music exported from nano.fm. This file is a starting point: edit it to fit your game.
 *
 * Usage:
 *   let buffer = renderSong(songs[NANOFM_MUSIC], instruments);
 *   // Then, in a click or key handler (browsers keep audio suspended until a user gesture):
 *   audioContext.resume();
 *   let source = audioContext.createBufferSource();
 *   source.buffer = buffer;
 *   source.connect(audioContext.destination);
 *   source.start();
 * songs holds every song of the project, indexed by constants (NANOFM_MUSIC, NANOFM_COIN, NANOFM_JUMP, NANOFM_JUMP_PAD, NANOFM_HURT): render
 * each once, at startup, and play its buffer whenever you need it (music, jingles, effects).
 * They share the instruments and this player, so each extra song costs only its data.
 *
 * Song: [bpm, unitsPerBeat, tracks]. Times are in song units (unitsPerBeat per beat).
 * Track: [instrumentIndex, patterns, placements, reverbSend = 0, volume = 1].
 *   volume is a gain applied to the track (1 = unchanged).
 * Pattern: notes [midi, startDelta, duration, velocity = 1]; startDelta is from the previous
 *   note in the pattern.
 * Placements: flat [patternIndex, startDelta, ...]; startDelta is from the previous placement.
 *
 * Instrument: [parameters, initialState, generate, tail]. generate(p, s, t, f, g, v, r) returns
 * one sample: p = parameters, s = per-note state (a fresh copy of initialState), t = seconds
 * since note start, f = frequency in Hz, g = gate (held duration) in seconds, v = velocity,
 * r = sample rate. Returning undefined ends the note early. tail = seconds a note may sound
 * after its gate ends.
 */

const random = Math.random;
const max = Math.max;
const min = Math.min;

/** ADSR amplitude at time t for a note held for `gate` seconds. Attack is linear; decay and release are curved by `power`. */
const envelope = (attack, decay, sustain, release, gate, t, power = 2) => {
  // Silent before the note starts (rounding can put a note's first sample at t = -1e-17,
  // which would make t / attack infinite with no attack).
  let level =
    t < 0
      ? 0
      : t < attack
      ? t / attack
      : t < attack + decay
        ? 1 - (1 - sustain) * (1 - (1 - (t - attack) / decay) ** power)
        : sustain;
  return t < gate ? level : t < gate + release ? level * (1 - (t - gate) / release) ** power : 0;
};

const audioContext = new AudioContext();

const NANOFM_MUSIC = 0;
const NANOFM_COIN = 1;
const NANOFM_JUMP = 2;
const NANOFM_JUMP_PAD = 3;
const NANOFM_HURT = 4;

const songs = [
  // Music
  [130, 20, [
    [
      0,
      [
        [[36,0,9],[48,10,9],[36,10,9],[48,10,9],[36,10,9],[48,10,9],[36,10,9],[48,10,9],[33,10,9],[45,10,9],[33,10,9],[45,10,9],[33,10,9],[45,10,9],[33,10,9],[45,10,9],[29,10,9],[41,10,9],[29,10,9],[41,10,9],[29,10,9],[41,10,9],[29,10,9],[41,10,9],[31,10,9],[43,10,9],[31,10,9],[43,10,9],[31,10,9],[43,10,9],[35,10,9],[38,10,9]],
      ],
      [0,0],
      0,
      0.22387211385683395,
    ],
    [
      1,
      [
        [[76,0,10],[79,10,10],[84,10,20],[79,20,10],[76,10,10],[79,10,20],[81,20,10],[79,10,10],[76,10,20],[72,20,20],[76,20,20],[77,20,10],[81,10,10],[84,10,20],[81,20,10],[77,10,10],[81,10,20],[79,20,20],[83,20,10],[86,10,10],[83,10,20],[79,20,20]],
      ],
      [0,0],
      0,
      0.19952623149688797,
    ],
    [
      2,
      [
        [[48,0,5],[48,20,5],[48,20,5],[48,20,5]],
      ],
      [0,0,0,80,0,80,0,80],
      0,
      0.28183829312644537,
    ],
    [
      3,
      [
        [[60,10,2],[60,20,2],[60,20,2],[60,20,2]],
      ],
      [0,0,0,80,0,80,0,80],
      0,
      0.3981071705534972,
    ],
  ], , 7.38462],
  // Coin
  [240, 4, [
    [
      4,
      [
        [[83,0,1],[88,1,3]],
      ],
      [0,0],
    ],
  ], , 1],
  // Jump
  [240, 5, [
    [
      5,
      [
        [[55,0,6]],
      ],
      [0,0],
      0,
      0.7943282347242815,
    ],
  ], , 1],
  // Jump pad
  [240, 1, [
    [
      6,
      [
        [[60,0,2]],
      ],
      [0,0],
    ],
  ], , 1],
  // Hurt
  [240, 2, [
    [
      7,
      [
        [[69,0,2]],
      ],
      [0,0],
    ],
    [
      2,
      [
        [[48,0,1]],
      ],
      [0,0],
    ],
  ], , 1],
];

const instruments = [
  // Triangle Bass
  [
    [],
    [],
    (p, s, t, f, g, v) => 0.35 * v * envelope(0.005, 0.15, 0.8, 0.06, g, t) * (4 * Math.abs(((f * t) % 1) - 0.5) - 1),
    0.06,
  ],
  // Square Lead
  [
    [],
    [],
    (p, s, t, f, g, v) => 0.2 * v * envelope(0.005, 0.1, 0.7, 0.1, g, t) * ((f * t + ((f * 0.008702) / 34.56) * Math.sin(34.56 * t)) % 1 < 0.5 ? 1 : -1),
    0.1,
  ],
  // Simple Kick
  [
    [],
    [],
    (p, s, t, f, g, v) => 0.6 * v * envelope(0.001, 0.18, 0, 0.02, g, t) * (Math.sin(2 * Math.PI * ((f * (Math.exp(-10.4 * t) - 1)) / -10.4))),
    0.02,
  ],
  // Simple Hat
  [
    [],
    [],
    (p, s, t, f, g, v) => 0.3 * v * envelope(0.001, 0.03, 0, 0.02, g, t) * (random() * 2 - 1),
    0.02,
  ],
  // SFX Coin
  [
    [],
    [],
    (p, s, t, f, g, v) => 0.25 * v * envelope(0.002, 0.25, 0, 0.05, g, t) * ((f * t) % 1 < 0.5 ? 1 : -1),
    0.05,
  ],
  // SFX Jump
  [
    [],
    [],
    (p, s, t, f, g, v) => 0.3 * v * envelope(0.003, 0.3, 0, 0.04, g, t) * (((f * (Math.exp(2.31 * t) - 1)) / 2.31) % 1 < 0.5 ? 1 : -1),
    0.04,
  ],
  // SFX Power-up
  [
    [],
    [],
    (p, s, t, f, g, v) => 0.4 * v * envelope(0.005, 0.5, 0, 0.05, g, t) * (4 * Math.abs((((f * (Math.exp(3.466 * t) - 1)) / 3.466) % 1) - 0.5) - 1),
    0.05,
  ],
  // SFX Hurt
  [
    [],
    [],
    (p, s, t, f, g, v) => 0.25 * v * envelope(0.002, 0.25, 0, 0.05, g, t) * (((f * (Math.exp(-3.466 * t) - 1)) / -3.466) % 1 < 0.3 ? 1 : -1),
    0.05,
  ],
];

/**
 * Call visit(instrumentIndex, midi, start, duration, velocity, volume) for every note in the
 * song, with times in song units.
 */
const forEachNote = (tracks, visit) => {
  for (let [instrumentIndex, patterns, placements, , volume = 1] of tracks) {
    let placementStart = 0;
    for (let i = 0; i < placements.length; i += 2) {
      placementStart += placements[i + 1];
      let start = placementStart;
      for (let [midi, startDelta, duration, velocity = 1] of patterns[placements[i]]) {
        start += startDelta;
        visit(instrumentIndex, midi, start, duration, velocity, volume);
      }
    }
  }
};

/**
 * Render a whole song into a stereo AudioBuffer, ready for an AudioBufferSourceNode.
 * This runs synchronously and can take a while for long songs.
 */
const renderSong = (song, instruments) => {
  let [bpm, unitsPerBeat, tracks] = song;
  let secondsPerUnit = 60 / bpm / unitsPerBeat;
  let sampleRate = audioContext.sampleRate;

  let duration = 0;
  forEachNote(tracks, (instrumentIndex, midi, start, length) => {
    let tail = instruments[instrumentIndex][3];
    duration = max(duration, (start + length) * secondsPerUnit + tail);
  });

  let buffer = audioContext.createBuffer(2, Math.ceil(duration * sampleRate), sampleRate);
  let left = buffer.getChannelData(0);
  let right = buffer.getChannelData(1);

  forEachNote(tracks, (instrumentIndex, midi, start, length, velocity, volume) => {
    let [parameters, initialState, generate, tail] = instruments[instrumentIndex];
    let startTime = start * secondsPerUnit;
    let gate = length * secondsPerUnit;
    let endSample = min(left.length, Math.ceil((startTime + gate + tail) * sampleRate));
    let state = [...initialState];
    let frequency = 440 * 2 ** ((midi - 69) / 12);
    for (let i = Math.floor(startTime * sampleRate); i < endSample; i++) {
      let t = i / sampleRate - startTime;
      let sample = generate(parameters, state, t, frequency, gate, velocity, sampleRate);
      if (sample === undefined) {
        break;
      }
      sample *= volume;
      left[i] = right[i] += sample;
    }
  });

  return buffer;
};

export { audioContext, instruments, renderSong, NANOFM_MUSIC, NANOFM_COIN, NANOFM_JUMP, NANOFM_JUMP_PAD, NANOFM_HURT, songs };
