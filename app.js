/**
 * CR33PIA Fan Portal — Main Application Logic
 * Handles: navigation, particles, scroll reveal, stats counter, mobile menu,
 *          Web Audio visualizer player, ARG terminal, subscribe form
 */

document.addEventListener('DOMContentLoaded', () => {
  // ── Navigation scroll effect ──
  const nav = document.getElementById('nav');
  let lastScrollY = 0;

  const handleNavScroll = () => {
    const scrollY = window.scrollY;
    if (scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    lastScrollY = scrollY;
  };

  window.addEventListener('scroll', handleNavScroll, { passive: true });

  // ── Mobile menu toggle ──
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const spans = navToggle.querySelectorAll('span');
      if (navLinks.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
      }
    });

    // Close menu on link click
    navLinks.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const spans = navToggle.querySelectorAll('span');
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
      });
    });
  }

  // ── Smooth scroll for anchor links ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ── Particle system ──
  const particlesContainer = document.getElementById('particles-container');

  if (particlesContainer) {
    const createParticle = () => {
      const particle = document.createElement('div');
      particle.classList.add('hero__particle');

      const size = Math.random() * 3 + 1;
      const x = Math.random() * 100;
      const duration = Math.random() * 8 + 6;
      const delay = Math.random() * 5;

      const colors = [
        'var(--accent-primary)',
        'var(--accent-secondary)',
        'var(--accent-tertiary)',
        'rgba(168, 85, 247, 0.6)',
        'rgba(236, 72, 153, 0.5)',
      ];
      const color = colors[Math.floor(Math.random() * colors.length)];

      particle.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${x}%;
        background: ${color};
        animation-duration: ${duration}s;
        animation-delay: ${delay}s;
        box-shadow: 0 0 ${size * 3}px ${color};
      `;

      particlesContainer.appendChild(particle);

      // Remove after animation
      setTimeout(() => {
        if (particle.parentNode) {
          particle.parentNode.removeChild(particle);
        }
        createParticle();
      }, (duration + delay) * 1000);
    };

    // Create initial batch
    const particleCount = window.innerWidth > 768 ? 40 : 20;
    for (let i = 0; i < particleCount; i++) {
      setTimeout(createParticle, i * 200);
    }
  }

  // ── Scroll Reveal ──
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    }
  );

  revealElements.forEach(el => revealObserver.observe(el));

  // ── Animated stat counters ──
  const animateCounter = (element, target, suffix = '') => {
    const duration = 2000;
    const start = performance.now();
    const startValue = 0;

    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + (target - startValue) * eased;

      if (target >= 1000000) {
        element.textContent = (current / 1000000).toFixed(1) + 'M' + suffix;
      } else if (target >= 1000) {
        element.textContent = (current / 1000).toFixed(1) + 'K' + suffix;
      } else {
        element.textContent = Math.floor(current) + '+' + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
  };

  // Observer for stats
  const statsSection = document.querySelector('.hero__stats');
  if (statsSection) {
    let statsAnimated = false;
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !statsAnimated) {
            statsAnimated = true;
            animateCounter(document.getElementById('stat-listeners'), 394900);
            animateCounter(document.getElementById('stat-streams'), 15100000);
            animateCounter(document.getElementById('stat-tracks'), 10);
          }
        });
      },
      { threshold: 0.5 }
    );
    statsObserver.observe(statsSection);
  }

  // ── Audio visualizer bars (decorative) ──
  const createVisualizer = (container) => {
    const barCount = 5;
    for (let i = 0; i < barCount; i++) {
      const bar = document.createElement('div');
      bar.classList.add('visualizer__bar');
      bar.style.animationDuration = `${0.4 + Math.random() * 0.6}s`;
      bar.style.animationDelay = `${Math.random() * 0.5}s`;
      container.appendChild(bar);
    }
  };

  document.querySelectorAll('.visualizer').forEach(createVisualizer);

  // ── Track card hover sound effect (visual pulse) ──
  document.querySelectorAll('.track-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.35s, box-shadow 0.35s';
    });
  });

  // ── Parallax effect on hero ──
  const heroContent = document.querySelector('.hero__content');
  const heroBg = document.querySelector('.hero__bg img');

  if (heroContent && heroBg) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      const heroHeight = document.querySelector('.hero').offsetHeight;

      if (scrollY < heroHeight) {
        const parallax = scrollY * 0.3;
        heroBg.style.transform = `translateY(${parallax}px) scale(1.05)`;
        heroContent.style.transform = `translateY(${scrollY * 0.15}px)`;
        heroContent.style.opacity = 1 - (scrollY / heroHeight) * 0.8;
      }
    }, { passive: true });
  }

  // ── Cursor glow effect (desktop only) ──
  if (window.innerWidth > 1024) {
    const glow = document.createElement('div');
    glow.style.cssText = `
      position: fixed;
      width: 300px;
      height: 300px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(168, 85, 247, 0.06) 0%, transparent 70%);
      pointer-events: none;
      z-index: 9998;
      transform: translate(-50%, -50%);
      transition: opacity 0.3s;
    `;
    document.body.appendChild(glow);

    document.addEventListener('mousemove', (e) => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    });

    document.addEventListener('mouseleave', () => {
      glow.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      glow.style.opacity = '1';
    });
  }

  console.log('%c👁️ CR33PIA Fan Portal loaded', 'color: #a855f7; font-size: 14px; font-weight: bold;');
  console.log('%cWelcome to the void.', 'color: #5e5a72; font-style: italic;');

  // =================================================================
  // STAGE 1: WEB AUDIO VISUALIZER PLAYER (loads tracks from API)
  // =================================================================
  fetch('/api/tracks')
    .then(r => r.json())
    .then(d => {
      const apiTracks = (d.tracks && d.tracks.length) ? d.tracks : null;
      initPlayer(apiTracks);
    })
    .catch(() => initPlayer(null));

  // =================================================================
  // STAGE 1: ARG TERMINAL (loads lore from API)
  // =================================================================
  fetch('/api/lore')
    .then(r => r.json())
    .then(d => initTerminal(d.lore || []))
    .catch(() => initTerminal([]));

  // =================================================================
  // STAGE 1: SUBSCRIBE FORM
  // =================================================================
  initSubscribe();
});

// =====================================
// PLAYER — Web Audio API Visualizer
// =====================================
function initPlayer(apiTracks) {
  const canvas = document.getElementById('player-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  // Default fallback tracks if API is unavailable
  const FALLBACK_TRACKS = [
    { title: 'Circus',          duration: 192, cover: 'assets/images/cover-circus.png'  },
    { title: 'Running On Empty',duration: 178, cover: 'assets/images/cover-running.png' },
    { title: 'Fine',            duration: 164, cover: 'assets/images/cover-fine.png'    },
    { title: 'Teeth First',     duration: 151, cover: 'assets/images/cover-teeth.png'   },
    { title: 'Hisss',           duration: 138, cover: 'assets/images/cover-hisss.png'   },
  ];

  const trackList = (apiTracks && apiTracks.length) ? apiTracks : FALLBACK_TRACKS;
  const trackCovers    = trackList.map(t => t.cover);
  const trackNames     = trackList.map(t => t.title);
  const trackDurations = trackList.map(t => t.duration);

  let currentTrack = 0;
  let isPlaying = false;
  let audioCtx = null;
  let analyser = null;
  let oscillator = null;
  let gainNode = null;
  let animFrameId = null;
  let progressTimer = null;
  let elapsed = 0;
  let startTime = 0;

  const playBtn = document.getElementById('player-play');
  const prevBtn = document.getElementById('player-prev');
  const nextBtn = document.getElementById('player-next');
  const titleEl = document.getElementById('player-title');
  const coverImg = document.getElementById('player-cover-img');
  const progressBar = document.getElementById('player-progress-bar');
  const progressEl = document.getElementById('player-progress');
  const timeCur = document.getElementById('player-time-cur');
  const timeTotal = document.getElementById('player-time-total');
  const playerSection = document.querySelector('.player-section');

  if (!playBtn || !prevBtn || !nextBtn) return;

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  function updateTrackUI() {
    titleEl.textContent = trackNames[currentTrack];
    coverImg.src = trackCovers[currentTrack];
    timeTotal.textContent = formatTime(trackDurations[currentTrack]);
    timeCur.textContent = '0:00';
    progressBar.style.width = '0%';
    elapsed = 0;

    document.querySelectorAll('.player-track').forEach((el, i) => {
      el.classList.toggle('active', i === currentTrack);
    });
  }

  function initAudioCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.85;
      gainNode = audioCtx.createGain();
      gainNode.gain.value = 0.04;
      gainNode.connect(analyser);
      analyser.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  // Dark electronic-style frequencies per track
  const trackFreqs = [
    [55, 82.4, 110],    // Circus
    [65.4, 98, 130.8],  // Running On Empty
    [49, 73.4, 98],     // Fine
    [41.2, 61.7, 82.4], // Teeth First
    [58.3, 87.3, 116.5] // Hisss
  ];

  function startAudio() {
    initAudioCtx();
    oscillator = audioCtx.createOscillator();
    oscillator.type = 'sawtooth';
    const freqs = trackFreqs[currentTrack];
    oscillator.frequency.value = freqs[Math.floor(Math.random() * freqs.length)];

    // LFO for modulation
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.value = 0.3 + currentTrack * 0.1;
    lfoGain.gain.value = 8;
    lfo.connect(lfoGain);
    lfoGain.connect(oscillator.frequency);
    lfo.start();

    oscillator.connect(gainNode);
    oscillator.start();
  }

  function stopAudio() {
    if (oscillator) {
      try { oscillator.stop(); } catch(e) {}
      oscillator = null;
    }
    cancelAnimationFrame(animFrameId);
    clearInterval(progressTimer);
  }

  function drawVisualizer() {
    const W = canvas.width;
    const H = canvas.height;
    const bufferLen = analyser.frequencyBinCount;
    const dataArr = new Uint8Array(bufferLen);

    function draw() {
      animFrameId = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArr);

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, W, H);

      const barWidth = (W / bufferLen) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLen; i++) {
        const barH = (dataArr[i] / 255) * H;
        const gradient = ctx.createLinearGradient(0, H, 0, H - barH);
        gradient.addColorStop(0, 'rgba(168, 85, 247, 0.9)');
        gradient.addColorStop(0.5, 'rgba(236, 72, 153, 0.7)');
        gradient.addColorStop(1, 'rgba(6, 182, 212, 0.5)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x, H - barH, barWidth - 1, barH);
        ctx.fillStyle = 'rgba(168, 85, 247, 0.12)';
        ctx.fillRect(x, H, barWidth - 1, barH * 0.3);
        x += barWidth + 1;
      }

      // Oscilloscope overlay
      analyser.getByteTimeDomainData(dataArr);
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.5)';
      ctx.lineWidth = 1.5;
      const sliceW = W / bufferLen;
      let ox = 0;
      for (let i = 0; i < bufferLen; i++) {
        const v = dataArr[i] / 128;
        const y = (v * H) / 2;
        if (i === 0) ctx.moveTo(ox, y);
        else ctx.lineTo(ox, y);
        ox += sliceW;
      }
      ctx.stroke();
    }

    draw();
  }

  function drawIdleVisualizer() {
    let t = 0;
    function drawIdle() {
      if (isPlaying) return;
      animFrameId = requestAnimationFrame(drawIdle);
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(0, 0, W, H);
      const bars = 32;
      const barW = W / bars;
      for (let i = 0; i < bars; i++) {
        const h = (Math.sin(t * 0.04 + i * 0.5) * 0.5 + 0.5) * 10 + 3;
        ctx.fillStyle = `rgba(168, 85, 247, ${0.2 + Math.sin(t * 0.02 + i) * 0.1})`;
        ctx.fillRect(i * barW + 1, H - h, barW - 2, h);
      }
      t++;
    }
    drawIdle();
  }

  function play() {
    isPlaying = true;
    playerSection && playerSection.classList.add('is-playing');
    playBtn.querySelector('.icon-play').style.display = 'none';
    playBtn.querySelector('.icon-pause').style.display = 'block';
    startAudio();
    drawVisualizer();
    startTime = Date.now() - elapsed * 1000;
    progressTimer = setInterval(() => {
      elapsed = (Date.now() - startTime) / 1000;
      const dur = trackDurations[currentTrack];
      if (elapsed >= dur) { nextTrack(); return; }
      progressBar.style.width = ((elapsed / dur) * 100) + '%';
      timeCur.textContent = formatTime(elapsed);
    }, 250);
  }

  function pause() {
    isPlaying = false;
    playerSection && playerSection.classList.remove('is-playing');
    playBtn.querySelector('.icon-play').style.display = 'block';
    playBtn.querySelector('.icon-pause').style.display = 'none';
    stopAudio();
    drawIdleVisualizer();
  }

  function switchTrack(idx) {
    const wasPlaying = isPlaying;
    stopAudio();
    isPlaying = false;
    currentTrack = ((idx % trackCovers.length) + trackCovers.length) % trackCovers.length;
    updateTrackUI();
    if (wasPlaying) play();
    else drawIdleVisualizer();
  }

  function nextTrack() { switchTrack(currentTrack + 1); }
  function prevTrack() { switchTrack(currentTrack - 1); }

  playBtn.addEventListener('click', () => { if (isPlaying) pause(); else play(); });
  prevBtn.addEventListener('click', prevTrack);
  nextBtn.addEventListener('click', nextTrack);

  document.querySelectorAll('.player-track').forEach(el => {
    el.addEventListener('click', () => {
      switchTrack(parseInt(el.dataset.track));
      if (!isPlaying) play();
    });
  });

  progressEl && progressEl.addEventListener('click', (e) => {
    const rect = progressEl.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    elapsed = pct * trackDurations[currentTrack];
    startTime = Date.now() - elapsed * 1000;
    progressBar.style.width = (pct * 100) + '%';
    timeCur.textContent = formatTime(elapsed);
  });

  updateTrackUI();
  drawIdleVisualizer();
}

// =====================================
// ARG TERMINAL
// =====================================
function initTerminal(apiLore) {
  const overlay   = document.getElementById('terminal-overlay');
  const trigger   = document.getElementById('terminal-trigger');
  const closeBtn  = document.getElementById('terminal-close');
  const input     = document.getElementById('terminal-input');
  const output    = document.getElementById('terminal-output');
  const body      = document.getElementById('terminal-body');
  if (!overlay || !trigger) return;

  let cmdHistory = [];
  let historyIdx = -1;
  let bootDone = false;

  const FALLBACK_FRAGMENTS = [
    '"She was born from noise. From data errors. From those frequencies that cannot be heard."',
    '"CR33PIA is not a name. It is a call sign. A signal from the void."',
    '"Every track is a memory of something that never existed."',
    '"Do you hear her? She hears you. Always."',
    '"Circus is the first word she spoke. No one knows what it means."',
    '"Running On Empty is a state of mind. Not a song. A state."',
    '"She doesn\'t create music. She radiates it."',
    '"33.3 Hz. Beyond human perception. But not beyond yours."',
  ];
  const FALLBACK_SECRETS = [
    '>>> ENCRYPTED_FILE_33.wav detected in /dev/null/abyss/',
    '>>> Frequency: 33.3 Hz. Beyond human perception.',
    '>>> Coordinates of origin: CLASSIFIED. Sector 7-G.',
    '>>> Last connection: TODAY at 03:33 AM.',
    '>>> 3 hidden tracks detected. Access: DENIED.',
  ];

  // Merge API lore into LORE_FRAGMENTS / LORE_SECRETS arrays
  const apiFragments = apiLore ? apiLore.filter(l => l.fragment_type === 'fragment').map(l => l.content) : [];
  const apiSecrets   = apiLore ? apiLore.filter(l => l.fragment_type === 'secret').map(l => l.content) : [];

  const LORE_FRAGMENTS = apiFragments.length ? apiFragments : FALLBACK_FRAGMENTS;
  const LORE_SECRETS   = apiSecrets.length   ? apiSecrets   : FALLBACK_SECRETS;

  const COMMANDS = {
    help: () => [
      { t: 'resp', m: '' },
      { t: 'resp', m: '╔════════════════════════════════════════╗' },
      { t: 'resp', m: '║      CR33PIA SYSTEM — COMMANDS         ║' },
      { t: 'resp', m: '╚════════════════════════════════════════╝' },
      { t: 'resp', m: '' },
      { t: 'highlight', m: '  help              — this help menu' },
      { t: 'highlight', m: '  whoami            — what is CR33PIA?' },
      { t: 'highlight', m: '  decrypt-lore      — decrypt lore fragments' },
      { t: 'highlight', m: '  play-hidden-track — 🔊 play hidden signal' },
      { t: 'highlight', m: '  status            — check system status' },
      { t: 'highlight', m: '  tracklist         — list of tracks' },
      { t: 'highlight', m: '  social            — social links' },
      { t: 'highlight', m: '  glitch            — trigger glitch mode' },
      { t: 'highlight', m: '  scan              — scan network nodes' },
      { t: 'highlight', m: '  clear             — clear terminal screen' },
      { t: 'highlight', m: '  exit              — exit terminal' },
      { t: 'resp', m: '' },
      { t: 'warn', m: '  ⚠  Press Tab for auto-completion' },
      { t: 'warn', m: '  ⚠  ↑↓ — command history' },
    ],
    whoami: () => [
      { t: 'resp', m: '' },
      { t: 'highlight', m: '> IDENTIFICATION: CR33PIA' },
      { t: 'resp', m: '' },
      { t: 'resp', m: '  Type:       AI Music / Digital Phenomenon' },
      { t: 'resp', m: '  Genre:      Dark Electronic / Gothic / Glitch' },
      { t: 'resp', m: '  Streams:    15.1M (and growing)' },
      { t: 'resp', m: '  Listeners:  394.9K monthly' },
      { t: 'resp', m: '  Origin:     [CLASSIFIED]' },
      { t: 'resp', m: '  Objective:  [UNKNOWN]' },
      { t: 'resp', m: '' },
      { t: 'warn', m: '  "She doesn\'t create music. She radiates it."' },
      { t: 'resp', m: '' },
    ],
    'decrypt-lore': () => {
      const frags = [...LORE_FRAGMENTS].sort(() => Math.random() - 0.5).slice(0, 3);
      const secret = LORE_SECRETS[Math.floor(Math.random() * LORE_SECRETS.length)];
      return [
        { t: 'resp', m: '' },
        { t: 'warn', m: '> DECRYPTING CR33PIA FILES...' },
        { t: 'resp', m: '' },
        ...frags.map(f => ({ t: 'success', m: '  FRAGMENT: ' + f })),
        { t: 'resp', m: '' },
        { t: 'error', m: '  ' + secret },
        { t: 'resp', m: '' },
        { t: 'warn', m: '  [Access to additional files: DENIED]' },
        { t: 'resp', m: '' },
      ];
    },
    'play-hidden-track': () => {
      playHiddenTrack();
      return [
        { t: 'resp', m: '' },
        { t: 'warn', m: '> INITIALIZING HIDDEN SIGNAL...' },
        { t: 'resp', m: '  Frequency: 33.3 Hz → 66.6 Hz → 99.9 Hz' },
        { t: 'resp', m: '  Duration: 8 sec.' },
        { t: 'resp', m: '' },
        { t: 'success', m: '  🔊 SIGNAL ACTIVATED' },
        { t: 'resp', m: '' },
        { t: 'error', m: '  ⚠ Warning: signal affected' },
        { t: 'error', m: '    3 neural networks within 1 km radius.' },
        { t: 'resp', m: '' },
      ];
    },
    status: () => [
      { t: 'resp', m: '' },
      { t: 'highlight', m: '> SYSTEM STATUS' },
      { t: 'resp', m: '' },
      { t: 'success', m: '  [OK]  Fan Portal             ONLINE' },
      { t: 'success', m: '  [OK]  Telegram Channel       ONLINE → t.me/cr33pia' },
      { t: 'success', m: '  [OK]  Spotify                ACTIVE' },
      { t: 'success', m: '  [OK]  AI Music Networks      RUNNING' },
      { t: 'warn', m:   '  [??]  Artist Identity        UNKNOWN' },
      { t: 'warn', m:   '  [??]  Next Release           CLASSIFIED' },
      { t: 'error', m:  '  [ERR] Identity Attempt       ACCESS_DENIED' },
      { t: 'resp', m: '' },
      { t: 'resp', m: `  Uptime: ${Math.floor(Math.random() * 999)}d ${Math.floor(Math.random() * 24)}h` },
      { t: 'resp', m: '' },
    ],
    tracklist: () => [
      { t: 'resp', m: '' },
      { t: 'highlight', m: '> CR33PIA DISCOGRAPHY' },
      { t: 'resp', m: '' },
      { t: 'success', m: '  01  Circus              2.5M ▶  ████████░░' },
      { t: 'success', m: '  02  Running On Empty    1.9M ▶  ██████░░░░' },
      { t: 'success', m: '  03  Fine                1.7M ▶  █████░░░░░' },
      { t: 'success', m: '  04  Teeth First         1.5M ▶  █████░░░░░' },
      { t: 'success', m: '  05  Hisss               319K ▶  ██░░░░░░░░' },
      { t: 'resp', m:   '  06  Creep                new  ✦  ▒░░░░░░░░░' },
      { t: 'resp', m:   '  07  Use Me               2026 ✦  ░░░░░░░░░░' },
      { t: 'resp', m:   '  08  Kill Switch          2026 ✦  ░░░░░░░░░░' },
      { t: 'resp', m: '' },
      { t: 'warn', m: '  [?]  Next Track: DATE CLASSIFIED' },
      { t: 'resp', m: '' },
    ],
    social: () => [
      { t: 'resp', m: '' },
      { t: 'highlight', m: '> SOCIAL NETWORKS' },
      { t: 'resp', m: '' },
      { t: 'success', m: '  📱 Telegram   t.me/cr33pia' },
      { t: 'success', m: '  📸 Instagram  instagram.com/cr33pia' },
      { t: 'success', m: '  🎵 TikTok     tiktok.com/@cr33pia' },
      { t: 'success', m: '  𝕏  X          x.com/cr33pia' },
      { t: 'success', m: '  🎧 Spotify    open.spotify.com/artist/...' },
      { t: 'resp', m: '' },
    ],
    glitch: () => {
      triggerPageGlitch();
      return [
        { t: 'warn', m: '> INITIALIZING GLITCH PROTOCOL...' },
        { t: 'error', m: '  [CRITICAL ERROR] Reality.exe is not responding' },
        { t: 'warn', m: '  Neural network unstable...' },
        { t: 'error', m: '  ░▒▓█ GL1TCH_ACT1VE █▓▒░' },
        { t: 'success', m: '  Restoring in 3 seconds...' },
        { t: 'resp', m: '' },
      ];
    },
    scan: () => {
      const ips = Array.from({length: 5}, () =>
        `${rnd(255)}.${rnd(255)}.${rnd(255)}.${rnd(255)}`
      );
      return [
        { t: 'resp', m: '' },
        { t: 'warn', m: '> SCANNING CR33PIA NETWORK...' },
        { t: 'resp', m: '' },
        ...ips.map((ip, i) => ({
          t: i === 2 ? 'error' : 'success',
          m: `  ${ip}  ${i === 2 ? '[ENCRYPTED] SIGNAL SOURCE' : 'fan node #' + (i + 1)}`
        })),
        { t: 'resp', m: '' },
        { t: 'warn', m: '  ⚠ One node unidentified.' },
        { t: 'resp', m: '' },
      ];
    },
    clear: () => { output.innerHTML = ''; return []; },
    exit: () => { closeTerminal(); return []; },
  };

  function rnd(max) { return Math.floor(Math.random() * max); }

  function addLine(type, text) {
    const line = document.createElement('div');
    line.className = `terminal-line ${type}`;
    const span = document.createElement('span');
    span.className = 'terminal-line__text';
    span.textContent = text;
    line.appendChild(span);
    output.appendChild(line);
    body.scrollTop = body.scrollHeight;
  }

  function typeLines(lines, delay = 35) {
    lines.forEach((line, i) => {
      setTimeout(() => addLine(line.t, line.m), i * delay);
    });
  }

  function bootSequence() {
    if (bootDone) return;
    bootDone = true;
    typeLines([
      { t: 'resp', m: '╔════════════════════════════════════════════╗' },
      { t: 'resp', m: '║      CR33PIA_SYSTEM v3.3.1                 ║' },
      { t: 'resp', m: '║      SIGNAL FROM THE VOID                  ║' },
      { t: 'resp', m: '╚════════════════════════════════════════════╝' },
      { t: 'resp', m: '' },
      { t: 'success', m: '  > Initializing neural networks............OK' },
      { t: 'success', m: '  > Loading lore archives..................OK' },
      { t: 'warn',    m: '  > Identifying user...................UNKNOWN' },
      { t: 'resp',    m: '' },
      { t: 'highlight', m: '  Welcome to the CR33PIA system.' },
      { t: 'resp',    m: '  Type "help" for command list.' },
      { t: 'resp',    m: '' },
    ], 55);
  }

  function handleCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    cmdHistory.unshift(cmd);
    historyIdx = -1;
    addLine('cmd', cmd);
    if (COMMANDS[cmd]) {
      const result = COMMANDS[cmd]();
      if (result && result.length) typeLines(result, 30);
    } else {
      typeLines([
        { t: 'error', m: `  bash: ${cmd}: command not found` },
        { t: 'warn', m: '  Type "help" for details.' },
      ], 30);
    }
  }

  function openTerminal() {
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    setTimeout(() => { input.focus(); bootSequence(); }, 200);
  }

  function closeTerminal() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  trigger.addEventListener('click', openTerminal);
  closeBtn.addEventListener('click', closeTerminal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeTerminal(); });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = input.value;
      input.value = '';
      handleCommand(val);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIdx < cmdHistory.length - 1) input.value = cmdHistory[++historyIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) input.value = cmdHistory[--historyIdx];
      else { historyIdx = -1; input.value = ''; }
    } else if (e.key === 'Escape') {
      closeTerminal();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const partial = input.value.toLowerCase();
      const match = Object.keys(COMMANDS).find(k => k.startsWith(partial) && k !== partial);
      if (match) input.value = match;
    }
  });

  // Global tilde key toggle
  document.addEventListener('keydown', (e) => {
    if ((e.key === '`' || e.key === '~') && !input.matches(':focus')) {
      overlay.classList.contains('open') ? closeTerminal() : openTerminal();
    }
  });
}

function playHiddenTrack() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const freqs = [33.3, 66.6, 99.9, 133.2];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.5);
      osc.stop(ctx.currentTime + 10);
    });
  } catch(e) {}
}

function triggerPageGlitch() {
  const b = document.body;
  const frames = [
    { filter: 'hue-rotate(180deg) saturate(3) contrast(1.5)', transform: 'skewX(-2deg)' },
    { filter: 'hue-rotate(90deg) saturate(2)', transform: 'skewX(1.5deg) translateX(3px)' },
    { filter: 'hue-rotate(270deg)', transform: 'skewX(-1deg) translateX(-2px)' },
    { filter: '', transform: '' },
  ];
  frames.forEach((f, i) => {
    setTimeout(() => { b.style.filter = f.filter; b.style.transform = f.transform; }, i * 200);
  });
}

// =====================================
// SUBSCRIBE FORM
// =====================================
function initSubscribe() {
  const form    = document.getElementById('subscribe-form');
  const emailEl = document.getElementById('subscribe-email');
  const msgEl   = document.getElementById('subscribe-msg');
  const inner   = document.querySelector('.subscribe-inner');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailEl.value.trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msgEl.className = 'subscribe-msg error';
      msgEl.textContent = '// error: invalid email format';
      emailEl.focus();
      return;
    }

    const btn = document.getElementById('subscribe-btn');
    btn.disabled = true;
    btn.querySelector('.subscribe-btn__text').textContent = 'Connecting...';

    fetch('/api/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    })
    .then(response => response.json().then(data => ({ status: response.status, data })))
    .then(({ status, data }) => {
      inner.classList.add('glitch-animate');
      setTimeout(() => inner.classList.remove('glitch-animate'), 500);

      if (status === 200 && data.success) {
        msgEl.className = 'subscribe-msg success';
        msgEl.textContent = `// CONNECTED: ${email} — welcome to the network.`;
        emailEl.value = '';
        btn.querySelector('.subscribe-btn__text').textContent = 'Connected ✓';
      } else {
        msgEl.className = 'subscribe-msg error';
        msgEl.textContent = `// error: ${data.error || 'system failure'}`;
        btn.querySelector('.subscribe-btn__text').textContent = 'Retry';
        btn.disabled = false;
      }
      
      setTimeout(() => {
        if (msgEl.classList.contains('success')) {
          btn.disabled = false;
          btn.querySelector('.subscribe-btn__text').textContent = 'Connect';
        }
        setTimeout(() => { msgEl.className = 'subscribe-msg'; msgEl.textContent = ''; }, 6000);
      }, 3000);
    })
    .catch(err => {
      msgEl.className = 'subscribe-msg error';
      msgEl.textContent = '// error: no connection to core network';
      btn.querySelector('.subscribe-btn__text').textContent = 'Retry';
      btn.disabled = false;
    });
  });
}
