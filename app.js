// fires automatically on page load — no interaction needed
// blank page for ~1.2 seconds then boom

window.addEventListener('load', () => {
  setTimeout(triggerDialog, 1200);
});

function triggerDialog() {
  const overlay = document.getElementById('overlay');
  const dialog  = document.getElementById('dialog');

  // un-hide
  overlay.classList.remove('hidden');
  dialog.classList.remove('hidden');

  // play Windows error sound via AudioContext (works without user gesture on most browsers)
  playErrorSound();

  // animate in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      dialog.classList.add('show');
    });
  });

  // run fake progress bar
  runProgress();
}

function runProgress() {
  const bar   = document.getElementById('progressBar');
  const label = document.getElementById('progressLabel');
  const msgs  = [
    'Scanning system files',
    'Analyzing registry entries',
    'Checking startup programs',
    'Mapping network connections',
    'Identifying threat origin',
  ];

  let pct = 0;
  const interval = setInterval(() => {
    pct += Math.random() * 4 + 1;
    if (pct >= 100) { pct = 100; clearInterval(interval); }

    bar.style.width = pct + '%';
    const msg = msgs[Math.floor((pct / 100) * msgs.length)] || msgs[msgs.length - 1];
    label.textContent = msg + '... ' + Math.floor(pct) + '%';
  }, 80);
}

function playErrorSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();

    // Windows critical error sound approximation
    const beeps = [
      { freq: 1000, start: 0,   dur: 0.18 },
      { freq: 800,  start: 0.22, dur: 0.18 },
      { freq: 600,  start: 0.44, dur: 0.28 },
    ];

    beeps.forEach(({ freq, start, dur }) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.05);
    });
  } catch(e) {
    // audio blocked — no big deal, dialog still shows
  }
}

function closeDialog() {
  const overlay = document.getElementById('overlay');
  const dialog  = document.getElementById('dialog');
  dialog.classList.remove('show');
  setTimeout(() => {
    overlay.classList.add('hidden');
    dialog.classList.add('hidden');
  }, 200);
}
