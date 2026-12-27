import { useContext } from 'react';
import { AudioContext } from '@/app/providers';

export function useAudio() {
  return useContext(AudioContext);
}
