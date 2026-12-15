(() => {
  'use strict';

  const $ = s => document.querySelector(s);

  /* --- HIỆU ỨNG INTRO MỞ MÀN VÀO WEB --- */
  const introScreen = $('#intro-screen');
  if (introScreen) {
    document.body.classList.add('is-intro');

    // Bước 1: Sau 1.6s, chữ TMC tan đi và 2 cánh màn tách đôi lộ giao diện web
    setTimeout(() => {
      introScreen.classList.add('is-opening');
      document.body.classList.remove('is-intro');
    }, 1600);

    // Bước 2: Sau 2.55s gỡ bỏ lớp phủ khỏi DOM
    setTimeout(() => {
      introScreen.remove();
    }, 2550);
  }

  const audio = $('#audio');
  const radioCard = $('#radio-card');
  const playBtn = $('#play');
  const zenPlayBtn = $('#zen-play');
  const muteBtn = $('#mute');
  const seekInput = $('#seek');
  const hint = $('#autoplay-hint');
  const toast = $('#toast');
  const toastText = $('#toast-text');

  // Khai báo kích thước cứng trên từng SVG động để không lỗi trên iOS/Android
  const ICONS = {
    play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    playSm: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pauseSm: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    volOn: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volOff: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>'
  };

  let language = localStorage.getItem('tmc-lang') === 'en' ? 'en' : 'vi';
  let toastTimer = null;
  let index = 0;

  const tracks = [
    ['em bo hut thuoc chua', 0, 206],
    ['2AM', 206, 390],
    ['em con nho anh ko', 390, 554],
    ['co bao gio', 554, 798],
    ['chang phai tinh dau sao dau den the', 798, 999],
    ['nguoi nhu a xung dang co don', 999, 1246],
    ['anh sao va bau troi', 1246, 1516],
    ['tinh nhu la bay xa', 1516, 1733],
    ['chiec la tinh yeu', 1733, 1958],
    ['let me go', 1958, Infinity]
  ];

  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  function showToast(msg) {
    toastText.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  /* Hiệu ứng Spotlight theo chuột trên Desktop */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  /* Song ngữ VI / EN */
  function applyLang() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-vi][data-en]').forEach(el => {
      el.innerHTML = el.dataset[language];
    });
    $('#lang-btn').textContent = language === 'vi' ? 'EN' : 'VI';
  }

  $('#lang-btn').onclick = () => {
    language = language === 'vi' ? 'en' : 'vi';
    localStorage.setItem('tmc-lang', language);
    applyLang();
  };

  /* Đồng hồ giờ Việt Nam */
  function updateClock() {
    try {
      const now = new Intl.DateTimeFormat('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      $('#vn-clock').textContent = now;
    } catch (_) {
      const d = new Date();
      $('#vn-clock').textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
  }
  updateClock();
  setInterval(updateClock, 15000);

  /* Chế độ Zen Mode */
  function toggleZen(force) {
    const active = typeof force === 'boolean' ? force : !document.body.classList.contains('zen');
    document.body.classList.toggle('zen', active);
    $('#zen-bar').setAttribute('aria-hidden', String(!active));
  }
  $('#zen-btn').onclick = () => toggleZen(true);
  $('#zen-exit').onclick = () => toggleZen(false);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('zen')) toggleZen(false);
  });

  /* Sao chép Email */
  $('#copy-email').onclick = async () => {
    const email = $('#copy-email').dataset.email || 'tranchuyed@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
    } catch (_) {
      const input = document.createElement('input');
      input.value = email;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    showToast(language === 'vi' ? 'Đã sao chép email' : 'Email copied');
  };

  /* Trình phát nhạc TMC Radio */
  function updateMuteIcon() {
    muteBtn.innerHTML = audio.muted ? ICONS.volOff : ICONS.volOn;
    muteBtn.setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute');
  }

  function updatePlayer() {
    const time = audio.currentTime || 0;
    let found = tracks.findIndex((t, i) =>
      time >= t[1] && time < (i === tracks.length - 1 ? (audio.duration || Infinity) : t[2])
    );
    if (found < 0) found = 0;
    index = found;

    const t = tracks[index];
    const end = Math.min(t[2], Number.isFinite(audio.duration) ? audio.duration : t[2]);
    const duration = Math.max(1, end - t[1]);
    const pct = Math.min(100, Math.max(0, ((time - t[1]) / duration) * 100));

    $('#song-title').textContent = t[0];
    $('#zen-title').textContent = t[0];
    $('#track-num').textContent = `${String(index + 1).padStart(2, '0')} / ${tracks.length}`;
    $('#elapsed').textContent = fmt(Math.max(0, time - t[1]));
    $('#duration').textContent = Number.isFinite(duration) ? fmt(duration) : '--:--';

    seekInput.value = Math.round(pct * 10);
    seekInput.style.setProperty('--p', `${pct}%`);

    const isPlaying = !audio.paused;
    radioCard.classList.toggle('is-playing', isPlaying);
    playBtn.innerHTML = isPlaying ? ICONS.pause : ICONS.play;
    zenPlayBtn.innerHTML = isPlaying ? ICONS.pauseSm : ICONS.playSm;
  }

  async function start() {
    try {
      await audio.play();
      hint.hidden = true;
    } catch (_) {
      hint.hidden = false;
    }
    updatePlayer();
  }

  const togglePlay = () => (audio.paused ? start() : audio.pause());
  playBtn.onclick = togglePlay;
  zenPlayBtn.onclick = togglePlay;

  // Chuyển lùi theo thứ tự
  $('#prev').onclick = () => {
    audio.currentTime = tracks[Math.max(0, index - 1)][1];
    start();
  };
  // Chuyển tiếp theo thứ tự
  $('#next').onclick = () => {
    audio.currentTime = tracks[(index + 1) % tracks.length][1];
    start();
  };
  seekInput.oninput = e => {
    const t = tracks[index];
    const end = Math.min(t[2], audio.duration || t[2]);
    const val = Number(e.target.value);
    seekInput.style.setProperty('--p', `${val / 10}%`);
    if (Number.isFinite(end)) {
      audio.currentTime = t[1] + (end - t[1]) * val / 1000;
    }
  };
  muteBtn.onclick = () => {
    audio.muted = !audio.muted;
    updateMuteIcon();
  };
  $('#dismiss').onclick = () => (hint.hidden = true);

  audio.addEventListener('timeupdate', updatePlayer);
  audio.addEventListener('loadedmetadata', updatePlayer);
  audio.addEventListener('pause', updatePlayer);
  audio.addEventListener('play', updatePlayer);
  audio.addEventListener('ended', () => {
    audio.currentTime = 0;
    start();
  });

  audio.volume = 0.55;
  $('#year').textContent = new Date().getFullYear();

  // Chọn ngẫu nhiên 1 bài khi mới vào web
  const randomIndex = Math.floor(Math.random() * tracks.length);
  index = randomIndex;
  const startTime = tracks[randomIndex][1];

  const applyInitialTrack = () => {
    if (audio.currentTime < 1 && startTime > 0) {
      audio.currentTime = startTime;
    }
    updatePlayer();
  };

  if (audio.readyState >= 1) {
    applyInitialTrack();
  } else {
    audio.addEventListener('loadedmetadata', applyInitialTrack, { once: true });
  }

  applyLang();
  updateMuteIcon();
  updatePlayer();

  const firstInteraction = () => {
    if (audio.paused) start();
    document.removeEventListener('pointerdown', firstInteraction);
    document.removeEventListener('keydown', firstInteraction);
  };
  document.addEventListener('pointerdown', firstInteraction, { once: true });
  document.addEventListener('keydown', firstInteraction, { once: true });
  window.addEventListener('load', () => start());
})();
