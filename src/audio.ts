// Music and sound effects composed in nano.fm. src/nanofm.js is exported from the nano.fm
// project "js13k Starter" (Export > js13k player + every song): one player, the shared
// instruments, and every song as data. Each song renders once to an AudioBuffer at startup.
import { audioContext, instruments, renderSong, songLengths, songs } from './nanofm.js';

export type SoundName = keyof typeof songs;

const buffers = {} as Record<SoundName, AudioBuffer>;
for (const name of Object.keys(songs) as SoundName[]) {
  buffers[name] = renderSong(songs[name], instruments);
}

/** Play a song or sound effect by its nano.fm name; `loop` repeats it on the beat. */
export function playSound(name: SoundName, loop = false): void {
  const source = audioContext.createBufferSource();
  source.buffer = buffers[name];
  if (loop) {
    // The buffer also holds the last notes' release: loop at the song's musical length.
    source.loop = true;
    source.loopEnd = songLengths[name];
  }
  source.connect(audioContext.destination);
  source.start();
}

// Browsers keep audio suspended until a user gesture: start the music on the first one.
const startMusic = (): void => {
  removeEventListener('keydown', startMusic);
  removeEventListener('pointerdown', startMusic);
  audioContext.resume();
  playSound('Music', true);
};
addEventListener('keydown', startMusic);
addEventListener('pointerdown', startMusic);
