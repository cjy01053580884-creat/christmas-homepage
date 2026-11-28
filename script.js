(() => {
  "use strict";

  /* -------------------------------------------
   * 1. 크리스마스 카운트다운
   * ------------------------------------------- */
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const seasonBadgeEl = document.getElementById("season-badge");
  const countdownGridEl = document.getElementById("countdown-grid");
  const christmasBannerEl = document.getElementById("christmas-day-banner");
  const countdownSubtextEl = document.getElementById("countdown-subtext");

  function padZero(value) {
    return String(value).padStart(2, "0");
  }

  function getTargetChristmas(now) {
    const year = now.getFullYear();
    const isChristmasToday = now.getMonth() === 11 && now.getDate() === 25;

    if (isChristmasToday) {
      return { isToday: true, targetYear: year, targetDate: new Date(year, 11, 25, 0, 0, 0) };
    }

    const thisYearChristmas = new Date(year, 11, 25, 0, 0, 0);
    if (now > thisYearChristmas) {
      return {
        isToday: false,
        targetYear: year + 1,
        targetDate: new Date(year + 1, 11, 25, 0, 0, 0),
      };
    }

    return { isToday: false, targetYear: year, targetDate: thisYearChristmas };
  }

  function updateCountdown() {
    const now = new Date();
    const { isToday, targetYear, targetDate } = getTargetChristmas(now);

    if (isToday) {
      seasonBadgeEl.textContent = `${targetYear}년 12월 25일 오늘`;
      countdownGridEl.hidden = true;
      christmasBannerEl.hidden = false;
      countdownSubtextEl.textContent = "사랑과 기쁨이 가득한 성탄절 되세요!";
      return;
    }

    countdownGridEl.hidden = false;
    christmasBannerEl.hidden = true;
    seasonBadgeEl.textContent = `${targetYear}년 12월 25일 성탄절까지`;

    const diffMs = Math.max(0, targetDate.getTime() - now.getTime());
    const totalSeconds = Math.floor(diffMs / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = String(days).padStart(2, "0");
    hoursEl.textContent = padZero(hours);
    minutesEl.textContent = padZero(minutes);
    secondsEl.textContent = padZero(seconds);

    if (days === 0) {
      countdownSubtextEl.textContent = "드디어 오늘 밤 자정이면 성탄절입니다!";
    } else if (days <= 7) {
      countdownSubtextEl.textContent = `크리스마스가 이제 ${days}일 앞으로 다가왔어요.`;
    } else {
      countdownSubtextEl.textContent = `성탄절까지 남은 시간 (${targetYear}. 12. 25. 00:00 기준)`;
    }
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* -------------------------------------------
   * 2. 눈 내리는 효과 (HTML5 Canvas)
   * ------------------------------------------- */
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  const snowToggleBtn = document.getElementById("snow-toggle-btn");
  const snowLabelEl = document.getElementById("snow-label");

  const SNOW_MODES = [
    { key: "normal", label: "눈: 보통", count: 110, speedScale: 1.0 },
    { key: "heavy", label: "눈: 함박눈", count: 210, speedScale: 1.35 },
    { key: "off", label: "눈: 멈춤", count: 0, speedScale: 0 },
  ];

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let snowModeIndex = prefersReducedMotion ? 2 : 0;
  let snowflakes = [];
  let viewportWidth = 0;
  let viewportHeight = 0;
  let animationFrameId = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
    canvas.width = Math.floor(viewportWidth * dpr);
    canvas.height = Math.floor(viewportHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createFlake(randomY = false) {
    const radius = 1.2 + Math.random() * 3.4;
    return {
      x: Math.random() * viewportWidth,
      y: randomY ? Math.random() * viewportHeight : -10 - Math.random() * 30,
      radius,
      speedY: 0.45 + radius * 0.38 + Math.random() * 0.45,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.008 + Math.random() * 0.018,
      driftRange: 0.35 + Math.random() * 0.85,
      opacity: 0.35 + Math.random() * 0.6,
    };
  }

  function syncSnowflakes() {
    const targetCount = SNOW_MODES[snowModeIndex].count;
    while (snowflakes.length < targetCount) {
      snowflakes.push(createFlake(true));
    }
    if (snowflakes.length > targetCount) {
      snowflakes.length = targetCount;
    }
  }

  function renderSnow() {
    ctx.clearRect(0, 0, viewportWidth, viewportHeight);
    const mode = SNOW_MODES[snowModeIndex];

    if (mode.count === 0) {
      animationFrameId = null;
      return;
    }

    for (let i = 0; i < snowflakes.length; i += 1) {
      const flake = snowflakes[i];
      flake.driftPhase += flake.driftSpeed;
      flake.y += flake.speedY * mode.speedScale;
      flake.x += Math.sin(flake.driftPhase) * flake.driftRange;

      if (flake.y > viewportHeight + 12) {
        snowflakes[i] = createFlake(false);
        continue;
      }

      if (flake.x > viewportWidth + 10) {
        flake.x = -10;
      } else if (flake.x < -10) {
        flake.x = viewportWidth + 10;
      }

      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
      ctx.fill();
    }

    animationFrameId = window.requestAnimationFrame(renderSnow);
  }

  function applySnowMode() {
    const mode = SNOW_MODES[snowModeIndex];
    snowLabelEl.textContent = mode.label;
    snowToggleBtn.classList.toggle("is-active", mode.count > 0);
    snowToggleBtn.setAttribute("aria-pressed", String(mode.count > 0));
    syncSnowflakes();

    if (mode.count > 0 && animationFrameId === null) {
      animationFrameId = window.requestAnimationFrame(renderSnow);
    } else if (mode.count === 0) {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      ctx.clearRect(0, 0, viewportWidth, viewportHeight);
    }
  }

  resizeCanvas();
  applySnowMode();

  window.addEventListener("resize", () => {
    resizeCanvas();
    syncSnowflakes();
  });

  snowToggleBtn.addEventListener("click", () => {
    snowModeIndex = (snowModeIndex + 1) % SNOW_MODES.length;
    applySnowMode();
  });

  /* -------------------------------------------
   * 3. 크리스마스 트리 전구 토글
   * ------------------------------------------- */
  const treeSvgEl = document.getElementById("christmas-tree-svg");
  const treeLightsBtn = document.getElementById("tree-lights-btn");

  treeLightsBtn.addEventListener("click", () => {
    const isOn = treeSvgEl.classList.toggle("lights-on");
    treeLightsBtn.textContent = isOn ? "트리 전구 끄기" : "트리 전구 켜기";
  });

  /* -------------------------------------------
   * 4. 작은 캐럴 오르골 (Web Audio API)
   * ------------------------------------------- */
  const musicToggleBtn = document.getElementById("music-toggle-btn");
  const musicLabelEl = document.getElementById("music-label");

  // '징글벨' 후렴구 멜로디 (주파수 Hz, 박자 길이 ms)
  const JINGLE_BELLS_NOTES = [
    [659.25, 240], [659.25, 240], [659.25, 480],
    [659.25, 240], [659.25, 240], [659.25, 480],
    [659.25, 240], [783.99, 240], [523.25, 320], [587.33, 160], [659.25, 720],
    [698.46, 240], [698.46, 240], [698.46, 320], [698.46, 160],
    [698.46, 240], [659.25, 240], [659.25, 240], [659.25, 240],
    [659.25, 240], [587.33, 240], [587.33, 240], [659.25, 240], [587.33, 420], [783.99, 540],
  ];

  let audioCtx = null;
  let isPlayingMusic = false;
  let noteTimerId = null;
  let noteIndex = 0;

  function playMusicBoxTone(freq, durationMs) {
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationMs / 1000);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.03);
  }

  function scheduleNextNote() {
    if (!isPlayingMusic) return;

    const [freq, duration] = JINGLE_BELLS_NOTES[noteIndex];
    playMusicBoxTone(freq, duration);
    noteIndex = (noteIndex + 1) % JINGLE_BELLS_NOTES.length;

    noteTimerId = window.setTimeout(scheduleNextNote, duration);
  }

  function stopMusic() {
    isPlayingMusic = false;
    if (noteTimerId !== null) {
      window.clearTimeout(noteTimerId);
      noteTimerId = null;
    }
    musicToggleBtn.classList.remove("is-active");
    musicToggleBtn.setAttribute("aria-pressed", "false");
    musicLabelEl.textContent = "오르골 듣기";
  }

  musicToggleBtn.addEventListener("click", async () => {
    if (isPlayingMusic) {
      stopMusic();
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      musicLabelEl.textContent = "오디오 미지원";
      return;
    }

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      await audioCtx.resume();
    }

    isPlayingMusic = true;
    noteIndex = 0;
    musicToggleBtn.classList.add("is-active");
    musicToggleBtn.setAttribute("aria-pressed", "true");
    musicLabelEl.textContent = "오르골 끄기";
    scheduleNextNote();
  });

  /* -------------------------------------------
   * 5. 성탄절 소원 카드 게시판 (localStorage 저장)
   * ------------------------------------------- */
  const STORAGE_KEY = "korean_christmas_wishes_v1";
  const wishForm = document.getElementById("wish-form");
  const wishAuthorInput = document.getElementById("wish-author");
  const wishIconSelect = document.getElementById("wish-icon");
  const wishMessageInput = document.getElementById("wish-message");
  const wishListEl = document.getElementById("wish-list");
  const wishCountEl = document.getElementById("wish-count");

  const DEFAULT_WISHES = [
    {
      author: "별빛산책",
      icon: "🎄",
      message: "올겨울 우리 가족 모두 건강하고 웃을 일만 가득하길 바랍니다.",
      date: "12월의 소원",
    },
    {
      author: "눈송이",
      icon: "⛄",
      message: "화이트 크리스마스를 기다리며! 올해 마지막 달도 따뜻하게 마무리해요.",
      date: "12월의 소원",
    },
    {
      author: "코코아한잔",
      icon: "🎁",
      message: "한 해 동안 곁을 지켜준 소중한 친구들에게 고맙다는 말을 전하고 싶어요.",
      date: "12월의 소원",
    },
  ];

  function loadWishes() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [...DEFAULT_WISHES];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DEFAULT_WISHES];
    } catch {
      return [...DEFAULT_WISHES];
    }
  }

  function saveWishes(wishes) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // 스토리지 사용 불가 환경에서는 메모리 상태만 유지
    }
  }

  function formatKoreanDate(date) {
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
  }

  function renderWishes(wishes) {
    wishListEl.innerHTML = "";
    wishCountEl.textContent = `${wishes.length}개의 소원`;

    wishes.forEach((wish) => {
      const li = document.createElement("li");
      li.className = "wish-item";

      const top = document.createElement("div");
      top.className = "wish-item-top";

      const authorSpan = document.createElement("span");
      authorSpan.className = "wish-author";
      authorSpan.textContent = `${wish.icon} ${wish.author}`;

      const dateSpan = document.createElement("span");
      dateSpan.className = "wish-date";
      dateSpan.textContent = wish.date;

      const body = document.createElement("p");
      body.className = "wish-body";
      body.textContent = wish.message;

      top.append(authorSpan, dateSpan);
      li.append(top, body);
      wishListEl.appendChild(li);
    });
  }

  let wishes = loadWishes();
  renderWishes(wishes);

  wishForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const author = wishAuthorInput.value.trim();
    const message = wishMessageInput.value.trim();
    const icon = wishIconSelect.value;

    if (!author || !message) return;

    const newWish = {
      author,
      icon,
      message,
      date: formatKoreanDate(new Date()),
    };

    wishes = [newWish, ...wishes].slice(0, 12);
    saveWishes(wishes);
    renderWishes(wishes);

    wishForm.reset();
    wishAuthorInput.focus();
  });
})();
