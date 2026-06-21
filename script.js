window.addEventListener('load', () => {
  if (new URLSearchParams(location.search).has('from')) {
    document.getElementById('loader').classList.add('hide');
    const sy = localStorage.getItem('karaoke_scroll');
    if (sy) { window.scrollTo(0, +sy); localStorage.removeItem('karaoke_scroll'); }
    const sc = localStorage.getItem('karaoke_score');
    if (sc) {
      const el = document.getElementById('quizScore');
      el.dataset.score = sc;
      el.textContent = 'Score: ' + sc + ' / 100';
      localStorage.removeItem('karaoke_score');
    }
    const qs = localStorage.getItem('karaoke_quiz');
    if (qs) {
      const quizState = JSON.parse(qs);
      document.querySelectorAll('.quiz-item').forEach((item, i) => {
        const s = quizState[i];
        if (!s || !s.answered) return;
        const input = item.querySelector('.quiz-input');
        const result = item.querySelector('.quiz-result');
        input.value = s.val;
        input.disabled = s.disabled;
        result.textContent = s.resultText;
        result.className = s.resultClass;
        item.classList.add('answered');
        if (s.correct) item.classList.add('correct');
        if (s.wrong) item.classList.add('wrong');
        if (s.iconText) {
          const icon = document.createElement('span');
          icon.className = s.iconClass;
          icon.textContent = s.iconText;
          item.querySelector('.quiz-front').appendChild(icon);
        }
        const btn = item.querySelector('.quiz-submit');
        if (s.disabled) btn.textContent = 'Lihat';
      });
      localStorage.removeItem('karaoke_quiz');
    }
  } else {
    setTimeout(() => document.getElementById('loader').classList.add('hide'), 400);
  }
});

const symbols = ['✦', '✧', '⋆', '✿', '♡', '🌸', '⭐', '💗', '🎀', '◈'];
const container = document.getElementById('particles');
for (let i = 0; i < 30; i++) {
  const el = document.createElement('span');
  el.className = 'particle';
  el.textContent = symbols[i % symbols.length];
  el.style.left = Math.random() * 100 + '%';
  el.style.fontSize = (1.2 + Math.random() * 1.8) + 'rem';
  el.style.animationDuration = (6 + Math.random() * 10) + 's';
  el.style.animationDelay = (Math.random() * 12) + 's';
  el.style.color = ['#FFB6C1','#FFD1DC','#FF8FAB','#F8C8DC','#FF69B4'][Math.floor(Math.random() * 5)];
  container.appendChild(el);
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

let flippedSaran = null;
document.querySelectorAll('.saran-item').forEach(item => {
  item.addEventListener('click', () => {
    if (item === flippedSaran) {
      item.classList.remove('flipped');
      flippedSaran = null;
      return;
    }
    if (flippedSaran) {
      flippedSaran.classList.remove('flipped');
    }
    item.classList.add('flipped');
    flippedSaran = item;
  });
});

document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    const emoji = item.querySelector('.emoji').textContent;
    const emojis = 18;
    for (let i = 0; i < emojis; i++) {
      const el = document.createElement('span');
      el.className = 'gallery-rain';
      el.textContent = emoji;
      el.style.left = Math.random() * 100 + '%';
      el.style.fontSize = (1.5 + Math.random() * 2) + 'rem';
      el.style.animationDuration = (0.8 + Math.random() * 1.2) + 's';
      el.style.animationDelay = (Math.random() * 0.8) + 's';
      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }
  });
});

document.querySelectorAll('.quiz-item').forEach(item => {
  item.addEventListener('click', (e) => {
    if (e.target.closest('.quiz-submit')) return;
    if (e.target.closest('.quiz-input')) return;
    if (item.classList.contains('answered')) {
      item.classList.toggle('flipped');
    }
  });
});

document.querySelectorAll('.quiz-input').forEach(input => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      input.closest('.quiz-front').querySelector('.quiz-submit').click();
    }
  });
});

function showKaraoke() {
  localStorage.setItem('karaoke_scroll', window.scrollY);
  localStorage.setItem('karaoke_score', document.getElementById('quizScore').dataset.score || '0');
  const quizState = JSON.stringify([...document.querySelectorAll('.quiz-item')].map(item => {
    const input = item.querySelector('.quiz-input');
    const result = item.querySelector('.quiz-result');
    const icon = item.querySelector('.quiz-icon');
    return {
      val: input.value,
      disabled: input.disabled,
      resultText: result.textContent,
      resultClass: result.className,
      answered: item.classList.contains('answered'),
      correct: item.classList.contains('correct'),
      wrong: item.classList.contains('wrong'),
      iconText: icon ? icon.textContent : '',
      iconClass: icon ? icon.className : '',
    };
  }));
  localStorage.setItem('karaoke_quiz', quizState);
  document.body.innerHTML = `
    <style>
      * { margin:0; padding:0; box-sizing:border-box; }
      body { background:#0a0a0a; font-family:'Inter',sans-serif; }
      .karaoke {
        width:100vw; height:100dvh; overflow:hidden; position:relative;
        background: linear-gradient(to bottom left, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.15) 35%, #000000 100%);
        display:flex; align-items:flex-start; justify-content:center; padding-top:10vh;
      }
      .lyric-container {
        position:relative; width:100%; max-width:400px; height:80vh; overflow:hidden;
      }
      .lyric-track {
        position:absolute; left:0; right:0;
        transition:transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .lyric-line {
        padding:1.4rem 2rem; text-align:center; font-size:1.5rem; font-weight:700;
        line-height:1.5; letter-spacing:-0.01em;
        transition:all 0.6s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .lyric-line.past { opacity:0; transform:translateY(-28px) scale(0.96); color:rgba(255,255,255,0.1); }
      .lyric-line.now { opacity:1; transform:translateY(0) scale(1); color:#fff; }
      .lyric-line.next { opacity:0.5; transform:translateY(22px) scale(0.98); color:rgba(255,255,255,0.5); }
    </style>
    <div class="karaoke">
      <div class="lyric-container" id="box">
        <div class="lyric-track" id="track"></div>
      </div>
    </div>
    <audio id="player" autoplay style="display:none">
      <source src="justin.mp3" type="audio/mpeg">
    </audio>
  `;
  const lyrics = [
    "Did you think that I wouldn't see you out at the movies?",
    "What you doin' to me?",
    "You're takin' him where we used to go",
    "Now, if you're tryna break my heart",
    "It's workin' 'cause you know",
    "That that should be me holdin' your hand",
    "That should be me makin' you laugh",
    "That should be me, this is so sad",
    "That should be me, that should be me",
    "That should be me feelin' your kiss",
    "That should be me buyin' you gifts",
  ];
  const track = document.getElementById('track');
  track.innerHTML = lyrics.map((l, i) =>
    '<div class="lyric-line ' + (i === 0 ? 'now' : 'next') + '">' + (l || '&nbsp;') + '</div>'
  ).join('');
  const lines = track.querySelectorAll('.lyric-line');
  const box = document.getElementById('box');
  const anchor = window.innerHeight * 0.8 * 0.1;
  const active0 = lines[0];
  track.style.transition = 'none';
  track.style.transform = 'translateY(' + (anchor - active0.offsetHeight / 2) + 'px)';
  requestAnimationFrame(() => { track.style.transition = ''; });
  const player = document.getElementById('player');
  player.volume = 1;
  player.play().catch(() => {});
  player.addEventListener('ended', () => { location.href = 'explore.html?from=karaoke'; });
  const timestamps = [0.0, 4.50, 5.90, 8.30, 11.00, 13.70, 17.30, 21.00, 24.70, 28.00, 32.00];
  let currentIdx = -1;
  player.addEventListener('timeupdate', () => {
    const sec = player.currentTime;
    let idx = 0;
    for (let i = timestamps.length - 1; i >= 0; i--) {
      if (sec >= timestamps[i]) { idx = i; break; }
    }
    if (idx === currentIdx) return;
    currentIdx = idx;
    lines.forEach((el, i) => {
      el.className = 'lyric-line';
      if (i < idx) el.classList.add('past');
      else if (i === idx) el.classList.add('now');
      else el.classList.add('next');
    });
    const active = lines[idx];
    if (active) {
      const offset = active.offsetTop;
      track.style.transform = 'translateY(' + (anchor - offset - active.offsetHeight / 2) + 'px)';
    }
  });
}

document.querySelectorAll('.quiz-submit').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const item = btn.closest('.quiz-item');
    if (item.classList.contains('answered')) {
      if (btn.textContent === 'Lihat' && item === document.querySelector('.quiz-item:last-child')) {
        showKaraoke();
      }
      item.classList.toggle('flipped');
      return;
    }
    const input = item.querySelector('.quiz-input');
    if (!input.value.trim()) return;
    const correctAnswer = item.querySelector('.quiz-opts').dataset.correct;
    const result = item.querySelector('.quiz-result');
    const answer = input.value.trim().toLowerCase();
    const normalize = s => s
      .replace(/\bgk\b/g, 'gak')
      .replace(/\bgak\b/g, 'tidak')
      .replace(/\bnggak\b/g, 'tidak')
      .replace(/\bga\b/g, 'tidak')
      .replace(/\brenang\b/g, 'berenang')
      .replace(/\bnyamok\b/g, 'nyamuk')
      .replace(/nya\b/g, '')
      .replace(/\b(karena|yang|itu|adalah|di|ke|dari|si|sang)\b/gi, '')
      .replace(/\s+/g, ' ').trim();
    const correct = correctAnswer.toLowerCase() === 'just friend'
      ? answer === 'just friend'
      : normalize(answer).includes(normalize(correctAnswer.toLowerCase())) || normalize(correctAnswer.toLowerCase()).includes(normalize(answer));
    result.textContent = correct ? '✅ Benar!' : '❌ Salah!';
    result.className = 'quiz-result ' + (correct ? 'correct' : 'wrong');
    input.disabled = true;
    btn.textContent = 'Lihat';
    item.classList.add('answered', correct ? 'correct' : 'wrong');
    if (correct) {
      const scoreEl = document.getElementById('quizScore');
      const current = parseInt(scoreEl.dataset.score || '0');
      const points = correctAnswer.toLowerCase() === 'just friend' ? 20 : 10;
      const next = current + points;
      scoreEl.dataset.score = next;
      scoreEl.textContent = 'Score: ' + next + ' / 100';
      if (correctAnswer.toLowerCase() === 'just friend') {
        setTimeout(showKaraoke, 1000);
      }
    }
    if (!item.querySelector('.quiz-icon')) {
      const icon = document.createElement('span');
      icon.className = 'quiz-icon ' + (correct ? 'correct' : 'wrong');
      icon.textContent = correct ? '✓' : '✗';
      item.querySelector('.quiz-front').appendChild(icon);
    }
  });
});

const msgForm = document.getElementById('messageForm');
if (msgForm) {
  emailjs.init('qwBcTF6N3MfDZlT9-');
  let sending = false;
  const submitBtn = msgForm.querySelector('.form-submit');
  msgForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (sending) return;
    sending = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim...';

    emailjs.sendForm('service_56li5yy', 'template_9s4onb8', msgForm)
      .then(() => {
        msgForm.reset();
        const popup = document.createElement('div');
        popup.innerHTML = '<div style="font-size:6rem;line-height:1">💗</div><div style="font-size:1.2rem;font-weight:700;margin-top:0.5rem;color:#ff8fa3">Pesan Terkirim</div>';
        popup.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:9999;pointer-events:none;text-align:center;animation:lovePop 1.2s ease-out forwards;font-family:Inter,sans-serif';
        document.body.appendChild(popup);
        setTimeout(() => popup.remove(), 1200);
        sending = false;
        submitBtn.disabled = false;
        submitBtn.textContent = 'Kirim';
      })
      .catch(() => {
        alert('Gagal kirim pesan. Coba lagi.');
        sending = false;
        submitBtn.disabled = false;
        submitBtn.textContent = 'Kirim';
      });
  });
}

function showBackModal() {
  document.getElementById('backModal').classList.add('show');
}
function hideBackModal() {
  document.getElementById('backModal').classList.remove('show');
}

document.addEventListener('mousemove', (e) => {
  const blobs = document.querySelectorAll('.blob');
  const x = (e.clientX / window.innerWidth - 0.5) * 15;
  const y = (e.clientY / window.innerHeight - 0.5) * 15;
  blobs.forEach(b => {
    b.style.transform = `translate(${x}px, ${y}px)`;
  });
});

// ─── typing game ───
const targetWord = 'Amertha';
const letterOptions = ['A', 'M', 'E', 'R', 'T', 'H'];
let typingCaught = 0;
let currentTypingIndex = 0;
let isTypingGameActive = false;
let letterRainInterval;

function startTypingGame() {
  if (isTypingGameActive) return;
  isTypingGameActive = true;
  typingCaught = 0;
  currentTypingIndex = 0;
  document.getElementById('continueBtn').style.display = 'none';
  document.querySelectorAll('.cards-section, .saran-section, .gallery-section, .quiz-section, .page-footer').forEach(el => {
    el.style.opacity = '0';
    el.style.pointerEvents = 'none';
    el.style.transition = 'opacity 0.6s ease';
  });
  document.getElementById('quizScore').style.opacity = '0';
  document.getElementById('letterBoxesWrap').classList.add('show');
  createLetterBoxes();
  letterRainInterval = setInterval(spawnRainLetter, 250);
  for (let i = 0; i < 12; i++) setTimeout(spawnRainLetter, i * 100);
}

function createLetterBoxes() {
  const container = document.getElementById('letterBoxes');
  container.innerHTML = '';
  for (let i = 0; i < targetWord.length; i++) {
    const box = document.createElement('div');
    box.className = 'letter-box';
    box.id = 'letterBox' + i;
    container.appendChild(box);
  }
}

function spawnRainLetter() {
  if (!isTypingGameActive) return;
  const el = document.createElement('div');
  el.className = 'rain-letter';
  const letter = letterOptions[Math.floor(Math.random() * letterOptions.length)];
  el.textContent = letter;
  el.style.left = (5 + Math.random() * 90) + '%';
  el.style.animationDuration = (4 + Math.random() * 3) + 's';
  el.addEventListener('click', () => catchLetter(el, letter));
  document.body.appendChild(el);
  setTimeout(() => {
    if (el.parentNode) el.remove();
  }, 7000);
}

function catchLetter(el, letter) {
  if (el.classList.contains('caught')) return;
  const expectedLetter = targetWord[currentTypingIndex];
  if (letter.toUpperCase() === expectedLetter.toUpperCase()) {
    el.classList.add('caught');
    typingCaught++;
    currentTypingIndex++;
    const box = document.getElementById('letterBox' + (typingCaught - 1));
    if (box) {
      box.textContent = expectedLetter.toUpperCase();
      box.classList.add('filled');
    }
    setTimeout(() => el.remove(), 400);

    if (typingCaught >= targetWord.length) {
      clearInterval(letterRainInterval);
      setTimeout(() => {
        window.location.href = 'message.html';
      }, 600);
    }
  }
}
