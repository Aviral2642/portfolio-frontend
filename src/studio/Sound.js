import {useEffect, useRef, useState} from 'react';

// One original glass sound, tuned to the gesture. No audio requests until opt-in.
function instrument() {
  const ctx = new AudioContext();
  const clip = fetch('/editorial/glass.mp3').then(r => r.arrayBuffer()).then(raw => ctx.decodeAudioData(raw));
  let last = -Infinity;
  function play(rate, position = 0, volume = .12) {
    const now = performance.now();
    if ((volume < .2 && now - last < 150) || ctx.state !== 'running' || !this.sample) return;
    last = now;
    const voice = ctx.createBufferSource();
    voice.buffer = this.sample;
    voice.playbackRate.value = rate;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    voice.connect(gain);
    if (ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner();
      stereo.pan.value = position;
      gain.connect(stereo).connect(ctx.destination);
    } else gain.connect(ctx.destination);
    voice.start();
  }
  return {ctx, clip, play};
}

export default function Sound() {
  const sound = useRef(null);
  const [active, enable] = useState(false);
  const [unavailable, failed] = useState(false);
  useEffect(() => () => { sound.current?.ctx.close(); sound.current = null; }, []);
  useEffect(() => {
    if (!active) return undefined;
    function click(e) {
      const button = e.target.closest?.('button, a, summary');
      if (!button || button.matches('.unfold-trigger,.st-sound')) return;
      const pan = e.detail ? .65 * (2 * e.clientX / innerWidth - 1) : 0;
      sound.current?.play(button.matches('.st-burger,.st-menu-link') ? .77 : 1.24, pan);
    }
    const reveal = () => sound.current?.play(.55, 0, .22);
    window.addEventListener('portfolio:tone', reveal);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('portfolio:tone', reveal);
      document.removeEventListener('click', click, true);
    };
  }, [active]);
  async function toggle() {
    if (sound.current) {
      sound.current.ctx.close();
      sound.current = null;
      enable(false);
      return;
    }
    let audio;
    try {
      audio = instrument();
      sound.current = audio;
      failed(false);
      enable(true);
      const [sample] = await Promise.all([audio.clip, audio.ctx.resume()]);
      if (sound.current !== audio) return;
      audio.sample = sample;
      audio.play(1, 0, .2);
    } catch {
      if (audio && sound.current !== audio) return;
      audio?.ctx.close();
      sound.current = null;
      failed(true);
      enable(false);
    }
  }
  const title = unavailable ? 'Sound unavailable. Retry' : active ? 'Mute sound' : 'Enable sound';
  return <button type="button" className="st-sound" title={title} aria-label={title} aria-pressed={active} onClick={toggle}>
    <i/><i/><i/><i/><i/><span className="st-sr" role="status">{unavailable && title}</span>
  </button>;
}
