(() => {
  'use strict';

  // All three harmonies share D, E and A. The bass changes the colour of
  // those notes as the new world comes into focus.
  const worlds = [
    { chord: [38, 45, 57, 64, 66], scale: [50, 57, 62, 64, 66, 69, 74],
      phrase: [3, 5, 2, 1, 4, 3, 2], wind: [210, 1850], swell: .092, period: 5.2 },
    { chord: [35, 42, 57, 62, 64], scale: [47, 54, 57, 62, 64, 66, 69],
      phrase: [4, 3, 2, 5, 1, 3], wind: [340, 2700], swell: .145, period: 3.9 },
    { chord: [28, 40, 50, 57, 67], scale: [40, 47, 50, 52, 55, 57, 62],
      phrase: [3, 1, 5, 2, 4, 1], wind: [80, 650], swell: .064, period: 6.1 }
  ];
  const clamp = x => Math.max(0, Math.min(1, +x || 0));
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  let ctx, master, air, wave, instrument, space, current, quietTimer, phraseTimer;
  let enabled = false, selected = 0, lastTouch = -Infinity;

  function gain(to, amount) {
    const n = ctx.createGain();
    n.gain.value = amount;
    n.connect(to);
    return n;
  }
  function pan(to, pos) {
    if (!ctx.createStereoPanner) return to;
    const n = ctx.createStereoPanner();
    n.pan.value = pos;
    n.connect(to);
    return n;
  }
  function filter(to, type, frequency, q) {
    const n = ctx.createBiquadFilter();
    n.type = type;
    n.frequency.value = frequency;
    n.Q.value = q;
    n.connect(to);
    return n;
  }
  function oscillator(to, frequency, timbre) {
    const n = ctx.createOscillator();
    n.frequency.value = frequency;
    if (timbre) n.setPeriodicWave(timbre);
    n.connect(to);
    n.start();
    return n;
  }
  function glide(param, value, time) {
    const now = ctx.currentTime;
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
    else {
      const previous = param.value;
      param.cancelScheduledValues(now);
      param.setValueAtTime(previous, now);
    }
    param.setTargetAtTime(value, now, time);
  }

  function init() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    ctx = new Context();
    master = gain(ctx.destination, 0);
    instrument = gain(master, 1);
    // Very soft, differently timed reflections, with no persistent feedback
    // loop. The room naturally becomes silent when the last tone releases.
    space = gain(instrument, .82);
    const reflection = filter(gain(instrument, 1), 'lowpass', 1350, -.8);
    for (const [time, pos, level] of [[.091, -.6, .22], [.169, .55, .18],
      [.412, -.29, .13], [.695, .39, .08], [1.07, -.39, .054]]) {
      const delay = ctx.createDelay(1.2);
      delay.delayTime.value = time;
      space.connect(delay);
      delay.connect(gain(pan(reflection, pos), level));
    }
    wave = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, .23, .095, .024, .013]));
    // Uncorrelated stereo air. The material remains stationary white noise
    // across the loop point; all moving filters are downstream of the loop.
    air = ctx.createBuffer(2, Math.round(ctx.sampleRate * 5.71), ctx.sampleRate);
    for (let k = 0; k < 2; ++k) {
      const data = air.getChannelData(k);
      for (let i = 0; i < data.length; ++i) data[i] = Math.random() * 2 - 1;
    }
    return true;
  }

  function openWorld(index) {
    clearTimeout(phraseTimer);
    const old = current;
    if (old) {
      glide(old.bus.gain, 0, .41);
      old.sources.forEach(source => source.stop(ctx.currentTime + 2.75));
    }
    const setting = worlds[index];
    const bus = gain(instrument, 0);
    const sources = [];
    current = {bus, sources, index, step: 0};
    glide(bus.gain, 1, old ? .53 : .29);

    // Slightly different breathing periods and tuning drift keep the chord
    // in motion even when a visitor leaves a scene open for several minutes.
    const vibrato = (param, rate, amount) => {
      sources.push(oscillator(gain(param, amount), rate));
    };
    setting.chord.forEach((n, i) => {
      const weight = [.052, .032, .022, .015, .011][i];
      const volume = gain(pan(bus, [0, -.09, .37, -.46, .19][i]), weight);
      const tone = oscillator(volume, hz(n), wave);
      sources.push(tone);
      vibrato(tone.detune, .029 + i * .013, 1.8 + i * 1.2);
      vibrato(volume.gain, .042 + .0191 * i, weight * (.24 + i * .092));
    });
    const volume = gain(bus, index === 2 ? .086 : .05);
    const [bottom, top] = setting.wind;
    const cutoff = filter(volume, 'lowpass', top, -3);
    const wind = ctx.createBufferSource();
    wind.buffer = air;
    wind.loop = true;
    wind.connect(filter(cutoff, 'highpass', bottom, -2));
    wind.start(0, Math.random() * air.duration);
    sources.push(wind);
    vibrato(volume.gain, setting.swell, volume.gain.value * .63);
    vibrato(cutoff.frequency, setting.swell * .63, top * .39);
    phraseTimer = setTimeout(phrase, 1250);
  }

  // A slow bowed onset, then a fading mist of slightly stretched harmonics.
  function note(midi, position, strength, touched) {
    const at = ctx.currentTime;
    const length = touched ? 3.3 : 6.4;
    const attack = touched ? .072 : .71;
    const layer = pan(space, position);
    for (const [ratio, level, life] of [[1, 1, 1], [1.004, .48, .83], [2.002, .22, .64], [3.012, .062, .32]]) {
      const voice = gain(layer, 0);
      const tone = oscillator(voice, hz(midi) * ratio);
      const end = at + length * life;
      tone.detune.setValueAtTime(touched ? 3 : -14, at);
      tone.detune.linearRampToValueAtTime(0, at + attack * 1.42);
      voice.gain.setValueAtTime(0, at);
      voice.gain.linearRampToValueAtTime(strength * level, at + attack * life);
      voice.gain.exponentialRampToValueAtTime(.00001, end);
      voice.gain.linearRampToValueAtTime(0, end + .03);
      tone.stop(end + .04);
    }
  }
  function phrase() {
    if (!enabled || !current) return;
    const {scale, phrase: sequence, period} = worlds[current.index];
    const i = current.step++;
    note(scale[sequence[i % sequence.length]], .39 * Math.sin(i * 2.12), .021, false);
    const duration = period * [1, .64, 1.75, 1.09, .79, 1.21, 1.58][i % 7];
    phraseTimer = setTimeout(phrase, 1000 * duration);
  }

  function scene(index) {
    if (Number.isInteger(index) && worlds[index]) selected = index;
    if (enabled && ctx && current?.index !== selected) openWorld(selected);
  }
  function set(on, index) {
    if (!on) {
      const wasEnabled = enabled;
      enabled = false;
      scene(index);
      if (!wasEnabled) return;
      clearTimeout(phraseTimer);
      glide(master.gain, 0, .021);
      quietTimer = setTimeout(() => {
        if (!enabled && ctx.state === 'running') ctx.suspend().catch(() => {});
      }, 155);
      return;
    }
    if (!ctx && !init()) return;
    clearTimeout(quietTimer);
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    const wasEnabled = enabled;
    enabled = true;
    const before = current;
    scene(index);
    if (!wasEnabled && before === current) phraseTimer = setTimeout(phrase, 1800);
    glide(master.gain, .81, .14);
  }
  function accent(x, y) {
    if (!enabled || !current || ctx.state !== 'running' || ctx.currentTime - lastTouch < .185) return;
    lastTouch = ctx.currentTime;
    const scale = worlds[selected].scale;
    const n = scale[Math.round((1 - clamp(y)) * (scale.length - 1))];
    note(n, (clamp(x) - .5) * 1.34, .031, true);
  }
  window.score = {set, scene, accent};
})();
