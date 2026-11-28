import { useEffect, useRef, useState } from 'react';

export function useCallAudio() {
  const ringtone = useRef<AudioContext | null>(null);
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  const [audioError, setAudioError] = useState('');

  function stop() {
    const context = ringtone.current;
    ringtone.current = null;
    if (context) void context.close().catch(() => {});

    const utterance = speech.current;
    speech.current = null;
    if (utterance) {
      utterance.onerror = null;
      utterance.onend = null;
      window.speechSynthesis.cancel();
    }
  }

  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return stop;
  }, []);

  function ring() {
    stop();
    if (!window.AudioContext) return;
    let context: AudioContext;
    try {
      context = new AudioContext();
    } catch {
      return;
    }
    ringtone.current = context;

    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.connect(volume).connect(context.destination);
    tone.frequency.value = 440;
    const now = context.currentTime;
    volume.gain.setValueAtTime(0, now);

    for (const delay of [0, 0.48, 1.65, 2.13]) {
      volume.gain.setValueAtTime(0, now + delay);
      volume.gain.linearRampToValueAtTime(0.12, now + delay + 0.04);
      volume.gain.setValueAtTime(0.12, now + delay + 0.28);
      volume.gain.linearRampToValueAtTime(0, now + delay + 0.34);
    }

    tone.onended = () => {
      if (ringtone.current === context) {
        ringtone.current = null;
        void context.close().catch(() => {});
      }
    };
    tone.start(now);
    tone.stop(now + 2.5);
    void context.resume().catch(() => {});
  }

  function speak(text: string) {
    stop();
    setAudioError('');
    const synth = window.speechSynthesis;
    const voices = synth?.getVoices().filter((voice) => voice.localService) ?? [];
    const voice =
      voices.find((option) => option.lang.toLowerCase() === 'en-gb') ??
      voices.find((option) => option.lang.toLowerCase().startsWith('en'));

    const unavailable =
      'Sound is unavailable. Read the transcript below.';
    if (!voice || !window.SpeechSynthesisUtterance) {
      setAudioError(unavailable);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.9;
    utterance.onerror = () => setAudioError(unavailable);
    utterance.onend = () => {
      speech.current = null;
    };
    speech.current = utterance;
    synth.speak(utterance);
  }

  return { ring, speak, stop, audioError };
}
