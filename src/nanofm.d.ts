// TypeScript declarations for the nano.fm js13k export next to this file (generated).

/** [bpm, unitsPerBeat, tracks, reverb ([duration, decay]), musical length in seconds]. */
export type Song = [number, number, unknown[], [number, number] | undefined, number];
/** [parameters, initialState, generate, tail]. */
export type Instrument = [number[], number[], (...args: any[]) => unknown, number];

export declare const audioContext: AudioContext;
export declare const instruments: Instrument[];
export declare const songs: Song[];
export declare const NANOFM_MUSIC: 0;
export declare const NANOFM_COIN: 1;
export declare const NANOFM_JUMP: 2;
export declare const NANOFM_JUMP_PAD: 3;
export declare const NANOFM_HURT: 4;
export declare function renderSong(song: Song, instruments: Instrument[]): AudioBuffer;
