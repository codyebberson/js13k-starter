// Music and sound effects composed in nano.fm. src/nanofm.js is exported from the nano.fm
// project "js13k Starter" (Export > js13k player + every song): one player, the shared
// instruments, and every song as data, indexed by NANOFM_ constants. Each song renders once to
// an AudioBuffer at startup.
import { audioContext, instruments, NANOFM_MUSIC, renderSong, songs } from './nanofm.js';

const buffers = songs.map((song) => renderSong(song, instruments));

/** Play a song or sound effect (a NANOFM_ constant); `loop` repeats it on the beat. */
export function playSound(index: number, loop = false): void {
  const source = audioContext.createBufferSource();
  source.buffer = buffers[index];
  if (loop) {
    // The buffer also holds the last notes' release: loop at the song's musical length.
    source.loop = true;
    source.loopEnd = songs[index][4] as number;
  }
  source.connect(audioContext.destination);
  source.start();
}

// Browsers keep audio suspended until a user gesture: start the music on the first one.
const startMusic = (): void => {
  removeEventListener('keydown', startMusic);
  removeEventListener('pointerdown', startMusic);
  audioContext.resume();
  playSound(NANOFM_MUSIC, true);
};
addEventListener('keydown', startMusic);
addEventListener('pointerdown', startMusic);
