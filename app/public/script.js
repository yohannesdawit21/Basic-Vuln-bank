// script.js - Hacker-style UI animations and effects

function createMatrixBg() {
  if (document.querySelector('canvas.matrix-bg')) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'matrix-bg';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let width = window.innerWidth;
  let height = window.innerHeight;
  let columns = Math.floor(width / 20);
  let drops = Array(columns).fill(0);

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    columns = Math.floor(width / 20);
    drops = Array(columns).fill(0);
  };

  const draw = () => {
    ctx.fillStyle = '#0f172a88';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#00ff9f';
    ctx.font = '18px Fira Mono, monospace';

    for (let i = 0; i < columns; i += 1) {
      const ch = String.fromCharCode(124 + Math.floor(Math.random() * 33));
      ctx.fillText(ch, i * 20, drops[i]);
      drops[i] = drops[i] > height + Math.random() * 120 ? 0 : drops[i] + 20;
    }
  };

  resize();
  window.addEventListener('resize', resize);
  setInterval(draw, 60);
}

function sidebarToggle() {
  const sidebar = document.querySelector('.sidebar');
  const toggles = document.querySelectorAll('.sidebar-toggle');
  if (!sidebar || !toggles.length) return;

  toggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
    });
  });
}

function scrollReveal() {
  const cards = document.querySelectorAll('.card');
  if (!cards.length) return;

  const reveal = () => {
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (rect.top < window.innerHeight - 50) {
        card.classList.add('fade-in');
      }
    });
  };

  window.addEventListener('scroll', reveal);
  reveal();
}

function startTypingEffect() {
  const heroTitle = document.querySelector('.hero-title');
  if (!heroTitle) return;

  const text = heroTitle.dataset.text || heroTitle.textContent || '';
  let index = 0;
  heroTitle.textContent = '';

  const type = () => {
    if (index < text.length) {
      heroTitle.textContent += text[index];
      index += 1;
      setTimeout(type, 60);
    }
  };

  type();
}

function startFlicker() {
  document.querySelectorAll('.hero-title, .matrix').forEach((el) => {
    setInterval(() => {
      el.style.opacity = String(0.7 + Math.random() * 0.3);
    }, 120);
  });
}

function bindRippleEffect() {
  document.querySelectorAll('.button').forEach((button) => {
    button.addEventListener('click', (e) => {
      const circle = document.createElement('span');
      circle.className = 'ripple';
      circle.style.left = `${e.offsetX}px`;
      circle.style.top = `${e.offsetY}px`;
      button.appendChild(circle);
      setTimeout(() => circle.remove(), 600);
    });
  });
}

function startClockAndScanner() {
  const clock = document.querySelector('.live-clock');
  if (clock) {
    setInterval(() => {
      clock.textContent = new Date().toLocaleTimeString();
    }, 1000);
  }

  const scan = document.querySelector('.system-scan');
  if (scan) {
    let dots = 0;
    setInterval(() => {
      scan.textContent = `System scanning${'.'.repeat(dots % 4)}`;
      dots += 1;
    }, 500);
  }
}

function startConsoleMessages() {
  const consoleBox = document.querySelector('.console-messages');
  if (!consoleBox) return;

  const messages = [
    'Access granted.',
    'Initializing system...',
    'Scanning ports...',
    'Bypassing firewall...',
    'Exploit deployed.',
    'Connection established.',
    'Root privileges acquired.',
    'Encrypting traffic...',
    'System secure.',
    'Monitoring activity...'
  ];

  setInterval(() => {
    const line = document.createElement('div');
    line.textContent = messages[Math.floor(Math.random() * messages.length)];
    line.className = 'matrix';
    consoleBox.appendChild(line);

    if (consoleBox.children.length > 8) {
      consoleBox.removeChild(consoleBox.firstChild);
    }
  }, 1200);
}

function animateProgressBars() {
  document.querySelectorAll('.progress-bar-inner').forEach((bar) => {
    bar.style.width = '0';
    setTimeout(() => {
      bar.style.width = '100%';
    }, 300);
  });
}

function enhanceSearchChallengeFlow() {
  const challenge = document.querySelector('#flag-challenge');
  const success = document.querySelector('#flag-success');

  if (success) {
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const confettiContainer = success.querySelector('.celebration-confetti');
    if (confettiContainer && !confettiContainer.children.length) {
      const colors = ['#00ff9f', '#00bfff', '#facc15', '#fb7185', '#ffffff'];

      for (let index = 0; index < 28; index += 1) {
        const piece = document.createElement('span');
        piece.className = 'confetti-piece';
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.background = colors[index % colors.length];
        piece.style.animationDelay = `${Math.random() * 0.6}s`;
        piece.style.setProperty('--confetti-drift', `${Math.round((Math.random() - 0.5) * 140)}px`);
        confettiContainer.appendChild(piece);
      }
    }

    return;
  }

  if (window.location.hash === '#flag-challenge' && challenge) {
    challenge.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  createMatrixBg();
  sidebarToggle();
  scrollReveal();
  startTypingEffect();
  startFlicker();
  bindRippleEffect();
  startClockAndScanner();
  startConsoleMessages();
  animateProgressBars();
  enhanceSearchChallengeFlow();
});
