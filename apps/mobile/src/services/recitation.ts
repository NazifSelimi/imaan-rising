/** One player for the whole app, so two recitations can never overlap. */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { create } from 'zustand/index.js';
import { audioUrl, numberInQuran, type AyahRef } from '@/src/lib/quran';

interface RecitationState {
  ref: AyahRef | null;
  status: 'idle' | 'loading' | 'playing' | 'paused' | 'error';
}
export const useRecitation = create<RecitationState>()(() => ({ ref: null, status: 'idle' }));

let player: AudioPlayer | null = null;
let request = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let onFinished: ((ref: AyahRef) => void) | null = null;

export const isSameAyah = (a: AyahRef | null, b: AyahRef | null) => Boolean(a && b && numberInQuran(a) === numberInQuran(b));

const release = () => {
  clearTimeout(timer);
  request++;
  player?.pause();
  player?.remove();
  player = null;
};

export const stopRecitation = () => {
  release();
  onFinished = null;
  useRecitation.setState({ ref: null, status: 'idle' });
};

export const playAyah = async (ref: AyahRef, reciterId: string, finished?: (ref: AyahRef) => void) => {
  release();
  const mine = request;
  onFinished = finished ?? null;
  useRecitation.setState({ ref, status: 'loading' });
  const fail = () => {
    if (mine !== request) return;
    release();
    useRecitation.setState({ ref, status: 'error' });
  };
  try {
    await setAudioModeAsync({ playsInSilentMode: true });
    if (mine !== request) return;
    const current = createAudioPlayer({ uri: audioUrl(ref, reciterId) }, { updateInterval: 200 });
    player = current;
    timer = setTimeout(fail, 15000);
    current.addListener('playbackStatusUpdate', (status) => {
      if (mine !== request) return;
      if (status.didJustFinish) {
        const done = onFinished;
        stopRecitation();
        done?.(ref);
      } else if (status.playing && !status.isBuffering) {
        clearTimeout(timer);
        useRecitation.setState({ status: 'playing' });
      }
    });
    current.play();
  } catch {
    fail();
  }
};

export const toggleRecitation = (ref: AyahRef, reciterId: string, finished?: (ref: AyahRef) => void) => {
  const state = useRecitation.getState();
  if (!isSameAyah(state.ref, ref) || state.status === 'error' || state.status === 'idle') return void playAyah(ref, reciterId, finished);
  if (state.status === 'paused') {
    player?.play();
    useRecitation.setState({ status: 'playing' });
  } else if (state.status === 'playing') {
    player?.pause();
    useRecitation.setState({ status: 'paused' });
  } else stopRecitation();
};
