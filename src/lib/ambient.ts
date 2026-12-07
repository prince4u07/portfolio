// Low cinematic drone generated with Web Audio (no audio files needed).
export function createAmbient() {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let playing = false;

  const build = () => {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 360;
    filter.Q.value = 6;
    const lfo = context.createOscillator();
    const lfoGain = context.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(filter.frequency);
    [55, 55.4, 82.4, 110.2].forEach((frequency, index) => {
      const osc = context!.createOscillator();
      osc.type = index < 2 ? "sawtooth" : "sine";
      osc.frequency.value = frequency;
      const gain = context!.createGain();
      gain.gain.value = index < 2 ? 0.32 : 0.22;
      osc.connect(gain).connect(filter);
      osc.start();
    });
    filter.connect(master).connect(context.destination);
    lfo.start();
  };

  return {
    get playing() {
      return playing;
    },
    play() {
      if (!context) build();
      void context!.resume();
      master!.gain.cancelScheduledValues(context!.currentTime);
      master!.gain.linearRampToValueAtTime(0.05, context!.currentTime + 2.5);
      playing = true;
    },
    pause() {
      if (!context || !master) return;
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.linearRampToValueAtTime(0, context.currentTime + 0.8);
      playing = false;
    },
  };
}
