import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import confirmSoundFile from '../assets/sounds/confirmacao.wav';

let player: AudioPlayer | undefined;

/** Toca o som curto de confirmação no volume escolhido (0 a 1). O player é criado só na primeira vez. */
export function playConfirm(volume: number): void {
  player ??= createAudioPlayer(confirmSoundFile);
  player.volume = volume;
  void player.seekTo(0);
  player.play();
}
